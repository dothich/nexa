// ==================== MOBILE #6: GỠ BOM 15 GIÂY (CUT THE WIRE) ====================
D4CGame.register('mob-bomb', {
  mount(bodyEl, ctx) {
    const LETTERS = ['A', 'B', 'C', 'D'];
    const WIRES = [
      { col: '#EF4444', name: 'Dây Đỏ' },
      { col: '#0EA5E9', name: 'Dây Xanh' },
      { col: '#F59E0B', name: 'Dây Vàng' },
      { col: '#A855F7', name: 'Dây Tím' }
    ];

    let pool = D4CGame.shuffle(D4CGame.getMcqPool('all'));
    let qIdx = 0;
    let stage = 1;
    let defused = 0;
    let score = 0;
    let timeLeft = 15.0;
    let maxTime = 15.0;
    let locked = false;
    let alive = true;
    let tickId = null;

    bodyEl.innerHTML = `
      <div style="max-width:440px;width:100%;margin:0 auto;display:grid;gap:12px;">
        <div class="duo-card" style="background:linear-gradient(135deg,#1E1B4B,#450A0A);color:#fff;border-color:#EF4444;text-align:center;padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span id="bmStage" style="font-size:12px;font-weight:900;color:#FCA5A5;">💣 QUẢ BOM #1</span>
            <span id="bmTimer" style="font-family:monospace;font-size:22px;font-weight:900;color:#FCD34D;background:#0F172A;padding:3px 12px;border-radius:10px;border:2px solid #EF4444;">15.0s</span>
          </div>
          <svg id="bmSvg" viewBox="0 0 320 96" style="width:100%;max-width:320px;height:auto;margin:0 auto;display:block;">
            <rect x="96" y="14" width="128" height="68" rx="18" fill="#1E293B" stroke="#94A3B8" stroke-width="3"/>
            <rect x="114" y="28" width="92" height="40" rx="8" fill="#090D1F" stroke="#EF4444" stroke-width="2"/>
            <text id="bmLed" x="160" y="55" text-anchor="middle" fill="#FF4B4B" font-family="monospace" font-size="22" font-weight="900">15.0</text>
            <path id="bmW0" d="M20 26 Q58 18 96 32" fill="none" stroke="#EF4444" stroke-width="6" stroke-linecap="round"/>
            <path id="bmW1" d="M20 68 Q58 76 96 62" fill="none" stroke="#0EA5E9" stroke-width="6" stroke-linecap="round"/>
            <path id="bmW2" d="M224 32 Q262 18 300 26" fill="none" stroke="#F59E0B" stroke-width="6" stroke-linecap="round"/>
            <path id="bmW3" d="M224 62 Q262 76 300 68" fill="none" stroke="#A855F7" stroke-width="6" stroke-linecap="round"/>
          </svg>
        </div>

        <div id="bmQBox" class="duo-card" style="padding:14px;"></div>
      </div>`;

    function updateHud() {
      ctx.topRightEl.innerHTML = `<span class="blitz-pill score">✂️ ${score}</span><span class="blitz-pill">💣 ${defused} gỡ</span>`;
    }

    function loadBomb() {
      if (qIdx >= pool.length) { pool = D4CGame.shuffle(pool); qIdx = 0; }
      const q = pool[qIdx];
      locked = false;
      maxTime = Math.max(9.0, 15.5 - stage * 0.5);
      timeLeft = maxTime;

      document.getElementById('bmStage').textContent = `💣 QUẢ BOM #${stage} (${q._sub || 'Lớp 12'})`;
      for (let i = 0; i < 4; i++) {
        const w = document.getElementById(`bmW${i}`);
        if (w) w.setAttribute('stroke-dasharray', '');
      }

      const box = document.getElementById('bmQBox');
      box.innerHTML = `
        <div style="font-size:14.5px;font-weight:800;color:var(--text-strong);margin-bottom:12px;line-height:1.45;">${q.question}</div>
        <div style="display:grid;gap:8px;">
          ${q.options.map((opt, i) => `
            <button class="blitz-opt" style="border-left:6px solid ${WIRES[i].col};" data-bmo="${i}">
              <span class="blitz-opt-key" style="background:${WIRES[i].col};color:#fff;border-color:${WIRES[i].col};">✂️</span>
              <span class="blitz-opt-val"><b>${LETTERS[i]} (${WIRES[i].name}):</b> ${opt}</span>
            </button>`).join('')}
        </div>`;
      box.querySelectorAll('.blitz-opt').forEach(b => b.addEventListener('click', () => cutWire(Number(b.dataset.bmo))));
      ctx.renderMath(box);
      updateHud();

      clearInterval(tickId);
      tickId = setInterval(() => {
        if (!alive || locked) return;
        timeLeft = Math.max(0, timeLeft - 0.1);
        const tEl = document.getElementById('bmTimer');
        const led = document.getElementById('bmLed');
        if (tEl) tEl.textContent = `${timeLeft.toFixed(1)}s`;
        if (led) led.textContent = timeLeft.toFixed(1);
        if (timeLeft <= 0) {
          clearInterval(tickId);
          explode('Hết thời gian! Quả bom đã phát nổ 💥');
        }
      }, 100);
    }

    function explode(msg) {
      alive = false;
      clearInterval(tickId);
      if (window.DuoSound) window.DuoSound.wrong();
      ctx.finish({
        score,
        won: defused >= 4,
        subtitle: `${msg} Bạn đã gỡ thành công ${defused} quả bom!`,
        stats: [
          { label: 'BOM ĐÃ GỠ', value: `${defused} ✂️`, color: 'green' },
          { label: 'ĐIỂM SỐ', value: `${score}`, color: 'blue' }
        ]
      });
    }

    function cutWire(choice) {
      if (!alive || locked) return;
      const q = pool[qIdx];
      locked = true;
      clearInterval(tickId);

      const w = document.getElementById(`bmW${choice}`);
      if (w) w.setAttribute('stroke-dasharray', '12 24');
      const btns = document.querySelectorAll('#bmQBox .blitz-opt');

      if (choice === q.answer) {
        defused++;
        stage++;
        score += 35 + Math.round(timeLeft * 3);
        if (btns[choice]) btns[choice].classList.add('ok');
        if (window.DuoSound) window.DuoSound.correct();
        updateHud();
        setTimeout(() => {
          if (!alive) return;
          if (defused >= 12) {
            alive = false;
            ctx.finish({
              score: score + 100,
              won: true,
              subtitle: '🏆 Chuyên gia gỡ bom hạng S! Gỡ sạch 12/12 quả bom an toàn!',
              stats: [
                { label: 'BOM ĐÃ GỠ', value: '12 / 12 ✂️', color: 'green' },
                { label: 'ĐIỂM THƯỞNG', value: `${score + 100}`, color: 'blue' }
              ]
            });
            return;
          }
          qIdx++;
          loadBomb();
        }, 420);
      } else {
        if (btns[choice]) btns[choice].classList.add('err');
        if (btns[q.answer]) btns[q.answer].classList.add('ok');
        setTimeout(() => {
          if (alive) explode(`Cắt nhầm ${WIRES[choice].name}! Dây đúng là ${LETTERS[q.answer]} (${WIRES[q.answer].name}).`);
        }, 650);
      }
    }

    loadBomb();
    return () => { alive = false; clearInterval(tickId); };
  }
});
