// ==================== NEXA — ĐẤU TRƯỜNG TỐC ĐỘ 60 GIÂY (BLITZ SPRINT) ====================
window.DuoBlitz = (function () {
  const BEST_KEY = 'd4c_blitz_best_v1';
  const LETTERS = ['A', 'B', 'C', 'D'];
  const MODES = [
    { id: 'all',     icon: '🎲', label: 'Tổng hợp 4 môn', color: '#CE82FF' },
    { id: 'toan',    icon: '📐', label: 'Toán 12',        color: '#1CB0F6' },
    { id: 'vat-li',  icon: '⚡', label: 'Vật lí 12',      color: '#FF9600' },
    { id: 'hoa',     icon: '🧪', label: 'Hóa học 12',     color: '#10B981' },
    { id: 'anh',     icon: '🇬🇧', label: 'Tiếng Anh 12',   color: '#FF4B4B' }
  ];

  let active = false;
  let modeId = 'all';
  let pool = [];
  let idx = 0;
  let score = 0;
  let correct = 0;
  let answered = 0;
  let combo = 0;
  let maxCombo = 0;
  let timeLeft = 60.0;
  let locked = false;
  let rafTimer = null;
  let lastTick = 0;

  function getBestMap() {
    try { return JSON.parse(localStorage.getItem(BEST_KEY) || '{}'); } catch { return {}; }
  }

  function saveBest(mid, pts) {
    const map = getBestMap();
    const prev = Number(map[mid] || 0);
    const isNew = pts > prev && pts > 0;
    if (isNew) {
      map[mid] = pts;
      localStorage.setItem(BEST_KEY, JSON.stringify(map));
    }
    return { prev, isNew, best: Math.max(prev, pts) };
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function collectPool(mid) {
    const mined = window.MINED_THEORY_BANK || {};
    const math = [...(window.MATH_THEORY_BANK || []).flatMap(c => c.mcq || []), ...(mined.math?.mcq || [])];
    const phys = [...(window.PHYSICS_THEORY_BANK || []).flatMap(c => c.mcq || []), ...(mined.physics?.mcq || [])];
    const chem = [
      ...(window.CHEM_THEORY_BANK || []).flatMap(c => c.mcq || []),
      ...(window.QUIZ_DATA || []),
      ...(window.QUIZ_B13_DATA || []),
      ...(mined.chemistry?.mcq || [])
    ];
    const eng = [...(window.ENGLISH_VOCAB_BANK || []).flatMap(u => u.mcq || []), ...(mined.english?.mcq || [])];

    let raw = [];
    if (mid === 'toan') raw = math;
    else if (mid === 'vat-li') raw = phys;
    else if (mid === 'hoa') raw = chem;
    else if (mid === 'anh') raw = eng;
    else raw = [...math, ...phys, ...chem, ...eng];

    // Keep crisp, fast-reading 4-choice questions (no images/crops/huge passages)
    return raw.filter(q =>
      q &&
      Array.isArray(q.options) &&
      q.options.length === 4 &&
      typeof q.answer === 'number' &&
      q.answer >= 0 && q.answer <= 3 &&
      !q.crops && !q.image && !q.passage &&
      String(q.question || '').length <= 280
    );
  }

  function ensureOverlayDom() {
    let el = document.getElementById('duoBlitzView');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'duoBlitzView';
    el.className = 'blitz-shell hidden';
    document.body.appendChild(el);
    return el;
  }

  function renderLauncherCardHtml() {
    const bests = getBestMap();
    const topAll = Math.max(0, ...Object.values(bests).map(Number));
    return `
      <div class="blitz-banner-card">
        <div class="bb-left">
          <div class="bb-badge">⚡ ĐẤU TRƯỜNG TỐC ĐỘ 60 GIÂY</div>
          <div class="bb-title">Blitz Sprint — Đua Combo Công Thức &amp; Lý Thuyết</div>
          <div class="bb-desc">Đúng 5 câu liên tiếp thưởng <b>+2 giây</b> • Nhân điểm tới <b>x4</b>${topAll > 0 ? ` • 🏆 Kỷ lục của bạn: <b>${topAll} điểm</b>` : ''}</div>
        </div>
        <button class="duo-btn duo-btn-gold duo-btn-sm bb-cta" onclick="DuoBlitz.openLauncher()">⚡ CHƠI NGAY 60s</button>
      </div>`;
  }

  function openLauncher() {
    const el = ensureOverlayDom();
    const bests = getBestMap();
    active = false;
    stopTimer();
    el.classList.remove('hidden');
    el.innerHTML = `
      <div class="blitz-lobby">
        <button class="duo-btn duo-btn-sm duo-btn-ghost blitz-exit-top" onclick="DuoBlitz.close()">✕ Đóng</button>
        <div class="blitz-lobby-hero">
          <div class="blitz-bolt-ico">⚡</div>
          <h1>Đấu Trường Tốc Độ 60 Giây</h1>
          <p>Trả lời càng nhanh, combo càng cao (lên tới <b>x4 điểm</b>). Cứ <b>5 câu đúng liên tiếp</b> được cộng thêm <b>+2 giây</b>!</p>
        </div>
        <div class="blitz-mode-grid">
          ${MODES.map(m => {
            const b = Number(bests[m.id] || 0);
            const cnt = collectPool(m.id).length;
            return `
              <button class="blitz-mode-btn" style="--bm-col:${m.color};" onclick="DuoBlitz.start('${m.id}')">
                <span class="bm-ico">${m.icon}</span>
                <span class="bm-info">
                  <strong>${m.label}</strong>
                  <small>${cnt} câu hỏi nhanh • ${b > 0 ? `🏆 Kỷ lục: ${b}đ` : 'Chưa có kỷ lục'}</small>
                </span>
                <span class="bm-go">CHƠI →</span>
              </button>`;
          }).join('')}
        </div>
      </div>`;
    if (window.DuoSound) window.DuoSound.pop();
  }

  function start(mid = 'all') {
    modeId = mid;
    pool = shuffle(collectPool(mid));
    if (pool.length < 5) {
      if (window.showToast) window.showToast('Không đủ câu hỏi cho chế độ này!');
      return;
    }
    idx = 0;
    score = 0;
    correct = 0;
    answered = 0;
    combo = 0;
    maxCombo = 0;
    timeLeft = 60.0;
    locked = false;
    active = true;

    const el = ensureOverlayDom();
    el.classList.remove('hidden');
    const modeObj = MODES.find(m => m.id === mid) || MODES[0];

    el.innerHTML = `
      <header class="blitz-top">
        <button class="lesson-close" onclick="DuoBlitz.close()" title="Thoát đấu trường">✕</button>
        <div class="blitz-timer-wrap">
          <div class="blitz-timer-bar"><div class="blitz-timer-fill" id="blitzTimerFill" style="width:100%;"></div></div>
          <div class="blitz-timer-num" id="blitzTimerNum">⏱ 60.0s</div>
        </div>
        <div class="blitz-hud-pills">
          <span class="blitz-pill score" id="blitzScorePill">⚡ 0</span>
          <span class="blitz-pill combo" id="blitzComboPill">🔥 x1</span>
        </div>
      </header>
      <main class="blitz-stage">
        <div class="blitz-subhead">
          <span>${modeObj.icon} ${modeObj.label}</span>
          <span id="blitzCounter">Câu 1 • Đúng 0</span>
        </div>
        <div id="blitzCard" class="blitz-q-card"></div>
      </main>`;

    if (window.DuoSound) window.DuoSound.pop();
    renderCurrentQuestion();
    startTimer();
  }

  function multiplierFor(c) {
    if (c >= 12) return 4;
    if (c >= 7) return 3;
    if (c >= 3) return 2;
    return 1;
  }

  function renderCurrentQuestion() {
    if (!active) return;
    if (idx >= pool.length) {
      pool = shuffle(pool);
      idx = 0;
    }
    const q = pool[idx];
    const card = document.getElementById('blitzCard');
    if (!card || !q) return;

    document.getElementById('blitzCounter').textContent = `Câu ${answered + 1} • Đúng ${correct}`;
    card.innerHTML = `
      <div class="blitz-q-text">${q.question}</div>
      <div class="blitz-opts">
        ${q.options.map((opt, i) => `
          <button class="blitz-opt" data-bopt="${i}" onclick="DuoBlitz.pick(${i})">
            <span class="blitz-opt-key">${LETTERS[i]}</span>
            <span class="blitz-opt-val">${opt}</span>
          </button>`).join('')}
      </div>`;

    if (window.renderMathIn) window.renderMathIn(card);
  }

  function flashBadge(text, cls) {
    const stage = document.querySelector('.blitz-stage');
    if (!stage) return;
    const f = document.createElement('div');
    f.className = `blitz-float ${cls}`;
    f.textContent = text;
    stage.appendChild(f);
    setTimeout(() => f.remove(), 750);
  }

  function pick(choiceIdx) {
    if (!active || locked) return;
    const q = pool[idx];
    if (!q) return;
    locked = true;
    answered++;

    const btns = document.querySelectorAll('#blitzCard .blitz-opt');
    const isRight = choiceIdx === q.answer;

    if (isRight) {
      correct++;
      combo++;
      if (combo > maxCombo) maxCombo = combo;
      const mult = multiplierFor(combo);
      const gain = 10 * mult;
      score += gain;
      if (btns[choiceIdx]) btns[choiceIdx].classList.add('ok');
      if (window.DuoSound) window.DuoSound.correct();

      if (combo > 0 && combo % 5 === 0) {
        timeLeft = Math.min(60.0, timeLeft + 2.0);
        flashBadge(`+${gain} • ⏱ +2s!`, 'bonus');
      } else {
        flashBadge(`+${gain}`, 'ok');
      }
    } else {
      combo = 0;
      timeLeft = Math.max(0, timeLeft - 1.5);
      if (btns[choiceIdx]) btns[choiceIdx].classList.add('err');
      if (btns[q.answer]) btns[q.answer].classList.add('ok');
      if (window.DuoSound) window.DuoSound.wrong();
      flashBadge('Sai! -1.5s', 'err');
    }

    const multNow = multiplierFor(combo);
    const sp = document.getElementById('blitzScorePill');
    const cp = document.getElementById('blitzComboPill');
    if (sp) sp.textContent = `⚡ ${score}`;
    if (cp) {
      cp.textContent = combo >= 2 ? `🔥 ${combo} (x${multNow})` : `🔥 x1`;
      cp.classList.toggle('hot', combo >= 3);
    }

    setTimeout(() => {
      if (!active) return;
      idx++;
      locked = false;
      renderCurrentQuestion();
    }, isRight ? 210 : 480);
  }

  function startTimer() {
    stopTimer();
    lastTick = performance.now();
    function step(now) {
      if (!active) return;
      const dt = (now - lastTick) / 1000;
      lastTick = now;
      timeLeft = Math.max(0, timeLeft - dt);

      const numEl = document.getElementById('blitzTimerNum');
      const fillEl = document.getElementById('blitzTimerFill');
      if (numEl) {
        numEl.textContent = `⏱ ${timeLeft.toFixed(1)}s`;
        numEl.classList.toggle('warn', timeLeft <= 15 && timeLeft > 7);
        numEl.classList.toggle('crit', timeLeft <= 7);
      }
      if (fillEl) {
        fillEl.style.width = `${Math.max(0, Math.min(100, (timeLeft / 60) * 100))}%`;
        fillEl.classList.toggle('warn', timeLeft <= 15 && timeLeft > 7);
        fillEl.classList.toggle('crit', timeLeft <= 7);
      }

      if (timeLeft <= 0) {
        finish();
        return;
      }
      rafTimer = requestAnimationFrame(step);
    }
    rafTimer = requestAnimationFrame(step);
  }

  function stopTimer() {
    if (rafTimer) {
      cancelAnimationFrame(rafTimer);
      rafTimer = null;
    }
  }

  function finish() {
    active = false;
    stopTimer();
    const modeObj = MODES.find(m => m.id === modeId) || MODES[0];
    const acc = answered > 0 ? Math.round((correct / answered) * 100) : 0;
    const { isNew, best } = saveBest(modeId, score);

    const earnedXp = Math.max(10, Math.min(120, Math.round(score / 8) + correct));
    const earnedGems = score >= 250 ? 25 : score >= 120 ? 15 : 8;
    if (window.DuoState && correct > 0) {
      window.DuoState.addRewards({ xp: earnedXp, gems: earnedGems, correct, lessons: 1 });
      if (window.DuoWidget) window.DuoWidget.notifyStudiedToday();
      if (window.DuoCloud) window.DuoCloud.syncNow(300);
      if (window.updateAllHUD) window.updateAllHUD();
    }
    if (window.DuoSound) window.DuoSound.fanfare();
    if (window.launchConfetti && score >= 50) window.launchConfetti();

    const el = ensureOverlayDom();
    const owlHtml = window.DuoMascot ? window.DuoMascot.render(score >= 120 ? 'king' : 'cool', 110, []) : '';
    el.innerHTML = `
      <div class="blitz-result">
        ${owlHtml}
        ${isNew ? `<div class="blitz-new-rec">🏆 KỶ LỤC CÁ NHÂN MỚI!</div>` : ''}
        <h1>Hết giờ! ⚡ ${score} điểm</h1>
        <p>${modeObj.icon} ${modeObj.label} • Kỷ lục cao nhất: <b>${best} điểm</b></p>
        <div class="complete-stats" style="width:100%;margin:16px 0;">
          <div class="cstat-box green"><div class="cstat-lbl">CÂU ĐÚNG</div><div class="cstat-val">${correct}/${answered} (${acc}%)</div></div>
          <div class="cstat-box gold"><div class="cstat-lbl">COMBO MAX</div><div class="cstat-val">🔥 ${maxCombo}</div></div>
          <div class="cstat-box blue"><div class="cstat-lbl">THƯỞNG</div><div class="cstat-val">+${earnedXp} XP • +${earnedGems} 🪙</div></div>
        </div>
        <div class="blitz-res-actions">
          <button class="duo-btn duo-btn-green duo-btn-lg" onclick="DuoBlitz.start('${modeId}')">🔄 Chơi lại ngay</button>
          <button class="duo-btn duo-btn-gold duo-btn-lg" onclick="DuoBlitz.shareScore(${score}, ${correct}, ${maxCombo}, '${modeObj.label}')">📤 Khoe điểm Zalo</button>
          <button class="duo-btn duo-btn-ghost duo-btn-lg" onclick="DuoBlitz.close()">Về trang chính</button>
        </div>
      </div>`;
  }

  function shareScore(pts, right, mCombo, mLabel) {
    const url = 'https://dothich.github.io/quiz-polymer-12/';
    const msg = `⚡ Mình vừa đạt ${pts} điểm (${right} câu đúng, combo 🔥${mCombo}) trong Đấu Trường Tốc Độ 60s (${mLabel}) trên NEXA!\n👉 Vào phá kỷ lục thử xem: ${url}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(msg).then(() => {
        if (window.showToast) window.showToast('✅ Đã sao chép thành tích! Dán vào Zalo / Messenger khoe ngay!');
      }).catch(() => prompt('Copy thành tích dưới đây:', msg));
    } else {
      prompt('Copy thành tích dưới đây:', msg);
    }
  }

  function close() {
    active = false;
    stopTimer();
    const el = document.getElementById('duoBlitzView');
    if (el) el.classList.add('hidden');
    if (window.renderLearnPath && window.activeTab === 'learn') window.renderLearnPath();
  }

  // Keyboard shortcuts 1-4 / A-D during active sprint
  if (typeof document !== 'undefined') {
    document.addEventListener('keydown', e => {
      if (!active || locked) return;
      const k = e.key.toLowerCase();
      const map = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
      if (k in map) {
        e.preventDefault();
        pick(map[k]);
      } else if (k === 'escape') {
        close();
      }
    });
  }

  return {
    renderLauncherCardHtml,
    openLauncher,
    start,
    pick,
    shareScore,
    close
  };
})();
