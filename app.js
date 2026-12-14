// ==================== NEXA — NEXT-GEN ACADEMY APP LOGIC ====================
const LETTERS = ['A', 'B', 'C', 'D'];
const TF_LETTERS = ['a', 'b', 'c', 'd'];

const SUBJECT_META = {
  toan:    { key: 'toan',    folder: 'math',      name: 'Toán học 12',   short: 'Toán 12',  icon: '📐', color: '#4F46E5', examType: 'math-moet',      defaultTl: 90, formulaLabel: 'Sổ tay Công thức', matrixDesc: 'GDPT 2018 (12 TN • 4 Đ/S • 6 TLN • 90p) & CT cũ 2006 (50 TN)' },
  'vat-li':{ key: 'vat-li',  folder: 'physics',   name: 'Vật lí 12',     short: 'Vật lí 12',icon: '⚡', color: '#F59E0B', examType: 'physics-moet',   defaultTl: 50, formulaLabel: 'Sổ tay Công thức', matrixDesc: 'GDPT 2018 (18 TN • 4 Đ/S • 6 TLN • 50p) & 192 câu Lý thuyết' },
  hoa:     { key: 'hoa',     folder: 'chemistry', name: 'Hóa học 12',    short: 'Hóa 12',   icon: '🧪', color: '#10B981', examType: 'chemistry-moet', defaultTl: 50, formulaLabel: 'Sổ tay Công thức', matrixDesc: 'GDPT 2018 (18 TN • 4 Đ/S • 6 TLN • 50p) & Lý thuyết 6 chương' },
  anh:     { key: 'anh',     folder: 'english',   name: 'Tiếng Anh 12',  short: 'Anh 12',   icon: '🇬🇧', color: '#8B5CF6', examType: 'english-moet',   defaultTl: 50, formulaLabel: 'Sổ tay Ngữ pháp',  matrixDesc: 'GDPT 2018 (40 TN Đọc điền • Sắp xếp • Đọc hiểu • 50p) & Từ vựng' },
  dgnl:    { key: 'dgnl',    folder: 'dgnl',      name: 'Đánh giá năng lực', short: 'ĐGNL', icon: '🧠', color: '#0EA5E9', examType: 'dgnl-mock',      defaultTl: 30, formulaLabel: 'Chiến thuật ĐGNL', matrixDesc: 'Chuẩn ĐHQG Hà Nội (HSA) & ĐHQG TP.HCM (V-ACT): Định lượng • Logic • Định tính' }
};
const SUBJECT_KEYS = ['toan', 'vat-li', 'hoa', 'anh', 'dgnl'];
const BANK_SUBJECT_KEYS = ['toan', 'vat-li', 'hoa', 'anh'];

function getCatalog(subKey) {
  if (subKey === 'vat-li') return window.PHYSICS_EXAMS_INDEX || [];
  if (subKey === 'hoa') return window.CHEMISTRY_EXAMS_INDEX || [];
  if (subKey === 'anh') return window.ENGLISH_EXAMS_INDEX || [];
  if (subKey === 'dgnl') return [];
  return window.MATH_EXAMS_INDEX || [];
}
function getFormulas(subKey) {
  if (subKey === 'vat-li') return window.PHYSICS_FORMULAS || [];
  if (subKey === 'hoa') return window.CHEM_FORMULAS || [];
  if (subKey === 'anh') return window.ENGLISH_FORMULAS || [];
  if (subKey === 'dgnl') return window.DGNL_FORMULAS || [];
  return window.MATH_FORMULAS || [];
}
function getHubConfig(subKey = hubSubject) {
  const m = SUBJECT_META[subKey] || SUBJECT_META.toan;
  return { ...m, catalog: getCatalog(m.key), formulas: getFormulas(m.key) };
}

function pickRandom(arr, k) {
  const copy = [...(arr || [])];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, k);
}

function renderMathIn(el) {
  if (!el) return;
  if (typeof window.renderMathInElement === 'function') {
    window.renderMathInElement(el, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false
    });
  } else {
    setTimeout(() => renderMathIn(el), 150);
  }
}

function showToast(msg) {
  let el = document.getElementById('duoToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'duoToast';
    el.style.cssText = 'position:fixed;bottom:84px;left:50%;transform:translateX(-50%);background:#1E293B;color:#fff;padding:11px 20px;border-radius:14px;font-weight:800;font-size:13.5px;z-index:999;box-shadow:0 12px 30px rgba(0,0,0,.25);transition:opacity .25s;pointer-events:none;max-width:90vw;text-align:center;';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = '1';
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.style.opacity = '0'; }, 2400);
}

function spawnFloatText(text, x = window.innerWidth / 2, y = window.innerHeight * 0.45) {
  const el = document.createElement('div');
  el.className = 'xp-float';
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

let formulaFlashcardMode = false;
let flashcardIdx = 0;
let flashcardList = [];
let authModalMode = 'register'; // 'register' | 'login'
let leagueMode = 'friends';     // 'friends' | 'bots'
let leagueSort = 'weekly';      // 'weekly' | 'total' | 'lessons' | 'exams' | 'streak'
let dgnlSubTab = 'overview';    // 'overview' | 'exams' | 'vietnamese' | ...
let dgnlExamFilter = 'all';     // 'all' | 'vact' | 'hsa'
let deferredInstallPrompt = null;
let lastChallengePayload = null;
let lastExamChallengePayload = null;
const Store = {
  getHistory: () => JSON.parse(localStorage.getItem('ont12_history') || '[]'),
  addHistory(entry) {
    const h = this.getHistory();
    h.unshift({ ...entry, date: new Date().toISOString() });
    localStorage.setItem('ont12_history', JSON.stringify(h.slice(0, 150)));
    this.touchStreak();
  },
  getBest: id => localStorage.getItem(`ont12_best_${id}`),
  setBest(id, score) {
    const prev = parseFloat(this.getBest(id) || '-1');
    if (parseFloat(score) > prev) localStorage.setItem(`ont12_best_${id}`, String(score));
  },
  getBookmarks: () => JSON.parse(localStorage.getItem('ont12_bookmarks') || '{}'),
  toggleBookmark(id) {
    const b = this.getBookmarks();
    if (b[id]) delete b[id]; else b[id] = true;
    localStorage.setItem('ont12_bookmarks', JSON.stringify(b));
    return !!b[id];
  },
  getDoneMap: () => JSON.parse(localStorage.getItem('ont12_done') || '{}'),
  markDone(id, score) {
    const d = this.getDoneMap();
    d[id] = { score, at: Date.now() };
    localStorage.setItem('ont12_done', JSON.stringify(d));
    if (score !== undefined) this.setBest(id, score);
  },
  touchStreak() {
    const today = new Date().toISOString().slice(0, 10);
    const data = JSON.parse(localStorage.getItem('ont12_streak') || '{"days":0,"last":""}');
    if (data.last === today) return data.days;
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    const twoDaysAgo = new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10);
    if (data.last === yesterday) {
      data.days = data.days + 1;
    } else if (data.last === twoDaysAgo && window.DuoState && DuoState.get().freezes > 0) {
      // Auto-consume 1 Streak Freeze to protect streak for missed yesterday!
      const ds = DuoState.get();
      ds.freezes = Math.max(0, (ds.freezes || 0) - 1);
      ds.frozenDays = ds.frozenDays || {};
      ds.frozenDays[yesterday] = true;
      DuoState.save(ds);
      data.days = Math.max(1, data.days) + 1;
    } else {
      data.days = 1;
    }
    data.last = today;
    localStorage.setItem('ont12_streak', JSON.stringify(data));
    return data.days;
  },
  getStreak() {
    const data = JSON.parse(localStorage.getItem('ont12_streak') || '{"days":1,"last":""}');
    return Math.max(1, data.days || 1);
  }
};

// ==================== CONFETTI ====================
function launchConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const colors = ['#4F46E5', '#6366F1', '#F59E0B', '#10B981', '#8B5CF6', '#F43F5E'];
  const pieces = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: -20 - Math.random() * 140,
    w: 8 + Math.random() * 6,
    h: 5 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 4.5,
    vy: 3.2 + Math.random() * 4.8,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.22,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
  let frames = 0;
  function step() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (++frames < 130) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  requestAnimationFrame(step);
}

// ==================== CHEMISTRY POLYMER LESSONS ====================
const CHEM_LESSONS = [
  {
    id: 'b12', kicker: 'Bài 12', title: 'Đại cương về Polymer',
    meta: '80 câu 4 lựa chọn • 18 câu Đúng/Sai',
    exams: [
      { id: 'b12-quick', type: 'mixed', timeLimit: 15, title: 'Luyện Nhanh Bài 12 (12 TN + 2 Đ/S)', desc: 'Bốc ngẫu nhiên 12 câu Phần I + 2 câu Đúng/Sai lý thuyết.', getQuestions: () => [...pickRandom(window.QUIZ_DATA || [], 12).map(q => ({ ...q, qType: 'mcq', uid: 'm_' + q.id })), ...pickRandom(window.QUIZ_TF_DATA || [], 2).map(q => ({ ...q, qType: 'tf', uid: 't_' + q.id }))] },
      { id: 'b12-tf', type: 'tf', timeLimit: 25, title: 'Phần II — 18 câu Đúng/Sai Bài 12', desc: '72 ý lý thuyết kèm giải thích chi tiết.', getQuestions: () => (window.QUIZ_TF_DATA || []).map(q => ({ ...q, qType: 'tf', uid: 't_' + q.id })) },
      { id: 'b12-mcq', type: 'mcq', timeLimit: 45, title: 'Phần I — Trọn bộ 80 câu TN Bài 12', desc: '57 Nhận biết + 23 Thông hiểu đầy đủ hình công thức.', getQuestions: () => (window.QUIZ_DATA || []).map(q => ({ ...q, qType: 'mcq', uid: 'm_' + q.id })) },
      { id: 'b12-th', type: 'mcq', timeLimit: 20, title: 'Chuyên đề Thông hiểu Bài 12 (23 câu)', desc: 'Luyện chắc 23 câu suy luận monomer, cấu tạo mạch.', getQuestions: () => (window.QUIZ_DATA || []).filter(q => q.level === 'thong-hieu').map(q => ({ ...q, qType: 'mcq', uid: 'm_' + q.id })) }
    ]
  },
  {
    id: 'b13', kicker: 'Bài 13', title: 'Vật liệu Polymer',
    meta: '100 câu 4 lựa chọn • 28 câu Đúng/Sai',
    exams: [
      { id: 'b13-quick', type: 'mixed', timeLimit: 15, title: 'Luyện Nhanh Bài 13 (12 TN + 2 Đ/S)', desc: 'Chất dẻo, Tơ, Cao su, Composite, Keo dán.', getQuestions: () => [...pickRandom(window.QUIZ_B13_DATA || [], 12).map(q => ({ ...q, qType: 'mcq', uid: 'b13m_' + q.id })), ...pickRandom(window.QUIZ_B13_TF_DATA || [], 2).map(q => ({ ...q, qType: 'tf', uid: 'b13t_' + q.id }))] },
      { id: 'b13-tf', type: 'tf', timeLimit: 30, title: 'Phần II — 28 câu Đúng/Sai Bài 13', desc: '112 ý thuần lý thuyết, kèm giải thích chi tiết.', getQuestions: () => (window.QUIZ_B13_TF_DATA || []).map(q => ({ ...q, qType: 'tf', uid: 'b13t_' + q.id })) },
      { id: 'b13-mcq', type: 'mcq', timeLimit: 45, title: 'Phần I — Trọn bộ 100 câu TN Bài 13', desc: '75 Nhận biết + 25 Thông hiểu về vật liệu Polymer.', getQuestions: () => (window.QUIZ_B13_DATA || []).map(q => ({ ...q, qType: 'mcq', uid: 'b13m_' + q.id })) },
      { id: 'b13-th', type: 'mcq', timeLimit: 20, title: 'Chuyên đề Thông hiểu Bài 13 (25 câu)', desc: 'Luyện chắc 25 câu tính chất, ứng dụng và nhận định.', getQuestions: () => (window.QUIZ_B13_DATA || []).filter(q => q.level === 'thong-hieu').map(q => ({ ...q, qType: 'mcq', uid: 'b13m_' + q.id })) }
    ]
  }
];

// ==================== GLOBAL APP STATE ====================
let activeTab = 'learn'; // 'learn' | 'bank' | 'special' | 'quests' | 'league' | 'shop' | 'profile'
let activeCourse = localStorage.getItem('ont12_course') || 'vat-li';
if (!SUBJECT_META[activeCourse]) activeCourse = 'vat-li';
let hubSubject = activeCourse;
let specialSubTab = 'empire'; // 'empire' | 'phys-theory' | 'chem-polymer'
let activeFormulaModalSub = activeCourse;
let activeScreen = 'shell'; // 'shell' | 'lesson' | 'complete' | 'quiz'
let passageCollapsed = false;

const EXAM_CACHE = {};
const ATLAS_IMG_CACHE = {};

const hubState = {
  cat: 'lop-12', sub: 'gk1', search: '', chip: 'all',
  year: 'all', region: 'all', province: 'all',
  viewMode: localStorage.getItem('ont12_viewmode') || 'grid',
  page: 1, perPage: 24
};

const quizState = {
  exam: null, mode: 'practice', questions: [], currentIdx: 0,
  answers: {}, flags: {}, submitted: false, seconds: 0, limitSeconds: 90 * 60
};

const duoLesson = {
  active: false,
  nodeId: null,
  title: '',
  kicker: '',
  baseXp: 30,
  isHeartPractice: false,
  isMistakeDrill: false,
  isLegendary: false,
  legendaryWrongs: 0,
  subjectName: 'Lớp 12',
  pages: null,
  queue: [],
  wrongQueue: [],
  inReviewPhase: false,
  idx: 0,
  totalInitial: 0,
  answeredRightFirstTry: 0,
  answeredRightTotal: 0,
  totalChecks: 0,
  combo: 0,
  currentAnswer: null,
  checked: false
};

// ==================== ATLAS IMAGE PRELOAD & CROPPER ====================
function preloadAtlasPages(pages) {
  if (!Array.isArray(pages)) return;
  pages.forEach(src => {
    if (!ATLAS_IMG_CACHE[src]) {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
      ATLAS_IMG_CACHE[src] = img;
    }
  });
}

function renderCropSlicesInto(container, pages, crops) {
  if (!container || !Array.isArray(pages) || !Array.isArray(crops)) return;
  container.innerHTML = '';
  crops.forEach(sl => {
    const src = pages[sl.p];
    if (!src) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'q-crop-canvas';
    const loader = document.createElement('div');
    loader.className = 'q-crop-loading';
    loader.textContent = 'Đang tải đề bài sắc nét...';
    container.appendChild(loader);
    container.appendChild(canvas);

    const draw = img => {
      const nw = img.naturalWidth || img.width;
      const nh = img.naturalHeight || img.height;
      if (!nw || !nh) return;
      const sx = Math.max(0, Math.floor(sl.x0 * nw));
      const sy = Math.max(0, Math.floor(sl.y0 * nh));
      const sw = Math.max(10, Math.min(nw - sx, Math.ceil((sl.x1 - sl.x0) * nw)));
      const sh = Math.max(10, Math.min(nh - sy, Math.ceil((sl.y1 - sl.y0) * nh)));
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sw, sh);
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
      if (loader.parentNode) loader.remove();
    };

    let img = ATLAS_IMG_CACHE[src];
    if (!img) { img = new Image(); img.src = src; ATLAS_IMG_CACHE[src] = img; }
    if (img.complete && img.naturalWidth > 0) draw(img);
    else {
      img.addEventListener('load', () => draw(img), { once: true });
      img.addEventListener('error', () => { loader.textContent = 'Không tải được hình câu hỏi!'; }, { once: true });
    }
  });
}

async function fetchExamData(folder, examId) {
  const key = `${folder}/${examId}`;
  if (EXAM_CACHE[key]) return EXAM_CACHE[key];
  const resp = await fetch(`data/exams/${folder}/${examId}.json`);
  if (!resp.ok) throw new Error('HTTP ' + resp.status);
  const data = await resp.json();
  EXAM_CACHE[key] = data;
  if (data.pages) preloadAtlasPages(data.pages);
  return data;
}

function parseNumericToken(raw) {
  const s = String(raw ?? '').replace(/\$/g, '').trim();
  if (!s) return { str: '', num: NaN };
  // Bỏ tiền tố kiểu "x =", "V =", "Đáp án:" nếu có
  const stripped = s.replace(/^(?:đáp\s*(?:án|số)|kết\s*quả|[a-zA-Z]\s*=)\s*[:=≈]?\s*/i, '').trim();
  // Trích giá trị số thuần túy (bỏ toàn bộ đơn vị như "lít", "cm", "m/s", "kJ", "%", ...)
  const m = stripped.match(/^([+-]?\d+(?:[.,]\d+)?(?:\s*\/\s*[+-]?\d+(?:[.,]\d+)?)?)/);
  if (!m) {
    const clean = stripped.replace(/,/g, '.').replace(/\s+/g, '').toLowerCase();
    return { str: clean, num: NaN };
  }
  const tok = m[1].replace(/,/g, '.').replace(/\s+/g, '');
  if (tok.includes('/')) {
    const [a, b] = tok.split('/').map(Number);
    if (Number.isFinite(a) && Number.isFinite(b) && b !== 0) {
      return { str: tok, num: a / b };
    }
  }
  const val = Number(tok);
  return { str: tok, num: Number.isFinite(val) ? val : NaN };
}

function extractShortUnit(q) {
  if (!q) return '';
  if (q.unit && String(q.unit).trim()) return String(q.unit).trim();
  // Nếu đề cũ lỡ ghi đơn vị dính sau số trong q.answer (VD: "300 lít")
  const ansStr = String(q.answer || '').replace(/\$/g, '').trim();
  const am = ansStr.match(/^[+-]?\d+(?:[.,]\d+)?\s+([A-Za-zÀ-ỹ°%Ωµμ/\^\d²³\-\.]{1,20})$/);
  if (am && am[1]) return am[1].trim();
  // Nhận diện yêu cầu đơn vị từ câu hỏi (VD: "theo đơn vị lít", "tính bằng cm", "(đơn vị: kJ)")
  const qStr = String(q.question || '');
  const qm = qStr.match(/(?:theo\s+đơn\s+vị|đơn\s+vị(?:\s+là|\s*[:])|tính\s+(?:theo|bằng)\s+(?:đơn\s+vị\s+)?)\s*([A-Za-zÀ-ỹ°%Ωµμ/\^\d²³\-\.]{1,20})/i);
  if (qm && qm[1]) {
    const cand = qm[1].replace(/[.,;:?!\)]+$/, '').trim();
    if (cand && !/^(nào|bao|nhiêu|sau|đây|trên)$/i.test(cand)) return cand;
  }
  return '';
}

function formatShortAnswerDisplay(q) {
  const parsed = parseNumericToken(q?.answer);
  const base = Number.isFinite(parsed.num) ? String(parsed.num).replace('.', ',') : String(q?.answer || '').trim();
  const unit = extractShortUnit(q);
  return unit ? `${base} (đơn vị: ${unit})` : base;
}

function checkShortAnswer(q, userVal) {
  if (!userVal || !String(userVal).trim()) return false;
  const u = parseNumericToken(userVal);
  if (!u.str) return false;
  const rawList = Array.isArray(q.accept) && q.accept.length ? q.accept : [q.answer];
  for (const cand of rawList) {
    if (cand === null || cand === undefined || !String(cand).trim()) continue;
    const c = parseNumericToken(cand);
    if (Number.isFinite(u.num) && Number.isFinite(c.num)) {
      if (Math.abs(u.num - c.num) <= 1e-6) return true;
    }
    if (c.str && u.str === c.str) return true;
  }
  return false;
}

function buildPassageHtml(q, pages, idxNum, btnId) {
  const hasText = !!q.passage;
  const hasCrops = !!(q.passageCrops && q.passageCrops.length && pages);
  if (!hasText && !hasCrops) return '';
  let pInner = '';
  if (hasText) {
    const qNumMatch = String(q.uid || '').match(/(\d+)$/);
    const activeNum = qNumMatch ? qNumMatch[1] : String(idxNum);
    const highlighted = q.passage.replace(
      new RegExp(`<b>\\(${activeNum}\\)\\s*_+</b>`, 'g'),
      `<mark class="blank-active">(${activeNum}) ______</mark>`
    );
    pInner = `<div class="passage-body ${passageCollapsed ? 'collapsed' : ''}" id="passageContent">${q.passageInstr ? `<div class="passage-instr">${q.passageInstr}</div>` : ''}${highlighted}</div>`;
  } else {
    pInner = `<div class="passage-crops-wrap ${passageCollapsed ? 'collapsed' : ''}" id="passageCropFrame"></div>`;
  }
  return `
    <div class="passage-box">
      <div class="passage-head">
        <div>
          ${q.partLabel ? `<div class="passage-part">${q.partLabel}</div>` : ''}
          <div class="passage-title">${q.passageTitle || 'Đoạn văn đọc hiểu / điền từ'}</div>
        </div>
        <button class="duo-btn duo-btn-sm duo-btn-ghost" id="${btnId}">${passageCollapsed ? 'Mở bài đọc ▾' : 'Thu gọn ▴'}</button>
      </div>
      ${pInner}
    </div>`;
}

// ==================== SCREEN, TAB ROUTING & ANTI-EXIT GUARD (v41) ====================
let pendingSwReload = false;
const ACTIVE_QUIZ_SESSION_KEY = 'nexa_active_quiz_v1';
const ACTIVE_QUIZ_CACHE_KEY = 'nexa_active_exam_cache_v1';

function isUserActivelyStudying() {
  return (activeScreen === 'quiz' && !!quizState.exam && !quizState.submitted)
    || (activeScreen === 'lesson' && !!duoLesson.active);
}

function clearActiveQuizPointer() {
  try {
    localStorage.removeItem(ACTIVE_QUIZ_SESSION_KEY);
    localStorage.removeItem(ACTIVE_QUIZ_CACHE_KEY);
  } catch {}
}

function getActiveQuizPointer() {
  try {
    const raw = JSON.parse(localStorage.getItem(ACTIVE_QUIZ_SESSION_KEY) || 'null');
    if (!raw || !raw.examId || !raw.savedAt) return null;
    if (Date.now() - Number(raw.savedAt) > 24 * 60 * 60 * 1000) return null;
    return raw;
  } catch { return null; }
}

function renderResumeSessionBannerHtml() {
  const ptr = getActiveQuizPointer();
  if (!ptr) return '';
  const minsAgo = Math.max(1, Math.round((Date.now() - ptr.savedAt) / 60000));
  const timeStr = minsAgo < 60 ? `${minsAgo} phút trước` : `${Math.round(minsAgo / 60)} giờ trước`;
  return `
    <div id="resumeSessionBanner" class="nx-resume-banner">
      <div style="min-width:0;flex:1;">
        <div style="font-size:11px;font-weight:900;color:var(--nx-primary);letter-spacing:.05em;">🔄 KHÔI PHỤC BÀI LÀM DỞ (${timeStr})</div>
        <div style="font-family:var(--font-head);font-size:16px;font-weight:900;color:var(--text-strong);margin-top:2px;">${ptr.title || 'Đề thi NEXA'}</div>
        <div style="font-size:12.5px;font-weight:700;color:var(--text-muted);margin-top:2px;">Đang ở Câu ${(ptr.currentIdx || 0) + 1} / ${ptr.total || '?'} • Đã trả lời ${ptr.doneCount || 0} câu • Đã tự lưu nháp an toàn</div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="duo-btn duo-btn-green duo-btn-sm" onclick="resumeInterruptedQuiz()">▶️ Tiếp tục làm ngay</button>
        <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="dismissInterruptedQuiz()">Bỏ qua</button>
      </div>
    </div>`;
}

async function resumeInterruptedQuiz() {
  const ptr = getActiveQuizPointer();
  if (!ptr) return;
  // Ưu tiên mở tức thì (0ms, dùng được cả khi mất mạng) từ bản cache của phiên đang làm dở!
  try {
    const cached = JSON.parse(localStorage.getItem(ACTIVE_QUIZ_CACHE_KEY) || 'null');
    if (cached && cached.id === ptr.examId && Array.isArray(cached.questions) && cached.questions.length) {
      launchInteractiveQuiz({
        ...cached,
        questions: cached.questions.map(q => ({ ...q }))
      });
      return;
    }
  } catch {}
  if (ptr.isCommunityOrScan && window.DuoScanner?.launchCommunityExam) {
    await DuoScanner.launchCommunityExam(ptr.examId);
    return;
  }
  if (ptr.subKey && BANK_SUBJECT_KEYS.includes(ptr.subKey)) {
    await openInteractiveExam(ptr.subKey, ptr.examId);
    return;
  }
  dismissInterruptedQuiz();
}
window.resumeInterruptedQuiz = resumeInterruptedQuiz;

function dismissInterruptedQuiz() {
  clearActiveQuizPointer();
  document.getElementById('resumeSessionBanner')?.remove();
}
window.dismissInterruptedQuiz = dismissInterruptedQuiz;

function setScreen(scr) {
  activeScreen = scr;
  document.getElementById('appShell').classList.toggle('hidden', scr !== 'shell');
  document.getElementById('duoLessonView').classList.toggle('hidden', scr !== 'lesson');
  document.getElementById('duoCompleteView').classList.toggle('hidden', scr !== 'complete');
  document.getElementById('quizView').classList.toggle('hidden', scr !== 'quiz');
  document.body.classList.toggle('in-quiz-room', scr === 'quiz');
  document.getElementById('coursePopover').classList.add('hidden');
  document.getElementById('nodePopover')?.classList.add('hidden');
  if (scr === 'quiz' || scr === 'lesson') {
    // Đẩy history guard chống nút Back / vuốt cạnh trái điện thoại làm thoát ngang bài thi!
    try {
      if (!history.state || history.state.nexaGuard !== scr) {
        history.pushState({ nexaGuard: scr }, '');
      }
    } catch {}
  }
  if (scr === 'shell') {
    if (window.DuoCoach) DuoCoach.toggleScratchpad(false);
    if (pendingSwReload) {
      pendingSwReload = false;
      setTimeout(() => window.location.reload(), 120);
      return;
    }
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function switchTab(tab) {
  activeTab = tab;
  window.activeTab = tab;
  if (activeScreen !== 'shell') setScreen('shell');
  const map = {
    learn: 'viewLearn', bank: 'viewBank', created: 'viewCreated', special: 'viewSpecial', dgnl: 'viewDgnl', games: 'viewGames',
    quests: 'viewQuests', league: 'viewLeague', shop: 'viewShop', profile: 'viewProfile'
  };
  Object.entries(map).forEach(([k, id]) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', k !== tab);
  });
  document.querySelectorAll('.duo-nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.bnav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));

  if (tab === 'learn') renderLearnPath();
  else if (tab === 'bank') renderBankView();
  else if (tab === 'created' && window.DuoScanner) DuoScanner.renderCreatedTabView();
  else if (tab === 'special') renderSpecialHub();
  else if (tab === 'dgnl') renderDgnlHub();
  else if (tab === 'games' && window.D4CGame) D4CGame.renderHub();
  else if (tab === 'quests') renderQuestsView();
  else if (tab === 'league') renderLeagueView();
  else if (tab === 'shop') renderShopView();
  else if (tab === 'profile') renderProfileView();

  updateAllHUD();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
window.switchTab = switchTab;

// ==================== COURSE SWITCHER (NEXA SUBJECT MENU) ====================
function selectCourse(subKey) {
  if (!SUBJECT_META[subKey]) return;
  activeCourse = subKey;
  hubSubject = subKey;
  localStorage.setItem('ont12_course', subKey);
  document.getElementById('coursePopover').classList.add('hidden');
  DuoSound.pop();
  updateAllHUD();
  if (activeTab === 'learn') renderLearnPath();
  else if (activeTab === 'bank') {
    hubState.page = 1;
    renderBankView();
  }
}
window.selectCourse = selectCourse;

function toggleCourseMenu(e) {
  if (e) e.stopPropagation();
  const pop = document.getElementById('coursePopover');
  const isHidden = pop.classList.contains('hidden');
  if (!isHidden) { pop.classList.add('hidden'); return; }

  const state = DuoState.get();
  pop.innerHTML = `<div style="font-size:11.5px;font-weight:900;text-transform:uppercase;color:var(--text-muted);padding:6px 10px 8px;letter-spacing:.05em;">Chọn khóa học lớp 12</div>` +
    SUBJECT_KEYS.map(k => {
      const m = SUBJECT_META[k];
      const units = DuoPaths.getUnits(k);
      const totalNodes = units.reduce((a, u) => a + u.nodes.filter(n => n.kind !== 'chest').length, 0);
      const doneNodes = units.reduce((a, u) => a + u.nodes.filter(n => n.kind !== 'chest' && state.completedNodes[n.id]).length, 0);
      return `
        <button class="course-opt ${k === activeCourse ? 'active' : ''}" onclick="selectCourse('${k}')">
          <span class="course-opt-ico">${m.icon}</span>
          <div class="course-opt-meta">
            <strong>${m.name}</strong>
            <small>${doneNodes}/${totalNodes} bài • ${getCatalog(k).length} đề thi</small>
          </div>
        </button>`;
    }).join('');

  const btn = (e && e.target && e.target.closest('.duo-course-pill')) || document.getElementById('btnDeskCourse');
  const rect = btn.getBoundingClientRect();
  pop.style.top = `${Math.min(window.innerHeight - 280, rect.bottom + 8)}px`;
  pop.style.left = `${Math.max(12, Math.min(window.innerWidth - 275, rect.left))}px`;
  pop.classList.remove('hidden');
  DuoSound.pop();
}
window.toggleCourseMenu = toggleCourseMenu;

document.addEventListener('click', e => {
  const pop = document.getElementById('coursePopover');
  if (pop && !pop.classList.contains('hidden') && !pop.contains(e.target) && !e.target.closest('.duo-course-pill')) {
    pop.classList.add('hidden');
  }
  const npop = document.getElementById('nodePopover');
  if (npop && !npop.classList.contains('hidden') && !npop.contains(e.target) && !e.target.closest('.path-node')) {
    npop.classList.add('hidden');
  }
});

// ==================== HUD & RIGHT RAIL ====================
function updateAllHUD() {
  const s = DuoState.get();
  const streak = Store.getStreak();
  const cm = SUBJECT_META[activeCourse];

  const courseHtml = `<span>${cm.icon}</span><span>${cm.short}</span><span style="font-size:11px;opacity:.7;">▾</span>`;
  ['btnDeskCourse', 'btnMobCourse'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = courseHtml;
  });

  document.querySelectorAll('.js-streak').forEach(el => el.textContent = streak);
  document.querySelectorAll('.js-gems').forEach(el => el.textContent = s.gems);
  document.querySelectorAll('.js-hearts').forEach(el => el.textContent = s.hearts);
  if (window.DuoStreak) DuoStreak.applyHudVipStyle();

  // Boost banner
  const boostEl = document.getElementById('boostBanner');
  if (boostEl) {
    const remMin = DuoState.getBoostRemainingMin();
    if (remMin > 0) {
      boostEl.classList.remove('hidden');
      boostEl.innerHTML = `<span>⚡ NHÂN ĐÔI XP ĐANG BẬT</span><span>còn ${remMin}p</span>`;
    } else {
      boostEl.classList.add('hidden');
    }
  }

  // Right Rail: Dual Exam Countdown Card (THPT QG 2027 & V-ACT Đợt 1)
  const cdCard = document.getElementById('hudCountdownCard');
  if (cdCard) {
    const cfgDates = getCountdownDates();
    const dThpt = daysUntil(cfgDates.thpt);
    const dVact = daysUntil(cfgDates.vact);
    cdCard.innerHTML = `
      <div class="duo-side-head">
        <h3>⏳ Đếm Ngược Kỳ Thi</h3>
        <button class="duo-side-link" onclick="editCountdownDates()">ĐỔI NGÀY</button>
      </div>
      <div class="cd-grid">
        <div class="cd-tile thpt">
          <div class="cd-num">${dThpt}</div>
          <div class="cd-lbl">🎓 THPT QG 2027</div>
          <div class="cd-date">ngày • ${fmtVnDate(cfgDates.thpt)}</div>
        </div>
        <div class="cd-tile vact">
          <div class="cd-num">${dVact}</div>
          <div class="cd-lbl">🧠 V-ACT Đợt 1</div>
          <div class="cd-date">ngày • ${fmtVnDate(cfgDates.vact)}</div>
        </div>
      </div>`;
  }

  // Right Rail: Personal Mistakes Bank Card
  const mCard = document.getElementById('hudMistakesCard');
  if (mCard) {
    const mistakes = DuoState.getMistakes();
    if (mistakes.length > 0) {
      mCard.classList.remove('hidden');
      mCard.style.borderColor = 'var(--duo-red)';
      mCard.innerHTML = `
        <div class="duo-side-head">
          <h3 style="color:var(--duo-red);">🛡️ Kho Câu Sai (${mistakes.length})</h3>
        </div>
        <p style="font-size:12.5px;color:var(--text-muted);font-weight:700;margin-bottom:10px;">Hệ thống tự gom các câu bạn từng làm nhầm để ôn sạch không mất Tim!</p>
        <button class="duo-btn duo-btn-red duo-btn-sm" style="width:100%;" onclick="startMistakesDrill()">🔥 Diệt sạch câu sai (+35 XP)</button>`;
    } else {
      mCard.classList.add('hidden');
    }
  }

  // Right Rail: League & Cloud Account Mini Card
  const lgCard = document.getElementById('hudLeagueCard');
  if (lgCard) {
    const logged = window.DuoCloud && DuoCloud.isLoggedIn();
    const u = logged ? DuoCloud.getUser() : null;
    const board = DuoState.getLeagueBoard();
    lgCard.innerHTML = logged ? `
      <div class="duo-side-head">
        <h3>🏆 Bảng Xếp Hạng Thật</h3>
        <button class="duo-side-link" onclick="switchTab('league')">XEM TOP</button>
      </div>
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:44px;height:44px;border-radius:14px;background:var(--duo-green-soft);color:var(--duo-green-dark);display:grid;place-items:center;font-size:20px;font-weight:900;flex-shrink:0;">${(u.displayName || 'B')[0].toUpperCase()}</div>
        <div style="min-width:0;flex:1;">
          <div style="font-weight:900;font-size:14.5px;color:var(--text-strong);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${u.displayName}</div>
          <div style="font-size:12px;color:var(--duo-green-dark);font-weight:800;">@${u.username} • ${u.className} • ☁️ Đã lưu</div>
        </div>
      </div>` : `
      <div class="duo-side-head">
        <h3>👤 Tạo tài khoản đua Top</h3>
        <button class="duo-side-link" onclick="openAuthModal('login')">ĐĂNG NHẬP</button>
      </div>
      <p style="font-size:12.5px;color:var(--text-muted);font-weight:700;margin-bottom:10px;">Lưu tự động XP, Streak &amp; xem ai học nhiều hơn ai trong nhóm bạn!</p>
      <button class="duo-btn duo-btn-green duo-btn-sm" style="width:100%;" onclick="openAuthModal('register')">✨ Tạo tài khoản miễn phí</button>`;
  }

  // Right Rail: Daily Quests Mini Card
  const qCard = document.getElementById('hudQuestsCard');
  if (qCard) {
    const quests = DuoState.getDailyQuests();
    qCard.innerHTML = `
      <div class="duo-side-head">
        <h3>Nhiệm vụ hôm nay</h3>
        <button class="duo-side-link" onclick="switchTab('quests')">XEM TẤT CẢ</button>
      </div>
      ${quests.map(q => {
        const pct = Math.min(100, Math.round((q.cur / q.target) * 100));
        const canClaim = q.cur >= q.target && !q.claimed;
        return `
          <div class="quest-row">
            <div class="quest-ico">${q.icon}</div>
            <div class="quest-info">
              <div class="quest-title">${q.title}</div>
              <div class="quest-bar"><div class="quest-bar-fill" style="width:${pct}%;background:${q.claimed ? 'var(--duo-green)' : 'var(--duo-gold)'};"></div></div>
              <div class="quest-nums">
                ${canClaim ? `<button class="duo-side-link" style="color:var(--duo-green);" onclick="claimQuestUI('${q.id}')">NHẬN +${q.reward} 🪙</button>` : `${Math.min(q.cur, q.target)} / ${q.target} (+${q.reward} 🪙)`}
              </div>
            </div>
          </div>`;
      }).join('')}`;
  }

  // Right Rail: Quick Actions Card (Formulas & Heart Practice)
  const quickCard = document.getElementById('hudQuickCard');
  if (quickCard) {
    quickCard.innerHTML = `
      <div class="duo-side-head">
        <h3>Công cụ ôn nhanh</h3>
      </div>
      <div style="display:grid;gap:8px;">
        <button class="duo-btn duo-btn-blue duo-btn-sm" style="width:100%;" onclick="DuoScanner.open()">📸 Scan Đề Từ Ảnh / PDF</button>
        <button class="duo-btn duo-btn-gold duo-btn-sm" style="width:100%;" onclick="DuoBlitz.openLauncher()">⚡ Đấu Trường 60 Giây</button>
        <button class="duo-btn duo-btn-ghost duo-btn-sm" style="width:100%;" onclick="openFormulasModal('${activeCourse}')">📖 Sổ tay ${cm.short}</button>
        <button class="duo-btn duo-btn-blue duo-btn-sm" style="width:100%;" onclick="switchTab('bank')">📚 Kho 699 Đề Bộ GD</button>
      </div>`;
  }

  // Sound & Theme labels
  const muted = DuoSound.isMuted();
  const sBtn = document.getElementById('btnSoundToggle');
  if (sBtn) sBtn.textContent = muted ? '🔇 Đã tắt tiếng' : '🔊 Âm thanh';
  const lmBtn = document.getElementById('btnLessonMute');
  if (lmBtn) lmBtn.textContent = muted ? '🔇' : '🔊';
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const tBtn = document.getElementById('btnThemeToggle');
  if (tBtn) tBtn.textContent = isDark ? '☀️ Chế độ Sáng' : '🌙 Chế độ Tối';
}

function toggleSoundUI() {
  const m = DuoSound.toggleMute();
  if (!m) DuoSound.pop();
  updateAllHUD();
  if (activeTab === 'profile') renderProfileView();
}
window.toggleSoundUI = toggleSoundUI;

function toggleThemeUI() {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('ont12_theme', next);
  DuoSound.pop();
  updateAllHUD();
  if (activeTab === 'profile') renderProfileView();
}
window.toggleThemeUI = toggleThemeUI;

function claimQuestUI(qid) {
  const reward = DuoState.claimQuest(qid);
  if (reward > 0) {
    DuoSound.chest();
    launchConfetti();
    showToast(`🎉 Nhận thành công +${reward} Xu Tri Thức 🪙!`);
    updateAllHUD();
    if (window.DuoCloud) DuoCloud.syncNow(400);
    if (activeTab === 'quests') renderQuestsView();
  }
}
window.claimQuestUI = claimQuestUI;

// ==================== TAB 1: NEXA COMMAND CENTER BENTO + METRO ROADMAP ====================
const NODE_ICONS = {
  star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.4l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.3l-5.84 3.06 1.11-6.5-4.72-4.6 6.53-.95L12 2.4z"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H11v17H4.5A2.5 2.5 0 0 0 2 22V5.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H13v17h6.5A2.5 2.5 0 0 1 22 22V5.5z"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.2 2L4 13.5h6.6L9.8 22 20 10.5h-6.6L13.2 2z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
  trophy: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 3h12v3h3v3a4 4 0 0 1-4 4h-.3A5 5 0 0 1 13 15.9V18h3v3H8v-3h3v-2.1A5 5 0 0 1 7.3 13H7a4 4 0 0 1-4-4V6h3V3zm-1 5v1a2 2 0 0 0 2 2h.1A5 5 0 0 1 6 8H5zm14 0h-1a5 5 0 0 1-1.1 3H17a2 2 0 0 0 2-2V8z"/></svg>',
  chest: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 8a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2H4V8zm0 4h16v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6zm6 1v3h4v-3h-4z"/></svg>',
  guide: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>'
};

function renderCommandStatusBento(state, cm) {
  const now = new Date();
  const daysTo = iso => Math.max(0, Math.ceil((new Date(iso) - now) / 86400000));
  const thptDays = daysTo('2027-06-26T07:30:00+07:00');
  const vactDays = daysTo('2027-03-28T07:30:00+07:00');
  const goal = state.dailyGoal || 50;
  const dailyXp = state.daily?.xp || 0;
  const xpPct = Math.min(100, Math.round((dailyXp / Math.max(1, goal)) * 100));
  const mistakes = DuoState.getMistakes();
  const logged = window.DuoCloud && DuoCloud.isLoggedIn();
  const u = logged ? DuoCloud.getUser() : null;

  const srs = (window.DuoState && DuoState.getSrsStats) ? DuoState.getSrsStats() : { total: mistakes.length, dueNow: mistakes.length, due: mistakes.length, box0: mistakes.length, box1: 0, box2: 0 };
  const srsDue = Number(srs.dueNow ?? srs.due ?? 0);
  const srsBtn = srs.total > 0
    ? (srsDue > 0
      ? `<button class="duo-btn duo-btn-red duo-btn-sm" style="flex:1;" onclick="openSrsModal()">Hộp Nhớ: ${srsDue} đến hạn / ${srs.total}</button>`
      : `<button class="duo-btn duo-btn-blue duo-btn-sm" style="flex:1;" onclick="openSrsModal()">Hộp Nhớ: ${srs.total} câu (Chờ lịch)</button>`)
    : `<button class="duo-btn duo-btn-ghost duo-btn-sm" style="flex:1;" onclick="openFormulasModal('${activeCourse}')">📖 Sổ tay ${cm.short}</button>`;

  return `
    <div class="nx-cmd-panel">
      <div class="nx-cmd-head">
        <div>
          <div class="nx-cmd-kicker">⚡ TRUNG TÂM CHỈ HUY NEXA</div>
          <div style="font-family:var(--font-head);font-size:17px;font-weight:700;color:var(--text-strong);">
            ${logged ? `Xin chào, ${u.displayName}` : `Học tự do — Không mất tim ∞`}
          </div>
        </div>
        ${logged
          ? `<button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="switchTab('league')">🏆 Top lớp</button>`
          : `<button class="duo-btn duo-btn-green duo-btn-sm" onclick="openAuthModal('register')">✨ Lưu Cloud</button>`}
      </div>

      <div class="cd-grid">
        <div class="cd-tile thpt">
          <div class="cd-num">${thptDays}</div>
          <div class="cd-lbl">Ngày → THPT QG</div>
          <div class="cd-date">26/06/2027</div>
        </div>
        <div class="cd-tile vact">
          <div class="cd-num">${vactDays}</div>
          <div class="cd-lbl">Ngày → ĐGNL Đợt 1</div>
          <div class="cd-date">28/03/2027</div>
        </div>
      </div>

      <div class="nx-cmd-xp-row">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;font-weight:800;">
          <span style="color:var(--text-strong);">🎯 Mục tiêu hôm nay: ${dailyXp} / ${goal} XP</span>
          <button class="duo-side-link" onclick="switchTab('quests')">Nhiệm vụ →</button>
        </div>
        <div class="quest-bar" style="height:8px;"><div class="quest-bar-fill" style="width:${xpPct}%;background:linear-gradient(90deg,#4f46e5,#f59e0b);"></div></div>
      </div>

      <div class="nx-cmd-actions">
        ${srsBtn}
        <button class="duo-btn duo-btn-blue duo-btn-sm" onclick="if(window.NexaRoom) NexaRoom.open('join')" title="Tạo hoặc vào Phòng thi nhóm 4 ký tự cùng bạn bè">${window.nxIcon ? nxIcon('swords', 14) : ''} Phòng thi nhóm</button>
        <button class="duo-btn duo-btn-gold duo-btn-sm" onclick="switchTab('shop')">🪙 ${state.gems} Xu</button>
      </div>
    </div>`;
}

function renderLearnPath() {
  const wrap = document.getElementById('duoPathContainer');
  if (!wrap) return;
  const units = DuoPaths.getUnits(activeCourse);
  const state = DuoState.get();
  const cm = SUBJECT_META[activeCourse];

  let firstCurrentId = null;
  let totalLessonNodes = 0;
  let practicedNodes = 0;
  let masteredNodes = 0;
  let masteryScoreSum = 0;
  const weakNodes = [];

  for (const u of units) {
    for (const n of u.nodes) {
      if (n.kind === 'chest') continue;
      totalLessonNodes++;
      if (!firstCurrentId && !state.completedNodes[n.id]) firstCurrentId = n.id;
      const mInfo = DuoState.getNodeMastery ? DuoState.getNodeMastery(n.id) : null;
      if (mInfo && mInfo.attempts > 0) {
        practicedNodes++;
        masteryScoreSum += mInfo.score;
        if (mInfo.status === 'mastered') masteredNodes++;
        else if (mInfo.status === 'weak') weakNodes.push({ unit: u, node: n, score: mInfo.score });
      }
    }
  }
  weakNodes.sort((a, b) => a.score - b.score);
  const avgMastery = practicedNodes > 0 ? Math.round(masteryScoreSum / practicedNodes) : 0;
  const weakest = weakNodes[0] || null;
  const ic = (name, sz = 14) => (window.nxIcon ? window.nxIcon(name, sz) : '');

  let html = `
    ${renderResumeSessionBannerHtml()}
    <div class="nx-bento-top">
      ${window.DuoWidget ? DuoWidget.renderWidgetHtml() : ''}
      ${renderCommandStatusBento(state, cm)}
    </div>

    <div class="nx-bento-actions">
      ${window.DuoCoach ? DuoCoach.renderSmartCoachHtml() : ''}
      ${window.DuoBlitz ? DuoBlitz.renderLauncherCardHtml() : ''}
      ${window.DuoScanner ? DuoScanner.renderSavedBannerHtml() : ''}
    </div>

    <div class="learn-course-bar" role="tablist" aria-label="Chọn môn học">
      ${SUBJECT_KEYS.map(k => {
        const m = SUBJECT_META[k];
        return `<button class="learn-course-chip ${k === activeCourse ? 'active' : ''}" onclick="selectCourse('${k}')">${m.icon} ${m.short}</button>`;
      }).join('')}
    </div>

    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
      <div>
        <div style="font-size:11.5px;font-weight:800;text-transform:uppercase;color:var(--nx-primary);letter-spacing:.06em;">Lộ trình Từng Bài SGK GDPT 2018 • ${DuoPaths.getTheoryCount ? DuoPaths.getTheoryCount(activeCourse) : ''} câu Lý thuyết &amp; Công thức</div>
        <h2 style="font-size:24px;font-weight:700;margin-top:2px;color:var(--text-strong);">${cm.icon} ${cm.name}</h2>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="openFormulasModal('${activeCourse}')">${NODE_ICONS.guide} ${cm.formulaLabel}</button>
        ${activeCourse !== 'dgnl'
          ? `<button class="duo-btn duo-btn-green duo-btn-sm" onclick="if(window.NexaBuilder) NexaBuilder.open('${activeCourse}')">${ic('sliders', 14)} Tạo đề theo bài</button>`
          : ''}
        ${activeCourse === 'dgnl'
          ? `<button class="duo-btn duo-btn-blue duo-btn-sm" onclick="startDgnlMockExam()">⏱️ Thi thử ĐGNL (20 câu)</button>`
          : `<button class="duo-btn duo-btn-blue duo-btn-sm" onclick="openBankFor('${activeCourse}')">📚 ${getCatalog(activeCourse).length} Đề Bộ GD</button>`}
      </div>
    </div>

    <div class="nx-mastery-bar">
      <div class="nx-mastery-metrics">
        <span>Độ thành thạo TB: <strong>${practicedNodes > 0 ? `${avgMastery}%` : 'Chưa luyện'}</strong></span>
        <span>Vững (≥85%): <strong>${masteredNodes}/${totalLessonNodes} bài</strong></span>
        ${weakNodes.length > 0 ? `<span class="nx-m-pill weak">${weakNodes.length} bài cần ôn lại</span>` : ''}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${weakest ? `<button class="duo-btn duo-btn-red duo-btn-sm" onclick="launchPathNode('${activeCourse}','${weakest.unit.id}','${weakest.node.id}',false)">Ôn bài yếu nhất (${weakest.score}%)</button>` : ''}
        <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="openSrsModal()">${ic('repeat', 14)} Hộp Nhớ SRS</button>
      </div>
    </div>

    <div class="nx-metro-list">`;

  units.forEach((u) => {
    const unitDone = u.nodes.filter(n => n.kind !== 'chest' && state.completedNodes[n.id]).length;
    const unitTotal = u.nodes.filter(n => n.kind !== 'chest').length;
    let stationSeq = 0;

    html += `
      <section class="nx-metro-card" style="--line-col:${u.color};">
        <div class="nx-metro-head">
          <div>
            <div class="nx-metro-badge">CHƯƠNG ${String(u.unitNum).padStart(2, '0')} • ${unitDone}/${unitTotal} BÀI</div>
            <div class="nx-metro-title">${u.title}</div>
            <div class="nx-metro-desc">${u.desc}</div>
          </div>
          <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="openFormulasModal('${activeCourse}')">${NODE_ICONS.guide} Sổ tay chương</button>
        </div>
        <div class="nx-metro-rail">`;

    u.nodes.forEach((n) => {
      const isChest = n.kind === 'chest';
      if (!isChest) stationSeq++;
      const isDone = isChest ? !!state.claimedChests[n.id] : !!state.completedNodes[n.id];
      const isLegendary = !isChest && !!(state.legendaryNodes && state.legendaryNodes[n.id]);
      const isCurrent = n.id === firstCurrentId;
      const mInfo = (!isChest && DuoState.getNodeMastery) ? DuoState.getNodeMastery(n.id) : null;
      const hasGuide = !isChest && n.guideId && window.NEXA_LESSON_GUIDES && window.NEXA_LESSON_GUIDES[n.guideId];

      let stCls = 'nx-station';
      if (isChest) stCls += isDone ? ' is-chest claimed' : ' is-chest';
      else if (isLegendary) stCls += ' is-legendary';
      else if (isDone) stCls += ' is-done';
      else if (isCurrent) stCls += ' is-current';

      const numBadge = isChest ? (isDone ? '✓' : '🎁') : (isLegendary ? '👑' : (isDone ? '✓' : String(stationSeq).padStart(2, '0')));
      let stateBadgeHtml = '';
      if (isChest) {
        stateBadgeHtml = `<span class="nx-st-state">${isDone ? 'Đã nhận' : `+${n.gems || 40} 🪙`}</span>`;
      } else if (mInfo && mInfo.attempts > 0) {
        const mLabel = mInfo.status === 'mastered' ? 'Vững' : (mInfo.status === 'mid' ? 'Khá' : 'Cần ôn');
        stateBadgeHtml = `<span class="nx-m-pill ${mInfo.status}">${mInfo.score}% · ${mLabel}</span>`;
      } else {
        const stateTag = isLegendary ? 'Đỉnh cao' : (isDone ? 'Hoàn thành' : (isCurrent ? 'Đang học →' : `+${n.xp || 30} XP`));
        stateBadgeHtml = `<span class="nx-st-state">${stateTag}</span>`;
      }

      const metaText = isChest
        ? 'Rương Xu Tri Thức'
        : (isDone
          ? `${n.qCount ? `${n.qCount} câu • ` : ''}Đã luyện ${state.completedNodes[n.id].count} lần`
          : (n.qCount ? `${n.qCount} câu • Tự do` : 'Luyện tự do • Không mất tim'));

      html += `
        <div class="${stCls}" role="button" tabindex="0" onclick="onPathNodeClick(event,'${activeCourse}','${u.id}','${n.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();onPathNodeClick(event,'${activeCourse}','${u.id}','${n.id}');}" title="${n.label}">
          <div class="nx-st-top">
            <span class="nx-st-num">${numBadge}</span>
            ${stateBadgeHtml}
          </div>
          <div class="nx-st-title">${n.label}</div>
          <div class="nx-st-footer-row">
            <span class="nx-st-meta" style="margin:0;">${metaText}</span>
            ${hasGuide ? `<button type="button" class="nx-guide-btn" onclick="event.stopPropagation();openLessonGuideModal('${n.guideId}','${activeCourse}','${u.id}','${n.id}')">${ic('book-open', 12)} 60s</button>` : ''}
          </div>
        </div>`;
    });

    html += `</div></section>`;
  });

  html += `</div>`;
  wrap.innerHTML = html;
}

function onPathNodeClick(e, subKey, unitId, nodeId) {
  if (e) e.stopPropagation();
  const units = DuoPaths.getUnits(subKey);
  const unit = units.find(u => u.id === unitId);
  const node = unit?.nodes.find(n => n.id === nodeId);
  if (!node) return;

  if (node.kind === 'chest') {
    const ok = DuoState.claimChest(node.id, node.gems || 40);
    if (ok) {
      DuoSound.chest();
      launchConfetti();
      spawnFloatText(`+${node.gems || 40} 🪙`);
      showToast(`🎁 Mở rương thành công! +${node.gems || 40} Xu Tri Thức 🪙`);
      updateAllHUD();
      renderLearnPath();
    } else {
      DuoSound.pop();
      showToast('Bạn đã nhận rương Xu Tri Thức này rồi!');
    }
    return;
  }

  // NEXA Metro Station Quick-Launch Popover
  const st = DuoState.get();
  const isDone = !!st.completedNodes[node.id];
  const isLeg = !!(st.legendaryNodes && st.legendaryNodes[node.id]);
  const hasGuide = !!(node.guideId && window.NEXA_LESSON_GUIDES && window.NEXA_LESSON_GUIDES[node.guideId]);
  const mInfo = DuoState.getNodeMastery ? DuoState.getNodeMastery(node.id) : null;
  const pop = document.getElementById('nodePopover');
  pop.innerHTML = `
    <div class="node-pop-head">
      <span class="node-pop-badge ${isLeg ? 'leg' : ''}">${isLeg ? '👑 ĐỈNH CAO NEXA' : (isDone ? '✓ ĐÃ HOÀN THÀNH' : `CHƯƠNG ${String(unit.unitNum).padStart(2, '0')}`)}</span>
      <span style="font-size:12px;font-weight:900;color:var(--duo-gold-dark);">+${node.xp || 30} XP</span>
    </div>
    <div class="node-pop-title">${node.label}</div>
    <div class="node-pop-meta">${mInfo && mInfo.attempts > 0 ? `Độ thành thạo hiện tại: <b>${mInfo.score}%</b> (lần gần nhất ${mInfo.lastAcc ?? mInfo.score}% · ${mInfo.attempts} lần luyện).` : (isDone ? `Đã luyện ${st.completedNodes[node.id].count} lần • Ôn lại để giữ vững phong độ!` : 'Học tự do không mất tim — hoàn thành để cập nhật % thành thạo và giữ Streak!')}</div>
    <button class="duo-btn duo-btn-green" style="width:100%;" onclick="launchPathNode('${subKey}','${unitId}','${nodeId}',false)">
      ${isDone ? `LUYỆN LẠI (+${node.xp || 30} XP)` : `VÀO BÀI NGAY (+${node.xp || 30} XP)`}
    </button>
    ${hasGuide ? `<button class="duo-btn duo-btn-ghost" style="width:100%;" onclick="document.getElementById('nodePopover')?.classList.add('hidden');openLessonGuideModal('${node.guideId}','${subKey}','${unitId}','${nodeId}')">Đọc tóm tắt 60s trước khi luyện</button>` : ''}
    ${isDone && !isLeg ? `<button class="duo-btn duo-btn-gold" style="width:100%;" onclick="launchPathNode('${subKey}','${unitId}','${nodeId}',true)">👑 THỬ THÁCH ĐỈNH CAO (+80 XP)</button>` : ''}
  `;
  const btn = e && e.target ? (e.target.closest('.nx-station') || e.target.closest('.path-node')) : null;
  if (btn) {
    const r = btn.getBoundingClientRect();
    const top = Math.min(window.innerHeight - 230, r.bottom + 10);
    const left = Math.max(12, Math.min(window.innerWidth - 304, r.left + r.width / 2 - 145));
    pop.style.top = `${Math.max(12, top)}px`;
    pop.style.left = `${left}px`;
  }
  pop.classList.remove('hidden');
  DuoSound.pop();
}
window.onPathNodeClick = onPathNodeClick;

async function launchPathNode(subKey, unitId, nodeId, isLegendary = false) {
  document.getElementById('nodePopover')?.classList.add('hidden');
  const units = DuoPaths.getUnits(subKey);
  const unit = units.find(u => u.id === unitId);
  const node = unit?.nodes.find(n => n.id === nodeId);
  if (!node) return;

  DuoSound.pop();
  try {
    let questions = [];
    let pages = null;
    if (node.loader) {
      questions = await node.loader();
    } else if (node.examRef) {
      const data = await fetchExamData(node.examRef.folder, node.examRef.id);
      pages = data.pages || null;
      const [s, e] = node.examRef.slice || [0, 12];
      questions = (data.questions || []).slice(s, e).map(q => ({ ...q }));
    }
    if (!questions.length) { showToast('Bài học này đang cập nhật dữ liệu!'); return; }
    startDuoLesson({
      nodeId: node.id,
      title: node.label,
      kicker: isLegendary ? `👑 THỬ THÁCH ĐỈNH CAO NEXA` : `${SUBJECT_META[subKey].short.toUpperCase()} • TUYẾN ${String(unit.unitNum).padStart(2, '0')}`,
      baseXp: isLegendary ? 80 : (node.xp || 30),
      isHeartPractice: false,
      isMistakeDrill: false,
      isLegendary,
      subjectName: SUBJECT_META[subKey].name,
      challengeMeta: { k: 'path', sub: subKey, u: unitId, n: nodeId, t: node.label },
      pages,
      questions
    });
  } catch (err) {
    showToast('Không tải được bài học. Vui lòng thử lại!');
  }
}
window.launchPathNode = launchPathNode;

function ensureDynamicModal(id, title, maxW = '620px') {
  let m = document.getElementById(id);
  if (m) {
    const h = m.querySelector('.modal-head h3');
    if (h) h.textContent = title;
    return m;
  }
  m = document.createElement('div');
  m.id = id;
  m.className = 'modal-backdrop hidden';
  m.innerHTML = `
    <div class="modal-box" style="max-width:${maxW};max-height:90vh;display:flex;flex-direction:column;">
      <div class="modal-head">
        <h3>${title}</h3>
        <button type="button" class="modal-close" onclick="closeModal('${id}')">✕</button>
      </div>
      <div class="modal-body" id="${id}Body" style="overflow-y:auto;"></div>
    </div>`;
  m.addEventListener('click', e => { if (e.target === m) closeModal(id); });
  document.body.appendChild(m);
  return m;
}

function openLessonGuideModal(guideId, subKey, unitId, nodeId) {
  const g = window.NEXA_LESSON_GUIDES && window.NEXA_LESSON_GUIDES[guideId];
  if (!g) {
    showToast('Bài học này đang được cập nhật bản tóm tắt 60 giây.');
    return;
  }
  DuoSound.pop();
  const m = ensureDynamicModal('nxLessonGuideModal', `Tóm tắt 60s — ${g.title}`, '640px');
  const body = document.getElementById('nxLessonGuideModalBody');
  const mInfo = (nodeId && DuoState.getNodeMastery) ? DuoState.getNodeMastery(nodeId) : null;

  body.innerHTML = `
    <div style="display:grid;gap:14px;">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
        <span style="font-size:11.5px;font-weight:800;text-transform:uppercase;color:var(--nx-primary);letter-spacing:.05em;">Tóm tắt nhanh 60 giây • Chuẩn SGK GDPT 2018</span>
        ${mInfo && mInfo.attempts > 0 ? `<span class="nx-m-pill ${mInfo.status}">Thành thạo: ${mInfo.score}%</span>` : ''}
      </div>

      <div class="nx-guide-summary">${g.summary || ''}</div>

      ${(g.keyPoints && g.keyPoints.length) ? `
        <div>
          <div style="font-size:12.5px;font-weight:800;color:var(--text-strong);margin-bottom:6px;">Ý cốt lõi bắt buộc nhớ</div>
          <ul class="nx-guide-list">
            ${g.keyPoints.map(pt => `<li>${pt}</li>`).join('')}
          </ul>
        </div>` : ''}

      ${(g.formulas && g.formulas.length) ? `
        <div>
          <div style="font-size:12.5px;font-weight:800;color:var(--text-strong);margin-bottom:6px;">Công thức &amp; cấu trúc trọng tâm</div>
          <div class="nx-guide-formulas">
            ${g.formulas.map(f => `<div class="nx-guide-fitem">${f}</div>`).join('')}
          </div>
        </div>` : ''}

      ${g.trap ? `
        <div class="nx-guide-trap">
          <div style="font-size:12px;font-weight:900;color:#b45309;margin-bottom:3px;">BẪY HAY GẶP TRONG ĐỀ THI</div>
          <div>${g.trap}</div>
        </div>` : ''}

      <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;padding-top:4px;">
        <button type="button" class="duo-btn duo-btn-ghost duo-btn-sm" onclick="closeModal('nxLessonGuideModal')">Đóng</button>
        ${subKey && unitId && nodeId ? `<button type="button" class="duo-btn duo-btn-green duo-btn-sm" onclick="closeModal('nxLessonGuideModal');launchPathNode('${subKey}','${unitId}','${nodeId}',false)">Bắt đầu luyện bài này →</button>` : ''}
      </div>
    </div>`;

  renderMathIn(body);
  m.classList.remove('hidden');
}
window.openLessonGuideModal = openLessonGuideModal;

function openSrsModal(subjectFilter = 'all') {
  DuoSound.pop();
  const m = ensureDynamicModal('nxSrsModal', 'Hộp Nhớ Ngắt Quãng (SRS — 3 Hộp Anki)', '600px');
  const body = document.getElementById('nxSrsModalBody');
  const all = DuoState.getMistakes();
  const stats = DuoState.getSrsStats ? DuoState.getSrsStats() : { total: all.length, dueNow: all.length, due: all.length, box0: all.length, box1: 0, box2: 0 };
  const dueCount = Number(stats.dueNow ?? stats.due ?? 0);
  const subjects = ['all', ...new Set(all.map(x => x.subject || x.subjectName || 'Tổng hợp'))];
  const dueList = DuoState.getDueMistakes ? DuoState.getDueMistakes(subjectFilter, false) : all;
  const subList = DuoState.getDueMistakes ? DuoState.getDueMistakes(subjectFilter, true) : all;

  const fmtNext = ts => {
    if (!ts || ts <= Date.now()) return 'Đến hạn ngay';
    const hrs = Math.ceil((ts - Date.now()) / 3600000);
    if (hrs < 24) return `Còn ${hrs} giờ`;
    return `Sau ${Math.ceil(hrs / 24)} ngày`;
  };

  body.innerHTML = `
    <div style="display:grid;gap:14px;">
      <div style="font-size:13px;color:var(--text-muted);line-height:1.5;">
        Mỗi câu làm sai đi qua 3 hộp: <b>Hộp 0</b> (ôn ngay) → trả lời đúng lên <b>Hộp 1</b> (+1 ngày) → đúng tiếp lên <b>Hộp 2</b> (+3 ngày) → đúng lần 3 sẽ tốt nghiệp khỏi kho câu sai.
      </div>

      <div class="nx-srs-grid">
        <div class="nx-srs-box due"><strong>${dueCount}</strong><span>Đến hạn ôn ngay</span></div>
        <div class="nx-srs-box b1"><strong>${Number(stats.box1 || 0)}</strong><span>Hộp 1 (Nhắc sau 1 ngày)</span></div>
        <div class="nx-srs-box b2"><strong>${Number(stats.box2 || 0)}</strong><span>Hộp 2 (Nhắc sau 3 ngày)</span></div>
      </div>

      ${all.length > 0 ? `
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${subjects.map(s => `<button type="button" class="subtab-btn ${subjectFilter === s ? 'active' : ''}" onclick="openSrsModal('${s.replace(/'/g, "\\'")}')">${s === 'all' ? `Tất cả (${all.length})` : s}</button>`).join('')}
        </div>

        <div style="display:grid;gap:7px;max-height:240px;overflow-y:auto;">
          ${subList.slice(0, 8).map(q => {
            const box = Number(q.box || 0);
            const raw = String(q.question || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
            return `
              <div class="nx-srs-item">
                <div style="min-width:0;flex:1;">
                  <div style="font-size:11px;font-weight:800;color:var(--text-muted);margin-bottom:2px;">${q.subject || q.subjectName || 'Tổng hợp'}${q.lessonTitle ? ` • ${q.lessonTitle}` : ''}</div>
                  <div style="font-weight:600;color:var(--text-strong);overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;">${raw}</div>
                </div>
                <span class="nx-m-pill ${box === 0 ? 'weak' : (box === 1 ? 'mid' : 'mastered')}" style="white-space:nowrap;">Hộp ${box} · ${fmtNext(q.nextReviewAt)}</span>
              </div>`;
          }).join('')}
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
          ${subList.length > dueList.length ? `<button type="button" class="duo-btn duo-btn-ghost duo-btn-sm" onclick="closeModal('nxSrsModal');startMistakesDrill('${subjectFilter.replace(/'/g, "\\'")}',true)">Ôn sớm toàn bộ (${subList.length} câu)</button>` : ''}
          <button type="button" class="duo-btn ${dueList.length > 0 ? 'duo-btn-red' : 'duo-btn-blue'} duo-btn-sm" onclick="closeModal('nxSrsModal');startMistakesDrill('${subjectFilter.replace(/'/g, "\\'")}',${dueList.length === 0})">
            ${dueList.length > 0 ? `Ôn ngay ${Math.min(12, dueList.length)} câu đến hạn` : `Ôn sớm ${Math.min(12, subList.length)} câu ngay`}
          </button>
        </div>` : `
        <div style="padding:22px;text-align:center;border-radius:8px;border:1px solid var(--border);background:var(--surface-soft);font-size:13.5px;font-weight:700;color:var(--text-muted);">
          Hộp Nhớ đang trống — bạn chưa có câu sai nào cần ôn lại!
        </div>`}
    </div>`;

  renderMathIn(body);
  m.classList.remove('hidden');
}
window.openSrsModal = openSrsModal;

function startMistakesDrill(subjectFilter = 'all', includeUpcoming = false) {
  let list = DuoState.getDueMistakes ? DuoState.getDueMistakes(subjectFilter, includeUpcoming) : DuoState.getMistakes();
  if (!list.length && !includeUpcoming && DuoState.getDueMistakes) {
    list = DuoState.getDueMistakes(subjectFilter, true);
    if (list.length) showToast('Không có câu đến hạn hôm nay — chuyển sang ôn sớm các câu trong Hộp Nhớ!');
  }
  if (!list.length) { showToast('Tuyệt vời! Bạn không còn câu sai nào trong Hộp Nhớ!'); return; }
  DuoSound.pop();
  startDuoLesson({
    nodeId: null,
    title: subjectFilter === 'all' ? 'Hộp Nhớ Ngắt Quãng (SRS)' : `Hộp Nhớ SRS — ${subjectFilter}`,
    kicker: 'HỘP NHỚ SRS 3 CẤP • ÔN LẠI CÂU SAI',
    baseXp: 35,
    isHeartPractice: false,
    isMistakeDrill: true,
    isLegendary: false,
    subjectName: subjectFilter === 'all' ? 'Tổng hợp' : subjectFilter,
    pages: null,
    questions: list.slice(0, 12)
  });
}
window.startMistakesDrill = startMistakesDrill;

function formatAnswerForReport(q) {
  if (!q) return '';
  if (q.qType === 'mcq') return typeof q.answer === 'number' ? LETTERS[q.answer] || String(q.answer) : '(chưa có đáp án)';
  if (q.qType === 'tf') return (q.items || []).map((it, i) => `${TF_LETTERS[i]}:${it.answer === true ? 'Đ' : it.answer === false ? 'S' : '?'}`).join(' ');
  return String(q.answer || '(chưa có đáp án)');
}

function reportCurrentLessonQuestion() {
  if (!window.NexaBugReport || !NexaBugReport.openQuestionReport) return;
  const q = duoLesson.queue[duoLesson.idx];
  if (!q) return;
  const cleanQ = String(q.question || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  NexaBugReport.openQuestionReport({
    examTitle: duoLesson.title || 'Trạm luyện NEXA',
    examId: duoLesson.nodeId || q.id || '',
    qNum: duoLesson.idx + 1,
    questionText: cleanQ,
    currentAnswer: formatAnswerForReport(q)
  });
}
window.reportCurrentLessonQuestion = reportCurrentLessonQuestion;

function askAiTutorForLesson() {
  if (!window.NexaTutor?.openExplain) return;
  const q = duoLesson.queue[duoLesson.idx];
  if (!q) return;
  let userAns = '';
  if (q.qType === 'mcq' && typeof duoLesson.currentAnswer === 'number') {
    userAns = `${LETTERS[duoLesson.currentAnswer]}. ${(q.options || [])[duoLesson.currentAnswer] || ''}`;
  } else if (q.qType === 'tf' && duoLesson.currentAnswer) {
    userAns = (q.items || []).map((_, i) => `${TF_LETTERS[i]}:${duoLesson.currentAnswer[i] === true ? 'Đúng' : duoLesson.currentAnswer[i] === false ? 'Sai' : '?'}`).join(', ');
  } else if (duoLesson.currentAnswer) {
    userAns = String(duoLesson.currentAnswer);
  }
  NexaTutor.openExplain({
    subject: duoLesson.subjectName || 'THPT 12',
    qType: q.qType || 'mcq',
    question: q.question || '',
    options: q.options || [],
    items: q.items || [],
    correctAnswer: formatAnswerForReport(q),
    userAnswer: userAns,
    existingExplain: q.explain || ''
  });
}
window.askAiTutorForLesson = askAiTutorForLesson;

function askAiTutorForQuiz() {
  if (!window.NexaTutor?.openExplain) return;
  const q = quizState.questions[quizState.currentIdx];
  if (!q) return;
  const chosen = quizState.answers[q.uid];
  let userAns = '';
  if (q.qType === 'mcq' && typeof chosen === 'number') {
    userAns = `${LETTERS[chosen]}. ${(q.options || [])[chosen] || ''}`;
  } else if (q.qType === 'tf' && chosen) {
    userAns = (q.items || []).map((_, i) => `${TF_LETTERS[i]}:${chosen[i] === true ? 'Đúng' : chosen[i] === false ? 'Sai' : '?'}`).join(', ');
  } else if (chosen !== undefined && chosen !== null) {
    userAns = String(chosen);
  }
  NexaTutor.openExplain({
    subject: quizState.exam?.subject || 'THPT 12',
    qType: q.qType || 'mcq',
    question: q.question || '',
    options: q.options || [],
    items: q.items || [],
    correctAnswer: formatAnswerForReport(q),
    userAnswer: userAns,
    existingExplain: q.explain || ''
  });
}
window.askAiTutorForQuiz = askAiTutorForQuiz;

function reportCurrentQuizQuestion() {
  if (!window.NexaBugReport || !NexaBugReport.openQuestionReport) return;
  const q = quizState.questions[quizState.currentIdx];
  if (!q) return;
  const cleanQ = String(q.question || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  NexaBugReport.openQuestionReport({
    examTitle: quizState.exam?.title || 'Phòng thi NEXA',
    examId: quizState.exam?.id || '',
    qNum: quizState.currentIdx + 1,
    questionText: cleanQ,
    currentAnswer: formatAnswerForReport(q)
  });
}
window.reportCurrentQuizQuestion = reportCurrentQuizQuestion;

// ==================== FULL-SCREEN NEXA PRACTICE ENGINE (NO HEART LOCKOUT) ====================
function startDuoLesson({ nodeId, title, kicker, baseXp, isHeartPractice, isMistakeDrill = false, isLegendary = false, subjectName = 'Lớp 12', challengeMeta = null, pages, questions }) {
  duoLesson.active = true;
  duoLesson.nodeId = nodeId;
  duoLesson.title = title;
  duoLesson.kicker = kicker;
  duoLesson.baseXp = baseXp || 30;
  duoLesson.isHeartPractice = !!isHeartPractice;
  duoLesson.isMistakeDrill = !!isMistakeDrill;
  duoLesson.isLegendary = !!isLegendary;
  duoLesson.legendaryWrongs = 0;
  duoLesson.subjectName = subjectName;
  duoLesson.challengeMeta = challengeMeta;
  duoLesson.startedAt = Date.now();
  duoLesson.pages = pages || null;
  duoLesson.queue = questions.map(q => ({ ...q }));
  duoLesson.wrongQueue = [];
  duoLesson.inReviewPhase = false;
  duoLesson.idx = 0;
  duoLesson.totalInitial = questions.length;
  duoLesson.answeredRightFirstTry = 0;
  duoLesson.answeredRightTotal = 0;
  duoLesson.totalChecks = 0;
  duoLesson.combo = 0;
  duoLesson.currentAnswer = null;
  duoLesson.checked = false;
  passageCollapsed = false;

  setScreen('lesson');
  renderDuoLessonStep();
}
window.startDuoLesson = startDuoLesson;

function renderDuoLessonStep() {
  const q = duoLesson.queue[duoLesson.idx];
  if (!q) { finishDuoLesson(); return; }

  const s = DuoState.get();
  // Progress bar based on completed questions
  const totalSteps = duoLesson.totalInitial + duoLesson.wrongQueue.length;
  const doneSteps = Math.min(totalSteps, duoLesson.answeredRightTotal);
  const pct = Math.max(4, Math.round((doneSteps / Math.max(1, totalSteps)) * 100));

  const progFill = document.getElementById('lessonProgFill');
  progFill.style.width = `${pct}%`;
  progFill.classList.toggle('combo-glow', duoLesson.combo >= 3);
  const comboEl = document.getElementById('lessonCombo');
  if (duoLesson.combo >= 2) {
    comboEl.classList.remove('hidden');
    comboEl.textContent = `🔥 ${duoLesson.combo}x`;
  } else {
    comboEl.classList.add('hidden');
  }

  document.getElementById('lessonRequeueBanner').classList.toggle('hidden', !duoLesson.inReviewPhase);
  document.getElementById('lessonKicker').textContent = duoLesson.kicker;
  document.getElementById('lessonCounter').textContent = duoLesson.inReviewPhase
    ? `Ôn câu sai ${duoLesson.idx + 1} / ${duoLesson.queue.length}`
    : `Câu ${duoLesson.idx + 1} / ${duoLesson.queue.length}`;

  // Hide feedback sheet, show footer
  document.getElementById('lessonFeedback').classList.add('hidden');
  document.getElementById('lessonFooter').classList.remove('hidden');
  const btnCheck = document.getElementById('btnLessonCheck');
  btnCheck.disabled = true;
  duoLesson.currentAnswer = null;
  duoLesson.checked = false;

  const isCropped = !!(q.crops && q.crops.length && duoLesson.pages);
  const passageHtml = buildPassageHtml(q, duoLesson.pages, duoLesson.idx + 1, 'btnLessonTogglePassage');
  const imgHtml = q.image ? `<div class="q-img-wrap"><img src="${q.image}" alt="Hình minh họa" loading="lazy"></div>` : '';

  let promptHtml = isCropped
    ? `<div class="q-crop-frame" id="lessonCropFrame"></div>`
    : `<div class="q-text">${q.question}</div>${imgHtml}`;

  let inputHtml = '';
  if (q.qType === 'mcq') {
    inputHtml = `<div class="${isCropped ? 'options-compact' : 'options'}">` +
      (q.options || ['A', 'B', 'C', 'D']).map((opt, i) => `
        <button class="opt" data-lopt="${i}">
          <span class="opt-letter">${LETTERS[i]}</span>
          <span>${isCropped ? `Chọn ${LETTERS[i]}` : opt}</span>
        </button>`).join('') + `</div>`;
  } else if (q.qType === 'tf') {
    duoLesson.currentAnswer = {};
    inputHtml = `<div class="tf-list">` + (q.items || []).map((it, i) => `
      <div class="tf-row" data-ltfrow="${i}">
        <div class="tf-top">
          <div class="tf-statement">${isCropped ? `<strong>Ý ${TF_LETTERS[i]})</strong>` : `<span class="tf-letter">${TF_LETTERS[i]})</span>${it.text}`}</div>
          <div class="tf-btns">
            <button class="tf-btn" data-ltf="${i}" data-val="true">Đúng</button>
            <button class="tf-btn" data-ltf="${i}" data-val="false">Sai</button>
          </div>
        </div>
      </div>`).join('') + `</div>`;
  } else {
    const sUnit = extractShortUnit(q);
    inputHtml = `
      <div style="margin-top:8px;">
        <div class="nx-short-row">
          <input type="text" inputmode="decimal" id="lessonShortInput" class="short-input" placeholder="Chỉ nhập số (VD: 300 hoặc 12,5)..." autocomplete="off" />
          ${sUnit ? `<span class="nx-short-unit-pill">${sUnit}</span>` : ''}
        </div>
        <div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-top:6px;">
          💡 Chỉ cần điền <b>số</b>${sUnit ? ` theo đơn vị <b>${sUnit}</b> (không cần gõ "${sUnit}")` : ' (không cần gõ đơn vị)'}.
        </div>
      </div>`;
  }

  const body = document.getElementById('lessonBody');
  body.innerHTML = `${passageHtml}${promptHtml}${inputHtml}`;

  if (q.passageCrops && q.passageCrops.length && duoLesson.pages) {
    renderCropSlicesInto(document.getElementById('passageCropFrame'), duoLesson.pages, q.passageCrops);
  }
  if (isCropped) {
    renderCropSlicesInto(document.getElementById('lessonCropFrame'), duoLesson.pages, q.crops);
  }
  const tglBtn = document.getElementById('btnLessonTogglePassage');
  if (tglBtn) {
    tglBtn.addEventListener('click', () => {
      passageCollapsed = !passageCollapsed;
      const el = document.getElementById('passageContent') || document.getElementById('passageCropFrame');
      if (el) el.classList.toggle('collapsed', passageCollapsed);
      tglBtn.textContent = passageCollapsed ? 'Mở bài đọc ▾' : 'Thu gọn ▴';
    });
  }
  renderMathIn(body);

  // Bind input interactions
  if (q.qType === 'mcq') {
    body.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
      if (duoLesson.checked) return;
      DuoSound.pop();
      duoLesson.currentAnswer = Number(b.dataset.lopt);
      body.querySelectorAll('.opt').forEach(x => x.classList.toggle('selected', x === b));
      btnCheck.disabled = false;
    }));
  } else if (q.qType === 'tf') {
    body.querySelectorAll('.tf-btn').forEach(b => b.addEventListener('click', () => {
      if (duoLesson.checked) return;
      DuoSound.pop();
      const idx = Number(b.dataset.ltf);
      const val = b.dataset.val === 'true';
      duoLesson.currentAnswer[idx] = val;
      const row = b.closest('.tf-row');
      row.querySelectorAll('.tf-btn').forEach(x => x.classList.toggle('active', x === b));
      btnCheck.disabled = Object.keys(duoLesson.currentAnswer).length < (q.items || []).length;
    }));
  } else {
    const inp = document.getElementById('lessonShortInput');
    if (inp) {
      inp.focus();
      inp.addEventListener('input', e => {
        duoLesson.currentAnswer = e.target.value;
        btnCheck.disabled = !String(e.target.value || '').trim();
      });
    }
  }
}

function checkDuoAnswer(skipped = false) {
  if (duoLesson.checked) return;
  const q = duoLesson.queue[duoLesson.idx];
  if (!q) return;
  duoLesson.checked = true;
  duoLesson.totalChecks++;

  let isCorrect = false;
  let correctLabel = '';
  const body = document.getElementById('lessonBody');

  if (q.qType === 'mcq') {
    isCorrect = !skipped && duoLesson.currentAnswer === q.answer;
    correctLabel = `Đáp án đúng: <strong>${LETTERS[q.answer]}</strong>${q.options && q.options[q.answer] && !(q.crops && q.crops.length) ? ` — ${q.options[q.answer]}` : ''}`;
    body.querySelectorAll('.opt').forEach(b => {
      const i = Number(b.dataset.lopt);
      b.disabled = true;
      if (i === q.answer) b.classList.add('correct');
      else if (i === duoLesson.currentAnswer && !isCorrect) b.classList.add('wrong');
    });
  } else if (q.qType === 'tf') {
    const ans = duoLesson.currentAnswer || {};
    const items = q.items || [];
    const rightCount = items.filter((it, i) => ans[i] === it.answer).length;
    isCorrect = !skipped && rightCount === items.length;
    correctLabel = items.map((it, i) => `${TF_LETTERS[i]}) <strong>${it.answer ? 'Đúng' : 'Sai'}</strong>`).join(' • ');
    body.querySelectorAll('.tf-btn').forEach(b => b.disabled = true);
    items.forEach((it, i) => {
      const row = body.querySelector(`.tf-row[data-ltfrow="${i}"]`);
      if (row) row.classList.add(ans[i] === it.answer ? 'ok' : 'err');
    });
  } else {
    isCorrect = !skipped && checkShortAnswer(q, duoLesson.currentAnswer);
    correctLabel = `Đáp án đúng: <strong>${q.answer}</strong>`;
    const inp = document.getElementById('lessonShortInput');
    if (inp) {
      inp.disabled = true;
      inp.style.borderColor = isCorrect ? 'var(--duo-green)' : 'var(--duo-red)';
    }
  }

  const sheet = document.getElementById('lessonFeedback');
  const nextBtn = document.getElementById('btnLessonNext');
  const state = DuoState.get();

  const tutorBtnHtml = `<div style="margin-top:8px;"><button type="button" class="duo-btn duo-btn-ghost duo-btn-sm" onclick="askAiTutorForLesson()">${window.nxIcon ? nxIcon('sparkles', 13) : ''} Hỏi Gia sư AI giải thích kỹ + Câu tương tự</button></div>`;
  if (isCorrect) {
    duoLesson.combo++;
    duoLesson.answeredRightTotal++;
    if (!duoLesson.inReviewPhase) duoLesson.answeredRightFirstTry++;
    let srsNote = '';
    if (duoLesson.isMistakeDrill && q.uid) {
      const srsRes = DuoState.reviewMistakeResult ? DuoState.reviewMistakeResult(q.uid, true) : null;
      if (srsRes?.graduated) srsNote = `<div style="margin-top:5px;font-weight:800;color:#047857;">Đã vượt qua cả 3 Hộp SRS — gỡ khỏi Kho câu sai!</div>`;
      else if (srsRes) srsNote = `<div style="margin-top:5px;font-weight:800;color:var(--nx-primary);">Đã lên Hộp ${srsRes.nextBox ?? srsRes.box ?? 1} — hẹn ôn lại sau ${srsRes.intervalDays ?? srsRes.nextDays ?? 1} ngày.</div>`;
      else DuoState.resolveMistake(q.uid);
    }
    DuoSound.correct(duoLesson.combo);
    if (duoLesson.combo >= 3) spawnFloatText(`🔥 ${duoLesson.combo}x COMBO!`);
    sheet.className = 'duo-feedback-sheet ok';
    document.getElementById('feedbackMascot').innerHTML = DuoMascot.render(duoLesson.combo >= 3 ? 'jump' : 'happy', 64, state.equippedAcc);
    document.getElementById('feedbackTitle').textContent = DuoMascot.randomPhrase('correct') + (duoLesson.combo >= 3 ? ` (🔥 ${duoLesson.combo}x)` : '');
    document.getElementById('feedbackExp').innerHTML = `${correctLabel}${q.explain ? `<div style="margin-top:4px;">${q.explain}</div>` : ''}${srsNote}${tutorBtnHtml}`;
    nextBtn.className = 'duo-btn duo-btn-green duo-btn-lg';
    nextBtn.textContent = 'TIẾP TỤC';
  } else {
    duoLesson.combo = 0;
    duoLesson.wrongQueue.push(q);
    let srsNote = '';
    if (duoLesson.isMistakeDrill && q.uid && DuoState.reviewMistakeResult) {
      DuoState.reviewMistakeResult(q.uid, false);
      srsNote = `<div style="margin-top:5px;font-weight:800;color:#e11d48;">Câu này quay về Hộp 0 để ôn lại sớm.</div>`;
    } else if (!duoLesson.isMistakeDrill) {
      DuoState.recordMistake(q, duoLesson.subjectName, duoLesson.title);
    }
    DuoSound.wrong();
    sheet.className = 'duo-feedback-sheet err';
    document.getElementById('feedbackMascot').innerHTML = DuoMascot.render('encourage', 60, state.equippedAcc);
    document.getElementById('feedbackTitle').textContent = skipped ? 'Đã bỏ qua — sẽ ôn lại cuối bài!' : DuoMascot.randomPhrase('wrong');
    document.getElementById('feedbackExp').innerHTML = `${correctLabel}${q.explain ? `<div style="margin-top:4px;">${q.explain}</div>` : ''}${srsNote}${tutorBtnHtml}`;
    nextBtn.className = 'duo-btn duo-btn-red duo-btn-lg';
    nextBtn.textContent = 'ĐÃ HIỂU →';
  }

  renderMathIn(sheet);
  document.getElementById('lessonFooter').classList.add('hidden');
  sheet.classList.remove('hidden');
}

function nextDuoLessonStep() {
  duoLesson.idx++;
  if (duoLesson.idx >= duoLesson.queue.length) {
    if (duoLesson.wrongQueue.length > 0) {
      // Wrong-question mastery loop (unlimited, no heart lockout)
      duoLesson.queue = [...duoLesson.wrongQueue];
      duoLesson.wrongQueue = [];
      duoLesson.inReviewPhase = true;
      duoLesson.idx = 0;
      showToast('🔁 Ôn lại các câu vừa làm sai để nắm chắc 100% kiến thức!');
      renderDuoLessonStep();
      return;
    }
    finishDuoLesson();
    return;
  }
  renderDuoLessonStep();
}

function finishDuoLesson() {
  duoLesson.active = false;
  if (window.DuoWidget) DuoWidget.notifyStudiedToday();
  const acc = Math.round((duoLesson.answeredRightFirstTry / Math.max(1, duoLesson.totalInitial)) * 100);
  const bonusGems = acc >= 90 ? 20 : acc >= 70 ? 15 : 10;
  const res = DuoState.addRewards({
    xp: duoLesson.baseXp + (acc === 100 ? 10 : 0),
    gems: bonusGems,
    correct: duoLesson.answeredRightTotal,
    lessons: 1,
    nodeId: duoLesson.nodeId,
    isLegendary: duoLesson.isLegendary
  });
  if (duoLesson.nodeId && DuoState.recordNodeMastery) {
    DuoState.recordNodeMastery(duoLesson.nodeId, duoLesson.answeredRightFirstTry, duoLesson.totalInitial);
  }
  Store.touchStreak();

  DuoSound.fanfare();
  launchConfetti();
  spawnFloatText(`+${res.finalXp} XP`);

  const st = DuoState.get();
  document.getElementById('completeMascot').innerHTML = DuoMascot.render('jump', 140, st.equippedAcc);
  document.getElementById('completeHeadline').textContent = duoLesson.isLegendary
    ? '👑 CHINH PHỤC ĐỈNH CAO NEXA!'
    : duoLesson.isMistakeDrill
      ? '🛡️ DIỆT SẠCH KHO CÂU SAI!'
      : (acc === 100 ? 'HOÀN HẢO 100%!' : 'HOÀN THÀNH TRẠM LUYỆN!');
  document.getElementById('completeSub').textContent = `${duoLesson.title} • ${res.mult > 1 ? '⚡ Đã áp dụng Nhân Đôi XP!' : 'Phong độ cực đỉnh HenryTheNormie!'}`;
  document.getElementById('completeXp').textContent = `+${res.finalXp} XP`;
  document.getElementById('completeAcc').textContent = `${acc}%`;
  document.getElementById('completeGems').textContent = `+${bonusGems} 🪙`;

  const elapsedSec = Math.max(1, Math.round((Date.now() - (duoLesson.startedAt || Date.now())) / 1000));
  const myName = (window.DuoCloud && DuoCloud.isLoggedIn() ? DuoCloud.getUser().displayName : st.displayName) || 'HenryTheNormie';
  const btnCh = document.getElementById('btnCompleteChallenge');
  if (duoLesson.challengeMeta) {
    lastChallengePayload = { ...duoLesson.challengeMeta, from: myName, metric: 'acc', val: acc, sec: elapsedSec };
    if (btnCh) btnCh.classList.remove('hidden');
  } else {
    lastChallengePayload = null;
    if (btnCh) btnCh.classList.add('hidden');
  }

  setScreen('complete');
  updateAllHUD();
  if (window.DuoCloud) DuoCloud.syncNow(300);
  if (window.DuoChallenge && DuoChallenge.hasActive()) {
    setTimeout(() => DuoChallenge.checkAndShowComparison({ val: acc, sec: elapsedSec }), 450);
  } else if (res.shouldCelebrateStreak) {
    setTimeout(() => showStreakCelebration(), 700);
  }
}

function showStreakCelebration() {
  const st = DuoState.get();
  const streak = Store.getStreak();
  const body = document.getElementById('streakModalBody');
  if (!body) return;
  body.innerHTML = `
    <div style="font-size:56px;line-height:1;">🔥</div>
    <div>${DuoMascot.render('jump', 110, st.equippedAcc)}</div>
    <h2 style="font-size:28px;font-weight:900;color:var(--duo-orange);">${streak} Ngày Streak!</h2>
    <p style="font-size:14px;color:var(--text-muted);font-weight:700;">Tuyệt vời HenryTheNormie! Bạn đã giữ lửa học tập hôm nay thành công. Tiếp tục phát huy nhé!</p>
    <button class="duo-btn duo-btn-gold duo-btn-lg" style="width:100%;margin-top:6px;" onclick="closeModal('streakModal')">TIẾP TỤC CHINH PHỤC</button>`;
  openModal('streakModal');
}

// ==================== TAB 2: FULL 699-EXAM BANK & COMMUNITY USER EXAMS ====================
let userBankSubFilter = 'all';
let userBankSearch = '';
let userBankVerifiedOnly = false;

function openBankFor(subKey) {
  hubSubject = (subKey === 'user' || BANK_SUBJECT_KEYS.includes(subKey)) ? subKey : 'toan';
  hubState.page = 1;
  switchTab('bank');
}
window.openBankFor = openBankFor;

function setUserBankFilter(sub) {
  userBankSubFilter = sub;
  DuoSound.pop();
  renderUserCommunityBank();
}
window.setUserBankFilter = setUserBankFilter;

function toggleUserBankVerified() {
  userBankVerifiedOnly = !userBankVerifiedOnly;
  DuoSound.pop();
  renderUserCommunityBank();
}
window.toggleUserBankVerified = toggleUserBankVerified;

function setUserBankSearch(val) {
  userBankSearch = String(val || '');
  renderUserCommunityBank();
}
window.setUserBankSearch = setUserBankSearch;

async function renderUserCommunityBank() {
  const grid = document.getElementById('mathCatalogGrid');
  const pag = document.getElementById('mathPagination');
  if (!grid) return;
  if (pag) pag.innerHTML = '';

  const doneMap = Store.getDoneMap();
  document.getElementById('hubBanner').style.background = 'linear-gradient(135deg,#4F46E5,#7C3AED)';
  document.getElementById('hubKicker').textContent = 'Kho đề mở rộng từ cộng đồng học sinh NEXA';
  document.getElementById('hubTitle').textContent = '👤 Đề Của Người Dùng';
  document.getElementById('hubDesc').textContent = 'Mỗi khi bạn hoặc bạn bè Scan đề mới (Ảnh / PDF / Word), đề sẽ tự động xuất hiện tại đây để cả cộng đồng cùng luyện tập phong phú hơn!';

  grid.className = 'exam-grid-3';
  grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;background:var(--surface);border:1.5px solid var(--border);border-radius:16px;font-weight:800;color:var(--text-muted);">⏳ Đang tải danh sách Đề của người dùng...</div>`;

  const exams = window.DuoScanner ? await DuoScanner.fetchCommunityExams() : [];
  if (hubSubject !== 'user') return;

  const doneCnt = exams.filter(x => doneMap[x.id]).length;
  const pct = exams.length ? Math.round((doneCnt / exams.length) * 100) : 0;
  document.getElementById('hubTitle').textContent = `👤 Đề Của Người Dùng (${exams.length} đề)`;
  document.getElementById('hubProgressText').textContent = `${doneCnt} / ${exams.length}`;
  document.getElementById('hubProgressFill').style.width = `${pct}%`;

  const subjects = ['all', ...new Set(exams.map(e => e.subject || 'Tổng hợp'))];
  const verifiedCount = exams.filter(e => e.verified).length;
  const q = userBankSearch.trim().toLowerCase();
  const filtered = exams.filter(e => {
    if (userBankSubFilter !== 'all' && (e.subject || 'Tổng hợp') !== userBankSubFilter) return false;
    if (userBankVerifiedOnly && !e.verified) return false;
    if (q && !((e.title || '').toLowerCase().includes(q) || (e.author || '').toLowerCase().includes(q) || (e.subject || '').toLowerCase().includes(q))) return false;
    return true;
  });

  const subRow = document.getElementById('bankSubTabs');
  if (subRow) {
    subRow.style.display = 'flex';
    subRow.innerHTML = subjects.map(s =>
      `<button class="subtab-btn ${userBankSubFilter === s ? 'active' : ''}" onclick="setUserBankFilter('${s.replace(/'/g, "\\'")}')">${s === 'all' ? `Tất cả (${exams.length})` : s}</button>`
    ).join('') + `
      <button class="subtab-btn ${userBankVerifiedOnly ? 'active' : ''}" onclick="toggleUserBankVerified()" title="Chỉ hiện các đề đã qua kiểm chứng chuẩn xác">${window.nxIcon ? nxIcon('check-circle', 13) : ''} Đã chuẩn xác (${verifiedCount})</button>
      <input type="text" class="filter-input-bare" style="margin-left:auto;max-width:240px;padding:6px 12px;border:1px solid var(--border);border-radius:8px;background:var(--surface);" placeholder="Tìm đề / tác giả..." value="${userBankSearch.replace(/"/g, '&quot;')}" oninput="setUserBankSearch(this.value)" />`;
  }

  if (!filtered.length) {
    grid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:34px 18px;background:var(--surface);border:1.5px solid var(--border);border-radius:18px;">
        <div style="font-size:38px;margin-bottom:8px;">📸</div>
        <div style="font-family:var(--font-head);font-size:18px;font-weight:800;color:var(--text-strong);margin-bottom:6px;">
          ${exams.length ? 'Không tìm thấy đề cộng đồng phù hợp!' : 'Chưa có đề nào trong Kho Đề Của Người Dùng!'}
        </div>
        <p style="font-size:13.5px;color:var(--text-muted);font-weight:600;margin-bottom:14px;">Hãy là người đầu tiên dùng AI Scan đề (Ảnh / PDF / Word) để đóng góp đề mới cho cả nhóm cùng luyện nhé!</p>
        <button class="duo-btn duo-btn-blue" onclick="DuoScanner.open('scan')">📸 Scan &amp; Đóng Góp Đề Ngay</button>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(ex => {
    const isDone = !!doneMap[ex.id];
    const best = Store.getBest(ex.id);
    const dt = ex.createdAt ? new Date(ex.createdAt).toLocaleDateString('vi-VN') : '';
    return `
      <div class="exam-card ${isDone ? 'is-done' : ''}">
        <div class="exam-card-head">
          <div class="exam-card-tags">
            <span class="tag tag-purple">${ex.subject || 'Tổng hợp'}</span>
            ${ex.verified ? `<span class="tag tag-green">Đã chuẩn xác</span>` : ''}
            <span class="tag ${ex.solveAnswers ? 'tag-green' : 'tag-slate'}">${ex.solveAnswers ? 'Có ĐA' : 'Tự làm'}</span>
            ${best ? `<span class="tag tag-gold">★ ${best}đ</span>` : ''}
          </div>
        </div>
        <div class="exam-card-title">${ex.title}</div>
        <div class="exam-card-meta">${ex.author || ex.authorName || 'Thành viên NEXA'} • ${ex.questionCount || ex.qCount || 0} câu • ${ex.timeLimit || 50}p${dt ? ` • ${dt}` : ''}</div>
        <div class="exam-card-actions" style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="duo-btn duo-btn-green duo-btn-sm" style="flex:1;" onclick="DuoScanner.launchCommunityExam('${ex.id}')">${isDone ? 'Làm lại đề' : 'Vào phòng thi'}</button>
          <button class="duo-btn duo-btn-blue duo-btn-sm" onclick="DuoScanner.openVerifyForExam('${ex.id}')" title="Tra mạng &amp; kiểm chứng chuẩn xác lại đề này">Chuẩn xác</button>
          <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="if(window.NexaPrint) NexaPrint.openForCommunityId('${ex.id}')" title="Xuất đề A4 / In PDF">In PDF</button>
        </div>
      </div>`;
  }).join('');
}

function renderBankView() {
  if (hubSubject !== 'user' && !BANK_SUBJECT_KEYS.includes(hubSubject)) hubSubject = 'toan';
  const scanAnchor = document.getElementById('bankScannerAnchor');
  if (scanAnchor && window.DuoScanner) scanAnchor.innerHTML = DuoScanner.renderSavedBannerHtml();

  // Subject switcher pills (4 Bộ GD subjects + Community "Đề của người dùng")
  document.getElementById('bankSubjectPills').innerHTML = BANK_SUBJECT_KEYS.map(k => {
    const m = SUBJECT_META[k];
    const cnt = getCatalog(k).length;
    return `<button class="bank-sub-pill ${k === hubSubject ? 'active' : ''}" onclick="openBankFor('${k}')">${m.icon} ${m.name} (${cnt})</button>`;
  }).join('') + `<button class="bank-sub-pill ${hubSubject === 'user' ? 'active' : ''}" onclick="openBankFor('user')">👤 Đề của người dùng</button>`;

  const mainTabsEl = document.getElementById('bankMainTabs');
  const filterBarEl = document.querySelector('#viewBank .filter-bar-clean');
  const advRowEl = document.getElementById('advFilterRow');
  const randomBtnEl = document.getElementById('btnRandomExam');

  if (hubSubject === 'user') {
    if (mainTabsEl) mainTabsEl.style.display = 'none';
    if (filterBarEl) filterBarEl.style.display = 'none';
    if (advRowEl) advRowEl.classList.add('hidden');
    if (randomBtnEl) randomBtnEl.style.display = 'none';
    renderUserCommunityBank();
    return;
  }

  if (mainTabsEl) mainTabsEl.style.display = '';
  if (filterBarEl) filterBarEl.style.display = '';
  if (randomBtnEl) randomBtnEl.style.display = '';

  const cfg = getHubConfig(hubSubject);
  const doneMap = Store.getDoneMap();

  // Banner
  const total = cfg.catalog.length;
  const doneCnt = cfg.catalog.filter(x => doneMap[x.id]).length;
  const pct = total ? Math.round((doneCnt / total) * 100) : 0;
  document.getElementById('hubBanner').style.background = cfg.color;
  document.getElementById('hubKicker').textContent = `Kho đề chuẩn Bộ GD&ĐT • Phòng thi không mất Tim`;
  document.getElementById('hubTitle').textContent = `${cfg.icon} ${cfg.name} (${total} đề)`;
  document.getElementById('hubDesc').textContent = cfg.matrixDesc;
  document.getElementById('hubProgressText').textContent = `${doneCnt} / ${total}`;
  document.getElementById('hubProgressFill').style.width = `${pct}%`;

  // Ensure valid cat
  const hasLop12 = cfg.catalog.some(x => x.c === 'lop-12');
  const hasTN = cfg.catalog.some(x => x.c === 'tot-nghiep');
  const hasSpec = cfg.catalog.some(x => x.c === 'dac-biet');
  if (hubState.cat === 'lop-12' && !hasLop12) hubState.cat = hasTN ? 'tot-nghiep' : 'dac-biet';
  if (hubState.cat === 'dac-biet' && !hasSpec) hubState.cat = hasLop12 ? 'lop-12' : 'tot-nghiep';

  const mainTabs = [
    ...(hasLop12 ? [{ id: 'lop-12', label: `Lớp 12 (${cfg.catalog.filter(x => x.c === 'lop-12').length})` }] : []),
    ...(hasTN ? [{ id: 'tot-nghiep', label: `Tốt nghiệp THPT (${cfg.catalog.filter(x => x.c === 'tot-nghiep').length})` }] : []),
    ...(hasSpec ? [{ id: 'dac-biet', label: `★ Bài làm đặc biệt (${cfg.catalog.filter(x => x.c === 'dac-biet').length})` }] : [])
  ];
  document.getElementById('bankMainTabs').innerHTML = mainTabs.map(t =>
    `<button class="hub-main-btn ${hubState.cat === t.id ? 'active' : ''}" data-cat="${t.id}">${t.label}</button>`
  ).join('');
  document.querySelectorAll('#bankMainTabs .hub-main-btn').forEach(b => b.addEventListener('click', () => {
    hubState.cat = b.dataset.cat;
    hubState.sub = hubState.cat === 'lop-12' ? 'all' : hubState.cat === 'tot-nghiep' ? 'all' : 'empire';
    hubState.page = 1;
    renderBankView();
  }));

  // Subtabs
  const subRow = document.getElementById('bankSubTabs');
  if (hubState.cat === 'lop-12') {
    const subs = [
      { id: 'all', label: 'Tất cả Lớp 12' },
      { id: 'gk1', label: 'Giữa kì 1' },
      { id: 'ck1', label: 'Cuối kì 1' },
      { id: 'gk2', label: 'Giữa kì 2' },
      { id: 'ck2', label: 'Cuối kì 2' }
    ];
    if (!subs.some(s => s.id === hubState.sub)) hubState.sub = 'all';
    subRow.innerHTML = subs.map(s => {
      const cnt = s.id === 'all' ? cfg.catalog.filter(x => x.c === 'lop-12').length : cfg.catalog.filter(x => x.c === 'lop-12' && x.s === s.id).length;
      return `<button class="subtab-btn ${hubState.sub === s.id ? 'active' : ''}" data-sub="${s.id}">${s.label} (${cnt})</button>`;
    }).join('');
  } else if (hubState.cat === 'tot-nghiep') {
    const subs = [
      { id: 'all', label: 'Tất cả TN' },
      { id: 'de-that', label: 'Đề chính thức & Minh họa' },
      { id: 'thi-thu', label: 'Thi thử các tỉnh' }
    ];
    if (!subs.some(s => s.id === hubState.sub)) hubState.sub = 'all';
    subRow.innerHTML = subs.map(s => {
      const cnt = s.id === 'all' ? cfg.catalog.filter(x => x.c === 'tot-nghiep').length : cfg.catalog.filter(x => x.c === 'tot-nghiep' && x.s === s.id).length;
      return `<button class="subtab-btn ${hubState.sub === s.id ? 'active' : ''}" data-sub="${s.id}">${s.label} (${cnt})</button>`;
    }).join('');
  } else {
    subRow.innerHTML = '';
  }
  subRow.querySelectorAll('.subtab-btn').forEach(b => b.addEventListener('click', () => {
    hubState.sub = b.dataset.sub;
    hubState.page = 1;
    renderBankView();
  }));

  // Province select
  const provSel = document.getElementById('mProvince');
  const provs = [...new Set(cfg.catalog.filter(x => x.p && (hubState.region === 'all' || x.r === hubState.region)).map(x => x.p))].sort();
  provSel.innerHTML = `<option value="all">Tất cả tỉnh/thành (${provs.length})</option>` + provs.map(p => `<option value="${p}" ${hubState.province === p ? 'selected' : ''}>${p}</option>`).join('');

  renderBankCatalogList();
}

function getFilteredHubExams() {
  const cfg = getHubConfig(hubSubject);
  const doneMap = Store.getDoneMap();
  const bm = Store.getBookmarks();
  const q = (hubState.search || '').trim().toLowerCase();

  return cfg.catalog.filter(x => {
    if (x.c !== hubState.cat) return false;
    if (hubState.cat !== 'dac-biet' && hubState.sub !== 'all' && x.s !== hubState.sub) return false;
    if (hubState.chip === 'cur2018' && x.cur !== '2018') return false;
    if (hubState.chip === 'cur2006' && x.cur !== '2006') return false;
    if (hubState.chip === 'so' && !/sở|chính thức|minh họa/i.test(x.t)) return false;
    if (hubState.chip === 'todo' && doneMap[x.id]) return false;
    if (hubState.chip === 'done' && !doneMap[x.id]) return false;
    if (hubState.chip === 'saved' && !bm[x.id]) return false;
    if (hubState.year !== 'all' && String(x.y) !== hubState.year) return false;
    if (hubState.region !== 'all' && x.r !== hubState.region) return false;
    if (hubState.province !== 'all' && x.p !== hubState.province) return false;
    if (q && !(x.t.toLowerCase().includes(q) || (x.p || '').toLowerCase().includes(q))) return false;
    return true;
  });
}

function renderBankCatalogList() {
  const list = getFilteredHubExams();
  const doneMap = Store.getDoneMap();
  const bm = Store.getBookmarks();
  const totalPages = Math.max(1, Math.ceil(list.length / hubState.perPage));
  if (hubState.page > totalPages) hubState.page = totalPages;
  const slice = list.slice((hubState.page - 1) * hubState.perPage, hubState.page * hubState.perPage);

  document.getElementById('mathResultCount').textContent = `${list.length} đề`;
  const grid = document.getElementById('mathCatalogGrid');
  grid.className = hubState.viewMode === 'list' ? 'exam-list-compact' : 'exam-grid-3';

  if (!slice.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:34px;background:var(--surface);border:2px solid var(--border);border-radius:16px;color:var(--text-muted);font-weight:700;">Không tìm thấy đề phù hợp bộ lọc. Bấm "Xóa lọc" để xem toàn bộ đề nhé!</div>`;
    document.getElementById('mathPagination').innerHTML = '';
    return;
  }

  grid.innerHTML = slice.map(ex => {
    const isDone = !!doneMap[ex.id];
    const best = Store.getBest(ex.id);
    const isSaved = !!bm[ex.id];
    return `
      <div class="exam-card ${isDone ? 'is-done' : ''}">
        <div class="exam-card-head">
          <div class="exam-card-tags">
            <span class="tag ${ex.cur === '2018' ? 'tag-blue' : 'tag-slate'}">${ex.cur === '2018' ? 'GDPT 2018' : 'CT 2006'}</span>
            ${ex.y ? `<span class="tag tag-purple">${ex.y}</span>` : ''}
            ${best ? `<span class="tag tag-green">★ ${best}đ</span>` : ''}
          </div>
          <button class="btn-star ${isSaved ? 'saved' : ''}" data-bm="${ex.id}" title="Lưu đề">${isSaved ? '★' : '☆'}</button>
        </div>
        <div class="exam-card-title">${ex.t}</div>
        <div class="exam-card-meta">${ex.n || ex.q || 22} câu • ${ex.tl || 50} phút${ex.p ? ` • ${ex.p}` : ''}</div>
        <div class="exam-card-actions">
          <button class="duo-btn duo-btn-green duo-btn-sm" style="flex:1;" onclick="openInteractiveExam('${hubSubject}','${ex.id}')">${isDone ? 'Làm lại' : 'Vào phòng thi'}</button>
        </div>
      </div>`;
  }).join('');

  grid.querySelectorAll('.btn-star').forEach(b => b.addEventListener('click', () => {
    Store.toggleBookmark(b.dataset.bm);
    DuoSound.pop();
    renderBankCatalogList();
  }));

  const pag = document.getElementById('mathPagination');
  if (totalPages <= 1) { pag.innerHTML = ''; return; }
  let pHtml = '';
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - hubState.page) <= 2) {
      pHtml += `<button class="page-btn ${p === hubState.page ? 'active' : ''}" data-p="${p}">${p}</button>`;
    } else if (Math.abs(p - hubState.page) === 3) {
      pHtml += `<span style="padding:6px;color:var(--text-muted);font-weight:800;">…</span>`;
    }
  }
  pag.innerHTML = pHtml;
  pag.querySelectorAll('.page-btn').forEach(b => b.addEventListener('click', () => {
    hubState.page = Number(b.dataset.p);
    renderBankCatalogList();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }));
}

// ==================== TAB 3: SPECIAL & PURE THEORY HUB ====================
function renderSpecialHub() {
  const wrap = document.getElementById('specialHubWrap');
  if (!wrap) return;
  const physBank = window.PHYSICS_THEORY_BANK || [];
  const physTotal = physBank.reduce((a, ch) => a + (ch.mcq?.length || 0) + (ch.tf?.length || 0), 0);

  const empireExams = [
    ...(window.MATH_EXAMS_INDEX || []).filter(x => x.c === 'dac-biet').map(x => ({ ...x, subKey: 'toan' })),
    ...(window.PHYSICS_EXAMS_INDEX || []).filter(x => x.c === 'dac-biet').map(x => ({ ...x, subKey: 'vat-li' })),
    ...(window.ENGLISH_EXAMS_INDEX || []).filter(x => x.c === 'dac-biet').map(x => ({ ...x, subKey: 'anh' }))
  ];

  let contentHtml = '';
  if (specialSubTab === 'empire') {
    contentHtml = `
      <div class="exam-grid-3">
        ${empireExams.map(ex => {
          const m = SUBJECT_META[ex.subKey];
          const best = Store.getBest(ex.id);
          return `
            <div class="exam-card" style="border-color:${m.color};">
              <div class="exam-card-head">
                <div class="exam-card-tags">
                  <span class="tag tag-amber">★ EMPIRE TEAM</span>
                  <span class="tag tag-blue">${m.short}</span>
                  ${best ? `<span class="tag tag-green">★ ${best}đ</span>` : ''}
                </div>
              </div>
              <div class="exam-card-title">${ex.t}</div>
              <div class="exam-card-meta">${ex.n || ex.q || 22} câu • ${ex.tl || 50} phút • Đáp án &amp; giải thích chi tiết</div>
              <div class="exam-card-actions">
                <button class="duo-btn duo-btn-green duo-btn-sm" style="flex:1;" onclick="openInteractiveExam('${ex.subKey}','${ex.id}')">Làm full đề</button>
              </div>
            </div>`;
        }).join('')}
      </div>`;
  } else if (specialSubTab === 'phys-theory') {
    contentHtml = `
      <div class="duo-card" style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;background:linear-gradient(135deg,#FF9600,#EA580C);color:#fff;border-color:#C2410C;">
        <div>
          <div style="font-size:12px;font-weight:900;text-transform:uppercase;opacity:.9;">⚡ Ngân hàng Thuần Lý Thuyết Vật lí 12</div>
          <h3 style="font-family:var(--font-head);font-size:21px;font-weight:900;margin:4px 0;">4 Chương SGK Mới • ${physTotal} Câu Không Tính Toán</h3>
          <p style="font-size:13.5px;opacity:.95;">Luyện từng trạm thông minh (Combo XP, tự ôn lại câu sai, không mất tim) hoặc thi thử bấm giờ 30 phút!</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="duo-btn duo-btn-white duo-btn-sm" onclick="startPhysTheoryRandom('duo')">⚡ Luyện Chặng NEXA (15 câu)</button>
          <button class="duo-btn duo-btn-white duo-btn-sm" onclick="startPhysTheoryRandom('exam')">⏱️ Thi 18 TN + 4 Đ/S</button>
        </div>
      </div>
      <div class="exam-grid-3" style="margin-top:16px;">
        ${physBank.map((ch, idx) => `
          <div class="exam-card">
            <div class="exam-card-tags">
              <span class="tag tag-amber">${ch.kicker}</span>
              <span class="tag tag-green">${ch.mcq.length} TN + ${ch.tf.length} Đ/S</span>
            </div>
            <div class="exam-card-title">${ch.title}</div>
            <div class="exam-card-meta">${ch.desc}</div>
            <div class="exam-card-actions">
              <button class="duo-btn duo-btn-green duo-btn-sm" style="flex:1;" onclick="startPhysTheoryChapter(${idx},'duo')">⚡ Luyện NEXA</button>
              <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="startPhysTheoryChapter(${idx},'exam')">📝 Phòng thi</button>
            </div>
          </div>`).join('')}
      </div>`;
  } else {
    contentHtml = CHEM_LESSONS.map(les => `
      <div style="margin-bottom:22px;">
        <h3 style="font-family:var(--font-head);font-size:19px;font-weight:900;margin-bottom:10px;">🧪 ${les.kicker}: ${les.title} <span style="font-size:13px;color:var(--text-muted);font-weight:700;">(${les.meta})</span></h3>
        <div class="exam-grid-3">
          ${les.exams.map(ex => `
            <div class="exam-card">
              <div class="exam-card-title">${ex.title}</div>
              <div class="exam-card-meta">${ex.desc}</div>
              <div class="exam-card-actions">
                <button class="duo-btn duo-btn-green duo-btn-sm" style="flex:1;" onclick="openChemLessonExam('${les.id}','${ex.id}')">Làm bài (${ex.timeLimit}p)</button>
              </div>
            </div>`).join('')}
        </div>
      </div>`).join('');
  }

  wrap.innerHTML = `
    <div style="margin-bottom:16px;">
      <h2 style="font-family:var(--font-head);font-size:24px;font-weight:900;">⭐ Khu Đặc Biệt &amp; Lý Thuyết Chuyên Sâu</h2>
      <p style="font-size:14px;color:var(--text-muted);font-weight:600;margin-top:4px;">Trọn bộ 5 đề Empire Team, ${physTotal} câu Lý thuyết Vật lí 12 và 226 câu Hóa Polymer SGK.</p>
    </div>
    <div class="hub-main-tabs" style="margin-bottom:18px;">
      <button class="hub-main-btn ${specialSubTab === 'empire' ? 'active' : ''}" onclick="setSpecialSubTab('empire')">★ Empire Team (${empireExams.length} đề)</button>
      <button class="hub-main-btn ${specialSubTab === 'phys-theory' ? 'active' : ''}" onclick="setSpecialSubTab('phys-theory')">⚡ Đề Lý thuyết Vật lí 12 (${physTotal} câu)</button>
      <button class="hub-main-btn ${specialSubTab === 'chem-polymer' ? 'active' : ''}" onclick="setSpecialSubTab('chem-polymer')">🧪 Hóa Polymer SGK (226 câu)</button>
    </div>
    ${contentHtml}`;
}

function setSpecialSubTab(t) { specialSubTab = t; DuoSound.pop(); renderSpecialHub(); }
window.setSpecialSubTab = setSpecialSubTab;

function startPhysTheoryChapter(chIdx, mode) {
  const ch = (window.PHYSICS_THEORY_BANK || [])[chIdx];
  if (!ch) return;
  const qs = [
    ...ch.mcq.map(q => ({ ...q, qType: 'mcq', uid: 'p_' + q.id })),
    ...ch.tf.map(q => ({ ...q, qType: 'tf', uid: 'p_' + q.id }))
  ];
  if (mode === 'duo') {
    startDuoLesson({
      nodeId: `pt_ch_${chIdx}`,
      title: `Lý thuyết ${ch.kicker}: ${ch.title}`,
      kicker: 'LÝ THUYẾT VẬT LÍ 12 • NEXA',
      baseXp: 40,
      isHeartPractice: false,
      questions: pickRandom(qs, 12)
    });
  } else {
    launchInteractiveQuiz({
      id: `pt-ch-${chIdx}`, title: `Lý thuyết ${ch.kicker}: ${ch.title}`,
      type: 'physics-moet', timeLimit: 35, questions: qs, subject: 'Vật lí 12'
    });
  }
}
window.startPhysTheoryChapter = startPhysTheoryChapter;

function startPhysTheoryRandom(mode) {
  const bank = window.PHYSICS_THEORY_BANK || [];
  const allMcq = bank.flatMap(ch => ch.mcq.map(q => ({ ...q, qType: 'mcq', uid: 'p_' + q.id })));
  const allTf = bank.flatMap(ch => ch.tf.map(q => ({ ...q, qType: 'tf', uid: 'p_' + q.id })));
  if (mode === 'duo') {
    startDuoLesson({
      nodeId: null,
      title: 'Tổng ôn Lý thuyết Vật lí 12 (15 câu)',
      kicker: 'TỔNG ÔN LÝ THUYẾT VẬT LÍ',
      baseXp: 35,
      isHeartPractice: false,
      questions: [...pickRandom(allMcq, 13), ...pickRandom(allTf, 2)]
    });
  } else {
    launchInteractiveQuiz({
      id: 'pt-all-moet', title: 'Đề Tổng Ôn Lý Thuyết Vật lí 12 (18 TN + 4 Đ/S)',
      type: 'physics-moet', timeLimit: 30,
      questions: [...pickRandom(allMcq, 18), ...pickRandom(allTf, 4)],
      subject: 'Vật lí 12'
    });
  }
}
window.startPhysTheoryRandom = startPhysTheoryRandom;

function startDgnlMockExam() {
  startDgnlFullVactExam(40, 40);
}
window.startDgnlMockExam = startDgnlMockExam;

// ==================== TAB 3B: DEDICATED ĐÁNH GIÁ NĂNG LỰC (V-ACT & HSA) HUB ====================
function getDgnlSubjectPools() {
  const s = window.DGNL_SUBJECTS_BANK || {};
  const dg = window.DGNL_BANK || [];
  const m = window.MINED_THEORY_BANK || {};
  const tag = (arr, p) => (arr || []).map((q, i) => ({ ...q, qType: q.qType || 'mcq', uid: `${p}_${q.id || i}` }));

  return [
    { id: 'vietnamese', group: 'Phần 1: Sử dụng Ngôn ngữ', icon: '📖', name: 'Tiếng Việt', color: '#EC4899', qs: [...tag(dg[2]?.mcq || [], 'dgv'), ...tag(s.vietnamese || [], 'dgsv')] },
    { id: 'english',    group: 'Phần 1: Sử dụng Ngôn ngữ', icon: '🇬🇧', name: 'Tiếng Anh', color: '#CE82FF', qs: [...tag((window.ENGLISH_VOCAB_BANK || []).flatMap(u => u.mcq || []), 'dge1'), ...tag(m.english?.mcq || [], 'dge2')] },
    { id: 'math',       group: 'Phần 2: Toán học',         icon: '📐', name: 'Toán học',  color: '#1CB0F6', qs: [...tag(dg[0]?.mcq || [], 'dgm0'), ...tag((window.MATH_THEORY_BANK || []).flatMap(c => c.mcq || []), 'dgm1'), ...tag(m.math?.mcq || [], 'dgm2')] },
    { id: 'logic',      group: 'Phần 3: Tư duy Khoa học',  icon: '🧩', name: 'Logic & Số liệu', color: '#6366F1', qs: [...tag(dg[1]?.mcq || [], 'dgl1'), ...tag(window.DGNL_LOGIC_BANK || [], 'dglg'), ...tag(dg[1]?.tf || [], 'dgltf')] },
    { id: 'physics',    group: 'Phần 3: Tư duy Khoa học',  icon: '⚡', name: 'Vật lí',    color: '#FF9600', qs: [...tag((window.PHYSICS_THEORY_BANK || []).flatMap(c => c.mcq || []), 'dgp1'), ...tag(m.physics?.mcq || [], 'dgp2')] },
    { id: 'chemistry',  group: 'Phần 3: Tư duy Khoa học',  icon: '🧪', name: 'Hóa học',   color: '#10B981', qs: [...tag((window.CHEM_THEORY_BANK || []).flatMap(c => c.mcq || []), 'dgc1'), ...tag(m.chemistry?.mcq || [], 'dgc2')] },
    { id: 'biology',    group: 'Phần 3: Tư duy Khoa học',  icon: '🧬', name: 'Sinh học',  color: '#10B981', qs: tag(s.biology || [], 'dgb') },
    { id: 'history',    group: 'Phần 3: Tư duy Khoa học',  icon: '🏛️', name: 'Lịch sử',   color: '#D97706', qs: tag(s.history || [], 'dgh') },
    { id: 'geography',  group: 'Phần 3: Tư duy Khoa học',  icon: '🌍', name: 'Địa lí',    color: '#0EA5E9', qs: tag(s.geography || [], 'dgg') },
    { id: 'civics',     group: 'Phần 3: Tư duy Khoa học',  icon: '⚖️', name: 'Kinh tế & Pháp luật', color: '#8B5CF6', qs: tag(s.civics || [], 'dgk') }
  ];
}

function seededPick(arr, count, seed) {
  const copy = [...(arr || [])];
  let s = seed >>> 0;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function getDgnlFixedExams() {
  const official = (window.DGNL_EXAMS_INDEX || []).map(ex => ({
    id: ex.id, kind: 'hsa', isPdf: true, title: ex.t, badge: ex.et,
    subLabel: `${ex.sub} • Đề PDF gốc`, count: ex.n, tl: ex.tl
  }));
  const vact = Array.from({ length: 30 }, (_, i) => ({
    id: `vact_std_${i + 1}`, kind: 'vact', isPdf: false, seed: 202600 + i * 37,
    title: `Đề Thi Thử ĐGNL ĐHQG TP.HCM (V-ACT) — Đề Số ${i + 1}`,
    badge: 'V-ACT • ĐHQG HCM', subLabel: '4 phần: Tiếng Việt (30) • Anh (30) • Toán (30) • Logic & KH (30)', count: 120, tl: 120
  }));
  const hsa = Array.from({ length: 20 }, (_, i) => ({
    id: `hsa_std_${i + 1}`, kind: 'hsa', isPdf: false, seed: 302600 + i * 53,
    title: `Đề Thi Thử ĐGNL ĐHQG Hà Nội (HSA) — Đề Số ${i + 1}`,
    badge: 'HSA • ĐHQG HN', subLabel: '3 phần: Định lượng • Định tính • Logic & Khoa học', count: 75, tl: 75
  }));
  return [...official, ...vact, ...hsa];
}

function startDgnlFixedExam(examId) {
  const ex = getDgnlFixedExams().find(x => x.id === examId);
  if (!ex) return;
  if (ex.isPdf) { openInteractiveExam('dgnl', ex.id); return; }
  const pools = getDgnlSubjectPools();
  const byId = id => (pools.find(p => p.id === id)?.qs || []).filter(q => q.qType === 'mcq');
  const sciPool = [...byId('logic'), ...byId('physics'), ...byId('chemistry'), ...byId('biology'), ...byId('history'), ...byId('geography'), ...byId('civics')];
  let qs = [];
  if (ex.kind === 'vact') {
    const pureSci = [...byId('physics'), ...byId('chemistry'), ...byId('biology'), ...byId('history'), ...byId('geography'), ...byId('civics')];
    qs = [
      ...seededPick(byId('vietnamese'), 30, ex.seed + 1).map(q => ({ ...q, partLabel: 'Phần 1: Tiếng Việt (1–30)' })),
      ...seededPick(byId('english'), 30, ex.seed + 2).map(q => ({ ...q, partLabel: 'Phần 1: Tiếng Anh (31–60)' })),
      ...seededPick(byId('math'), 30, ex.seed + 3).map(q => ({ ...q, partLabel: 'Phần 2: Toán học (61–90)' })),
      ...seededPick(byId('logic'), 12, ex.seed + 4).map(q => ({ ...q, partLabel: 'Phần 3: Logic & Phân tích số liệu (91–102)' })),
      ...seededPick(pureSci, 18, ex.seed + 5).map(q => ({ ...q, partLabel: 'Phần 3: Suy luận Khoa học (103–120)' }))
    ];
  } else {
    qs = [
      ...seededPick(byId('math'), 25, ex.seed + 1).map(q => ({ ...q, partLabel: 'Phần 1: Tư duy Định lượng (Toán)' })),
      ...seededPick(byId('vietnamese'), 25, ex.seed + 2).map(q => ({ ...q, partLabel: 'Phần 2: Tư duy Định tính (Ngôn ngữ)' })),
      ...seededPick([...byId('english'), ...sciPool], 25, ex.seed + 3).map(q => ({ ...q, partLabel: 'Phần 3: Khoa học & Tiếng Anh' }))
    ];
  }
  launchInteractiveQuiz({
    id: ex.id, title: ex.title, type: 'dgnl-mock', timeLimit: ex.tl,
    challengeMeta: { k: 'dgnl_fixed', id: ex.id, t: ex.title },
    questions: qs, subject: `ĐGNL • ${ex.badge}`
  });
}
window.startDgnlFixedExam = startDgnlFixedExam;

function setDgnlExamFilter(f) { dgnlExamFilter = f; DuoSound.pop(); renderDgnlHub(); }
window.setDgnlExamFilter = setDgnlExamFilter;

function renderDgnlHub() {
  const wrap = document.getElementById('dgnlHubWrap');
  if (!wrap) return;
  const pools = getDgnlSubjectPools();
  const lessonCount = p => Math.max(1, Math.ceil(p.qs.length / 20));
  const totalLessons = pools.reduce((a, p) => a + lessonCount(p), 0);
  const allExams = getDgnlFixedExams();
  const doneMap = Store.getDoneMap();

  const tabsHtml = `
    <div class="hub-main-tabs" style="margin-bottom:16px;">
      <button class="hub-main-btn ${dgnlSubTab === 'overview' ? 'active' : ''}" onclick="setDgnlSubTab('overview')">🎯 Tổng quan (${totalLessons} bài)</button>
      <button class="hub-main-btn ${dgnlSubTab === 'exams' ? 'active' : ''}" onclick="setDgnlSubTab('exams')">📄 Kho Đề ĐGNL (${allExams.length} đề)</button>
      ${pools.map(p => `<button class="hub-main-btn ${dgnlSubTab === p.id ? 'active' : ''}" onclick="setDgnlSubTab('${p.id}')">${p.icon} ${p.name} (${lessonCount(p)} bài)</button>`).join('')}
    </div>`;

  let bodyHtml = '';
  if (dgnlSubTab === 'exams') {
    const filtered = allExams.filter(x => dgnlExamFilter === 'all' || x.kind === dgnlExamFilter);
    bodyHtml = `
      <div class="subtabs-row" style="margin-bottom:14px;">
        <button class="subtab-btn ${dgnlExamFilter === 'all' ? 'active' : ''}" onclick="setDgnlExamFilter('all')">Tất cả (${allExams.length} đề)</button>
        <button class="subtab-btn ${dgnlExamFilter === 'vact' ? 'active' : ''}" onclick="setDgnlExamFilter('vact')">V-ACT ĐHQG TP.HCM (${allExams.filter(x => x.kind === 'vact').length} đề)</button>
        <button class="subtab-btn ${dgnlExamFilter === 'hsa' ? 'active' : ''}" onclick="setDgnlExamFilter('hsa')">HSA ĐHQG Hà Nội (${allExams.filter(x => x.kind === 'hsa').length} đề)</button>
      </div>
      <div class="exam-grid-3">
        ${filtered.map(ex => {
          const isDone = !!doneMap[ex.id];
          const best = Store.getBest(ex.id);
          return `
            <div class="exam-card ${isDone ? 'is-done' : ''}" style="${ex.isPdf ? 'border-color:#6366F1;' : ''}">
              <div class="exam-card-tags">
                <span class="tag ${ex.kind === 'vact' ? 'tag-purple' : 'tag-blue'}">${ex.badge}</span>
                <span class="tag tag-slate">${ex.tl} phút</span>
                ${best ? `<span class="tag tag-green">★ ${best}đ</span>` : ''}
              </div>
              <div class="exam-card-title">${ex.title}</div>
              <div class="exam-card-meta">${ex.subLabel} • Chấm điểm tự động &amp; lưu điểm cao nhất.</div>
              <div class="exam-card-actions">
                <button class="duo-btn duo-btn-green duo-btn-sm" style="flex:1;" onclick="startDgnlFixedExam('${ex.id}')">${isDone ? 'Làm lại đề' : 'Vào phòng thi'}</button>
              </div>
            </div>`;
        }).join('')}
      </div>`;
  } else if (dgnlSubTab === 'overview') {
    const groups = [...new Set(pools.map(p => p.group))];
    const featuredExams = allExams.slice(0, 4);
    const topExamsHtml = `
      <div style="margin-bottom:22px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
          <h3 style="font-size:17px;font-weight:900;color:var(--text-strong);">📄 Kho Đề Thi Thử ĐGNL Nổi Bật (${allExams.length} đề V-ACT &amp; HSA)</h3>
          <button class="duo-btn duo-btn-blue duo-btn-sm" onclick="setDgnlSubTab('exams')">Xem trọn bộ ${allExams.length} đề →</button>
        </div>
        <div class="exam-grid-3">
          ${featuredExams.map(ex => `
            <div class="exam-card" style="${ex.isPdf ? 'border-color:#6366F1;' : ''}">
              <div class="exam-card-tags">
                <span class="tag ${ex.kind === 'vact' ? 'tag-purple' : 'tag-blue'}">${ex.badge}</span>
                <span class="tag tag-green">${ex.tl} phút</span>
              </div>
              <div class="exam-card-title">${ex.title}</div>
              <div class="exam-card-meta">${ex.subLabel}</div>
              <div class="exam-card-actions">
                <button class="duo-btn duo-btn-green duo-btn-sm" style="flex:1;" onclick="startDgnlFixedExam('${ex.id}')">Vào phòng thi</button>
              </div>
            </div>`).join('')}
        </div>
      </div>`;
    bodyHtml = topExamsHtml + groups.map(g => `
      <div style="margin-bottom:20px;">
        <h3 style="font-size:17px;font-weight:900;color:var(--text-strong);margin-bottom:10px;">${g}</h3>
        <div class="exam-grid-3">
          ${pools.filter(p => p.group === g).map(p => `
            <div class="exam-card">
              <div class="exam-card-head">
                <div class="exam-card-tags">
                  <span class="tag tag-purple">${p.icon} ${p.name}</span>
                  <span class="tag tag-green">${lessonCount(p)} bài luyện</span>
                </div>
              </div>
              <div class="exam-card-title">Luyện chuyên sâu ${p.name} chuẩn ĐGNL</div>
              <div class="exam-card-meta">Gồm ${lessonCount(p)} bài ngắn luyện tương tác NEXA hoặc thi bấm giờ chuyên môn.</div>
              <div class="exam-card-actions">
                <button class="duo-btn duo-btn-green duo-btn-sm" style="flex:1;" onclick="setDgnlSubTab('${p.id}')">Mở ${lessonCount(p)} bài học</button>
                <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="startDgnlSubjectDrill('${p.id}',0,20,'exam')">⏱️ Luyện nhanh</button>
              </div>
            </div>`).join('')}
        </div>
      </div>`).join('');
  } else {
    const p = pools.find(x => x.id === dgnlSubTab) || pools[0];
    const chunkSize = 20;
    const totalChunks = lessonCount(p);
    const cards = [];
    for (let i = 0; i < totalChunks; i++) {
      const start = i * chunkSize;
      const end = Math.min(p.qs.length, start + chunkSize);
      if (end - start <= 0) continue;
      cards.push(`
        <div class="exam-card">
          <div class="exam-card-tags">
            <span class="tag tag-blue">${p.icon} ${p.name}</span>
            <span class="tag tag-green">Bài ${i + 1} / ${totalChunks}</span>
          </div>
          <div class="exam-card-title">${p.name} ĐGNL — Bài luyện số ${i + 1}</div>
          <div class="exam-card-meta">Có đáp án &amp; giải thích chi tiết, tự gom câu sai vào Kho Câu Sai.</div>
          <div class="exam-card-actions">
            <button class="duo-btn duo-btn-green duo-btn-sm" style="flex:1;" onclick="startDgnlSubjectDrill('${p.id}',${start},${end},'duo')">⚡ Luyện NEXA</button>
            <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="startDgnlSubjectDrill('${p.id}',${start},${end},'exam')">⏱️ Bấm giờ</button>
          </div>
        </div>`);
    }
    bodyHtml = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;flex-wrap:wrap;">
        <h3 style="font-size:19px;font-weight:900;">${p.icon} ${p.name} — ${cards.length} bài luyện</h3>
        <button class="duo-btn duo-btn-blue duo-btn-sm" onclick="startDgnlSubjectDrill('${p.id}',-1,30,'exam')">🎲 Bốc bài ngẫu nhiên</button>
      </div>
      <div class="exam-grid-3">${cards.join('')}</div>`;
  }

  wrap.innerHTML = `
    <div class="hub-banner" style="background:linear-gradient(135deg,#4F46E5,#9333EA);margin-bottom:18px;">
      <div>
        <div class="hub-kicker">Khu riêng biệt • Chuẩn ĐHQG TP.HCM (V-ACT) &amp; ĐHQG Hà Nội (HSA)</div>
        <h1 class="hub-title">🧠 Đánh Giá Năng Lực (${allExams.length} đề thi • ${totalLessons} bài luyện)</h1>
        <p class="hub-desc">Chia rõ 10 phân môn: Tiếng Việt • Tiếng Anh • Toán học • Logic • Lý • Hóa • Sinh • Sử • Địa • Kinh tế &amp; Pháp luật.</p>
      </div>
      <div class="hub-banner-right">
        <button class="duo-btn duo-btn-white duo-btn-sm" onclick="setDgnlSubTab('exams')">📄 Kho ${allExams.length} Đề V-ACT / HSA</button>
        <button class="duo-btn duo-btn-gold duo-btn-sm" onclick="startDgnlFullVactExam(120,120)">🏆 Đề ngẫu nhiên V-ACT (120p)</button>
      </div>
    </div>
    ${tabsHtml}
    ${bodyHtml}`;
}

function setDgnlSubTab(t) { dgnlSubTab = t; DuoSound.pop(); renderDgnlHub(); }
window.setDgnlSubTab = setDgnlSubTab;

function startDgnlSubjectDrill(subId, start, end, mode) {
  const p = getDgnlSubjectPools().find(x => x.id === subId);
  if (!p || !p.qs.length) { showToast('Phân môn này đang cập nhật dữ liệu!'); return; }
  const qs = start < 0 ? pickRandom(p.qs, Math.min(end, p.qs.length)) : p.qs.slice(start, end);
  if (mode === 'duo') {
    startDuoLesson({
      nodeId: `dgnl_${subId}_${start}`,
      title: `ĐGNL ${p.name} (${qs.length} câu)`,
      kicker: `🧠 ĐÁNH GIÁ NĂNG LỰC • ${p.name.toUpperCase()}`,
      baseXp: 35,
      isHeartPractice: false,
      subjectName: `ĐGNL ${p.name}`,
      challengeMeta: { k: 'dgnl_sub', sub: subId, s: start, e: end, m: 'duo', t: `ĐGNL ${p.name}` },
      questions: qs
    });
  } else {
    launchInteractiveQuiz({
      id: `dgnl-${subId}-${start < 0 ? 'rand' : start}`,
      title: `ĐGNL ${p.name} (${qs.length} câu)`,
      type: 'dgnl-mock', timeLimit: Math.max(15, qs.length),
      challengeMeta: start >= 0 ? { k: 'dgnl_sub', sub: subId, s: start, e: end, m: 'exam', t: `ĐGNL ${p.name}` } : null,
      questions: qs, subject: `ĐGNL • ${p.name}`
    });
  }
}
window.startDgnlSubjectDrill = startDgnlSubjectDrill;

function startDgnlFullVactExam(totalCount = 120, minutes = 120) {
  const pools = getDgnlSubjectPools();
  const byId = id => (pools.find(p => p.id === id)?.qs || []).filter(q => q.qType === 'mcq');
  const perPart = Math.floor(totalCount / 4);
  const sciPool = [...byId('logic'), ...byId('physics'), ...byId('chemistry'), ...byId('biology'), ...byId('history'), ...byId('geography'), ...byId('civics')];
  const qs = [
    ...pickRandom(byId('vietnamese'), perPart).map(q => ({ ...q, partLabel: 'Phần 1: Tiếng Việt' })),
    ...pickRandom(byId('english'), perPart).map(q => ({ ...q, partLabel: 'Phần 1: Tiếng Anh' })),
    ...pickRandom(byId('math'), perPart).map(q => ({ ...q, partLabel: 'Phần 2: Toán học' })),
    ...pickRandom(sciPool, perPart).map(q => ({ ...q, partLabel: 'Phần 3: Tư duy Khoa học' }))
  ];
  if (!qs.length) { showToast('Chưa đủ dữ liệu tạo đề ĐGNL!'); return; }
  launchInteractiveQuiz({
    id: `dgnl-vact-${totalCount}`,
    title: `Đề Thi Thử ĐGNL Chuẩn V-ACT (${qs.length} câu • ${minutes} phút)`,
    type: 'dgnl-mock', timeLimit: minutes,
    questions: qs, subject: 'Đánh giá năng lực'
  });
}
window.startDgnlFullVactExam = startDgnlFullVactExam;

function openChemLessonExam(lesId, examId) {
  const les = CHEM_LESSONS.find(l => l.id === lesId);
  const ex = les?.exams.find(e => e.id === examId);
  if (!ex) return;
  launchInteractiveQuiz({
    id: ex.id, title: ex.title, type: ex.type,
    timeLimit: ex.timeLimit || 25, questions: ex.getQuestions(), subject: 'Hóa học 12'
  });
}
window.openChemLessonExam = openChemLessonExam;

// ==================== TAB 4: QUESTS ====================
function renderQuestsView() {
  const wrap = document.getElementById('questsWrap');
  if (!wrap) return;
  const s = DuoState.get();
  const streak = Store.getStreak();
  const quests = DuoState.getDailyQuests();

  // Last 7 days XP log
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    days.push({ label: ['CN','T2','T3','T4','T5','T6','T7'][d.getDay()], xp: (s.weekLog || {})[key] || 0, today: i === 0 });
  }

  wrap.innerHTML = `
    <div class="duo-card" style="display:flex;align-items:center;justify-content:space-between;gap:16px;background:linear-gradient(135deg,#FF9600,#F59E0B);color:#fff;border-color:#D97706;">
      <div>
        <div style="font-size:12px;font-weight:900;text-transform:uppercase;opacity:.9;">🔥 Chuỗi ngày học liên tiếp</div>
        <h2 style="font-family:var(--font-head);font-size:32px;font-weight:900;margin:4px 0;">${streak} ngày Streak!</h2>
        <p style="font-size:13.5px;font-weight:700;opacity:.95;">Đang giữ ${s.streakFreeze} 🧊 Đóng băng Streak bảo vệ.</p>
      </div>
      <div>${DuoMascot.render('happy', 100, s.equippedAcc)}</div>
    </div>

    <div class="duo-card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px;">
        <h3 style="font-size:19px;font-weight:900;">🎯 Nhiệm vụ hàng ngày</h3>
        <div style="display:flex;align-items:center;gap:6px;">
          <span style="font-size:12px;font-weight:800;color:var(--text-muted);">Mục tiêu ngày:</span>
          ${[50, 100, 200].map(g => `<button class="duo-btn duo-btn-sm ${(s.dailyGoal || 50) === g ? 'duo-btn-blue' : 'duo-btn-ghost'}" onclick="setDailyGoalUI(${g})">${g} XP</button>`).join('')}
        </div>
      </div>
      ${quests.map(q => {
        const pct = Math.min(100, Math.round((q.cur / q.target) * 100));
        const canClaim = q.cur >= q.target && !q.claimed;
        return `
          <div style="padding:14px 0;border-bottom:1.5px solid var(--border);">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;">
              <div style="font-weight:800;font-size:15px;">${q.icon} ${q.title}</div>
              ${q.claimed
                ? `<span class="tag tag-green">✓ Đã nhận</span>`
                : canClaim
                  ? `<button class="duo-btn duo-btn-green duo-btn-sm" onclick="claimQuestUI('${q.id}')">Nhận +${q.reward} 🪙</button>`
                  : `<span style="font-weight:800;font-size:13px;color:var(--text-muted);">${q.cur}/${q.target} (+${q.reward} 🪙)</span>`}
            </div>
            <div class="quest-bar" style="height:12px;"><div class="quest-bar-fill" style="width:${pct}%;background:${q.claimed ? 'var(--duo-green)' : 'var(--duo-gold)'};"></div></div>
          </div>`;
      }).join('')}
    </div>

    <div class="duo-card">
      <h3 style="font-family:var(--font-head);font-size:18px;font-weight:900;margin-bottom:12px;">📅 Hoạt động 7 ngày gần nhất</h3>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;text-align:center;">
        ${days.map(d => `
          <div style="padding:10px 4px;border-radius:12px;background:${d.xp > 0 ? 'var(--duo-green-soft)' : 'var(--surface-soft)'};border:2px solid ${d.today ? 'var(--duo-blue)' : 'var(--border)'};">
            <div style="font-size:12px;font-weight:900;color:var(--text-muted);">${d.label}</div>
            <div style="font-size:18px;margin:4px 0;">${d.xp > 0 ? '🔥' : '⚪'}</div>
            <div style="font-size:11.5px;font-weight:900;color:${d.xp > 0 ? 'var(--duo-green-dark)' : 'var(--text-muted)'};">${d.xp} XP</div>
          </div>`).join('')}
      </div>
    </div>`;
}

// ==================== TAB 5: LIVE FRIEND LEADERBOARD & 10-TIER LEAGUE ====================
async function renderLeagueView() {
  const wrap = document.getElementById('leagueWrap');
  if (!wrap) return;
  const s = DuoState.get();
  const logged = window.DuoCloud && DuoCloud.isLoggedIn();
  const me = logged ? DuoCloud.getUser() : null;

  const modeTabsHtml = `
    <div style="display:flex;justify-content:center;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
      <button class="duo-btn duo-btn-sm ${leagueMode === 'friends' ? 'duo-btn-green' : 'duo-btn-ghost'}" onclick="setLeagueMode('friends')">🌍 Bảng Xếp Hạng Bạn Bè (Thật)</button>
      <button class="duo-btn duo-btn-sm ${leagueMode === 'bots' ? 'duo-btn-blue' : 'duo-btn-ghost'}" onclick="setLeagueMode('bots')">🏆 Giải Đấu 10 Hạng</button>
    </div>`;

  if (leagueMode === 'bots') {
    const board = DuoState.getLeagueBoard();
    wrap.innerHTML = `
      <div class="duo-card" style="text-align:center;">
        ${modeTabsHtml}
        <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:14px;">
          ${DuoState.LEAGUES.map(lg => `
            <span style="padding:5px 10px;border-radius:10px;font-size:11.5px;font-weight:900;background:${lg.id === board.league.id ? lg.color : 'var(--surface-soft)'};color:${lg.id === board.league.id ? '#fff' : 'var(--text-muted)'};opacity:${lg.id <= board.league.id ? 1 : .45};">
              ${lg.id === board.league.id ? '🏆 ' : ''}${lg.name.replace('Giải ', '')}
            </span>`).join('')}
        </div>
        <h2 style="font-size:26px;font-weight:900;color:${board.league.color};">${board.league.name}</h2>
        <p style="font-size:13.5px;color:var(--text-muted);font-weight:700;margin-top:4px;">Top 5 thăng hạng tuần này • Tổng XP của bạn: <strong>${s.xp} XP</strong></p>
      </div>
      <div class="duo-card" style="padding:10px 14px;">
        ${board.rows.map((r, i) => {
          const rank = i + 1;
          const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank;
          const zoneSep = rank === 5 ? `<div class="league-zone-sep">▲ KHU VỰC THĂNG HẠNG (TOP 5) ▲</div>` : '';
          return `
            <div class="league-row ${r.isUser ? 'is-user' : ''}">
              <div class="league-rank" style="color:${rank <= 3 ? 'var(--duo-orange)' : 'var(--text-muted)'};">${medal}</div>
              <div class="league-avatar" style="background:${r.isUser ? 'var(--duo-green-soft)' : 'var(--surface-soft)'};color:var(--text-strong);">${r.avatar}</div>
              <div class="league-name">${r.name}</div>
              <div class="league-xp">${r.xp} XP</div>
            </div>${zoneSep}`;
        }).join('')}
      </div>`;
    return;
  }

  // Live Real Friend Leaderboard from Cloudflare D1!
  const sorts = [
    { id: 'weekly', label: '⚡ XP Tuần này' },
    { id: 'total', label: '🌟 Tổng XP' },
    { id: 'lessons', label: '📚 Bài đã học' },
    { id: 'exams', label: '📝 Đề đã làm' },
    { id: 'streak', label: '🔥 Chuỗi Streak' }
  ];

  wrap.innerHTML = `
    <div class="duo-card" style="text-align:center;">
      ${modeTabsHtml}
      <h2 style="font-size:24px;font-weight:900;color:var(--text-strong);">🌍 Bảng Xếp Hạng Học Tập Trực Tuyến</h2>
      <p style="font-size:13.5px;color:var(--text-muted);font-weight:700;margin-top:4px;">Xem ai học chăm hơn ai theo thời gian thực — cập nhật tự động sau mỗi bài học &amp; đề thi!</p>
      <div class="lb-sort-bar">
        ${sorts.map(st => `<button class="duo-btn duo-btn-sm ${leagueSort === st.id ? 'duo-btn-blue' : 'duo-btn-ghost'}" onclick="setLeagueSort('${st.id}')">${st.label}</button>`).join('')}
        <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="renderLeagueView()">🔄 Làm mới</button>
      </div>
      ${!logged ? `<div style="margin-top:14px;padding:12px;border-radius:14px;background:var(--duo-green-soft);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;text-align:left;">
        <span style="font-size:13px;font-weight:800;color:var(--duo-green-dark);">Bạn chưa đăng nhập! Tạo tài khoản trong 10 giây để lên bảng xếp hạng cùng bạn bè.</span>
        <button class="duo-btn duo-btn-green duo-btn-sm" onclick="openAuthModal('register')">Tạo tài khoản ngay</button>
      </div>` : ''}
    </div>
    <div class="duo-card" id="liveLbList" style="padding:14px;text-align:center;color:var(--text-muted);font-weight:700;">⏳ Đang tải bảng xếp hạng trực tuyến...</div>`;

  const res = await DuoCloud.fetchLeaderboard(leagueSort);
  const box = document.getElementById('liveLbList');
  if (!box) return;
  if (!res.ok || !res.users || !res.users.length) {
    box.innerHTML = `<div style="padding:22px;">
      <div style="font-size:36px;margin-bottom:8px;">🏆</div>
      <div style="font-weight:900;font-size:16px;color:var(--text-strong);">Chưa có ai trên bảng xếp hạng!</div>
      <p style="font-size:13.5px;margin:6px 0 14px;">Hãy là người đầu tiên tạo tài khoản để giữ ngôi Top 1 nhé!</p>
      <button class="duo-btn duo-btn-green duo-btn-sm" onclick="openAuthModal('register')">✨ Đăng ký Top 1 ngay</button>
    </div>`;
    return;
  }

  const metricText = u => {
    if (leagueSort === 'total') return `${u.xp} XP`;
    if (leagueSort === 'lessons') return `${u.lessonsDone} bài`;
    if (leagueSort === 'exams') return `${u.examsDone} đề`;
    if (leagueSort === 'streak') return `🔥 ${u.streak} ngày`;
    return `${u.weeklyXp} XP tuần`;
  };

  box.style.textAlign = 'left';
  box.innerHTML = `<div style="font-size:12px;font-weight:800;color:var(--text-muted);padding:4px 10px 10px;">Tổng cộng ${res.totalUsers} học sinh đã tham gia đua Top</div>` +
    res.users.map((u, i) => {
      const rank = i + 1;
      const medal = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : rank;
      const isMe = me && me.username === u.username;
      return `
        <div class="league-row ${isMe ? 'is-user' : ''}">
          <div class="league-rank" style="color:${rank <= 3 ? 'var(--duo-orange)' : 'var(--text-muted)'};">${medal}</div>
          <div class="league-avatar" style="background:${isMe ? 'var(--duo-green)' : 'var(--duo-blue)'};">${(u.displayName || u.username)[0].toUpperCase()}</div>
          <div style="flex:1;min-width:0;">
            <div class="league-name">${u.displayName}${isMe ? ' (Bạn)' : ''}</div>
            <div class="lb-sub-meta">@${u.username} • ${u.className} • ${u.lessonsDone} bài • ${u.examsDone} đề • 🔥${u.streak}</div>
          </div>
          <div class="league-xp" style="color:${isMe ? 'var(--duo-green-dark)' : 'var(--duo-blue-dark)'};">${metricText(u)}</div>
        </div>`;
    }).join('');
}

function setLeagueMode(m) { leagueMode = m; DuoSound.pop(); renderLeagueView(); }
window.setLeagueMode = setLeagueMode;
function setLeagueSort(st) { leagueSort = st; DuoSound.pop(); renderLeagueView(); }
window.setLeagueSort = setLeagueSort;

// ==================== TAB 6: GEM SHOP & MASCOT WARDROBE ====================
function renderShopView() {
  const wrap = document.getElementById('shopWrap');
  if (!wrap) return;
  const s = DuoState.get();

  wrap.innerHTML = `
    <div class="duo-card" style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
      <div style="display:flex;align-items:center;gap:16px;">
        <div>${DuoMascot.render('happy', 108, s.equippedAcc)}</div>
        <div>
          <div style="font-size:12px;font-weight:900;text-transform:uppercase;color:var(--nx-primary);">Tủ đồ &amp; Cửa hàng NEXA</div>
          <h2 style="font-family:var(--font-head);font-size:24px;font-weight:900;margin:2px 0;">Bạn có 🪙 ${s.gems} Xu Tri Thức</h2>
          <p style="font-size:13.5px;color:var(--text-muted);font-weight:600;">Đang trang bị: ${s.equippedAcc.length ? s.equippedAcc.join(', ') : 'Chưa trang bị phụ kiện'}</p>
        </div>
      </div>
      <div style="font-size:13px;font-weight:800;color:var(--text-muted);">∞ Học tự do không mất tim • 🧊 ${s.streakFreeze} Đóng băng Streak</div>
    </div>

    <div class="shop-grid">
      ${DuoState.SHOP_ITEMS.map(item => {
        const owned = item.type === 'accessory' && s.ownedAcc.includes(item.accId);
        const equipped = item.type === 'accessory' && s.equippedAcc.includes(item.accId);
        const btnText = owned ? (equipped ? '✓ Đang mặc (Tháo)' : 'Mặc phụ kiện') : `🪙 ${item.price}`;
        const btnCls = owned ? (equipped ? 'duo-btn-green' : 'duo-btn-blue') : 'duo-btn-ghost';
        return `
          <div class="shop-item">
            <div class="shop-ico">${item.icon}</div>
            <div class="shop-info">
              <div style="display:flex;align-items:center;gap:6px;">
                <h4>${item.name}</h4>
                <span class="tag tag-slate">${item.badge}</span>
              </div>
              <p>${item.desc}</p>
            </div>
            <button class="duo-btn duo-btn-sm ${btnCls}" onclick="buyShopItemUI('${item.id}')">${btnText}</button>
          </div>`;
      }).join('')}
    </div>`;
}

function buyShopItemUI(itemId) {
  const res = DuoState.buyItem(itemId);
  if (res.ok) {
    DuoSound.chest();
    showToast(`🎉 ${res.msg}`);
  } else {
    DuoSound.wrong();
    showToast(`⚠️ ${res.msg}`);
  }
  updateAllHUD();
  if (window.DuoCloud) DuoCloud.syncNow(400);
  renderShopView();
}
window.buyShopItemUI = buyShopItemUI;

// ==================== TAB 7: PROFILE, STATS & SYNC ====================
function renderProfileView() {
  const wrap = document.getElementById('profileWrap');
  if (!wrap) return;
  const s = DuoState.get();
  const hist = Store.getHistory();
  const doneCount = Object.keys(Store.getDoneMap()).length;
  const nodesDone = Object.keys(s.completedNodes || {}).length;
  const avg = hist.length ? (hist.reduce((a, b) => a + (b.score || 0), 0) / hist.length).toFixed(2) : '0.00';

  const recent = hist.slice(0, 12).reverse();
  let chartSvg = '<p style="font-size:13.5px;color:var(--text-muted);text-align:center;padding:18px;font-weight:700;">Chưa có lịch sử làm đề thi. Làm ít nhất 2 đề để xem biểu đồ điểm nhé!</p>';
  if (recent.length >= 2) {
    const W = 680, H = 160, pad = 26;
    const pts = recent.map((r, i) => {
      const x = pad + (i / (recent.length - 1)) * (W - pad * 2);
      const y = H - pad - ((r.score || 0) / 10) * (H - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    chartSvg = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:160px;background:var(--surface-soft);border-radius:14px;border:2px solid var(--border);">
        <polyline fill="none" stroke="#4F46E5" stroke-width="3.5" points="${pts.join(' ')}" />
        ${recent.map((r, i) => {
          const [x, y] = pts[i].split(',');
          return `<circle cx="${x}" cy="${y}" r="5" fill="#F59E0B" /><text x="${x}" y="${Number(y) - 9}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--text)">${r.score}</text>`;
        }).join('')}
      </svg>`;
  }

  wrap.innerHTML = `
    <div class="duo-card" style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;">
      <div style="display:flex;align-items:center;gap:16px;">
        <div>${DuoMascot.render('idle', 96, s.equippedAcc)}</div>
        <div>
          <h2 style="font-size:24px;font-weight:900;">${(window.DuoCloud && DuoCloud.isLoggedIn() ? DuoCloud.getUser().displayName : s.displayName) || 'HenryTheNormie'}</h2>
          <div style="font-size:13.5px;color:var(--text-muted);font-weight:700;margin-top:3px;">
            ${window.DuoCloud && DuoCloud.isLoggedIn()
              ? `@${DuoCloud.getUser().username} • ${DuoCloud.getUser().className} • ☁️ Tự động đăng nhập đang bật`
              : `Chế độ khách • Chưa kết nối tài khoản đám mây`}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;">
            ${window.DuoCloud && DuoCloud.isLoggedIn()
              ? `<button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="editProfileName()">✏️ Đổi tên</button>
                 <button class="duo-btn duo-btn-blue duo-btn-sm" onclick="manualCloudSync()">☁️ Đồng bộ ngay</button>
                 <button class="duo-btn duo-btn-ghost duo-btn-sm" style="color:var(--duo-red);" onclick="logoutCloudUI()">🚪 Đăng xuất</button>`
              : `<button class="duo-btn duo-btn-green duo-btn-sm" onclick="openAuthModal('register')">✨ Tạo tài khoản</button>
                 <button class="duo-btn duo-btn-blue duo-btn-sm" onclick="openAuthModal('login')">🔑 Đăng nhập</button>`}
            ${!(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true)
              ? `<button class="duo-btn duo-btn-gold duo-btn-sm" onclick="openInstallModal()">📲 Cài App NEXA (Offline)</button>`
              : ''}
          </div>
        </div>
      </div>
    </div>

    <div class="profile-stats-grid">
      <div class="p-stat-box"><b>🔥 ${Store.getStreak()}</b><span>Ngày Streak</span></div>
      <div class="p-stat-box"><b>⚡ ${s.xp}</b><span>Tổng XP</span></div>
      <div class="p-stat-box"><b>🎯 ${nodesDone}</b><span>Bài lộ trình</span></div>
      <div class="p-stat-box"><b>📝 ${doneCount}</b><span>Đề đã làm (TB ${avg})</span></div>
    </div>

    <div class="duo-card">
      <h3 style="font-size:18px;font-weight:900;margin-bottom:12px;">⚙️ Cài Đặt Giao Diện, Âm Thanh &amp; Thông Báo</h3>
      <div style="display:grid;gap:10px;">
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="toggleThemeUI()">
            ${document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️ Giao diện: Chế độ Tối (Đổi sang Sáng)' : '🌙 Giao diện: Chế độ Sáng (Đổi sang Tối)'}
          </button>
          <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="toggleSoundUI()">
            ${DuoSound.isMuted() ? '🔇 Âm thanh: Đang tắt (Bấm để bật)' : '🔊 Âm thanh: Đang bật (Bấm để tắt)'}
          </button>
          <button class="duo-btn duo-btn-gold duo-btn-sm" onclick="if(window.NexaTutorial) NexaTutorial.open(0)">
            🎬 Xem Video Hướng Dẫn
          </button>
          <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="if(window.NexaBugReport) NexaBugReport.openAdmin()">
            🛡️ Lỗi cần vá (Admin)
          </button>
          <button class="duo-btn duo-btn-blue duo-btn-sm" onclick="forceUpdateApp()">
            🔄 Cập nhật bản mới (v45)
          </button>
        </div>
        ${window.DuoWidget ? DuoWidget.renderNotifSettingsHtml() : ''}
      </div>
    </div>

    ${window.DuoStreak ? DuoStreak.renderCalendarCardHtml('d4cStreakCard') : ''}

    <div class="duo-card">
      <h3 style="font-size:18px;font-weight:900;margin-bottom:6px;">🕸️ Biểu Đồ Năng Lực 5 Môn</h3>
      ${window.DuoCoach ? DuoCoach.renderRadarChartHtml() : ''}
    </div>

    <div class="duo-card">
      <h3 style="font-size:18px;font-weight:900;margin-bottom:6px;">🟩 Bản Đồ Nhiệt Chăm Chỉ (90 Ngày Gần Nhất)</h3>
      ${renderHeatmap90Html(s.weekLog || {})}
    </div>

    <div class="duo-card">
      <h3 style="font-size:18px;font-weight:900;margin-bottom:12px;">🏅 Tủ Huy Hiệu Thành Tích</h3>
      <div class="ach-grid">
        ${DuoState.getAchievements(Store.getStreak(), doneCount).map(a => {
          const pct = Math.min(100, Math.round((a.cur / a.target) * 100));
          const unlocked = a.cur >= a.target;
          return `
            <div class="ach-row" style="${unlocked ? `border-color:${a.color};` : ''}">
              <div class="ach-ico" style="background:${unlocked ? a.color : 'var(--border-strong)'};">${a.icon}</div>
              <div class="ach-info">
                <div class="ach-top"><strong>${a.title}${unlocked ? ' ✓' : ''}</strong><span>${Math.min(a.cur, a.target)} / ${a.target}</span></div>
                <div class="ach-desc">${a.desc}</div>
                <div class="quest-bar" style="height:9px;"><div class="quest-bar-fill" style="width:${pct}%;background:${a.color};"></div></div>
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>

    <div class="duo-card">
      <h3 style="font-family:var(--font-head);font-size:18px;font-weight:900;margin-bottom:10px;">📈 Biểu đồ điểm đề thi gần nhất</h3>
      ${chartSvg}
    </div>

    <div class="duo-card">
      <h3 style="font-family:var(--font-head);font-size:18px;font-weight:900;margin-bottom:8px;">☁️ Đồng bộ tiến độ giữa Điện thoại &amp; Máy tính</h3>
      <p style="font-size:13px;color:var(--text-muted);font-weight:600;margin-bottom:12px;">Sao chép Mã đồng bộ ở thiết bị này và dán vào thiết bị kia để giữ nguyên XP, Xu Tri Thức, Streak và 699 đề đã làm.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
        <button class="duo-btn duo-btn-blue duo-btn-sm" onclick="copySyncCodeUI()">📋 Sao chép mã đồng bộ</button>
        <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="importSyncCodeUI()">📥 Nhập mã từ máy khác</button>
      </div>
    </div>

    <div class="duo-card">
      <h3 style="font-family:var(--font-head);font-size:18px;font-weight:900;margin-bottom:10px;">🕒 Lịch sử làm đề gần đây</h3>
      ${hist.slice(0, 12).map(h => `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);gap:10px;">
          <div>
            <div style="font-weight:800;font-size:14px;">${h.title}</div>
            <div style="font-size:12px;color:var(--text-muted);font-weight:600;">${h.subject || 'Lớp 12'} • ${new Date(h.date).toLocaleString('vi-VN')}</div>
          </div>
          <span class="tag tag-green" style="font-size:13px;">${h.score}/10</span>
        </div>`).join('') || '<p style="font-size:13.5px;color:var(--text-muted);font-weight:700;">Chưa có lịch sử làm đề.</p>'}
    </div>`;
}

function editProfileName() {
  const s = DuoState.get();
  const next = prompt('Nhập tên hiển thị mới của bạn:', s.displayName || 'HenryTheNormie');
  if (next && next.trim()) {
    s.displayName = next.trim().slice(0, 28);
    DuoState.save(s);
    if (window.DuoCloud) DuoCloud.syncNow(200);
    updateAllHUD();
    renderProfileView();
    showToast('Đã cập nhật tên hiển thị!');
  }
}
window.editProfileName = editProfileName;

function copySyncCodeUI() {
  const code = DuoState.exportSyncCode();
  if (navigator.clipboard) {
    navigator.clipboard.writeText(code).then(() => showToast('✅ Đã sao chép Mã đồng bộ vào bộ nhớ tạm!')).catch(() => prompt('Copy mã đồng bộ dưới đây:', code));
  } else {
    prompt('Copy mã đồng bộ dưới đây:', code);
  }
}
window.copySyncCodeUI = copySyncCodeUI;

function importSyncCodeUI() {
  const code = prompt('Dán Mã đồng bộ từ thiết bị khác vào đây:');
  if (!code) return;
  if (DuoState.importSyncCode(code)) {
    DuoSound.fanfare();
    showToast('🎉 Khôi phục tiến độ thành công!');
    updateAllHUD();
    renderProfileView();
  } else {
    DuoSound.wrong();
    showToast('⚠️ Mã đồng bộ không hợp lệ!');
  }
}
window.importSyncCodeUI = importSyncCodeUI;

// ==================== FULL BỘ GD&ĐT EXAM ROOM (NO HEART LOCK) ====================
async function openInteractiveExam(subKey, examId) {
  hubSubject = subKey;
  const cfg = getHubConfig(subKey);
  try {
    const data = await fetchExamData(cfg.folder, examId);
    launchInteractiveQuiz({
      id: data.id,
      title: data.title,
      type: cfg.examType,
      curriculum: data.curriculum || '2018',
      timeLimit: data.timeLimit || cfg.defaultTl,
      pages: data.pages || null,
      challengeMeta: { k: 'exam', sub: subKey, id: data.id, t: data.title },
      questions: data.questions.map(q => ({ ...q })),
      subject: cfg.name
    });
  } catch (err) {
    showToast('Không tải được dữ liệu đề thi này. Vui lòng thử lại!');
  }
}
window.openInteractiveExam = openInteractiveExam;

function launchInteractiveQuiz(cfg) {
  quizState.exam = cfg;
  quizState.questions = cfg.questions;
  quizState.currentIdx = 0;
  quizState.answers = {};
  quizState.flags = {};
  quizState.submitted = false;
  quizState.mode = 'exam'; // Mặc định vào bài thi luôn là Phòng thi 50p (hoặc timeLimit của đề)
  quizState.limitSeconds = (cfg.timeLimit || 50) * 60;
  quizState.seconds = Math.min(Math.max(0, Number(cfg.initialElapsedSec) || 0), Math.max(0, quizState.limitSeconds - 5));
  passageCollapsed = false;
  if (!cfg.isLiveRoom) {
    document.getElementById('nexaLiveRoomHud')?.classList.add('hidden');
  }

  const examBtn = document.querySelector('#modeSwitch button[data-mode="exam"]');
  if (examBtn) examBtn.textContent = `⏱️ Phòng thi ${cfg.timeLimit || 50}p`;
  document.querySelectorAll('#modeSwitch button').forEach(b => b.classList.toggle('active', b.dataset.mode === 'exam'));

  const isRandom = cfg.id.includes('quick') || cfg.id === 'pt-all-moet';
  try {
    const draft = JSON.parse(localStorage.getItem(`ont12_draft_${cfg.id}`) || 'null');
    if (draft && draft.answers && !isRandom) {
      quizState.answers = draft.answers;
      quizState.flags = draft.flags || {};
      quizState.seconds = draft.seconds || 0;
      if (Number.isInteger(draft.currentIdx) && draft.currentIdx >= 0 && draft.currentIdx < cfg.questions.length) {
        quizState.currentIdx = draft.currentIdx;
      }
      if (draft.mode === 'practice' || draft.mode === 'exam') {
        quizState.mode = draft.mode;
        document.querySelectorAll('#modeSwitch button').forEach(b => b.classList.toggle('active', b.dataset.mode === quizState.mode));
      }
    }
  } catch {}

  document.getElementById('activeExamTitle').textContent = cfg.title;
  document.getElementById('resultBanner').classList.remove('show');
  const vBtn = document.getElementById('btnVerifyActiveExam');
  if (vBtn) {
    const isCommunityOrScan = typeof cfg.id === 'string' && (cfg.id.startsWith('scan_') || cfg.id.startsWith('uex_'));
    vBtn.classList.toggle('hidden', !isCommunityOrScan);
  }
  const pBtn = document.getElementById('btnPrintActiveExam');
  if (pBtn) {
    const hasPrintableText = (cfg.questions || []).some(q => q.question && !(q.crops && q.crops.length));
    pBtn.classList.toggle('hidden', !hasPrintableText);
  }
  const tBadge = document.getElementById('timerBadge');
  const tText = document.getElementById('timerText');
  if (tBadge) tBadge.classList.remove('timer-warn');
  if (tText) tText.textContent = quizState.mode === 'exam' ? formatTime(quizState.limitSeconds - quizState.seconds) : formatTime(quizState.seconds);
  setScreen('quiz');
  saveQuizDraft();
  renderQuiz();
}
window.launchInteractiveQuiz = launchInteractiveQuiz;

function saveQuizDraft() {
  if (!quizState.exam || quizState.submitted || quizState.exam.id.includes('quick') || quizState.exam.id === 'pt-all-moet') return;
  try {
    localStorage.setItem(`ont12_draft_${quizState.exam.id}`, JSON.stringify({
      answers: quizState.answers,
      flags: quizState.flags,
      seconds: quizState.seconds,
      currentIdx: quizState.currentIdx,
      mode: quizState.mode
    }));
    const isCommunityOrScan = typeof quizState.exam.id === 'string' && (quizState.exam.id.startsWith('scan_') || quizState.exam.id.startsWith('uex_'));
    const doneCount = Object.keys(quizState.answers || {}).filter(k => !k.endsWith('_checked')).length;
    localStorage.setItem(ACTIVE_QUIZ_SESSION_KEY, JSON.stringify({
      examId: quizState.exam.id,
      subKey: quizState.exam.challengeMeta?.sub || '',
      title: quizState.exam.title || 'Đề thi NEXA',
      subject: quizState.exam.subject || '',
      isCommunityOrScan,
      currentIdx: quizState.currentIdx,
      total: quizState.questions.length,
      doneCount,
      savedAt: Date.now()
    }));
    // Lưu cache phiên đề đang mở để khôi phục 0ms nếu điện thoại bị tắt app nền / reload bất ngờ
    const existingCache = localStorage.getItem(ACTIVE_QUIZ_CACHE_KEY);
    if (!existingCache || !existingCache.includes(`"id":"${quizState.exam.id}"`)) {
      const cacheStr = JSON.stringify(quizState.exam);
      if (cacheStr.length < 700000) {
        localStorage.setItem(ACTIVE_QUIZ_CACHE_KEY, cacheStr);
      } else {
        const leanExam = { ...quizState.exam, questions: quizState.questions.map(q => { const c = { ...q }; delete c.image; return c; }) };
        localStorage.setItem(ACTIVE_QUIZ_CACHE_KEY, JSON.stringify(leanExam));
      }
    }
  } catch {}
}

function formatTime(sec) {
  const s = Math.max(0, sec);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function syncLiveRoomProgress(finished = false, overrideScore = null, overrideCorrect = null) {
  if (!quizState.exam?.isLiveRoom || !window.NexaRoom?.isActive || !NexaRoom.isActive()) return;
  let answeredCount = 0;
  let correctCount = 0;
  const total = quizState.questions.length || 1;
  quizState.questions.forEach(q => {
    const val = quizState.answers[q.uid];
    if (q.qType === 'mcq') {
      if (val !== undefined) {
        answeredCount++;
        if (val === q.answer) correctCount++;
      }
    } else if (q.qType === 'tf') {
      const obj = val || {};
      const keys = Object.keys(obj).length;
      if (keys > 0) answeredCount++;
      if (keys === (q.items || []).length && (q.items || []).every((it, i) => obj[i] === it.answer)) correctCount++;
    } else {
      if (String(val || '').trim()) {
        answeredCount++;
        if (checkShortAnswer(q, val)) correctCount++;
      }
    }
  });
  const finalCorrect = overrideCorrect !== null ? overrideCorrect : correctCount;
  const finalScore = overrideScore !== null ? overrideScore : Number(((finalCorrect / total) * 10).toFixed(2));
  NexaRoom.reportProgress({
    answeredCount,
    correctCount: finalCorrect,
    score: finalScore,
    currentIdx: quizState.currentIdx,
    finished: !!finished,
    elapsedSec: quizState.seconds || 0
  });
}

function renderQuiz() { renderQuestion(); renderPalette(); }

function renderQuestion() {
  const card = document.getElementById('questionCard');
  const q = quizState.questions[quizState.currentIdx];
  if (!q) return;

  const keyId = q.uid;
  const isFlagged = !!quizState.flags[keyId];
  const isCropped = !!(q.crops && q.crops.length && quizState.exam?.pages);
  const typeText = q.partLabel ? q.partLabel : (q.qType === 'tf' ? 'Phần II: Đúng / Sai' : q.qType === 'short' ? 'Phần III: Trả lời ngắn' : 'Phần I: 4 lựa chọn');
  const imgHtml = q.image ? `<div class="q-img-wrap"><img src="${q.image}" alt="Hình minh họa" loading="lazy"></div>` : '';
  const passageHtml = buildPassageHtml(q, quizState.exam?.pages, quizState.currentIdx + 1, 'btnTogglePassage');

  let bodyHtml = '';
  if (q.qType === 'mcq') {
    const chosen = quizState.answers[keyId];
    const hasKey = typeof q.answer === 'number' && q.answer >= 0 && q.answer <= 3;
    const reveal = hasKey && (quizState.submitted || (quizState.mode === 'practice' && chosen !== undefined));
    const opts = (q.options || ['A','B','C','D']).map((opt, idx) => {
      let cls = 'opt';
      if (reveal) {
        if (idx === q.answer) cls += ' correct';
        else if (idx === chosen && chosen !== q.answer) cls += ' wrong';
      } else if (idx === chosen) cls += ' selected';
      const dis = (hasKey && quizState.mode === 'practice' && chosen !== undefined) || quizState.submitted ? 'disabled' : '';
      return `<button class="${cls}" data-opt="${idx}" ${dis}><span class="opt-letter">${LETTERS[idx]}</span><span>${isCropped ? `Chọn ${LETTERS[idx]}` : opt}</span></button>`;
    }).join('');
    const tutorQuizBtn = `<div style="margin-top:8px;"><button type="button" class="duo-btn duo-btn-blue duo-btn-sm" onclick="askAiTutorForQuiz()">${window.nxIcon ? nxIcon('sparkles', 13) : ''} Hỏi Gia sư AI giải thích kỹ + Sinh câu tương tự</button></div>`;
    let exp = '';
    if (reveal) {
      const msg = chosen === undefined ? `Chưa chọn. Đáp án đúng: <strong>${LETTERS[q.answer]}</strong>.`
        : chosen === q.answer ? `Chính xác! Đáp án đúng: <strong>${LETTERS[q.answer]}</strong>.`
        : `Chưa đúng. Đáp án đúng: <strong>${LETTERS[q.answer]}</strong>.`;
      exp = `<div class="explain-box">${msg}${q.explain ? `<div style="margin-top:6px;"><strong>Lời giải:</strong> ${q.explain}</div>` : ''}${!isCropped ? tutorQuizBtn : ''}</div>`;
    } else if (!hasKey && quizState.submitted) {
      exp = `<div class="explain-box">📝 <strong>Đề không bật giải đáp án:</strong> Bạn đã chọn <strong>${chosen !== undefined ? LETTERS[chosen] : 'chưa chọn'}</strong> — hãy tự đối chiếu với đáp án của thầy/cô nhé!${!isCropped ? tutorQuizBtn : ''}</div>`;
    }
    bodyHtml = `<div class="${isCropped ? 'options-compact' : 'options'}">${opts}</div>${exp}`;
  } else if (q.qType === 'tf') {
    const obj = quizState.answers[keyId] || {};
    bodyHtml = `<div class="tf-list">` + (q.items || []).map((it, idx) => {
      const val = obj[idx];
      const hasKey = typeof it.answer === 'boolean';
      const reveal = hasKey && (quizState.submitted || (quizState.mode === 'practice' && val !== undefined));
      let rCls = 'tf-row' + (reveal && val !== undefined ? (val === it.answer ? ' ok' : ' err') : '');
      let tCls = 'tf-btn', fCls = 'tf-btn';
      if (reveal) {
        if (it.answer === true) tCls += ' correct'; else if (val === true) tCls += ' wrong';
        if (it.answer === false) fCls += ' correct'; else if (val === false) fCls += ' wrong';
      } else {
        if (val === true) tCls += ' active'; if (val === false) fCls += ' active';
      }
      const dis = (hasKey && quizState.mode === 'practice' && val !== undefined) || quizState.submitted ? 'disabled' : '';
      const exp = reveal ? `<div class="tf-explain"><strong>Đáp án: ${it.answer ? 'Đúng' : 'Sai'}.</strong> ${it.explain && it.explain !== 'Đúng.' && it.explain !== 'Sai.' && it.explain !== q.explain ? it.explain : ''}</div>` : '';
      return `
        <div class="${rCls}">
          <div class="tf-top">
            <div class="tf-statement">${isCropped ? `<strong>Ý ${TF_LETTERS[idx]})</strong>` : `<strong>${TF_LETTERS[idx]})</strong> ${it.text}`}</div>
            <div class="tf-btns">
              <button class="${tCls}" data-tf="${idx}" data-val="true" ${dis}>Đúng</button>
              <button class="${fCls}" data-tf="${idx}" data-val="false" ${dis}>Sai</button>
            </div>
          </div>${exp}
        </div>`;
    }).join('') + `</div>`;
    if (quizState.submitted || (quizState.mode === 'practice' && Object.keys(obj).length === 4)) {
      const tutorTfBtn = !isCropped ? `<div style="margin-top:8px;"><button type="button" class="duo-btn duo-btn-blue duo-btn-sm" onclick="askAiTutorForQuiz()">${window.nxIcon ? nxIcon('sparkles', 13) : ''} Hỏi Gia sư AI giải thích kỹ</button></div>` : '';
      bodyHtml += `<div class="explain-box">${q.explain ? `<strong>Đáp án &amp; Lời giải:</strong> ${q.explain}` : '<strong>Đã mở đáp án Đúng / Sai.</strong>'}${tutorTfBtn}</div>`;
    }
  } else {
    const val = quizState.answers[keyId] || '';
    const hasKey = Boolean(String(q.answer || '').trim());
    const reveal = quizState.submitted || (quizState.mode === 'practice' && quizState.answers[keyId + '_checked']);
    const isOk = hasKey && checkShortAnswer(q, val);
    const sUnit = extractShortUnit(q);
    bodyHtml = `
      <div class="nx-short-row">
        <input type="text" inputmode="decimal" id="shortInput" class="duo-short-inp" style="max-width:240px;" value="${String(val).replace(/"/g, '&quot;')}" placeholder="Chỉ điền số..." ${quizState.submitted ? 'disabled' : ''} />
        ${sUnit ? `<span class="nx-short-unit-pill">${sUnit}</span>` : ''}
        ${hasKey && quizState.mode === 'practice' && !quizState.submitted ? `<button class="duo-btn duo-btn-blue duo-btn-sm" id="btnCheckShort">Kiểm tra</button>` : ''}
      </div>
      <div style="font-size:12px;font-weight:700;color:var(--text-muted);margin-top:6px;">
        💡 Chỉ cần nhập <b>giá trị số</b>${sUnit ? ` (đơn vị đề yêu cầu: <b>${sUnit}</b> — không cần gõ chữ "${sUnit}")` : ' (không cần gõ đơn vị)'}.
      </div>
      ${reveal ? `<div class="explain-box">${!hasKey ? `📝 <strong>Đề không bật giải đáp án:</strong> Đáp số bạn nhập là <strong>${val || '(bỏ trống)'}</strong>.` : (isOk ? 'Chính xác!' : `Chưa đúng. Đáp án đúng là <strong>${formatShortAnswerDisplay(q)}</strong>.`)}${q.explain ? `<div style="margin-top:6px;"><strong>Lời giải:</strong> ${q.explain}</div>` : ''}${!isCropped ? `<div style="margin-top:8px;"><button type="button" class="duo-btn duo-btn-blue duo-btn-sm" onclick="askAiTutorForQuiz()">${window.nxIcon ? nxIcon('sparkles', 13) : ''} Hỏi Gia sư AI giải thích kỹ</button></div>` : ''}</div>` : ''}`;
  }

  const qContent = isCropped ? `<div class="q-crop-frame" id="qCropFrame"></div>` : `<div class="q-text">${q.question}</div>${imgHtml}`;
  card.innerHTML = `
    <div class="q-header">
      <div class="q-badges">
        <span class="badge-num">Câu ${quizState.currentIdx + 1} / ${quizState.questions.length}</span>
        <span class="badge-lvl">${typeText}</span>
      </div>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <button class="duo-btn duo-btn-sm duo-btn-ghost" id="btnReportQ" title="Báo sai đề hoặc đáp án câu này cho Admin">Báo sai</button>
        <button class="duo-btn duo-btn-sm duo-btn-ghost" id="btnFlag" style="${isFlagged ? 'border-color:var(--duo-orange);color:var(--duo-orange);' : ''}">${isFlagged ? '🚩 Đã đánh dấu' : '🏳️ Đánh dấu'}</button>
      </div>
    </div>
    ${passageHtml}
    ${qContent}
    ${bodyHtml}`;

  if (q.passageCrops && q.passageCrops.length && quizState.exam?.pages) {
    renderCropSlicesInto(document.getElementById('passageCropFrame'), quizState.exam.pages, q.passageCrops);
  }
  if (isCropped) renderCropSlicesInto(document.getElementById('qCropFrame'), quizState.exam.pages, q.crops);
  const tglBtn = document.getElementById('btnTogglePassage');
  if (tglBtn) {
    tglBtn.addEventListener('click', () => {
      passageCollapsed = !passageCollapsed;
      const el = document.getElementById('passageContent') || document.getElementById('passageCropFrame');
      if (el) el.classList.toggle('collapsed', passageCollapsed);
      tglBtn.textContent = passageCollapsed ? 'Mở bài đọc ▾' : 'Thu gọn ▴';
    });
  }
  renderMathIn(card);

  card.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
    if (quizState.submitted || (quizState.mode === 'practice' && quizState.answers[keyId] !== undefined)) return;
    quizState.answers[keyId] = Number(b.dataset.opt);
    if (quizState.mode === 'practice') {
      if (quizState.answers[keyId] === q.answer) DuoSound.correct(1); else DuoSound.wrong();
    } else DuoSound.pop();
    saveQuizDraft();
    renderQuiz();
    syncLiveRoomProgress(false);
  }));
  card.querySelectorAll('.tf-btn').forEach(b => b.addEventListener('click', () => {
    if (quizState.submitted) return;
    const i = Number(b.dataset.tf);
    if (!quizState.answers[keyId]) quizState.answers[keyId] = {};
    if (quizState.mode === 'practice' && quizState.answers[keyId][i] !== undefined) return;
    quizState.answers[keyId][i] = b.dataset.val === 'true';
    DuoSound.pop();
    saveQuizDraft();
    renderQuiz();
    syncLiveRoomProgress(false);
  }));
  const sInp = document.getElementById('shortInput');
  if (sInp) {
    sInp.addEventListener('input', e => { quizState.answers[keyId] = e.target.value; saveQuizDraft(); renderPalette(); });
    const chk = document.getElementById('btnCheckShort');
    if (chk) chk.addEventListener('click', () => { quizState.answers[keyId + '_checked'] = true; renderQuiz(); });
  }
  document.getElementById('btnReportQ')?.addEventListener('click', reportCurrentQuizQuestion);
  document.getElementById('btnFlag').addEventListener('click', () => { quizState.flags[keyId] = !quizState.flags[keyId]; renderQuiz(); });
  const bPrev = document.getElementById('btnPrev');
  const bNext = document.getElementById('btnNext');
  const sPos = document.getElementById('stickyPosText');
  if (bPrev) bPrev.disabled = quizState.currentIdx === 0;
  if (bNext) bNext.disabled = quizState.currentIdx === quizState.questions.length - 1;
  if (sPos) sPos.textContent = `Câu ${quizState.currentIdx + 1} / ${quizState.questions.length}`;
  document.getElementById('mPrev').disabled = quizState.currentIdx === 0;
  document.getElementById('mNext').disabled = quizState.currentIdx === quizState.questions.length - 1;
}

function goTo(idx) {
  if (idx < 0 || idx >= quizState.questions.length) return;
  const prevG = quizState.questions[quizState.currentIdx]?.passageGroup;
  const nextG = quizState.questions[idx]?.passageGroup;
  if (nextG && nextG !== prevG) passageCollapsed = false;
  quizState.currentIdx = idx;
  saveQuizDraft();
  renderQuiz();
  // KHÔNG tự cuộn tuốt lên đầu trang khi bấm Câu tiếp/Câu trước!
  // Chỉ chỉnh nhẹ về mép trên thẻ câu hỏi NẾU mép trên đang bị khuất lên phía trên khung nhìn (khi câu trước quá dài)
  const card = document.getElementById('questionCard');
  if (card) {
    const rect = card.getBoundingClientRect();
    if (rect.top < 62) {
      window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - 82), behavior: 'instant' });
    }
  }
}

function renderPalette() {
  const grid = document.getElementById('paletteGrid');
  let done = 0;
  grid.innerHTML = quizState.questions.map((q, idx) => {
    const keyId = q.uid;
    let cls = 'p-item' + (idx === quizState.currentIdx ? ' current' : '');
    if (q.qType === 'mcq') {
      const c = quizState.answers[keyId];
      const has = c !== undefined;
      if (has) done++;
      const rev = quizState.submitted || (quizState.mode === 'practice' && has);
      if (rev && has) cls += c === q.answer ? ' ok' : ' err';
      else if (has) cls += ' answered';
    } else if (q.qType === 'tf') {
      const obj = quizState.answers[keyId] || {};
      const k = Object.keys(obj).length;
      if (k === 4) done++;
      const r = (q.items || []).filter((it, i) => obj[i] === it.answer).length;
      const rev = quizState.submitted || (quizState.mode === 'practice' && k === 4);
      if (rev && k > 0) cls += r === 4 ? ' ok' : ' err';
      else if (k > 0) cls += ' answered';
    } else {
      const has = String(quizState.answers[keyId] || '').trim().length > 0;
      if (has) done++;
      const rev = quizState.submitted || (quizState.mode === 'practice' && quizState.answers[keyId + '_checked']);
      if (rev && has) cls += checkShortAnswer(q, quizState.answers[keyId]) ? ' ok' : ' err';
      else if (has) cls += ' answered';
    }
    if (quizState.flags[keyId]) cls += ' flagged';
    return `<button class="${cls}" data-idx="${idx}">${idx + 1}</button>`;
  }).join('');

  grid.querySelectorAll('.p-item').forEach(b => b.addEventListener('click', () => goTo(Number(b.dataset.idx))));
  const total = quizState.questions.length || 1;
  document.getElementById('progressFill').style.width = `${Math.round((done / total) * 100)}%`;
  document.getElementById('progressSub').textContent = `Đã làm ${done}/${quizState.questions.length} câu`;
  document.getElementById('paletteCount').textContent = `${done}/${quizState.questions.length}`;
  document.getElementById('mCount').textContent = `${done}/${quizState.questions.length}`;
}

function submitQuiz() {
  quizState.submitted = true;
  localStorage.removeItem(`ont12_draft_${quizState.exam.id}`);
  clearActiveQuizPointer();
  const tfTable = [0, 0.1, 0.25, 0.5, 1.0];
  const isSci = quizState.exam.type === 'physics-moet' || quizState.exam.type === 'chemistry-moet';
  const isMoet = isSci || quizState.exam.type === 'math-moet' || quizState.exam.type === 'english-moet';
  let pts = 0, maxPts = 0, correct = 0, wrong = 0;

  quizState.questions.forEach(q => {
    if (q.qType === 'mcq') {
      if (typeof q.answer !== 'number') return; // Unkeyed scanned question
      const w = isMoet ? 0.25 : 0.5;
      maxPts += w;
      if (quizState.answers[q.uid] === q.answer) { pts += w; correct++; } else { wrong++; DuoState.recordMistake(q, quizState.exam.subject, quizState.exam.title); }
    } else if (q.qType === 'tf') {
      const keyedItems = (q.items || []).filter(it => typeof it.answer === 'boolean');
      if (!keyedItems.length) return; // Unkeyed scanned TF
      const w = isMoet ? 1.0 : 2.0;
      maxPts += w;
      const obj = quizState.answers[q.uid] || {};
      let r = 0;
      (q.items || []).forEach((it, i) => { if (typeof it.answer === 'boolean' && obj[i] === it.answer) r++; });
      pts += tfTable[Math.min(4, r)] * w;
      if (r === keyedItems.length) correct++; else { wrong++; DuoState.recordMistake(q, quizState.exam.subject, quizState.exam.title); }
    } else {
      if (!String(q.answer || '').trim()) return; // Unkeyed scanned short answer
      const w = isSci ? 0.25 : 0.5;
      maxPts += w;
      if (checkShortAnswer(q, quizState.answers[q.uid])) { pts += w; correct++; } else { wrong++; DuoState.recordMistake(q, quizState.exam.subject, quizState.exam.title); }
    }
  });

  const score = ((pts / (maxPts || 1)) * 10).toFixed(2);
  Store.markDone(quizState.exam.id, score);
  Store.addHistory({ id: quizState.exam.id, title: quizState.exam.title, subject: quizState.exam.subject, score: parseFloat(score), seconds: quizState.seconds });

  // Award NEXA XP & Coins for completing full exam!
  const earnedXp = Math.max(25, Math.round(correct * 3 + parseFloat(score) * 5));
  const earnedGems = parseFloat(score) >= 8 ? 35 : parseFloat(score) >= 5 ? 20 : 10;
  const rew = DuoState.addRewards({ xp: earnedXp, gems: earnedGems, correct, lessons: 1 });
  if (window.DuoWidget) DuoWidget.notifyStudiedToday();

  document.getElementById('statScore').textContent = score;
  document.getElementById('statCorrect').textContent = correct;
  document.getElementById('statWrong').textContent = wrong;
  document.getElementById('statTime').textContent = formatTime(quizState.seconds);
  document.getElementById('resultHeadline').textContent = parseFloat(score) >= 8 ? 'Tuyệt vời quá trời luôn!' : 'Hoàn thành bài làm!';
  document.getElementById('resultEncouragement').textContent = DuoMascot.randomPhrase(parseFloat(score) >= 7 ? 'correct' : 'wrong');
  document.getElementById('resultRewardsPill').textContent = `+${rew.finalXp} XP • +${earnedGems} 🪙`;
  document.getElementById('resultMascot').innerHTML = DuoMascot.render(parseFloat(score) >= 8 ? 'jump' : 'happy', 76, DuoState.get().equippedAcc);
  document.getElementById('resultBanner').classList.add('show');

  DuoSound.fanfare();
  if (parseFloat(score) >= 8) launchConfetti();

  const myName = (window.DuoCloud && DuoCloud.isLoggedIn() ? DuoCloud.getUser().displayName : DuoState.get().displayName) || 'HenryTheNormie';
  const btnExCh = document.getElementById('btnExamChallenge');
  if (quizState.exam.challengeMeta) {
    lastExamChallengePayload = { ...quizState.exam.challengeMeta, from: myName, metric: 'score', val: score, sec: quizState.seconds };
    if (btnExCh) btnExCh.classList.remove('hidden');
  } else {
    lastExamChallengePayload = null;
    if (btnExCh) btnExCh.classList.add('hidden');
  }

  renderQuiz();
  updateAllHUD();
  syncLiveRoomProgress(true, parseFloat(score), correct);
  if (window.DuoCloud) DuoCloud.syncNow(300);
  if (window.DuoChallenge && DuoChallenge.hasActive()) {
    setTimeout(() => DuoChallenge.checkAndShowComparison({ val: score, sec: quizState.seconds }), 500);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==================== COUNTDOWN, 90-DAY HEATMAP & PWA INSTALL ====================
function getCountdownDates() {
  const def = { thpt: '2027-06-24', vact: '2027-03-28' };
  try {
    const saved = JSON.parse(localStorage.getItem('ont12_countdowns') || 'null');
    if (saved && saved.thpt && saved.vact) return saved;
  } catch {}
  return def;
}

function daysUntil(isoDate) {
  const target = new Date(isoDate + 'T07:30:00+07:00').getTime();
  const diff = Math.ceil((target - Date.now()) / 86400000);
  return Math.max(0, diff);
}

function fmtVnDate(isoDate) {
  const [y, m, d] = String(isoDate || '').split('-');
  return d && m && y ? `${d}/${m}/${y}` : isoDate;
}

function editCountdownDates() {
  const cur = getCountdownDates();
  const nextThpt = prompt('Nhập ngày thi THPT QG 2027 (YYYY-MM-DD):', cur.thpt);
  if (!nextThpt || !/^\d{4}-\d{2}-\d{2}$/.test(nextThpt.trim())) return;
  const nextVact = prompt('Nhập ngày thi V-ACT Đợt 1 (YYYY-MM-DD):', cur.vact);
  if (!nextVact || !/^\d{4}-\d{2}-\d{2}$/.test(nextVact.trim())) return;
  localStorage.setItem('ont12_countdowns', JSON.stringify({ thpt: nextThpt.trim(), vact: nextVact.trim() }));
  DuoSound.pop();
  updateAllHUD();
  showToast('⏳ Đã cập nhật ngày đếm ngược kỳ thi!');
}
window.editCountdownDates = editCountdownDates;

function renderHeatmap90Html(weekLog) {
  const cells = [];
  let activeDays = 0;
  let total90Xp = 0;
  const today = new Date();
  for (let i = 90; i >= 0; i--) {
    const d = new Date(today.getTime() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    const xp = Number(weekLog[key] || 0);
    if (xp > 0) { activeDays++; total90Xp += xp; }
    const lvl = xp >= 150 ? 'l4' : xp >= 80 ? 'l3' : xp >= 30 ? 'l2' : xp > 0 ? 'l1' : '';
    const dStr = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
    cells.push(`<div class="hm-cell ${lvl}" title="${dStr}: ${xp} XP"></div>`);
  }
  return `
    <p style="font-size:13px;color:var(--text-muted);font-weight:700;margin-bottom:12px;">
      Đã học <strong style="color:var(--duo-green-dark);">${activeDays} / 91 ngày</strong> gần nhất • Tổng <strong>${total90Xp} XP</strong>
    </p>
    <div class="hm-scroll"><div class="hm-grid">${cells.join('')}</div></div>
    <div class="hm-legend">
      <span>Ít</span>
      <span class="hm-cell"></span>
      <span class="hm-cell l1"></span>
      <span class="hm-cell l2"></span>
      <span class="hm-cell l3"></span>
      <span class="hm-cell l4"></span>
      <span>Chăm chỉ</span>
    </div>`;
}

function openInstallModal() {
  const body = document.getElementById('installModalBody');
  if (!body) return;
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  body.innerHTML = isStandalone ? `
    <div style="text-align:center;padding:12px 0;">
      <div style="font-size:44px;">✅</div>
      <h3 style="font-size:19px;font-weight:900;margin:8px 0;">Bạn đang dùng phiên bản App NEXA!</h3>
      <p style="font-size:13.5px;color:var(--text-muted);font-weight:700;">Trọn bộ 1.734 câu Lý thuyết và 2.585 câu ĐGNL đã được lưu sẵn để ôn Offline mọi lúc.</p>
    </div>` : `
    <div style="display:grid;gap:12px;">
      <div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;background:var(--nx-primary-soft);border:1.5px solid var(--nx-primary);">
        <img src="assets/icon-192.png?v=35" alt="NEXA" width="52" height="52" style="border-radius:12px;flex-shrink:0;" />
        <div>
          <div style="font-weight:900;font-size:15px;color:var(--nx-primary);">NEXA — Học Viện Luyện Thi 12 &amp; ĐGNL</div>
          <div style="font-size:12.5px;font-weight:700;color:var(--text-strong);">Mở toàn màn hình không thanh địa chỉ • Học Offline ~2 MB!</div>
        </div>
      </div>
      ${deferredInstallPrompt ? `<button class="duo-btn duo-btn-green duo-btn-lg" style="width:100%;" onclick="triggerNativePwaInstall()">📲 CÀI ĐẶT APP 1 CHẠM NGAY</button>` : ''}
      <div style="padding:12px 14px;border-radius:14px;background:var(--surface-soft);border:2px solid var(--border);font-size:13px;line-height:1.6;">
        <div style="font-weight:900;margin-bottom:4px;">📱 Trên iPhone (Safari):</div>
        <div>1. Bấm nút <strong>Chia sẻ (⬆️)</strong> ở cạnh dưới trình duyệt Safari.</div>
        <div>2. Cuộn xuống chọn <strong>"Thêm vào Màn hình chính"</strong> → bấm <strong>Thêm</strong>.</div>
      </div>
      <div style="padding:12px 14px;border-radius:14px;background:var(--surface-soft);border:2px solid var(--border);font-size:13px;line-height:1.6;">
        <div style="font-weight:900;margin-bottom:4px;">🤖 Trên Android (Chrome / Edge):</div>
        <div>1. Bấm dấu <strong>3 chấm (⋮)</strong> góc trên bên phải.</div>
        <div>2. Chọn <strong>"Cài đặt ứng dụng"</strong> hoặc <strong>"Thêm vào màn hình chính"</strong>.</div>
      </div>
    </div>`;
  openModal('installModal');
}
window.openInstallModal = openInstallModal;

async function triggerNativePwaInstall() {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  const res = await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  if (res && res.outcome === 'accepted') {
    showToast('🎉 Đang cài App NEXA lên màn hình chính!');
    closeModal('installModal');
  }
}
window.triggerNativePwaInstall = triggerNativePwaInstall;

window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredInstallPrompt = e;
});

async function forceUpdateApp() {
  if (window.showToast) showToast('⏳ Đang tải bản NEXA mới nhất (giữ nguyên XP & Streak)...');
  try {
    if ('caches' in window) {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k.startsWith('onthi12-shell') || k.startsWith('nexa-shell')).map(k => caches.delete(k)));
    }
    if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.update().catch(() => {})));
    }
  } catch {}
  const url = new URL(window.location.href);
  url.searchParams.set('u', String(Date.now()));
  window.location.replace(url.toString());
}
window.forceUpdateApp = forceUpdateApp;

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  let swReloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (swReloaded) return;
    // TUYỆT ĐỐI KHÔNG RELOAD cắt ngang khi người dùng đang làm bài thi hoặc trạm luyện!
    if (isUserActivelyStudying()) {
      pendingSwReload = true;
      showToast('✨ Đã tải sẵn bản cập nhật mới — sẽ tự áp dụng sau khi bạn làm xong bài này!');
      return;
    }
    swReloaded = true;
    window.location.reload();
  });
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
      try { if (!isUserActivelyStudying()) reg.update(); } catch {}
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          if (isUserActivelyStudying()) {
            // Chuyển app sang máy tính/Zalo rồi quay lại -> lưu nháp an toàn, KHÔNG kích hoạt SW reload!
            saveQuizDraft();
            return;
          }
          try { reg.update(); } catch {}
        } else if (isUserActivelyStudying()) {
          saveQuizDraft();
        }
      });
    }).catch(() => {});
  });
}

// Bảo vệ chống bấm nút Back / vuốt cạnh trái điện thoại hoặc F5 làm thoát ngang bài thi!
window.addEventListener('popstate', () => {
  if (!isUserActivelyStudying()) return;
  const ok = confirm('⚠️ Bạn đang làm bài dở! Có chắc chắn muốn thoát ra không?\n(Đáp án đã chọn vẫn được lưu tự động để làm tiếp sau)');
  if (!ok) {
    try { history.pushState({ nexaGuard: activeScreen }, ''); } catch {}
    return;
  }
  if (activeScreen === 'quiz') {
    saveQuizDraft();
    clearActiveQuizPointer();
  } else if (activeScreen === 'lesson') {
    duoLesson.active = false;
  }
  if (quizState.exam?.isLiveRoom && window.NexaRoom?.onExamExit) {
    NexaRoom.onExamExit();
  }
  setScreen('shell');
  updateAllHUD();
  if (activeTab === 'learn') renderLearnPath();
  else if (activeTab === 'bank') renderBankView();
});

window.addEventListener('beforeunload', e => {
  if (!isUserActivelyStudying()) return;
  if (activeScreen === 'quiz') saveQuizDraft();
  e.preventDefault();
  e.returnValue = '';
});

// ==================== AUTH MODAL (REGISTER / LOGIN / AUTO-LOGIN) ====================
function openAuthModal(mode = 'register') {
  authModalMode = mode;
  renderAuthModalBody();
  openModal('authModal');
}
window.openAuthModal = openAuthModal;

function renderAuthModalBody(errMsg = '') {
  const body = document.getElementById('authModalBody');
  if (!body) return;
  const isReg = authModalMode === 'register';
  body.innerHTML = `
    <div class="auth-tabs">
      <button class="duo-btn duo-btn-sm ${isReg ? 'duo-btn-green' : 'duo-btn-ghost'}" onclick="openAuthModal('register')">✨ Tạo tài khoản</button>
      <button class="duo-btn duo-btn-sm ${!isReg ? 'duo-btn-blue' : 'duo-btn-ghost'}" onclick="openAuthModal('login')">🔑 Đăng nhập</button>
    </div>
    ${errMsg ? `<div class="auth-err">⚠️ ${errMsg}</div>` : ''}
    <form class="auth-form" id="duoAuthForm">
      <div class="auth-field">
        <label>Tên đăng nhập (viết liền không dấu, VD: minhanh12a1)</label>
        <input type="text" id="authUser" class="auth-inp" required minlength="3" maxlength="24" placeholder="nhap_ten_dang_nhap" autocomplete="username" />
      </div>
      <div class="auth-field">
        <label>Mật khẩu (tối thiểu 4 ký tự)</label>
        <input type="password" id="authPass" class="auth-inp" required minlength="4" maxlength="72" placeholder="••••••••" autocomplete="${isReg ? 'new-password' : 'current-password'}" />
      </div>
      ${isReg ? `
        <div class="auth-field">
          <label>Tên hiển thị trên Bảng xếp hạng</label>
          <input type="text" id="authDisplay" class="auth-inp" maxlength="32" value="${(DuoState.get().displayName || '').replace(/"/g, '&quot;')}" placeholder="VD: Nguyễn Minh Anh" />
        </div>
        <div class="auth-field">
          <label>Lớp / Trường (không bắt buộc)</label>
          <input type="text" id="authClass" class="auth-inp" maxlength="24" placeholder="VD: 12A1 • THPT Nguyễn Trãi" />
        </div>` : ''}
      <div style="font-size:12px;color:var(--text-muted);font-weight:700;">🔒 Trình duyệt sẽ <strong>tự động đăng nhập</strong> trong 90 ngày cho các lần mở web tiếp theo.</div>
      <button type="submit" id="btnAuthSubmit" class="duo-btn ${isReg ? 'duo-btn-green' : 'duo-btn-blue'}" style="width:100%;">
        ${isReg ? 'TẠO TÀI KHOẢN &amp; LƯU TIẾN ĐỘ' : 'ĐĂNG NHẬP NGAY'}
      </button>
    </form>`;

  document.getElementById('duoAuthForm').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = document.getElementById('btnAuthSubmit');
    btn.disabled = true;
    btn.textContent = '⏳ Đang xử lý...';
    const username = document.getElementById('authUser').value.trim();
    const password = document.getElementById('authPass').value;
    try {
      let res;
      if (isReg) {
        const displayName = document.getElementById('authDisplay').value.trim() || username;
        const className = document.getElementById('authClass').value.trim() || 'Lớp 12';
        res = await DuoCloud.register({ username, password, displayName, className });
      } else {
        res = await DuoCloud.login({ username, password });
      }
      if (!res.ok) {
        DuoSound.wrong();
        renderAuthModalBody(res.error || 'Có lỗi xảy ra, vui lòng thử lại!');
        return;
      }
      DuoSound.fanfare();
      closeModal('authModal');
      showToast(isReg ? `🎉 Tạo tài khoản thành công! Chào mừng ${res.user.displayName}!` : `👋 Chào mừng trở lại, ${res.user.displayName}!`);
      updateAllHUD();
      if (activeTab === 'league') renderLeagueView();
      else if (activeTab === 'profile') renderProfileView();
      if (isReg && window.NexaTutorial) {
        setTimeout(() => NexaTutorial.open(0), 380);
      }
    } catch {
      renderAuthModalBody('Không kết nối được máy chủ. Vui lòng kiểm tra mạng!');
    }
  });
}

async function logoutCloudUI() {
  if (!confirm('Đăng xuất khỏi tài khoản trên máy này?')) return;
  await DuoCloud.logout();
  DuoSound.pop();
  showToast('Đã đăng xuất.');
  updateAllHUD();
  if (activeTab === 'profile') renderProfileView();
  if (activeTab === 'league') renderLeagueView();
}
window.logoutCloudUI = logoutCloudUI;

function manualCloudSync() {
  if (window.DuoCloud) DuoCloud.syncNow(50);
  DuoSound.pop();
  showToast('☁️ Đã đồng bộ tiến độ lên Bảng xếp hạng!');
}
window.manualCloudSync = manualCloudSync;

// ==================== MODALS: FORMULAS & HEARTS ====================
function openModal(id) { document.getElementById(id)?.classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id)?.classList.add('hidden'); }
window.closeModal = closeModal;

function openFormulasModal(subKey = null) {
  if (subKey) activeFormulaModalSub = subKey;
  else activeFormulaModalSub = activeCourse;
  document.querySelectorAll('#formulaModalTabs button').forEach(b => b.classList.toggle('active', b.dataset.fsub === activeFormulaModalSub));
  const btnFc = document.getElementById('btnToggleFlashcard');
  if (btnFc) btnFc.textContent = formulaFlashcardMode ? '📋 Xem danh sách' : '🃏 Flashcard 3D';
  const body = document.getElementById('formulaBody');
  const formulas = getFormulas(activeFormulaModalSub);

  if (formulaFlashcardMode) {
    flashcardList = formulas.flatMap(sec => sec.items.map(it => ({ sec: sec.title, ...it })));
    if (flashcardIdx >= flashcardList.length) flashcardIdx = 0;
    const fc = flashcardList[flashcardIdx];
    if (!fc) { body.innerHTML = '<p>Chưa có thẻ công thức cho môn này.</p>'; openModal('formulaModal'); return; }
    body.innerHTML = `
      <div class="fc-wrap">
        <div style="text-align:center;font-size:12.5px;font-weight:800;color:var(--text-muted);">Thẻ ${flashcardIdx + 1} / ${flashcardList.length} • Bấm vào thẻ để lật xem công thức!</div>
        <div class="fc-stage" id="fcStage" onclick="this.classList.toggle('flipped');DuoSound.pop();">
          <div class="fc-inner">
            <div class="fc-face fc-front">
              <span class="tag tag-purple">${fc.sec}</span>
              <h3 style="font-size:19px;font-weight:900;color:var(--text-strong);">${fc.name}</h3>
              <span style="font-size:12px;font-weight:800;color:var(--duo-blue);">👆 Chạm để lật mặt sau</span>
            </div>
            <div class="fc-face fc-back">
              <span class="tag tag-blue">CÔNG THỨC / QUY TẮC</span>
              <div style="font-size:16px;font-weight:800;color:var(--text-strong);width:100%;">
                ${fc.html ? `<div class="eng-formula-html">${fc.html}</div>` : `<div>$$${fc.latex}$$</div>`}
              </div>
            </div>
          </div>
        </div>
        <div class="fc-controls">
          <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="stepFlashcard(-1)">← Thẻ trước</button>
          <button class="duo-btn duo-btn-blue duo-btn-sm" onclick="document.getElementById('fcStage')?.classList.toggle('flipped');DuoSound.pop();">🔄 Lật thẻ</button>
          <button class="duo-btn duo-btn-green duo-btn-sm" onclick="stepFlashcard(1)">Thẻ tiếp →</button>
        </div>
      </div>`;
  } else {
    body.innerHTML = formulas.map(sec => `
      <div class="formula-card">
        <h4>${sec.title}</h4>
        ${sec.items.map(it => `
          <div class="formula-row">
            <span class="formula-name">${it.name}</span>
            ${it.html ? `<div class="eng-formula-html">${it.html}</div>` : `<div>$$${it.latex}$$</div>`}
          </div>`).join('')}
      </div>`).join('');
  }
  renderMathIn(body);
  openModal('formulaModal');
}
window.openFormulasModal = openFormulasModal;

function toggleFormulaFlashcard() {
  formulaFlashcardMode = !formulaFlashcardMode;
  flashcardIdx = 0;
  DuoSound.pop();
  openFormulasModal(activeFormulaModalSub);
}
window.toggleFormulaFlashcard = toggleFormulaFlashcard;

function stepFlashcard(delta) {
  if (!flashcardList.length) return;
  flashcardIdx = (flashcardIdx + delta + flashcardList.length) % flashcardList.length;
  DuoSound.pop();
  openFormulasModal(activeFormulaModalSub);
}
window.stepFlashcard = stepFlashcard;

function setDailyGoalUI(g) {
  DuoState.setDailyGoal(g);
  DuoSound.pop();
  showToast(`🎯 Đã đặt mục tiêu ${g} XP / ngày!`);
  updateAllHUD();
  renderQuestsView();
}
window.setDailyGoalUI = setDailyGoalUI;

// ==================== TIMERS & GLOBAL EVENT BINDINGS ====================
setInterval(() => {
  if (activeScreen === 'quiz' && quizState.exam && !quizState.submitted) {
    quizState.seconds++;
    if (quizState.seconds % 10 === 0) saveQuizDraft();
    const badge = document.getElementById('timerBadge');
    if (quizState.mode === 'exam') {
      const rem = quizState.limitSeconds - quizState.seconds;
      document.getElementById('timerText').textContent = formatTime(rem);
      badge.classList.toggle('timer-warn', rem <= 10 * 60 && rem > 0);
      if (rem <= 0) submitQuiz();
    } else {
      badge.classList.remove('timer-warn');
      document.getElementById('timerText').textContent = formatTime(quizState.seconds);
    }
    if (quizState.seconds % 5 === 0) saveQuizDraft();
  }
}, 1000);

// Lesson buttons
document.getElementById('btnLessonClose').addEventListener('click', () => {
  if (confirm('Thoát bài học hiện tại? Tiến độ bài này sẽ chưa được lưu.')) {
    duoLesson.active = false;
    if (quizState.exam?.isLiveRoom && window.NexaRoom?.onExamExit) {
    NexaRoom.onExamExit();
  }
  setScreen('shell');
    updateAllHUD();
  }
});
document.getElementById('btnLessonCheck').addEventListener('click', () => checkDuoAnswer(false));
document.getElementById('btnLessonSkip').addEventListener('click', () => checkDuoAnswer(true));
document.getElementById('btnLessonNext').addEventListener('click', nextDuoLessonStep);
document.getElementById('btnCompleteDone').addEventListener('click', () => {
  if (quizState.exam?.isLiveRoom && window.NexaRoom?.onExamExit) {
    NexaRoom.onExamExit();
  }
  setScreen('shell');
  renderLearnPath();
  updateAllHUD();
});
document.getElementById('btnCompleteChallenge')?.addEventListener('click', () => {
  if (lastChallengePayload && window.DuoChallenge) DuoChallenge.copyChallengeLink(lastChallengePayload);
});
document.getElementById('btnExamChallenge')?.addEventListener('click', () => {
  if (lastExamChallengePayload && window.DuoChallenge) DuoChallenge.copyChallengeLink(lastExamChallengePayload);
});

// Exam room buttons
document.getElementById('btnExamExit').addEventListener('click', () => {
  if (!quizState.submitted) {
    const doneCnt = Object.keys(quizState.answers || {}).filter(k => !k.endsWith('_checked')).length;
    if (doneCnt > 0 || quizState.seconds >= 5) {
      const ok = confirm(`Thoát phòng thi bây giờ? (Bạn đã trả lời ${doneCnt}/${quizState.questions.length} câu — toàn bộ bài làm vẫn được tự lưu nháp để mở lại làm tiếp!)`);
      if (!ok) return;
    }
    saveQuizDraft();
    clearActiveQuizPointer();
  }
  if (quizState.exam?.isLiveRoom && window.NexaRoom?.onExamExit) {
    NexaRoom.onExamExit();
  }
  setScreen('shell');
  updateAllHUD();
  if (activeTab === 'learn') renderLearnPath();
  else if (activeTab === 'bank') renderBankView();
});
document.querySelectorAll('#modeSwitch button').forEach(b => b.addEventListener('click', () => {
  if (quizState.submitted) return;
  quizState.mode = b.dataset.mode;
  document.querySelectorAll('#modeSwitch button').forEach(x => x.classList.toggle('active', x === b));
  const tBadge = document.getElementById('timerBadge');
  const tText = document.getElementById('timerText');
  if (tText) {
    if (quizState.mode === 'exam') {
      const rem = quizState.limitSeconds - quizState.seconds;
      tText.textContent = formatTime(rem);
      if (tBadge) tBadge.classList.toggle('timer-warn', rem <= 10 * 60 && rem > 0);
    } else {
      tText.textContent = formatTime(quizState.seconds);
      if (tBadge) tBadge.classList.remove('timer-warn');
    }
  }
  renderQuiz();
}));
document.getElementById('btnShuffle').addEventListener('click', () => {
  const hasGroups = quizState.questions.some(q => q.passageGroup);
  if (hasGroups) {
    const groups = [];
    const seen = new Map();
    quizState.questions.forEach(q => {
      const gk = q.passageGroup || q.uid;
      if (!seen.has(gk)) { const arr = []; seen.set(gk, arr); groups.push(arr); }
      seen.get(gk).push(q);
    });
    quizState.questions = pickRandom(groups, groups.length).flat();
  } else {
    quizState.questions = pickRandom(quizState.questions, quizState.questions.length);
  }
  quizState.currentIdx = 0;
  renderQuiz();
});
document.getElementById('btnNavSubmit').addEventListener('click', submitQuiz);
document.getElementById('btnSubmitSide').addEventListener('click', submitQuiz);
document.getElementById('btnRestart').addEventListener('click', () => launchInteractiveQuiz(quizState.exam));
document.getElementById('btnResetSide').addEventListener('click', () => launchInteractiveQuiz(quizState.exam));
document.getElementById('btnReviewWrong').addEventListener('click', () => {
  const wrongList = quizState.questions.filter(q => {
    if (q.qType === 'mcq') return quizState.answers[q.uid] !== q.answer;
    if (q.qType === 'tf') { const obj = quizState.answers[q.uid] || {}; return (q.items || []).some((it, i) => obj[i] !== it.answer); }
    return !checkShortAnswer(q, quizState.answers[q.uid]);
  });
  if (!wrongList.length) return showToast('🎉 Xuất sắc! Không có câu nào sai cả!');
  quizState.questions = wrongList; quizState.currentIdx = 0; quizState.submitted = true;
  renderQuiz();
});
document.getElementById('btnRetryWrong').addEventListener('click', () => {
  const wrongList = quizState.questions.filter(q => {
    if (q.qType === 'mcq') return quizState.answers[q.uid] !== q.answer;
    if (q.qType === 'tf') { const obj = quizState.answers[q.uid] || {}; return (q.items || []).some((it, i) => obj[i] !== it.answer); }
    return !checkShortAnswer(q, quizState.answers[q.uid]);
  });
  if (!wrongList.length) return showToast('🎉 Tuyệt vời! Không có câu nào sai!');
  wrongList.forEach(q => { delete quizState.answers[q.uid]; delete quizState.answers[q.uid + '_checked']; });
  quizState.questions = wrongList; quizState.currentIdx = 0; quizState.submitted = false;
  document.getElementById('resultBanner').classList.remove('show');
  renderQuiz();
});
document.getElementById('btnPrev')?.addEventListener('click', () => goTo(quizState.currentIdx - 1));
document.getElementById('btnNext')?.addEventListener('click', () => goTo(quizState.currentIdx + 1));
document.getElementById('btnVerifyActiveExam')?.addEventListener('click', () => {
  if (quizState.exam?.id && window.DuoScanner?.openVerifyForExam) {
    DuoScanner.openVerifyForExam(quizState.exam.id, true);
  }
});
document.getElementById('btnPrintActiveExam')?.addEventListener('click', () => {
  if (quizState.exam && window.NexaPrint?.openPrintModal) {
    NexaPrint.openPrintModal(quizState.exam);
  }
});
document.getElementById('mPrev').addEventListener('click', () => goTo(quizState.currentIdx - 1));
document.getElementById('mNext').addEventListener('click', () => goTo(quizState.currentIdx + 1));
document.getElementById('mPalette').addEventListener('click', () => document.getElementById('paletteSidebar').scrollIntoView({ behavior: 'smooth' }));

// Bank filters
document.getElementById('btnRandomExam').addEventListener('click', () => {
  const cfg = getHubConfig(hubSubject);
  const doneMap = Store.getDoneMap();
  const pool = getFilteredHubExams();
  const todo = pool.filter(x => !doneMap[x.id]);
  const pickFrom = todo.length ? todo : (pool.length ? pool : cfg.catalog);
  if (!pickFrom.length) return showToast('Chưa có đề để bốc ngẫu nhiên!');
  const chosen = pickFrom[Math.floor(Math.random() * pickFrom.length)];
  openInteractiveExam(cfg.key, chosen.id);
});
document.getElementById('mSearch').addEventListener('input', e => { hubState.search = e.target.value; hubState.page = 1; renderBankCatalogList(); });
document.querySelectorAll('#hubFilterChips .f-chip').forEach(b => b.addEventListener('click', () => {
  hubState.chip = b.dataset.chip; hubState.page = 1;
  document.querySelectorAll('#hubFilterChips .f-chip').forEach(x => x.classList.toggle('active', x === b));
  renderBankCatalogList();
}));
document.getElementById('btnAdvFilter').addEventListener('click', () => document.getElementById('advFilterRow').classList.toggle('hidden'));
document.getElementById('btnResetFilters').addEventListener('click', () => {
  hubState.search = ''; hubState.chip = 'all'; hubState.year = 'all'; hubState.region = 'all'; hubState.province = 'all'; hubState.page = 1;
  document.getElementById('mSearch').value = '';
  document.getElementById('mYear').value = 'all';
  document.getElementById('mRegion').value = 'all';
  document.getElementById('mProvince').value = 'all';
  document.querySelectorAll('#hubFilterChips .f-chip').forEach(x => x.classList.toggle('active', x.dataset.chip === 'all'));
  renderBankView();
});
document.querySelectorAll('#viewModeSwitch button').forEach(b => b.addEventListener('click', () => {
  hubState.viewMode = b.dataset.vm;
  localStorage.setItem('ont12_viewmode', hubState.viewMode);
  document.querySelectorAll('#viewModeSwitch button').forEach(x => x.classList.toggle('active', x === b));
  renderBankCatalogList();
}));
document.getElementById('mYear').addEventListener('change', e => { hubState.year = e.target.value; hubState.page = 1; renderBankCatalogList(); });
document.getElementById('mRegion').addEventListener('change', e => { hubState.region = e.target.value; hubState.province = 'all'; hubState.page = 1; renderBankView(); });
document.getElementById('mProvince').addEventListener('change', e => { hubState.province = e.target.value; hubState.page = 1; renderBankCatalogList(); });

// Modals
document.querySelectorAll('#formulaModalTabs button').forEach(b => b.addEventListener('click', () => openFormulasModal(b.dataset.fsub)));
['formulaModal', 'heartsModal', 'streakModal', 'authModal', 'challengeModal', 'installModal'].forEach(id => {
  document.getElementById(id)?.addEventListener('click', e => { if (e.target.id === id) closeModal(id); });
});

// Keyboard shortcuts (NEXA Practice Stage: 1-4 & Enter; Exam Room: ArrowLeft/Right)
document.addEventListener('keydown', e => {
  const isTyping = ['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName);
  if (activeScreen === 'lesson') {
    if (e.key === 'Enter') {
      if (duoLesson.checked) { e.preventDefault(); nextDuoLessonStep(); }
      else if (!document.getElementById('btnLessonCheck').disabled) { e.preventDefault(); checkDuoAnswer(false); }
      return;
    }
    if (!isTyping && !duoLesson.checked && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      const optBtn = document.querySelector(`#lessonBody .opt[data-lopt="${idx}"]`);
      if (optBtn) optBtn.click();
    }
  } else if (activeScreen === 'quiz' && !isTyping) {
    const scannerOpen = !document.getElementById('scannerModal')?.classList.contains('hidden');
    if (scannerOpen) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(quizState.currentIdx - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); goTo(quizState.currentIdx + 1); }
    else if (['1', '2', '3', '4', 'a', 'b', 'c', 'd', 'A', 'B', 'C', 'D'].includes(e.key)) {
      const idx = ['1','a','A'].includes(e.key) ? 0 : ['2','b','B'].includes(e.key) ? 1 : ['3','c','C'].includes(e.key) ? 2 : 3;
      const optBtn = document.querySelector(`#questionCard .opt[data-opt="${idx}"]`);
      if (optBtn && !optBtn.disabled) optBtn.click();
    }
  }
});

// ==================== BOOTSTRAP & AUTO-LOGIN ====================
const savedTheme = localStorage.getItem('ont12_theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
switchTab('learn');
if (window.DuoCloud) {
  DuoCloud.autoLogin().then(user => {
    if (user) {
      updateAllHUD();
      if (activeTab === 'league') renderLeagueView();
      if (activeTab === 'profile') renderProfileView();
    }
  });
}
if (window.DuoChallenge) {
  const incomingCh = DuoChallenge.parseFromUrl();
  if (incomingCh) setTimeout(() => DuoChallenge.showIncomingCard(incomingCh), 350);
}
// Tự mở Camera bắn ảnh sang Laptop nếu mở từ mã QR (?scan_sync=CODE)
try {
  const syncParam = new URLSearchParams(window.location.search).get('scan_sync');
  if (syncParam && window.DuoScanner && DuoScanner.openPhoneSender) {
    setTimeout(() => DuoScanner.openPhoneSender(syncParam), 260);
  }
} catch {}
