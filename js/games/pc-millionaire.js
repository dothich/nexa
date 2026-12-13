// ==================== PC #5: AI LÀ TRIỆU PHÚ THPT (15 CÂU • 4 QUYỀN TRỢ GIÚP) ====================
D4CGame.register('pc-millionaire', {
  mount(bodyEl, ctx) {
    const LETTERS = ['A', 'B', 'C', 'D'];
    const LADDER = [
      '200.000', '400.000', '600.000', '1.000.000', '2.000.000',
      '3.000.000', '6.000.000', '10.000.000', '14.000.000', '22.000.000',
      '30.000.000', '40.000.000', '60.000.000', '85.000.000', '150.000.000'
    ];
    let pool = D4CGame.shuffle(D4CGame.getMcqPool('all'));
    let qPos = 0;
    let level = 0; // 0..14
    let timer = 30;
    let tickId = null;
    let locked = false;
    let alive = true;
    const used = { fifty: false, owl: false, swap: false, audience: false };

    bodyEl.innerHTML = `
      <div style="max-width:960px;width:100%;margin:0 auto;display:grid;grid-template-columns:minmax(0,1fr) 230px;gap:16px;align-items:start;">
        <div style="display:grid;gap:12px;">
          <div class="duo-card" style="background:linear-gradient(135deg,#0F172A,#1E1B4B);color:#fff;border-color:#4338CA;padding:18px;">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
              <span id="milQTag" style="font-size:12px;font-weight:900;color:#FCD34D;letter-spacing:.05em;">CÂU 1 / 15 • 200.000 VNĐ</span>
              <span id="milTimer" style="padding:4px 12px;border-radius:999px;background:rgba(255,200,0,0.2);color:#FCD34D;font-weight:900;font-size:14px;">⏱ 30s</span>
            </div>
            <div id="milQText" style="font-size:17px;font-weight:800;line-height:1.5;min-height:54px;"></div>
          </div>

          <div id="milAssistBox" class="duo-card hidden" style="padding:12px 14px;border-color:var(--duo-gold);background:rgba(255,200,0,0.1);"></div>

          <div id="milOpts" class="blitz-opts"></div>

          <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="duo-btn duo-btn-sm duo-btn-blue" id="hlFifty">✂️ 50:50</button>
              <button class="duo-btn duo-btn-sm duo-btn-green" id="hlOwl">🐃 Hỏi Trâu Chàm</button>
              <button class="duo-btn duo-btn-sm duo-btn-gold" id="hlAud">📊 Khán giả</button>
              <button class="duo-btn duo-btn-sm duo-btn-ghost" id="hlSwap">🔄 Đổi câu</button>
            </div>
            <button class="duo-btn duo-btn-sm duo-btn-red" id="milWalkAway">💼 Dừng &amp; Bảo toàn</button>
          </div>
        </div>

        <aside class="duo-card" style="padding:10px 12px;background:#0F172A;color:#CBD5E1;border-color:#334155;">
          <div style="font-size:11.5px;font-weight:900;color:#FCD34D;text-align:center;margin-bottom:8px;">💰 THANG TIỀN THƯỞNG</div>
          <div id="milLadder" style="display:grid;gap:3px;font-size:12px;font-weight:800;"></div>
        </aside>
      </div>`;

    function renderLadder() {
      const el = document.getElementById('milLadder');
      if (!el) return;
      el.innerHTML = LADDER.slice().reverse().map((money, ri) => {
        const i = 14 - ri;
        const isCur = i === level;
        const isSafe = (i === 4 || i === 9 || i === 14);
        const isDone = i < level;
        const bg = isCur ? '#FFC800' : isDone ? 'rgba(88,204,2,0.22)' : 'transparent';
        const col = isCur ? '#0F172A' : isSafe ? '#FCD34D' : isDone ? '#86EFAC' : '#94A3B8';
        return `<div style="display:flex;justify-content:space-between;padding:4px 8px;border-radius:8px;background:${bg};color:${col};"><span>${i + 1}${isSafe ? ' ★' : ''}</span><span>${money}</span></div>`;
      }).join('');
    }

    function safeScore() {
      if (level >= 15) return 500;
      if (level >= 10) return 300;
      if (level >= 5) return 150;
      return level * 20;
    }

    function loadQuestion() {
      if (qPos >= pool.length) { pool = D4CGame.shuffle(pool); qPos = 0; }
      const q = pool[qPos];
      locked = false;
      timer = 30;
      document.getElementById('milAssistBox').classList.add('hidden');
      document.getElementById('milQTag').textContent = `CÂU ${level + 1} / 15 • ${LADDER[level]} VNĐ (${q._sub || 'Lớp 12'})`;
      document.getElementById('milQText').innerHTML = q.question;
      ctx.topRightEl.innerHTML = `<span class="blitz-pill score">💰 Câu ${level + 1}/15</span>`;

      const optsEl = document.getElementById('milOpts');
      optsEl.innerHTML = q.options.map((opt, i) => `
        <button class="blitz-opt" data-milo="${i}">
          <span class="blitz-opt-key">${LETTERS[i]}</span>
          <span class="blitz-opt-val">${opt}</span>
        </button>`).join('');
      optsEl.querySelectorAll('.blitz-opt').forEach(b => b.addEventListener('click', () => choose(Number(b.dataset.milo))));

      ctx.renderMath(bodyEl);
      renderLadder();

      clearInterval(tickId);
      tickId = setInterval(() => {
        if (!alive || locked) return;
        timer--;
        const tEl = document.getElementById('milTimer');
        if (tEl) tEl.textContent = `⏱ ${timer}s`;
        if (timer <= 0) {
          clearInterval(tickId);
          endRun(false, 'Hết 30 giây suy nghĩ!');
        }
      }, 1000);
    }

    function choose(idx) {
      if (!alive || locked) return;
      const q = pool[qPos];
      locked = true;
      clearInterval(tickId);
      const btns = document.querySelectorAll('#milOpts .blitz-opt');
      if (idx === q.answer) {
        if (btns[idx]) btns[idx].classList.add('ok');
        if (window.DuoSound) window.DuoSound.correct();
        level++;
        setTimeout(() => {
          if (!alive) return;
          if (level >= 15) {
            endRun(true, '🏆 XUẤT SẮC! Bạn đã chinh phục trọn vẹn 15/15 câu Triệu Phú THPT!');
          } else {
            qPos++;
            loadQuestion();
          }
        }, 650);
      } else {
        if (btns[idx]) btns[idx].classList.add('err');
        if (btns[q.answer]) btns[q.answer].classList.add('ok');
        if (window.DuoSound) window.DuoSound.wrong();
        setTimeout(() => {
          if (!alive) return;
          endRun(level >= 5, `Rất tiếc! Đáp án đúng là ${LETTERS[q.answer]}.`);
        }, 900);
      }
    }

    function endRun(won, msg) {
      alive = false;
      clearInterval(tickId);
      const money = level > 0 ? LADDER[Math.min(14, level - 1)] + ' VNĐ' : '0 VNĐ';
      ctx.finish({
        score: safeScore(),
        won,
        subtitle: `${msg} (Đạt mốc: ${money})`,
        stats: [
          { label: 'CÂU VƯỢT QUA', value: `${level} / 15`, color: 'green' },
          { label: 'GIẢI THƯỞNG', value: money, color: 'blue' }
        ]
      });
    }

    // 4 Lifelines
    document.getElementById('hlFifty').addEventListener('click', e => {
      if (used.fifty || locked) return;
      used.fifty = true;
      e.currentTarget.disabled = true;
      const q = pool[qPos];
      const wrongs = D4CGame.shuffle([0, 1, 2, 3].filter(i => i !== q.answer)).slice(0, 2);
      wrongs.forEach(w => {
        const b = document.querySelector(`#milOpts .blitz-opt[data-milo="${w}"]`);
        if (b) { b.disabled = true; b.style.opacity = '0.22'; }
      });
      if (window.DuoSound) window.DuoSound.pop();
    });

    document.getElementById('hlOwl').addEventListener('click', e => {
      if (used.owl || locked) return;
      used.owl = true;
      e.currentTarget.disabled = true;
      const q = pool[qPos];
      const confident = Math.random() < 0.88;
      const pick = confident ? q.answer : [0, 1, 2, 3].find(i => i !== q.answer);
      const box = document.getElementById('milAssistBox');
      box.classList.remove('hidden');
      box.innerHTML = `<strong>🐃 Trâu Chàm NEXA tư vấn:</strong> "Theo sổ tay của Trâu thì đáp án chắc kèo nhất là <b>${LETTERS[pick]}</b> (tự tin ${confident ? '92%' : '68%'}) nhé bro!"`;
      if (window.DuoSound) window.DuoSound.pop();
    });

    document.getElementById('hlAud').addEventListener('click', e => {
      if (used.audience || locked) return;
      used.audience = true;
      e.currentTarget.disabled = true;
      const q = pool[qPos];
      const pcts = [0, 0, 0, 0];
      const ansPct = 52 + Math.floor(Math.random() * 24);
      pcts[q.answer] = ansPct;
      let rem = 100 - ansPct;
      const others = [0, 1, 2, 3].filter(i => i !== q.answer);
      others.forEach((o, i) => {
        const v = i === others.length - 1 ? rem : Math.floor(Math.random() * (rem + 1));
        pcts[o] = v; rem -= v;
      });
      const box = document.getElementById('milAssistBox');
      box.classList.remove('hidden');
      box.innerHTML = `
        <div style="font-weight:900;font-size:13px;margin-bottom:6px;">📊 Kết quả bình chọn của khán giả trường quay:</div>
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center;">
          ${pcts.map((p, i) => `<div><div style="height:54px;display:flex;align-items:flex-end;justify-content:center;"><div style="width:28px;height:${Math.max(8, p * 0.54)}px;background:${i === q.answer ? '#10B981' : '#1CB0F6'};border-radius:6px 6px 0 0;"></div></div><div style="font-weight:900;font-size:12px;">${LETTERS[i]}: ${p}%</div></div>`).join('')}
        </div>`;
      if (window.DuoSound) window.DuoSound.pop();
    });

    document.getElementById('hlSwap').addEventListener('click', e => {
      if (used.swap || locked) return;
      used.swap = true;
      e.currentTarget.disabled = true;
      qPos++;
      if (window.DuoSound) window.DuoSound.pop();
      loadQuestion();
    });

    document.getElementById('milWalkAway').addEventListener('click', () => {
      if (!alive) return;
      endRun(level > 0, 'Bạn đã quyết định dừng cuộc chơi an toàn!');
    });

    loadQuestion();

    return () => {
      alive = false;
      clearInterval(tickId);
    };
  }
});
