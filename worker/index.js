// ==================== D4C CLOUDFLARE WORKER API (D1 SQLite + WEB PUSH CRON + AI EXAM SCANNER) ====================
import { DurableObject } from 'cloudflare:workers';
import { sendWebPush } from './webpush.js';
import { handleScanExam, handleVerifyExam } from './scanner.js';
import { handleAiTutor } from './tutor.js';

export class ScanProxyDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sockets = new Set();
    this.photos = null;
    this.seq = 0;
    this.room = null;
    this.roomLoaded = false;
  }

  async ensureRoomLoaded() {
    if (this.roomLoaded) return;
    this.roomLoaded = true;
    const saved = await this.ctx.storage.get('live_room_v1');
    if (saved && saved.expiresAt > Date.now()) {
      this.room = saved;
    } else {
      this.room = null;
    }
  }

  async persistLiveRoom() {
    if (!this.room) return;
    try {
      this.room.expiresAt = Date.now() + 4 * 60 * 60 * 1000;
      await this.ctx.storage.put('live_room_v1', this.room);
    } catch {}
  }

  serializeRoom(includeQuestions = true) {
    if (!this.room) return null;
    const list = Object.values(this.room.participants || {}).sort((a, b) => {
      if ((b.score || 0) !== (a.score || 0)) return (b.score || 0) - (a.score || 0);
      if ((b.correctCount || 0) !== (a.correctCount || 0)) return (b.correctCount || 0) - (a.correctCount || 0);
      if ((b.answeredCount || 0) !== (a.answeredCount || 0)) return (b.answeredCount || 0) - (a.answeredCount || 0);
      return (a.elapsedSec || 99999) - (b.elapsedSec || 99999);
    });
    return {
      code: this.room.code,
      hostId: this.room.hostId,
      hostName: this.room.hostName,
      status: this.room.status,
      createdAt: this.room.createdAt,
      startedAt: this.room.startedAt,
      serverNow: Date.now(),
      peers: this.sockets.size,
      exam: includeQuestions
        ? this.room.exam
        : {
            id: this.room.exam?.id,
            title: this.room.exam?.title,
            subject: this.room.exam?.subject,
            timeLimit: this.room.exam?.timeLimit,
            qCount: (this.room.exam?.questions || []).length
          },
      participants: list
    };
  }

  async ensureLoaded() {
    if (this.photos !== null) return;
    const saved = await this.ctx.storage.get('sync_room_v1');
    if (saved && saved.expiresAt > Date.now() && Array.isArray(saved.photos)) {
      this.photos = saved.photos;
      this.seq = Number(saved.seq) || saved.photos.length;
    } else {
      this.photos = [];
      this.seq = 0;
    }
  }

  async persistRoom() {
    // Lưu tối đa 16 ảnh vào storage dự phòng (RAM giữ đủ 20 ảnh), tự hết hạn sau 45 phút
    try {
      await this.ctx.storage.put('sync_room_v1', {
        photos: this.photos.slice(-16),
        seq: this.seq,
        expiresAt: Date.now() + 45 * 60 * 1000
      });
    } catch {}
  }

  broadcast(payload) {
    const msg = JSON.stringify(payload);
    for (const ws of [...this.sockets]) {
      try {
        ws.send(msg);
      } catch {
        this.sockets.delete(ws);
      }
    }
  }

  async fetch(request) {
    const url = new URL(request.url);
    const p = url.pathname;

    if (p.startsWith('/_sync/')) {
      await this.ensureLoaded();

      // WebSocket real-time channel (Laptop & Điện thoại đồng bộ < 100ms)
      if (p === '/_sync/ws') {
        if ((request.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') {
          return jsonResp(request, { ok: false, error: 'Expected WebSocket upgrade' }, 426);
        }
        const pair = new WebSocketPair();
        const [client, server] = Object.values(pair);
        server.accept();
        this.sockets.add(server);

        try {
          server.send(JSON.stringify({
            type: 'init',
            seq: this.seq,
            peers: this.sockets.size,
            photos: this.photos
          }));
        } catch {}

        server.addEventListener('message', evt => {
          try {
            const msg = JSON.parse(String(evt.data || '{}'));
            if (msg.type === 'ping') server.send(JSON.stringify({ type: 'pong', ts: Date.now(), peers: this.sockets.size }));
          } catch {}
        });
        const cleanup = () => {
          this.sockets.delete(server);
          this.broadcast({ type: 'peers', peers: this.sockets.size });
        };
        server.addEventListener('close', cleanup);
        server.addEventListener('error', cleanup);
        this.broadcast({ type: 'peers', peers: this.sockets.size });

        return new Response(null, { status: 101, webSocket: client });
      }

      if (p === '/_sync/state' && request.method === 'GET') {
        const after = Number(url.searchParams.get('after') || 0);
        const delta = after > 0 ? this.photos.filter(ph => (ph.seq || 0) > after) : this.photos;
        return jsonResp(request, {
          ok: true,
          seq: this.seq,
          total: this.photos.length,
          peers: this.sockets.size,
          photos: delta
        });
      }

      if (p === '/_sync/photo' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const dataUrl = String(body.dataUrl || '').trim();
        if (!dataUrl.startsWith('data:image/') || dataUrl.length > 1500000) {
          return jsonResp(request, { ok: false, error: 'Ảnh không hợp lệ hoặc vượt quá giới hạn dung lượng.' }, 400);
        }
        if (this.photos.length >= 20) {
          return jsonResp(request, { ok: false, error: 'Phiên chụp đã đạt tối đa 20 trang!' }, 400);
        }
        this.seq += 1;
        const photo = {
          id: String(body.id || `sp_${Date.now()}_${this.seq}`).slice(0, 64),
          seq: this.seq,
          dataUrl,
          rot: Number(body.rot) || 0,
          name: String(body.name || `Ảnh điện thoại ${this.seq}`).slice(0, 80),
          sourceTag: 'PHONE',
          sentAt: Number(body.sentAt) || Date.now(),
          receivedAt: Date.now()
        };
        this.photos.push(photo);
        // Broadcast tức thì qua WebSocket trước khi await storage -> độ trễ < 50ms!
        this.broadcast({ type: 'photo_added', seq: this.seq, total: this.photos.length, photo });
        this.ctx.waitUntil(this.persistRoom());
        return jsonResp(request, {
          ok: true,
          id: photo.id,
          seq: this.seq,
          total: this.photos.length,
          peers: this.sockets.size,
          receivedAt: photo.receivedAt
        });
      }

      if (p.startsWith('/_sync/photo/') && request.method === 'DELETE') {
        const photoId = decodeURIComponent(p.slice('/_sync/photo/'.length));
        this.photos = this.photos.filter(ph => ph.id !== photoId);
        this.broadcast({ type: 'photo_removed', id: photoId, total: this.photos.length });
        this.ctx.waitUntil(this.persistRoom());
        return jsonResp(request, { ok: true, id: photoId, total: this.photos.length });
      }

      if (p === '/_sync/clear' && request.method === 'POST') {
        this.photos = [];
        this.broadcast({ type: 'cleared', total: 0 });
        this.ctx.waitUntil(this.persistRoom());
        return jsonResp(request, { ok: true, total: 0 });
      }

      return jsonResp(request, { ok: false, error: 'Not Found' }, 404);
    }

    if (p.startsWith('/_room/')) {
      await this.ensureRoomLoaded();

      if (p === '/_room/ws') {
        if ((request.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') {
          return jsonResp(request, { ok: false, error: 'Expected WebSocket upgrade' }, 426);
        }
        const pair = new WebSocketPair();
        const [client, server] = Object.values(pair);
        server.accept();
        this.sockets.add(server);
        try {
          server.send(JSON.stringify({ type: 'room_state', room: this.serializeRoom(false) }));
        } catch {}
        server.addEventListener('message', evt => {
          try {
            const msg = JSON.parse(String(evt.data || '{}'));
            if (msg.type === 'ping') server.send(JSON.stringify({ type: 'pong', ts: Date.now() }));
          } catch {}
        });
        const cleanup = () => {
          this.sockets.delete(server);
          if (this.room) this.broadcast({ type: 'room_state', room: this.serializeRoom(false) });
        };
        server.addEventListener('close', cleanup);
        server.addEventListener('error', cleanup);
        return new Response(null, { status: 101, webSocket: client });
      }

      if (p === '/_room/create' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const code = String(body.code || '').toUpperCase().slice(0, 8);
        const hostName = String(body.hostName || 'Chủ phòng').trim().slice(0, 36);
        const exam = body.exam || {};
        const rawQs = Array.isArray(exam.questions) ? exam.questions.slice(0, 60) : [];
        if (!code || !rawQs.length) {
          return jsonResp(request, { ok: false, error: 'Thiếu dữ liệu đề thi để tạo phòng.' }, 400);
        }
        const leanQs = rawQs.map((q, i) => ({
          uid: String(q.uid || `rq_${i + 1}`),
          num: Number(q.num) || (i + 1),
          partLabel: String(q.partLabel || ''),
          qType: q.qType || 'mcq',
          question: String(q.question || ''),
          options: q.qType === 'mcq' ? (q.options || []) : undefined,
          items: q.qType === 'tf' ? (q.items || []) : undefined,
          answer: q.answer,
          accept: q.accept,
          unit: q.unit || '',
          explain: String(q.explain || '')
        }));
        const hostId = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        const now = Date.now();
        this.room = {
          code,
          hostId,
          hostName,
          status: 'lobby',
          createdAt: now,
          startedAt: null,
          expiresAt: now + 4 * 60 * 60 * 1000,
          exam: {
            id: String(exam.id || `room_${code}`),
            title: String(exam.title || `Phòng thi ${code}`).slice(0, 120),
            subject: String(exam.subject || 'Tổng hợp').slice(0, 48),
            timeLimit: Math.max(5, Math.min(180, Number(exam.timeLimit) || 15)),
            solveAnswers: true,
            questions: leanQs
          },
          participants: {
            [hostId]: {
              id: hostId,
              name: hostName,
              isHost: true,
              joinedAt: now,
              answeredCount: 0,
              correctCount: 0,
              score: 0,
              currentIdx: 0,
              finished: false,
              elapsedSec: 0,
              updatedAt: now
            }
          }
        };
        await this.persistLiveRoom();
        return jsonResp(request, { ok: true, code, participantId: hostId, room: this.serializeRoom(true) });
      }

      if (!this.room) {
        return jsonResp(request, { ok: false, error: 'Phòng thi không tồn tại hoặc đã hết hạn (sau 4 giờ).' }, 404);
      }

      if (p === '/_room/state' && request.method === 'GET') {
        const includeQs = url.searchParams.get('full') === '1';
        return jsonResp(request, { ok: true, room: this.serializeRoom(includeQs) });
      }

      if (p === '/_room/join' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const name = String(body.name || 'Học sinh NEXA').trim().slice(0, 36);
        const existingId = String(body.participantId || '').trim();
        let pid = existingId && this.room.participants[existingId] ? existingId : '';
        const now = Date.now();
        if (!pid) {
          if (Object.keys(this.room.participants).length >= 50) {
            return jsonResp(request, { ok: false, error: 'Phòng đã đầy (tối đa 50 thí sinh).' }, 400);
          }
          pid = `p_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
          this.room.participants[pid] = {
            id: pid,
            name,
            isHost: false,
            joinedAt: now,
            answeredCount: 0,
            correctCount: 0,
            score: 0,
            currentIdx: 0,
            finished: false,
            elapsedSec: 0,
            updatedAt: now
          };
        } else {
          this.room.participants[pid].name = name;
          this.room.participants[pid].updatedAt = now;
        }
        this.broadcast({ type: 'room_state', room: this.serializeRoom(false) });
        this.ctx.waitUntil(this.persistLiveRoom());
        return jsonResp(request, { ok: true, participantId: pid, room: this.serializeRoom(true) });
      }

      if (p === '/_room/start' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        if (String(body.participantId || '') !== this.room.hostId) {
          return jsonResp(request, { ok: false, error: 'Chỉ chủ phòng mới có quyền bắt đầu thi.' }, 403);
        }
        this.room.status = 'running';
        this.room.startedAt = Date.now();
        const fullState = this.serializeRoom(false);
        this.broadcast({ type: 'room_started', room: fullState });
        this.ctx.waitUntil(this.persistLiveRoom());
        return jsonResp(request, { ok: true, room: fullState });
      }

      if (p === '/_room/progress' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const pid = String(body.participantId || '');
        const part = this.room.participants[pid];
        if (!part) return jsonResp(request, { ok: false, error: 'Không tìm thấy thí sinh trong phòng.' }, 404);

        const totalQ = (this.room.exam?.questions || []).length || 1;
        part.answeredCount = Math.max(0, Math.min(totalQ, Number(body.answeredCount) || 0));
        part.correctCount = Math.max(0, Math.min(totalQ, Number(body.correctCount) || 0));
        part.score = Math.max(0, Math.min(10, Number(Number(body.score || 0).toFixed(2))));
        part.currentIdx = Math.max(0, Math.min(totalQ - 1, Number(body.currentIdx) || 0));
        part.finished = !!body.finished;
        part.elapsedSec = Math.max(0, Number(body.elapsedSec) || 0);
        part.updatedAt = Date.now();

        const allParts = Object.values(this.room.participants);
        if (allParts.length > 0 && allParts.every(x => x.finished)) {
          this.room.status = 'finished';
        }
        const lite = this.serializeRoom(false);
        this.broadcast({ type: 'room_state', room: lite });
        this.ctx.waitUntil(this.persistLiveRoom());
        return jsonResp(request, { ok: true, room: lite });
      }

      if (p === '/_room/reset' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        if (String(body.participantId || '') !== this.room.hostId) {
          return jsonResp(request, { ok: false, error: 'Chỉ chủ phòng mới có quyền tạo lại vòng thi.' }, 403);
        }
        this.room.status = 'lobby';
        this.room.startedAt = null;
        for (const pt of Object.values(this.room.participants)) {
          pt.answeredCount = 0;
          pt.correctCount = 0;
          pt.score = 0;
          pt.currentIdx = 0;
          pt.finished = false;
          pt.elapsedSec = 0;
          pt.updatedAt = Date.now();
        }
        const lite = this.serializeRoom(false);
        this.broadcast({ type: 'room_state', room: lite });
        this.ctx.waitUntil(this.persistLiveRoom());
        return jsonResp(request, { ok: true, room: lite });
      }

      return jsonResp(request, { ok: false, error: 'Not Found' }, 404);
    }

    if (p === '/api/ai-tutor') {
      return await handleAiTutor(request, this.env, jsonResp);
    }

    if (p === '/api/verify-exam') {
      return await handleVerifyExam(request, this.env, jsonResp);
    }

    return await handleScanExam(request, this.env, jsonResp);
  }
}
const SESSION_TTL_MS = 90 * 24 * 60 * 60 * 1000; // 90 ngày tự động đăng nhập

const PUSH_SLOTS = {
  s16: {
    titles: ['Trâu Chàm NEXA đang lườm bạn đấy 😒', 'Trâu cà khịa nhẹ buổi chiều 🐃📱'],
    bodies: [
      'Lướt TikTok 2 tiếng rồi mà vẫn bảo "chưa có thời gian" cày NEXA với Trâu à?',
      'Cầm điện thoại bấm lia lịa mà né mỗi chú Trâu Chàm Ánh Kim là sao nhỉ?',
      '3 phút làm 10 câu Anh/Lý giữ chuỗi ngay kẻo tối Trâu phì khói đó bro!'
    ]
  },
  s20: {
    titles: ['Thông báo từ Trâu Chàm NEXA... 💔', 'Trâu Chàm NEXA đang tan chảy 🫠'],
    bodies: [
      'Những thông báo này có vẻ không hiệu quả nữa rồi. Trâu tạm dừng gửi nhé... 💔',
      'Trâu đang tan chảy thành vũng chàm ánh kim vì chờ cậu làm 10 câu giữ chuỗi đây này... 🫠',
      'Chuỗi Streak mình với cậu cày bao ngày... cậu nỡ bỏ Trâu thật sao? 🥺'
    ]
  },
  s22: {
    titles: ['CẢNH BÁO MẤT STREAK! 🚨', 'Đừng để Trâu phì khói qua tận nhà! 🐃🔥'],
    bodies: [
      'HỌC 3 PHÚT THÔI MÀ, ĐỪNG ĐỂ TRÂU PHÌ KHÓI QUA TẬN NHÀ HÚC!!',
      'CÒN CHƯA CÀY HẢ?! Sắp 00:00 cháy sạch chuỗi Streak rồi đó bạn hiền!!',
      'Tối hậu thư cuối ngày! Bấm vào làm 10 câu Anh/Lý cứu chuỗi NGAY LẬP TỨC!!'
    ]
  }
};

function pickRand(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function localDateAndMin(tzOffsetMin) {
  const offset = Number.isFinite(tzOffsetMin) ? tzOffsetMin : 420; // mặc định UTC+7 Việt Nam
  const local = new Date(Date.now() + offset * 60 * 1000);
  const y = local.getUTCFullYear();
  const m = String(local.getUTCMonth() + 1).padStart(2, '0');
  const d = String(local.getUTCDate()).padStart(2, '0');
  return {
    dateStr: `${y}-${m}-${d}`,
    totalMin: local.getUTCHours() * 60 + local.getUTCMinutes()
  };
}

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '*';
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Key, X-Key-Slot',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
}

function jsonResp(request, data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(request) }
  });
}

function toHex(buf) {
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex) {
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < arr.length; i++) arr[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return arr;
}

async function hashPassword(password, saltHex = null) {
  const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  return `${toHex(salt)}:${toHex(bits)}`;
}

async function verifyPassword(password, stored) {
  const [saltHex, expectedHex] = String(stored || '').split(':');
  if (!saltHex || !expectedHex) return false;
  const computed = await hashPassword(password, saltHex);
  const actualHex = computed.split(':')[1] || '';
  if (actualHex.length !== expectedHex.length) return false;
  let diff = 0;
  for (let i = 0; i < actualHex.length; i++) diff |= actualHex.charCodeAt(i) ^ expectedHex.charCodeAt(i);
  return diff === 0;
}

function randomToken() {
  return toHex(crypto.getRandomValues(new Uint8Array(32)));
}

function currentWeekKey() {
  const d = new Date();
  const jan1 = new Date(d.getFullYear(), 0, 1);
  const wk = Math.ceil((((d - jan1) / 86400000) + jan1.getDay() + 1) / 7);
  return `${d.getFullYear()}-W${wk}`;
}

function publicUser(u) {
  let acc = [];
  try { acc = JSON.parse(u.equipped_acc || '[]'); } catch {}
  return {
    id: u.id,
    username: u.username,
    displayName: u.display_name,
    className: u.class_name || 'Lớp 12',
    xp: u.xp || 0,
    weeklyXp: u.weekly_xp || 0,
    weekKey: u.week_key || '',
    streak: u.streak || 1,
    correctTotal: u.correct_total || 0,
    lessonsDone: u.lessons_done || 0,
    examsDone: u.exams_done || 0,
    gems: u.gems || 500,
    equippedAcc: acc,
    updatedAt: u.updated_at
  };
}

async function getAuthedUser(request, env) {
  const auth = request.headers.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;
  const now = Date.now();
  const row = await env.DB.prepare(
    `SELECT u.* FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.token = ? AND s.expires_at > ?`
  ).bind(token, now).first();
  return row ? { user: row, token } : null;
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }
    const url = new URL(request.url);
    const path = url.pathname;

    try {
      if (path === '/api/health' && request.method === 'GET') {
        const scannerKeys = env.GEMINI_API_KEY ? 1 : 0;
        const tutorKeys = [env.GEMINI_API_KEY_2, env.GEMINI_API_KEY_3].filter(Boolean).length;
        return jsonResp(request, {
          ok: true,
          service: 'onthi12-api',
          weekKey: currentWeekKey(),
          scannerReady: scannerKeys > 0,
          scannerKeys,
          tutorReady: tutorKeys > 0,
          tutorKeys
        });
      }

      if ((path === '/api/scan-exam' || path === '/api/verify-exam') && request.method === 'POST') {
        if (env.SCAN_PROXY) {
          const id = env.SCAN_PROXY.idFromName('us-west-scanner-slot-0');
          const stub = env.SCAN_PROXY.get(id, { locationHint: 'wnam' });
          return await stub.fetch(request);
        }
        return path === '/api/verify-exam'
          ? await handleVerifyExam(request, env, jsonResp)
          : await handleScanExam(request, env, jsonResp);
      }

      // ==================== AI TUTOR (DEDICATED 2-KEY POOL: KEYS #2 & #3, US-WEST DO PROXY) ====================
      if (path === '/api/ai-tutor' && request.method === 'POST') {
        if (env.SCAN_PROXY) {
          const slot = Math.floor(Date.now() / 60000) % 2;
          const id = env.SCAN_PROXY.idFromName(`us-west-tutor-slot-${slot}`);
          const stub = env.SCAN_PROXY.get(id, { locationHint: 'wnam' });
          return await stub.fetch(request);
        }
        return await handleAiTutor(request, env, jsonResp);
      }

      // ==================== REALTIME GROUP QUIZ ROOM (4-CHAR CODE • WEBSOCKET + POLLING) ====================
      if (path === '/api/rooms' && request.method === 'POST') {
        if (!env.SCAN_PROXY) return jsonResp(request, { ok: false, error: 'Durable Object chưa sẵn sàng.' }, 503);
        const body = await request.json().catch(() => ({}));
        const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        let code = '';
        for (let i = 0; i < 4; i++) code += alphabet[Math.floor(Math.random() * alphabet.length)];
        const doId = env.SCAN_PROXY.idFromName(`live-room-${code}`);
        const stub = env.SCAN_PROXY.get(doId);
        const fwd = new Request('https://do.internal/_room/create', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Origin': request.headers.get('Origin') || '' },
          body: JSON.stringify({ ...body, code })
        });
        return await stub.fetch(fwd);
      }

      const roomMatch = path.match(/^\/api\/rooms\/([A-Za-z0-9]{4,8})(\/(?:ws|join|start|progress|reset))?$/);
      if (roomMatch && env.SCAN_PROXY) {
        const roomCode = roomMatch[1].toUpperCase();
        const sub = roomMatch[2] || '/state';
        const doId = env.SCAN_PROXY.idFromName(`live-room-${roomCode}`);
        const stub = env.SCAN_PROXY.get(doId);
        const fwdUrl = new URL(request.url);
        fwdUrl.pathname = `/_room${sub}`;
        const fwdReq = new Request(fwdUrl.toString(), request);
        return await stub.fetch(fwdReq);
      }

      // ==================== REALTIME PHONE -> LAPTOP PHOTO SYNC (< 3s VIA DURABLE OBJECT + WS) ====================
      if (path === '/api/scan-sync/account-room') {
        const authed = await getAuthedUser(request, env);
        if (!authed) return jsonResp(request, { ok: false, error: 'Chưa đăng nhập.' }, 401);
        await env.DB.prepare(`CREATE TABLE IF NOT EXISTS active_scan_rooms (
          username TEXT PRIMARY KEY,
          code TEXT NOT NULL,
          updated_at INTEGER NOT NULL
        )`).run();
        if (request.method === 'POST') {
          const body = await request.json().catch(() => ({}));
          const code = String(body.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
          if (code.length < 4) return jsonResp(request, { ok: false, error: 'Mã phòng không hợp lệ.' }, 400);
          await env.DB.prepare(
            `INSERT INTO active_scan_rooms (username, code, updated_at) VALUES (?, ?, ?)
             ON CONFLICT(username) DO UPDATE SET code=excluded.code, updated_at=excluded.updated_at`
          ).bind(authed.user.username, code, Date.now()).run();
          return jsonResp(request, { ok: true, code });
        }
        if (request.method === 'GET') {
          const row = await env.DB.prepare('SELECT code, updated_at FROM active_scan_rooms WHERE username = ?')
            .bind(authed.user.username).first();
          const fresh = row && (Date.now() - Number(row.updated_at) < 30 * 60 * 1000);
          return jsonResp(request, { ok: true, code: fresh ? row.code : null, updatedAt: fresh ? row.updated_at : null });
        }
      }

      const syncMatch = path.match(/^\/api\/scan-sync\/([A-Za-z0-9]{4,10})(\/.*)$/);
      if (syncMatch && env.SCAN_PROXY) {
        const roomCode = syncMatch[1].toUpperCase();
        const subPath = syncMatch[2];
        const doId = env.SCAN_PROXY.idFromName(`sync-room-${roomCode}`);
        const stub = env.SCAN_PROXY.get(doId, { locationHint: 'apac' });
        const fwdUrl = new URL(request.url);
        fwdUrl.pathname = `/_sync${subPath}`;
        return await stub.fetch(new Request(fwdUrl.toString(), request));
      }

      if (path === '/api/register' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const username = String(body.username || '').trim().toLowerCase();
        const password = String(body.password || '');
        const displayName = String(body.displayName || username).trim().slice(0, 32) || username;
        const className = String(body.className || 'Lớp 12').trim().slice(0, 24) || 'Lớp 12';

        if (!/^[a-z0-9._-]{3,24}$/.test(username)) {
          return jsonResp(request, { ok: false, error: 'Tên đăng nhập dài 3–24 ký tự, chỉ gồm chữ thường không dấu, số, dấu chấm hoặc gạch dưới.' }, 400);
        }
        if (password.length < 4 || password.length > 72) {
          return jsonResp(request, { ok: false, error: 'Mật khẩu cần tối thiểu 4 ký tự.' }, 400);
        }

        const existing = await env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
        if (existing) {
          return jsonResp(request, { ok: false, error: 'Tên đăng nhập này đã có người dùng. Hãy chọn tên khác hoặc chuyển sang Đăng nhập!' }, 409);
        }

        const pwHash = await hashPassword(password);
        const now = Date.now();
        const wk = String(body.weekKey || currentWeekKey());
        const xp = Math.max(0, Math.min(500000, Number(body.xp) || 0));
        const weeklyXp = Math.max(0, Math.min(100000, Number(body.weeklyXp) || 0));
        const streak = Math.max(1, Math.min(1000, Number(body.streak) || 1));
        const correctTotal = Math.max(0, Number(body.correctTotal) || 0);
        const lessonsDone = Math.max(0, Number(body.lessonsDone) || 0);
        const examsDone = Math.max(0, Number(body.examsDone) || 0);
        const gems = Math.max(0, Number(body.gems) || 500);
        const equippedAcc = JSON.stringify(Array.isArray(body.equippedAcc) ? body.equippedAcc.slice(0, 8) : []);
        const stateJson = typeof body.stateJson === 'string' && body.stateJson.length <= 200000 ? body.stateJson : '{}';

        const ins = await env.DB.prepare(
          `INSERT INTO users (username, display_name, class_name, pw_hash, xp, weekly_xp, week_key, streak, correct_total, lessons_done, exams_done, gems, equipped_acc, state_json, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(username, displayName, className, pwHash, xp, weeklyXp, wk, streak, correctTotal, lessonsDone, examsDone, gems, equippedAcc, stateJson, now, now).run();

        const userId = ins.meta.last_row_id;
        const token = randomToken();
        await env.DB.prepare('INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
          .bind(token, userId, now, now + SESSION_TTL_MS).run();

        const userRow = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(userId).first();
        return jsonResp(request, { ok: true, token, user: publicUser(userRow) }, 201);
      }

      if (path === '/api/login' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const username = String(body.username || '').trim().toLowerCase();
        const password = String(body.password || '');
        if (!username || !password) {
          return jsonResp(request, { ok: false, error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' }, 400);
        }
        const userRow = await env.DB.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
        if (!userRow || !(await verifyPassword(password, userRow.pw_hash))) {
          return jsonResp(request, { ok: false, error: 'Sai tên đăng nhập hoặc mật khẩu!' }, 401);
        }
        const now = Date.now();
        const token = randomToken();
        await env.DB.prepare('INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
          .bind(token, userRow.id, now, now + SESSION_TTL_MS).run();

        return jsonResp(request, { ok: true, token, user: publicUser(userRow), stateJson: userRow.state_json || '{}' });
      }

      if (path === '/api/me' && request.method === 'GET') {
        const auth = await getAuthedUser(request, env);
        if (!auth) return jsonResp(request, { ok: false, error: 'Phiên đăng nhập đã hết hạn.' }, 401);
        return jsonResp(request, { ok: true, user: publicUser(auth.user), stateJson: auth.user.state_json || '{}' });
      }

      if (path === '/api/logout' && request.method === 'POST') {
        const auth = await getAuthedUser(request, env);
        if (auth) {
          await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(auth.token).run();
        }
        return jsonResp(request, { ok: true });
      }

      if (path === '/api/sync' && request.method === 'POST') {
        const auth = await getAuthedUser(request, env);
        if (!auth) return jsonResp(request, { ok: false, error: 'Chưa đăng nhập.' }, 401);
        const body = await request.json().catch(() => ({}));
        const now = Date.now();
        const displayName = String(body.displayName || auth.user.display_name).trim().slice(0, 32) || auth.user.display_name;
        const className = String(body.className || auth.user.class_name || 'Lớp 12').trim().slice(0, 24);
        const wk = String(body.weekKey || currentWeekKey());
        const xp = Math.max(0, Math.min(500000, Number(body.xp) || 0));
        const weeklyXp = Math.max(0, Math.min(100000, Number(body.weeklyXp) || 0));
        const streak = Math.max(1, Math.min(1000, Number(body.streak) || 1));
        const correctTotal = Math.max(0, Number(body.correctTotal) || 0);
        const lessonsDone = Math.max(0, Number(body.lessonsDone) || 0);
        const examsDone = Math.max(0, Number(body.examsDone) || 0);
        const gems = Math.max(0, Number(body.gems) || 0);
        const equippedAcc = JSON.stringify(Array.isArray(body.equippedAcc) ? body.equippedAcc.slice(0, 8) : []);
        const stateJson = typeof body.stateJson === 'string' && body.stateJson.length <= 200000 ? body.stateJson : (auth.user.state_json || '{}');

        await env.DB.prepare(
          `UPDATE users SET display_name = ?, class_name = ?, xp = ?, weekly_xp = ?, week_key = ?, streak = ?,
           correct_total = ?, lessons_done = ?, exams_done = ?, gems = ?, equipped_acc = ?, state_json = ?, updated_at = ?
           WHERE id = ?`
        ).bind(displayName, className, xp, weeklyXp, wk, streak, correctTotal, lessonsDone, examsDone, gems, equippedAcc, stateJson, now, auth.user.id).run();

        const updated = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(auth.user.id).first();
        return jsonResp(request, { ok: true, user: publicUser(updated) });
      }

      if (path === '/api/leaderboard' && request.method === 'GET') {
        const sort = url.searchParams.get('sort') || 'weekly';
        const wk = url.searchParams.get('weekKey') || currentWeekKey();
        const orderMap = {
          weekly: 'CASE WHEN week_key = ? THEN weekly_xp ELSE 0 END DESC, xp DESC',
          total: 'xp DESC, lessons_done DESC',
          streak: 'streak DESC, xp DESC',
          exams: 'exams_done DESC, xp DESC',
          lessons: 'lessons_done DESC, xp DESC'
        };
        const orderSql = orderMap[sort] || orderMap.weekly;
        const stmt = sort === 'weekly'
          ? env.DB.prepare(`SELECT id, username, display_name, class_name, xp, CASE WHEN week_key = ? THEN weekly_xp ELSE 0 END AS weekly_xp, week_key, streak, correct_total, lessons_done, exams_done, gems, equipped_acc, updated_at FROM users ORDER BY ${orderSql} LIMIT 50`).bind(wk, wk)
          : env.DB.prepare(`SELECT id, username, display_name, class_name, xp, CASE WHEN week_key = ? THEN weekly_xp ELSE 0 END AS weekly_xp, week_key, streak, correct_total, lessons_done, exams_done, gems, equipped_acc, updated_at FROM users ORDER BY ${orderSql} LIMIT 50`).bind(wk);

        const [rowsRes, countRes] = await Promise.all([
          stmt.all(),
          env.DB.prepare('SELECT COUNT(*) AS total FROM users').first()
        ]);
        const users = (rowsRes.results || []).map(publicUser);
        return jsonResp(request, { ok: true, sort, weekKey: wk, totalUsers: countRes?.total || users.length, users });
      }

      // ==================== WEB PUSH ENDPOINTS (EXTERNAL OS NOTIFICATIONS) ====================
      if (path === '/api/push/vapid' && request.method === 'GET') {
        return jsonResp(request, { ok: true, publicKey: env.VAPID_PUBLIC_KEY || '' });
      }

      if (path === '/api/push/subscribe' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const sub = body.subscription || body;
        const endpoint = String(sub.endpoint || '').trim();
        const p256dh = String(sub.keys?.p256dh || sub.p256dh || '').trim();
        const auth = String(sub.keys?.auth || sub.auth || '').trim();
        if (!endpoint || !p256dh || !auth) {
          return jsonResp(request, { ok: false, error: 'Thiếu thông tin đăng ký Push.' }, 400);
        }
        const authed = await getAuthedUser(request, env);
        const userId = authed ? String(authed.user.id) : '';
        const displayName = String(body.displayName || authed?.user?.display_name || '').slice(0, 32);
        const remindTime = /^\d{2}:\d{2}$/.test(String(body.remindTime || '')) ? String(body.remindTime) : '20:30';
        const tzOffset = Number.isFinite(Number(body.tzOffset)) ? Number(body.tzOffset) : 420;
        const lastStudied = String(body.lastStudiedDate || '').slice(0, 10);
        const now = Date.now();

        await env.DB.prepare(
          `INSERT INTO push_subs (endpoint, p256dh, auth, user_id, display_name, remind_time, tz_offset, last_studied_date, enabled, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
           ON CONFLICT(endpoint) DO UPDATE SET
             p256dh = excluded.p256dh,
             auth = excluded.auth,
             user_id = CASE WHEN excluded.user_id != '' THEN excluded.user_id ELSE push_subs.user_id END,
             display_name = CASE WHEN excluded.display_name != '' THEN excluded.display_name ELSE push_subs.display_name END,
             remind_time = excluded.remind_time,
             tz_offset = excluded.tz_offset,
             last_studied_date = CASE WHEN excluded.last_studied_date > push_subs.last_studied_date THEN excluded.last_studied_date ELSE push_subs.last_studied_date END,
             enabled = 1,
             updated_at = excluded.updated_at`
        ).bind(endpoint, p256dh, auth, userId, displayName, remindTime, tzOffset, lastStudied, now).run();

        return jsonResp(request, { ok: true, remindTime });
      }

      if (path === '/api/push/unsubscribe' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const endpoint = String(body.endpoint || '').trim();
        if (endpoint) {
          await env.DB.prepare('UPDATE push_subs SET enabled = 0, updated_at = ? WHERE endpoint = ?').bind(Date.now(), endpoint).run();
        }
        return jsonResp(request, { ok: true });
      }

      if (path === '/api/push/ping-studied' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const endpoint = String(body.endpoint || '').trim();
        const dateStr = String(body.date || localDateAndMin(420).dateStr).slice(0, 10);
        if (endpoint) {
          await env.DB.prepare('UPDATE push_subs SET last_studied_date = ?, updated_at = ? WHERE endpoint = ?').bind(dateStr, Date.now(), endpoint).run();
        }
        return jsonResp(request, { ok: true, date: dateStr });
      }

      if (path === '/api/push/test' && request.method === 'POST') {
        const body = await request.json().catch(() => ({}));
        const endpoint = String(body.endpoint || '').trim();
        const row = endpoint
          ? await env.DB.prepare('SELECT * FROM push_subs WHERE endpoint = ?').bind(endpoint).first()
          : null;
        if (!row) {
          return jsonResp(request, { ok: false, error: 'Thiết bị chưa đăng ký Web Push. Hãy bật nhắc học trước!' }, 404);
        }
        const slot = PUSH_SLOTS.s22;
        const payload = {
          title: String(body.title || pickRand(slot.titles)),
          body: String(body.body || pickRand(slot.bodies)),
          tag: 'd4c-test-' + Date.now(),
          url: './?streak_save=1'
        };
        const res = await sendWebPush(row, payload, env);
        if (res.status === 404 || res.status === 410) {
          await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(endpoint).run();
          return jsonResp(request, { ok: false, error: 'Đăng ký Push cũ đã hết hạn, vui lòng bật lại!' }, 410);
        }
        return jsonResp(request, { ok: res.ok, status: res.status, error: res.ok ? undefined : res.text });
      }

      // ==================== COMMUNITY USER-CREATED EXAMS BANK (D1) ====================
      if (path === '/api/user-exams' && request.method === 'GET') {
        await env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_exams (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          subject TEXT NOT NULL,
          author_name TEXT NOT NULL,
          time_limit INTEGER NOT NULL DEFAULT 50,
          solve_answers INTEGER NOT NULL DEFAULT 1,
          q_count INTEGER NOT NULL DEFAULT 0,
          mcq_count INTEGER NOT NULL DEFAULT 0,
          tf_count INTEGER NOT NULL DEFAULT 0,
          short_count INTEGER NOT NULL DEFAULT 0,
          questions_json TEXT NOT NULL,
          created_at INTEGER NOT NULL
        )`).run();
        const rows = await env.DB.prepare(
          `SELECT id, title, subject, author_name, time_limit, solve_answers, q_count, mcq_count, tf_count, short_count, questions_json, created_at
           FROM user_exams ORDER BY created_at DESC LIMIT 100`
        ).all();
        const exams = (rows.results || []).map(r => {
          let verifiedCount = 0;
          try {
            const qs = JSON.parse(r.questions_json || '[]');
            if (Array.isArray(qs)) verifiedCount = qs.filter(q => q && q.verified).length;
          } catch {}
          const qCount = r.q_count || 0;
          return {
            id: r.id,
            title: r.title,
            subject: r.subject,
            authorName: r.author_name,
            timeLimit: r.time_limit || 50,
            solveAnswers: !!r.solve_answers,
            qCount,
            mcqCount: r.mcq_count || 0,
            tfCount: r.tf_count || 0,
            shortCount: r.short_count || 0,
            verifiedCount,
            verified: qCount > 0 && verifiedCount >= Math.ceil(qCount * 0.5),
            createdAt: r.created_at
          };
        });
        return jsonResp(request, { ok: true, exams });
      }

      if (path.startsWith('/api/user-exams/') && request.method === 'GET') {
        const examId = decodeURIComponent(path.slice('/api/user-exams/'.length)).trim();
        if (!examId) return jsonResp(request, { ok: false, error: 'Thiếu mã đề.' }, 400);
        const row = await env.DB.prepare(`SELECT * FROM user_exams WHERE id = ?`).bind(examId).first();
        if (!row) return jsonResp(request, { ok: false, error: 'Không tìm thấy đề này.' }, 404);
        let questions = [];
        try { questions = JSON.parse(row.questions_json || '[]'); } catch {}
        return jsonResp(request, {
          ok: true,
          exam: {
            id: row.id,
            title: row.title,
            subject: row.subject,
            authorName: row.author_name,
            timeLimit: row.time_limit || 50,
            solveAnswers: !!row.solve_answers,
            createdAt: row.created_at,
            questions
          }
        });
      }

      if (path === '/api/user-exams' && request.method === 'POST') {
        await env.DB.prepare(`CREATE TABLE IF NOT EXISTS user_exams (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          subject TEXT NOT NULL,
          author_name TEXT NOT NULL,
          time_limit INTEGER NOT NULL DEFAULT 50,
          solve_answers INTEGER NOT NULL DEFAULT 1,
          q_count INTEGER NOT NULL DEFAULT 0,
          mcq_count INTEGER NOT NULL DEFAULT 0,
          tf_count INTEGER NOT NULL DEFAULT 0,
          short_count INTEGER NOT NULL DEFAULT 0,
          questions_json TEXT NOT NULL,
          created_at INTEGER NOT NULL
        )`).run();
        const body = await request.json().catch(() => ({}));
        const id = String(body.id || `uex_${Date.now()}`).slice(0, 64);
        const title = String(body.title || 'Đề tự tạo NEXA').trim().slice(0, 140);
        const subject = String(body.subject || 'Tổng hợp').trim().slice(0, 48);
        const authed = await getAuthedUser(request, env);
        const authorName = String(authed?.user?.display_name || body.authorName || 'Thành viên NEXA').trim().slice(0, 40);
        const timeLimit = Math.max(10, Math.min(180, Number(body.timeLimit) || 50));
        const solveAnswers = body.solveAnswers !== false ? 1 : 0;
        const rawQs = Array.isArray(body.questions) ? body.questions.slice(0, 120) : [];
        if (!rawQs.length) return jsonResp(request, { ok: false, error: 'Đề không có câu hỏi.' }, 400);

        // Keep payload lean for D1 (< 650 KB)
        let qsJson = JSON.stringify(rawQs);
        if (qsJson.length > 650000) {
          const leanQs = rawQs.map(q => { const c = { ...q }; delete c.image; return c; });
          qsJson = JSON.stringify(leanQs);
        }
        const mcqC = rawQs.filter(q => q.qType === 'mcq').length;
        const tfC = rawQs.filter(q => q.qType === 'tf').length;
        const shC = rawQs.filter(q => q.qType === 'short').length;
        const createdAt = Number(body.createdAt) || Date.now();

        await env.DB.prepare(
          `INSERT INTO user_exams (id, title, subject, author_name, time_limit, solve_answers, q_count, mcq_count, tf_count, short_count, questions_json, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(id) DO UPDATE SET title=excluded.title, subject=excluded.subject, time_limit=excluded.time_limit, questions_json=excluded.questions_json`
        ).bind(id, title, subject, authorName, timeLimit, solveAnswers, rawQs.length, mcqC, tfC, shC, qsJson, createdAt).run();

        return jsonResp(request, { ok: true, id, title, qCount: rawQs.length });
      }

      // ==================== USER BUG REPORTS & ADMIN PATCH QUEUE ====================
      const ensureBugTable = async () => {
        await env.DB.prepare(`CREATE TABLE IF NOT EXISTS bug_reports (
          id TEXT PRIMARY KEY,
          category TEXT NOT NULL,
          message TEXT NOT NULL,
          page_context TEXT DEFAULT '',
          reporter TEXT DEFAULT 'Khách',
          device_info TEXT DEFAULT '',
          status TEXT DEFAULT 'open',
          admin_note TEXT DEFAULT '',
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL
        )`).run();
      };

      const isAdminAuthorized = () => {
        const expected = (env.ADMIN_KEY || 'nexa-admin-2027').trim();
        const provided = (request.headers.get('X-Admin-Key') || '').trim();
        return !!provided && provided === expected;
      };

      if (path === '/api/bug-reports' && request.method === 'POST') {
        await ensureBugTable();
        const body = await request.json().catch(() => ({}));
        const category = String(body.category || 'Lỗi chung').trim().slice(0, 60);
        const message = String(body.message || '').trim().slice(0, 2000);
        if (message.length < 4) {
          return jsonResp(request, { ok: false, error: 'Vui lòng mô tả lỗi tối thiểu 4 ký tự nhé!' }, 400);
        }
        const pageContext = String(body.pageContext || '').trim().slice(0, 240);
        const authed = await getAuthedUser(request, env);
        const reporter = String(authed?.user?.display_name || body.reporter || 'Khách').trim().slice(0, 60);
        const deviceInfo = String(body.deviceInfo || '').trim().slice(0, 180);
        const id = `bug_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const now = Date.now();

        await env.DB.prepare(
          `INSERT INTO bug_reports (id, category, message, page_context, reporter, device_info, status, admin_note, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 'open', '', ?, ?)`
        ).bind(id, category, message, pageContext, reporter, deviceInfo, now, now).run();

        return jsonResp(request, { ok: true, id, createdAt: now });
      }

      if (path === '/api/admin/bug-reports' && request.method === 'GET') {
        if (!isAdminAuthorized()) {
          return jsonResp(request, { ok: false, error: 'Sai mã quản trị Admin!' }, 403);
        }
        await ensureBugTable();
        const { results } = await env.DB.prepare(
          'SELECT id, category, message, page_context, reporter, device_info, status, admin_note, created_at, updated_at FROM bug_reports ORDER BY created_at DESC LIMIT 200'
        ).all();
        const list = (results || []).map(r => ({
          id: r.id,
          category: r.category,
          message: r.message,
          pageContext: r.page_context || '',
          reporter: r.reporter || 'Khách',
          deviceInfo: r.device_info || '',
          status: r.status || 'open',
          adminNote: r.admin_note || '',
          createdAt: r.created_at,
          updatedAt: r.updated_at
        }));
        const counts = {
          total: list.length,
          open: list.filter(x => x.status === 'open').length,
          in_progress: list.filter(x => x.status === 'in_progress').length,
          fixed: list.filter(x => x.status === 'fixed').length
        };
        return jsonResp(request, { ok: true, counts, reports: list });
      }

      if (path.startsWith('/api/admin/bug-reports/') && request.method === 'PATCH') {
        if (!isAdminAuthorized()) {
          return jsonResp(request, { ok: false, error: 'Sai mã quản trị Admin!' }, 403);
        }
        await ensureBugTable();
        const id = decodeURIComponent(path.slice('/api/admin/bug-reports/'.length));
        const body = await request.json().catch(() => ({}));
        const allowed = ['open', 'in_progress', 'fixed'];
        const status = allowed.includes(body.status) ? body.status : 'open';
        const adminNote = String(body.adminNote ?? '').trim().slice(0, 500);
        await env.DB.prepare(
          'UPDATE bug_reports SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?'
        ).bind(status, adminNote, Date.now(), id).run();
        return jsonResp(request, { ok: true, id, status });
      }

      if (path.startsWith('/api/admin/bug-reports/') && request.method === 'DELETE') {
        if (!isAdminAuthorized()) {
          return jsonResp(request, { ok: false, error: 'Sai mã quản trị Admin!' }, 403);
        }
        await ensureBugTable();
        const id = decodeURIComponent(path.slice('/api/admin/bug-reports/'.length));
        await env.DB.prepare('DELETE FROM bug_reports WHERE id = ?').bind(id).run();
        return jsonResp(request, { ok: true, id });
      }

      return jsonResp(request, { ok: false, error: 'Not Found' }, 404);
    } catch (err) {
      return jsonResp(request, { ok: false, error: 'Lỗi máy chủ: ' + (err?.message || String(err)) }, 500);
    }
  },

  // ==================== CRON TRIGGER (EVERY 15 MIN): 3-STAGE UNHINGED REMINDERS ====================
  async scheduled(event, env, ctx) {
    const rowsRes = await env.DB.prepare('SELECT * FROM push_subs WHERE enabled = 1 LIMIT 500').all();
    const subs = rowsRes.results || [];
    for (const sub of subs) {
      try {
        const { dateStr, totalMin } = localDateAndMin(sub.tz_offset);
        if (sub.last_studied_date === dateStr) continue; // Đã học hôm nay → tự động im lặng!

        const [rh, rm] = String(sub.remind_time || '20:30').split(':').map(Number);
        const s2Min = (Number.isFinite(rh) ? rh : 20) * 60 + (Number.isFinite(rm) ? rm : 30);

        // Parse sent slots for today
        let sentObj = { d: dateStr, slots: [] };
        try {
          const parsed = JSON.parse(sub.sent_slots || '{}');
          if (parsed && parsed.d === dateStr && Array.isArray(parsed.slots)) sentObj = parsed;
        } catch {}

        // 3 escalating stages: 16:00 (s16) -> remind_time e.g. 20:30 (s20) -> 22:45 (s22)
        let targetSlot = null;
        if (totalMin >= 22 * 60 + 45 && !sentObj.slots.includes('s22')) {
          targetSlot = 's22';
        } else if (totalMin >= s2Min && totalMin < 22 * 60 + 45 && !sentObj.slots.includes('s20')) {
          targetSlot = 's20';
        } else if (totalMin >= 16 * 60 && totalMin < s2Min && !sentObj.slots.includes('s16')) {
          targetSlot = 's16';
        }
        if (!targetSlot) continue;

        const bank = PUSH_SLOTS[targetSlot];
        const res = await sendWebPush(sub, {
          title: pickRand(bank.titles),
          body: pickRand(bank.bodies),
          tag: `d4c-${dateStr}-${targetSlot}`,
          url: './?streak_save=1'
        }, env);

        if (res.status === 404 || res.status === 410) {
          await env.DB.prepare('DELETE FROM push_subs WHERE endpoint = ?').bind(sub.endpoint).run();
        } else if (res.ok) {
          sentObj.slots.push(targetSlot);
          await env.DB.prepare('UPDATE push_subs SET sent_slots = ?, updated_at = ? WHERE endpoint = ?')
            .bind(JSON.stringify(sentObj), Date.now(), sub.endpoint).run();
        }
      } catch {}
    }
  }
};
