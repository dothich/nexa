// ==================== MOBILE #8: MÁY QUAY XÈNG ÔN TẬP (QUIZ SLOT MACHINE) ====================
D4CGame.register('mob-slot', {
  mount(bodyEl, ctx) {
    const LETTERS = ['A', 'B', 'C', 'D'];
    const ALL_SUBS = [
      { id: 'toan',   label: '📐 Toán 12' },
      { id: 'vat-li', label: '⚡ Vật lí 12' },
      { id: 'hoa',    label: '🧪 Hóa 12' },
      { id: 'anh',    label: '🇬🇧 Anh 12' },
      { id: 'dgnl',   label: '🧠 ĐGNL' }
    ];
    const pickedIds = Array.isArray(ctx.selectedSubjects) && ctx.selectedSubjects.length ? ctx.selectedSubjects : ALL_SUBS.map(s => s.id);
    const SUBS = ALL_SUBS.filter(s => pickedIds.includes(s.id));
    if (!SUBS.length) SUBS.push(...ALL_SUBS);
    const MODES = ['📖 Lý thuyết', '⚡ Công thức', '🔥 Bẫy đề'];
    const MULTS = [
      { label: 'x2 🪙', mult: 2 },
      { label: 'x3 🪙', mult: 3 },
      { label: 'x5 🔥', mult: 5 },
      { label: '👑 x8!', mult: 8 }
    ];

    const MAX_SPINS = 7;
    let spins = 0;
    let score = 0;
    let wins = 0;
    let spinning = false;
    let alive = true;
    let curMult = 2;

    bodyEl.innerHTML = `
      <div style="max-width:440px;width:100%;margin:0 auto;display:grid;gap:12px;">
        <div class="duo-card" style="background:linear-gradient(135deg,#4C1D95,#9D174D);color:#fff;border:3px solid #FCD34D;text-align:center;padding:16px;">
          <div style="font-size:12px;font-weight:900;color:#FCD34D;letter-spacing:.06em;margin-bottom:10px;">🎰 MÁY QUAY XÈNG NỔ HŨ NEXA</div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px;">
            <div id="slR0" style="padding:14px 6px;border-radius:14px;background:#0F172A;border:2.5px solid #FCD34D;font-weight:900;font-size:13px;">${SUBS[0].label}</div>
            <div id="slR1" style="padding:14px 6px;border-radius:14px;background:#0F172A;border:2.5px solid #FCD34D;font-weight:900;font-size:13px;">⚡ Công thức</div>
            <div id="slR2" style="padding:14px 6px;border-radius:14px;background:#0F172A;border:2.5px solid #FCD34D;font-weight:900;font-size:14px;color:#FCD34D;">x2 🪙</div>
          </div>
          <button class="duo-btn duo-btn-gold duo-btn-lg" id="slSpinBtn" style="width:100%;">🎰 KÉO CẦN QUAY (Còn ${MAX_SPINS} lượt)</button>
        </div>

        <div id="slQBox" class="duo-card hidden" style="padding:14px;"></div>
      </div>`;

    const spinBtn = document.getElementById('slSpinBtn');
    const qBox = document.getElementById('slQBox');

    function updateHud() {
      ctx.topRightEl.innerHTML = `
        <span class="blitz-pill score">🎰 ${score}</span>
        <span class="blitz-pill">Lượt ${spins}/${MAX_SPINS}</span>`;
    }

    function spin() {
      if (!alive || spinning) return;
      spinning = true;
      spins++;
      spinBtn.disabled = true;
      qBox.classList.add('hidden');
      updateHud();

      const pickSub = SUBS[Math.floor(Math.random() * SUBS.length)];
      const pickMode = MODES[Math.floor(Math.random() * MODES.length)];
      const pickMult = MULTS[Math.floor(Math.random() * MULTS.length)];
      curMult = pickMult.mult;

      let ticks = 0;
      const iv = setInterval(() => {
        if (!alive) { clearInterval(iv); return; }
        ticks++;
        if (ticks < 8) document.getElementById('slR0').textContent = SUBS[ticks % SUBS.length].label;
        else document.getElementById('slR0').textContent = pickSub.label;

        if (ticks < 11) document.getElementById('slR1').textContent = MODES[ticks % MODES.length];
        else document.getElementById('slR1').textContent = pickMode;

        if (ticks < 14) document.getElementById('slR2').textContent = MULTS[ticks % MULTS.length].label;
        else document.getElementById('slR2').textContent = pickMult.label;

        if (window.DuoSound && ticks % 2 === 0) window.DuoSound.pop();

        if (ticks >= 15) {
          clearInterval(iv);
          showQuestion(pickSub, pickMult);
        }
      }, 65);
    }

    function showQuestion(subObj, multObj) {
      let pool = D4CGame.getMcqPool(subObj.id);
      if (!pool.length) pool = D4CGame.getMcqPool('all');
      const q = pool[Math.floor(Math.random() * pool.length)];

      qBox.classList.remove('hidden');
      qBox.innerHTML = `
        <div style="font-size:12px;font-weight:900;color:var(--duo-gold);margin-bottom:6px;">
          🎁 GIẢI ĐÚNG ĂN NGAY +${20 * multObj.mult} ĐIỂM (${subObj.label} • ${multObj.label})
        </div>
        <div style="font-size:14.5px;font-weight:800;color:var(--text-strong);margin-bottom:10px;line-height:1.45;">${q.question}</div>
        <div style="display:grid;gap:7px;">
          ${q.options.map((opt, i) => `
            <button class="blitz-opt" style="padding:10px 12px;font-size:13.5px;" data-slo="${i}">
              <span class="blitz-opt-key">${LETTERS[i]}</span>
              <span class="blitz-opt-val">${opt}</span>
            </button>`).join('')}
        </div>`;
      ctx.renderMath(qBox);

      let answered = false;
      qBox.querySelectorAll('.blitz-opt').forEach(b => b.addEventListener('click', () => {
        if (!alive || answered) return;
        answered = true;
        const ch = Number(b.dataset.slo);
        const btns = qBox.querySelectorAll('.blitz-opt');
        if (ch === q.answer) {
          wins++;
          const gain = 20 * curMult;
          score += gain;
          if (btns[ch]) btns[ch].classList.add('ok');
          if (window.DuoSound) window.DuoSound.correct();
          if (window.showToast) window.showToast(`🎉 NỔ HŨ +${gain} ĐIỂM!`);
        } else {
          if (btns[ch]) btns[ch].classList.add('err');
          if (btns[q.answer]) btns[q.answer].classList.add('ok');
          if (window.DuoSound) window.DuoSound.wrong();
        }
        updateHud();

        setTimeout(() => {
          if (!alive) return;
          spinning = false;
          if (spins >= MAX_SPINS) {
            alive = false;
            ctx.finish({
              score,
              won: wins >= 3,
              subtitle: `Bạn đã nổ hũ thành công ${wins}/${MAX_SPINS} lượt quay xèng!`,
              stats: [
                { label: 'LƯỢT NỔ HŨ', value: `${wins} / ${MAX_SPINS}`, color: 'green' },
                { label: 'TỔNG ĐIỂM', value: `${score}`, color: 'blue' }
              ]
            });
            return;
          }
          spinBtn.disabled = false;
          spinBtn.textContent = `🎰 KÉO CẦN QUAY (Còn ${MAX_SPINS - spins} lượt)`;
        }, 550);
      }));
    }

    spinBtn.addEventListener('click', spin);
    updateHud();
    return () => { alive = false; };
  }
});
