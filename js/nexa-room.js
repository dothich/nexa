// ==================== NEXA LIVE QUIZ ROOM (4-CHAR REALTIME GROUP EXAM • WEBSOCKET + POLLING) ====================
window.NexaRoom = (function () {
  const API_BASE = 'https://onthi12-api.phong-xac-suat-online.workers.dev';
  const PROD_URL = 'https://dothich.github.io/nexa/';
  const SUBJECTS = [
    { key: 'toan', name: 'Toán học 12' },
    { key: 'vat-li', name: 'Vật lí 12' },
    { key: 'hoa', name: 'Hóa học 12' },
    { key: 'anh', name: 'Tiếng Anh 12' }
  ];

  let modalTab = 'join'; // 'join' | 'create'
  let createSub = 'toan';
  let createCount = 12;
  let createTime = 15;
  let createSource = 'quick'; // 'quick' | 'community'
  let communityList = [];
  let selectedCommId = '';
  let loadingComm = false;
  let busy = false;
  let errorMsg = '';

  // Active live room session state
  let roomState = null;       // serialized room from server
  let roomCode = '';
  let participantId = '';
  let isHost = false;
  let launchedExam = false;
  let ws = null;
  let pollTimer = null;
  let pingTimer = null;
  let drawerOpen = false;
  let lastProgressAt = 0;

  const ic = (name, sz = 15) => (window.nxIcon ? window.nxIcon(name, sz) : '');
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  function getDefaultPlayerName() {
    if (window.DuoCloud && DuoCloud.isLoggedIn && DuoCloud.isLoggedIn()) {
      return DuoCloud.getUser()?.displayName || 'HenryTheNormie';
    }
    if (window.DuoState && DuoState.get) {
      return DuoState.get().displayName || 'HenryTheNormie';
    }
    return 'HenryTheNormie';
  }

  function ensureModal() {
    let m = document.getElementById('nexaRoomModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'nexaRoomModal';
    m.className = 'modal-backdrop hidden';
    m.innerHTML = `
      <div class="modal-box" style="max-width:600px;max-height:92vh;display:flex;flex-direction:column;">
        <div class="modal-head">
          <h3 style="display:flex;align-items:center;gap:8px;font-size:16px;font-weight:800;">
            ${ic('swords', 17)} Phòng Thi Nhóm Realtime (4 ký tự)
          </h3>
          <button type="button" class="modal-close" onclick="NexaRoom.closeModal()">✕</button>
        </div>
        <div class="modal-body" id="nexaRoomBody" style="overflow-y:auto;"></div>
      </div>`;
    m.addEventListener('click', e => { if (e.target === m) closeModal(); });
    document.body.appendChild(m);
    return m;
  }

  function ensureLiveHud() {
    let hud = document.getElementById('nexaLiveRoomHud');
    if (hud) return hud;
    const quizView = document.getElementById('quizView');
    if (!quizView) return null;
    hud = document.createElement('div');
    hud.id = 'nexaLiveRoomHud';
    hud.className = 'nx-room-hud hidden';
    const nav = quizView.querySelector('.exam-room-nav');
    if (nav && nav.parentNode) nav.parentNode.insertBefore(hud, nav.nextSibling);
    else quizView.prepend(hud);
    return hud;
  }

  function open(tab = 'join', prefillCode = '') {
    if (window.DuoSound) window.DuoSound.pop();
    errorMsg = '';
    if (!roomCode) {
      modalTab = tab === 'create' ? 'create' : 'join';
    }
    const m = ensureModal();
    m.classList.remove('hidden');
    renderModal(prefillCode);
    if (modalTab === 'create' && createSource === 'community' && !communityList.length) {
      loadCommunityList();
    }
  }

  function closeModal() {
    document.getElementById('nexaRoomModal')?.classList.add('hidden');
  }

  function setTab(t) {
    modalTab = t;
    errorMsg = '';
    if (window.DuoSound) window.DuoSound.pop();
    if (t === 'create' && createSource === 'community' && !communityList.length) loadCommunityList();
    renderModal();
  }

  function setCreateOpt(k, v) {
    if (k === 'sub') createSub = v;
    else if (k === 'count') createCount = Number(v);
    else if (k === 'time') createTime = Number(v);
    else if (k === 'source') {
      createSource = v;
      if (v === 'community' && !communityList.length) loadCommunityList();
    } else if (k === 'commId') selectedCommId = v;
    renderModal();
  }

  async function loadCommunityList() {
    if (loadingComm || !window.DuoScanner?.fetchCommunityExams) return;
    loadingComm = true;
    renderModal();
    try {
      communityList = await DuoScanner.fetchCommunityExams();
      if (communityList.length && !selectedCommId) selectedCommId = communityList[0].id;
    } catch {}
    loadingComm = false;
    renderModal();
  }

  function shuffleArr(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  async function buildQuickExam(subKey, count, timeLimit) {
    const catalog = window.DuoPaths?.getLessonCatalog ? DuoPaths.getLessonCatalog(subKey) : [];
    const mcqLessons = catalog.filter(c => c.qType !== 'tf');
    if (!mcqLessons.length) throw new Error('Không tìm thấy ngân hàng câu hỏi cho môn này.');
    const loaded = await Promise.all(mcqLessons.map(c => c.loader()));
    const pool = [];
    const seen = new Set();
    loaded.forEach(qs => {
      for (const q of (qs || [])) {
        if (q.qType !== 'mcq') continue;
        const k = String(q.question || '').slice(0, 75);
        if (seen.has(k)) continue;
        seen.add(k);
        pool.push(q);
      }
    });
    const picked = shuffleArr(pool).slice(0, Math.max(5, Math.min(30, count))).map((q, i) => ({
      ...q,
      uid: `rmq_${i + 1}`,
      num: i + 1,
      partLabel: 'Phần I: Trắc nghiệm'
    }));
    const subMeta = SUBJECTS.find(s => s.key === subKey) || SUBJECTS[0];
    return {
      id: `room_quick_${subKey}_${Date.now()}`,
      title: `Đấu nhanh ${subMeta.name} (${picked.length} câu • ${timeLimit}p)`,
      subject: subMeta.name,
      timeLimit,
      solveAnswers: true,
      questions: picked
    };
  }

  async function createFromForm() {
    if (busy) return;
    const nameInp = document.getElementById('nxRoomHostName');
    const hostName = (nameInp?.value || getDefaultPlayerName()).trim() || 'Chủ phòng';
    busy = true;
    errorMsg = '';
    renderModal();
    try {
      let examObj = null;
      if (createSource === 'community') {
        if (!selectedCommId) throw new Error('Hãy chọn 1 đề trong danh sách Đề cộng đồng!');
        const resp = await fetch(`${API_BASE}/api/user-exams/${encodeURIComponent(selectedCommId)}`);
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok || !data.exam) throw new Error('Không tải được dữ liệu đề cộng đồng.');
        examObj = {
          id: data.exam.id,
          title: data.exam.title,
          subject: data.exam.subject,
          timeLimit: data.exam.timeLimit || 30,
          solveAnswers: true,
          questions: (data.exam.questions || []).slice(0, 50)
        };
      } else {
        examObj = await buildQuickExam(createSub, createCount, createTime);
      }
      await createWithExam(examObj, hostName);
    } catch (err) {
      busy = false;
      errorMsg = err?.message || 'Không tạo được phòng thi.';
      renderModal();
    }
  }

  async function createWithExam(examObj, customHostName) {
    if (!examObj || !Array.isArray(examObj.questions) || !examObj.questions.length) {
      if (window.showToast) window.showToast('Đề này chưa có câu hỏi để mở phòng thi nhóm.');
      return;
    }
    const hostName = (customHostName || getDefaultPlayerName()).trim() || 'Chủ phòng';
    busy = true;
    errorMsg = '';
    const m = ensureModal();
    m.classList.remove('hidden');
    renderModal();

    try {
      const resp = await fetch(`${API_BASE}/api/rooms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostName, exam: examObj })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok || !data.room) throw new Error(data.error || `HTTP ${resp.status}`);
      roomCode = data.code;
      participantId = data.participantId;
      isHost = true;
      launchedExam = false;
      roomState = data.room;
      busy = false;
      connectLiveChannel();
      renderModal();
      if (window.DuoSound) window.DuoSound.correct(1);
    } catch (err) {
      busy = false;
      errorMsg = err?.message || 'Lỗi kết nối khi tạo phòng thi.';
      renderModal();
    }
  }

  async function joinFromForm() {
    if (busy) return;
    const codeInp = document.getElementById('nxRoomJoinCode');
    const nameInp = document.getElementById('nxRoomJoinName');
    const code = String(codeInp?.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    const name = (nameInp?.value || getDefaultPlayerName()).trim() || 'Học sinh NEXA';
    if (code.length < 4) {
      errorMsg = 'Vui lòng nhập đủ mã phòng gồm 4 ký tự (VD: 7K9P).';
      renderModal();
      return;
    }
    busy = true;
    errorMsg = '';
    renderModal();
    try {
      const resp = await fetch(`${API_BASE}/api/rooms/${encodeURIComponent(code)}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok || !data.room) throw new Error(data.error || 'Không tìm thấy phòng thi với mã này.');
      roomCode = data.room.code;
      participantId = data.participantId;
      isHost = data.room.hostId === participantId;
      launchedExam = false;
      roomState = data.room;
      busy = false;
      connectLiveChannel();
      if (roomState.status === 'running') {
        enterExamRoomFromState();
      } else {
        renderModal();
      }
      if (window.DuoSound) window.DuoSound.correct(1);
    } catch (err) {
      busy = false;
      errorMsg = err?.message || 'Không vào được phòng thi.';
      renderModal();
    }
  }

  async function startMatch() {
    if (!roomCode || !isHost || busy) return;
    busy = true;
    errorMsg = '';
    renderModal();
    try {
      const resp = await fetch(`${API_BASE}/api/rooms/${encodeURIComponent(roomCode)}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participantId })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) throw new Error(data.error || 'Không thể bắt đầu phòng thi.');
      busy = false;
      applyIncomingState(data.room, true);
    } catch (err) {
      busy = false;
      errorMsg = err?.message || 'Lỗi khi bắt đầu phòng thi.';
      renderModal();
    }
  }

  async function resetMatch() {
    if (!roomCode || !isHost || busy) return;
    busy = true;
    try {
      const resp = await fetch(`${API_BASE}/api/rooms/${encodeURIComponent(roomCode)}/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participantId })
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data.ok) {
        launchedExam = false;
        applyIncomingState(data.room, false);
        open();
      }
    } catch {}
    busy = false;
  }

  function disconnectLiveChannel() {
    if (ws) { try { ws.close(); } catch {} ws = null; }
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
    if (pingTimer) { clearInterval(pingTimer); pingTimer = null; }
  }

  function leaveRoom() {
    disconnectLiveChannel();
    roomCode = '';
    participantId = '';
    isHost = false;
    roomState = null;
    launchedExam = false;
    drawerOpen = false;
    errorMsg = '';
    document.getElementById('nexaLiveRoomHud')?.classList.add('hidden');
    renderModal();
  }

  function connectLiveChannel() {
    disconnectLiveChannel();
    if (!roomCode) return;

    // 1. WebSocket realtime (< 100ms)
    try {
      const wsUrl = API_BASE.replace(/^https:/, 'wss:').replace(/^http:/, 'ws:') + `/api/rooms/${encodeURIComponent(roomCode)}/ws`;
      ws = new WebSocket(wsUrl);
      ws.onmessage = evt => {
        try {
          const msg = JSON.parse(String(evt.data || '{}'));
          if (msg.room && (msg.type === 'room_state' || msg.type === 'room_started')) {
            applyIncomingState(msg.room, msg.type === 'room_started');
          }
        } catch {}
      };
      ws.onopen = () => {
        pingTimer = setInterval(() => {
          try { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'ping' })); } catch {}
        }, 25000);
      };
    } catch {}

    // 2. HTTP polling dự phòng mỗi 2.5s (đảm bảo luôn đồng bộ ngay cả sau mạng trường/4G chặn WS)
    pollTimer = setInterval(async () => {
      if (!roomCode) return;
      try {
        const resp = await fetch(`${API_BASE}/api/rooms/${encodeURIComponent(roomCode)}`);
        const data = await resp.json().catch(() => ({}));
        if (resp.ok && data.ok && data.room) {
          applyIncomingState(data.room, false);
        }
      } catch {}
    }, 2500);
  }

  function applyIncomingState(incoming, forceStart) {
    if (!incoming) return;
    // Giữ nguyên bộ câu hỏi đã tải lần đầu (vì broadcast lite chỉ gửi metadata đề cho nhẹ băng thông)
    const prevQs = roomState?.exam?.questions || null;
    roomState = {
      ...incoming,
      exam: {
        ...(incoming.exam || {}),
        questions: incoming.exam?.questions || prevQs || []
      }
    };
    if (launchedExam && roomState.status === 'lobby') {
      // Chủ phòng vừa bấm "Tạo vòng mới" -> tự đưa tất cả thí sinh quay về Sảnh chờ!
      launchedExam = false;
      drawerOpen = false;
      document.getElementById('nexaLiveRoomHud')?.classList.add('hidden');
      const m = ensureModal();
      m.classList.remove('hidden');
      renderModal();
      if (window.showToast) window.showToast(`Chủ phòng đã mở vòng thi mới cho phòng ${roomCode}!`);
      return;
    }
    if ((forceStart || roomState.status === 'running') && !launchedExam && roomState.exam.questions.length) {
      enterExamRoomFromState();
    } else {
      renderModal();
      renderLiveHud();
    }
  }

  function enterExamRoomFromState() {
    if (!roomState || !roomState.exam || !roomState.exam.questions.length) return;
    launchedExam = true;
    closeModal();
    const elapsedSec = (roomState.startedAt && roomState.serverNow)
      ? Math.max(0, Math.floor((roomState.serverNow - roomState.startedAt) / 1000))
      : 0;
    if (window.launchInteractiveQuiz) {
      window.launchInteractiveQuiz({
        ...roomState.exam,
        id: `room_${roomCode}_${roomState.startedAt || 'live'}`,
        isLiveRoom: true,
        roomCode,
        initialElapsedSec: elapsedSec
      });
    }
    renderLiveHud();
    if (window.showToast) window.showToast(`Phòng thi ${roomCode} đã bắt đầu! Chúc bạn đạt Top 1!`);
  }

  function onExamExit() {
    if (!roomCode) return;
    leaveRoom();
  }

  async function reportProgress(stats) {
    if (!roomCode || !participantId || !launchedExam) return;
    const now = Date.now();
    if (!stats.finished && now - lastProgressAt < 400) return;
    lastProgressAt = now;
    try {
      const resp = await fetch(`${API_BASE}/api/rooms/${encodeURIComponent(roomCode)}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          participantId,
          answeredCount: stats.answeredCount || 0,
          correctCount: stats.correctCount || 0,
          score: stats.score || 0,
          currentIdx: stats.currentIdx || 0,
          finished: !!stats.finished,
          elapsedSec: stats.elapsedSec || 0
        })
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data.ok && data.room) {
        applyIncomingState(data.room, false);
      }
      if (stats.finished) {
        drawerOpen = true;
        renderLiveHud();
        openLeaderboardModal();
      }
    } catch {}
  }

  function toggleDrawer() {
    drawerOpen = !drawerOpen;
    renderLiveHud();
  }

  function renderLiveHud() {
    const hud = ensureLiveHud();
    if (!hud) return;
    if (!roomCode || !roomState || !launchedExam) {
      hud.classList.add('hidden');
      return;
    }
    hud.classList.remove('hidden');
    const parts = roomState.participants || [];
    const totalQ = roomState.exam?.qCount || roomState.exam?.questions?.length || 1;
    const myIdx = parts.findIndex(p => p.id === participantId);
    const myRank = myIdx >= 0 ? myIdx + 1 : 1;
    const doneCount = parts.filter(p => p.finished).length;

    hud.innerHTML = `
      <div class="nx-room-hud-bar">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span class="nx-room-code-pill">PHÒNG ${esc(roomCode)}</span>
          <span style="font-size:12.5px;font-weight:800;color:var(--text-strong);">
            Hạng hiện tại: <b style="color:var(--nx-primary);">#${myRank} / ${parts.length}</b>
          </span>
          <span style="font-size:12px;color:var(--text-muted);font-weight:700;">
            ${doneCount}/${parts.length} đã nộp
          </span>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" class="duo-btn duo-btn-blue duo-btn-sm" onclick="NexaRoom.toggleDrawer()">
            ${ic('trophy', 13)} ${drawerOpen ? 'Thu gọn BXH' : 'BXH trực tiếp'}
          </button>
          <button type="button" class="duo-btn duo-btn-ghost duo-btn-sm" onclick="NexaRoom.copyInviteLink()" title="Sao chép link mời bạn bè">
            ${ic('link', 13)} Mời thêm
          </button>
        </div>
      </div>
      ${drawerOpen ? `
        <div class="nx-room-hud-drawer">
          ${parts.map((p, idx) => {
            const pct = Math.min(100, Math.round(((p.answeredCount || 0) / Math.max(1, totalQ)) * 100));
            const isMe = p.id === participantId;
            return `
              <div class="nx-room-lb-row ${isMe ? 'me' : ''}">
                <span class="nx-room-rank">#${idx + 1}</span>
                <div style="min-width:0;flex:1;">
                  <div style="display:flex;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:800;">
                    <span style="color:var(--text-strong);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(p.name)}${isMe ? ' (Bạn)' : ''}${p.isHost ? ' · Chủ phòng' : ''}</span>
                    <span style="color:var(--nx-primary);white-space:nowrap;">${p.finished ? `${p.score}đ (${p.elapsedSec}s)` : `${p.answeredCount}/${totalQ} câu`}</span>
                  </div>
                  <div class="quest-bar" style="height:5px;margin-top:4px;"><div class="quest-bar-fill" style="width:${pct}%;background:${p.finished ? '#10b981' : 'var(--nx-primary)'};"></div></div>
                </div>
              </div>`;
          }).join('')}
        </div>` : ''}`;
  }

  function openLeaderboardModal() {
    if (!roomCode || !roomState) return;
    const m = ensureModal();
    m.classList.remove('hidden');
    renderModal();
  }

  function copyCode() {
    if (!roomCode) return;
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    if (window.showToast) window.showToast(`Đã sao chép mã phòng: ${roomCode}`);
  }

  function copyInviteLink() {
    if (!roomCode) return;
    const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    const base = isLocal ? PROD_URL : `${location.origin}${location.pathname}`;
    const link = `${base}?room=${roomCode}`;
    navigator.clipboard?.writeText(link).catch(() => {});
    if (window.showToast) window.showToast(`Đã sao chép link mời phòng ${roomCode} — gửi Zalo cho bạn bè ngay!`);
  }

  function renderModal(prefillCode = '') {
    const body = document.getElementById('nexaRoomBody');
    if (!body) return;

    // CASE 1: Đang trong 1 phòng (Lobby hoặc Đang thi / BXH cuối trận)
    if (roomCode && roomState) {
      const parts = roomState.participants || [];
      const totalQ = roomState.exam?.qCount || roomState.exam?.questions?.length || 0;
      const isLobby = roomState.status === 'lobby';

      body.innerHTML = `
        <div style="display:grid;gap:14px;">
          <div class="nx-room-banner">
            <div style="font-size:11px;font-weight:800;text-transform:uppercase;color:var(--text-muted);letter-spacing:.06em;">MÃ PHÒNG THI NHÓM</div>
            <div class="nx-room-big-code">${esc(roomCode)}</div>
            <div style="font-size:13px;font-weight:700;color:var(--text-strong);margin-top:4px;">${esc(roomState.exam?.title || '')}</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">
              ${esc(roomState.exam?.subject || '')} • ${totalQ} câu • ${roomState.exam?.timeLimit || 15} phút • ${parts.length} thí sinh
            </div>
            <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px;">
              <button type="button" class="duo-btn duo-btn-ghost duo-btn-sm" onclick="NexaRoom.copyCode()">Sao chép mã</button>
              <button type="button" class="duo-btn duo-btn-blue duo-btn-sm" onclick="NexaRoom.copyInviteLink()">${ic('link', 13)} Sao chép link mời Zalo</button>
            </div>
          </div>

          ${errorMsg ? `<div class="nx-guide-trap">${esc(errorMsg)}</div>` : ''}

          <div>
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:7px;">
              <span style="font-size:12.5px;font-weight:800;color:var(--text-strong);">
                ${isLobby ? `Danh sách thí sinh trong phòng (${parts.length})` : `Bảng xếp hạng Realtime (${parts.length} thí sinh)`}
              </span>
              <span class="nx-m-pill ${isLobby ? 'mid' : 'mastered'}">${isLobby ? 'Đang chờ bắt đầu' : (roomState.status === 'finished' ? 'Đã kết thúc' : 'Đang thi trực tiếp')}</span>
            </div>
            <div style="display:grid;gap:6px;max-height:240px;overflow-y:auto;">
              ${parts.map((p, idx) => {
                const isMe = p.id === participantId;
                return `
                  <div class="nx-room-lb-row ${isMe ? 'me' : ''}">
                    <span class="nx-room-rank">#${idx + 1}</span>
                    <div style="min-width:0;flex:1;">
                      <div style="font-size:13px;font-weight:800;color:var(--text-strong);">
                        ${esc(p.name)}${isMe ? ' (Bạn)' : ''}${p.isHost ? ' · Chủ phòng' : ''}
                      </div>
                      <div style="font-size:11.5px;color:var(--text-muted);">
                        ${isLobby ? 'Đã sẵn sàng' : (p.finished ? `Hoàn thành · ${p.correctCount}/${totalQ} câu đúng · ${p.elapsedSec}s` : `Đang làm câu ${(p.currentIdx || 0) + 1}/${totalQ} (${p.answeredCount} đã chọn)`)}
                      </div>
                    </div>
                    ${!isLobby ? `<span class="nx-m-pill ${p.finished ? 'mastered' : 'mid'}">${p.score}đ</span>` : ''}
                  </div>`;
              }).join('')}
            </div>
          </div>

          <div style="display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;padding-top:6px;border-top:1px solid var(--border);">
            <button type="button" class="duo-btn duo-btn-ghost duo-btn-sm" onclick="NexaRoom.leaveRoom()">Rời phòng</button>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${isLobby && isHost ? `<button type="button" class="duo-btn duo-btn-green duo-btn-sm" onclick="NexaRoom.startMatch()" ${busy ? 'disabled' : ''}>${busy ? 'Đang phát đề...' : 'Bắt đầu thi cùng nhau →'}</button>` : ''}
              ${isLobby && !isHost ? `<span style="font-size:12.5px;font-weight:700;color:var(--text-muted);align-self:center;">Chờ chủ phòng bấm Bắt đầu...</span>` : ''}
              ${!isLobby && isHost ? `<button type="button" class="duo-btn duo-btn-blue duo-btn-sm" onclick="NexaRoom.resetMatch()">Tạo vòng mới</button>` : ''}
              ${!isLobby && launchedExam ? `<button type="button" class="duo-btn duo-btn-green duo-btn-sm" onclick="NexaRoom.closeModal()">Quay lại bài thi</button>` : ''}
            </div>
          </div>
        </div>`;
      return;
    }

    // CASE 2: Chưa vào phòng -> Tab Vào phòng / Tạo phòng
    const defName = getDefaultPlayerName();
    const initCode = prefillCode || '';

    body.innerHTML = `
      <div style="display:grid;gap:14px;">
        <div style="display:flex;gap:6px;">
          <button type="button" class="duo-btn duo-btn-sm ${modalTab === 'join' ? 'duo-btn-green' : 'duo-btn-ghost'}" style="flex:1;" onclick="NexaRoom.setTab('join')">Vào phòng bằng mã 4 ký tự</button>
          <button type="button" class="duo-btn duo-btn-sm ${modalTab === 'create' ? 'duo-btn-green' : 'duo-btn-ghost'}" style="flex:1;" onclick="NexaRoom.setTab('create')">Tạo phòng thi mới</button>
        </div>

        ${errorMsg ? `<div class="nx-guide-trap">${esc(errorMsg)}</div>` : ''}

        ${modalTab === 'join' ? `
          <div style="display:grid;gap:12px;">
            <div>
              <label style="display:block;font-size:12px;font-weight:800;color:var(--text-muted);margin-bottom:5px;">Mã phòng (4 ký tự bạn bè gửi)</label>
              <input type="text" id="nxRoomJoinCode" maxlength="6" value="${esc(initCode)}" placeholder="VD: 7K9P" style="width:100%;padding:11px 14px;border-radius:8px;border:1px solid var(--border);background:var(--surface-soft);color:var(--text-strong);font-family:var(--font-head);font-size:22px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;text-align:center;" />
            </div>
            <div>
              <label style="display:block;font-size:12px;font-weight:800;color:var(--text-muted);margin-bottom:5px;">Tên hiển thị trên Bảng xếp hạng</label>
              <input type="text" id="nxRoomJoinName" maxlength="36" value="${esc(defName)}" placeholder="Nhập tên của bạn..." style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid var(--border);background:var(--surface-soft);color:var(--text-strong);font-size:14px;font-weight:700;" />
            </div>
            <button type="button" class="duo-btn duo-btn-green duo-btn-lg" style="width:100%;" onclick="NexaRoom.joinFromForm()" ${busy ? 'disabled' : ''}>
              ${busy ? 'Đang kết nối phòng...' : 'Vào phòng thi ngay →'}
            </button>
          </div>` : `
          <div style="display:grid;gap:12px;">
            <div>
              <label style="display:block;font-size:12px;font-weight:800;color:var(--text-muted);margin-bottom:5px;">Tên chủ phòng</label>
              <input type="text" id="nxRoomHostName" maxlength="36" value="${esc(defName)}" style="width:100%;padding:9px 12px;border-radius:8px;border:1px solid var(--border);background:var(--surface-soft);color:var(--text-strong);font-size:13.5px;font-weight:700;" />
            </div>

            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button type="button" class="subtab-btn ${createSource === 'quick' ? 'active' : ''}" onclick="NexaRoom.setCreateOpt('source','quick')">Đề bốc nhanh theo môn</button>
              <button type="button" class="subtab-btn ${createSource === 'community' ? 'active' : ''}" onclick="NexaRoom.setCreateOpt('source','community')">Đề Scan / Cộng đồng</button>
            </div>

            ${createSource === 'quick' ? `
              <div>
                <div style="font-size:12px;font-weight:800;color:var(--text-muted);margin-bottom:6px;">Chọn môn thi</div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${SUBJECTS.map(s => `<button type="button" class="subtab-btn ${createSub === s.key ? 'active' : ''}" onclick="NexaRoom.setCreateOpt('sub','${s.key}')">${s.name}</button>`).join('')}
                </div>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                <div>
                  <div style="font-size:12px;font-weight:800;color:var(--text-muted);margin-bottom:5px;">Số câu hỏi</div>
                  <div style="display:flex;gap:6px;">
                    ${[10, 12, 20].map(n => `<button type="button" class="subtab-btn ${createCount === n ? 'active' : ''}" onclick="NexaRoom.setCreateOpt('count',${n})">${n} câu</button>`).join('')}
                  </div>
                </div>
                <div>
                  <div style="font-size:12px;font-weight:800;color:var(--text-muted);margin-bottom:5px;">Thời gian</div>
                  <div style="display:flex;gap:6px;">
                    ${[10, 15, 25].map(t => `<button type="button" class="subtab-btn ${createTime === t ? 'active' : ''}" onclick="NexaRoom.setCreateOpt('time',${t})">${t}p</button>`).join('')}
                  </div>
                </div>
              </div>` : `
              <div>
                <div style="font-size:12px;font-weight:800;color:var(--text-muted);margin-bottom:6px;">Chọn đề từ Kho Đề Của Người Dùng</div>
                ${loadingComm ? `<div style="font-size:13px;color:var(--text-muted);padding:10px;">Đang tải danh sách đề...</div>` : `
                  <select class="filter-select" style="width:100%;" onchange="NexaRoom.setCreateOpt('commId',this.value)">
                    ${communityList.map(ex => `<option value="${esc(ex.id)}" ${ex.id === selectedCommId ? 'selected' : ''}>${esc(ex.title)} (${ex.subject} · ${ex.qCount || ex.questionCount || 0} câu${ex.verified ? ' · Đã chuẩn xác' : ''})</option>`).join('')}
                  </select>`}
              </div>`}

            <button type="button" class="duo-btn duo-btn-green duo-btn-lg" style="width:100%;" onclick="NexaRoom.createFromForm()" ${busy ? 'disabled' : ''}>
              ${busy ? 'Đang khởi tạo phòng...' : 'Tạo phòng & Lấy mã 4 ký tự →'}
            </button>
          </div>`}
      </div>`;
  }

  // Tự động mở form nhập tên & vào phòng khi mở link chia sẻ ?room=XXXX
  function checkInviteUrl() {
    try {
      const p = new URLSearchParams(location.search);
      const code = (p.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
      if (code.length >= 4) {
        setTimeout(() => open('join', code), 450);
      }
    } catch {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkInviteUrl);
  } else {
    checkInviteUrl();
  }

  return {
    open,
    closeModal,
    setTab,
    setCreateOpt,
    createFromForm,
    createWithExam,
    joinFromForm,
    startMatch,
    resetMatch,
    leaveRoom,
    onExamExit,
    reportProgress,
    toggleDrawer,
    openLeaderboardModal,
    copyCode,
    copyInviteLink,
    isActive: () => !!(roomCode && launchedExam)
  };
})();
