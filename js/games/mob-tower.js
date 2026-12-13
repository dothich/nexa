// ==================== MOBILE #7: XÂY THÁP CÔNG THỨC (STACK TOWER — VERTICAL CANVAS) ====================
D4CGame.register('mob-tower', {
  mount(bodyEl, ctx) {
    const LETTERS = ['A', 'B', 'C', 'D'];
    const BLOCK_COLS = ['#22C55E', '#0EA5E9', '#A855F7', '#F59E0B', '#EC4899', '#6366F1'];
    const W = 420, H = 250;

    let pool = D4CGame.shuffle(D4CGame.getMcqPool('all'));
    let qIdx = 0;
    let floors = 0;
    let score = 0;
    let lives = 3;
    let blocks = []; // { w, col, yOffset }
    let dropAnim = null; // { y, targetY, col, w }
    let shake = 0;
    let locked = false;
    let running = true;
    let rafId = null;

    bodyEl.innerHTML = `
      <div style="max-width:440px;width:100%;margin:0 auto;display:grid;gap:10px;">
        <div class="game-canvas-frame" style="max-width:440px;">
          <canvas id="twCanvas" width="${W}" height="${H}"></canvas>
        </div>
        <div id="twQBox" class="duo-card" style="padding:13px;"></div>
      </div>`;

    const canvas = document.getElementById('twCanvas');
    const g = canvas.getContext('2d');

    function updateHud() {
      ctx.topRightEl.innerHTML = `
        <span class="blitz-pill score">🗼 Tầng ${floors}</span>
        <span class="blitz-pill">⚡ ${score}</span>
        <span class="blitz-pill">${'❤️'.repeat(lives)}${'🖤'.repeat(Math.max(0, 3 - lives))}</span>`;
    }

    function loadQuestion() {
      if (qIdx >= pool.length) { pool = D4CGame.shuffle(pool); qIdx = 0; }
      const q = pool[qIdx];
      locked = false;
      const box = document.getElementById('twQBox');
      box.innerHTML = `
        <div style="font-size:12px;font-weight:900;color:var(--duo-blue);margin-bottom:5px;">🗼 TRẢ LỜI ĐÚNG ĐỂ XÂY TẦNG #${floors + 1} (${q._sub || 'Lớp 12'})</div>
        <div style="font-size:14.5px;font-weight:800;color:var(--text-strong);margin-bottom:10px;line-height:1.45;">${q.question}</div>
        <div style="display:grid;gap:7px;">
          ${q.options.map((opt, i) => `
            <button class="blitz-opt" style="padding:10px 12px;font-size:13.5px;" data-two="${i}">
              <span class="blitz-opt-key">${LETTERS[i]}</span>
              <span class="blitz-opt-val">${opt}</span>
            </button>`).join('')}
        </div>`;
      box.querySelectorAll('.blitz-opt').forEach(b => b.addEventListener('click', () => answer(Number(b.dataset.two))));
      ctx.renderMath(box);
      updateHud();
    }

    function answer(choice) {
      if (!running || locked) return;
      const q = pool[qIdx];
      locked = true;
      const btns = document.querySelectorAll('#twQBox .blitz-opt');

      if (choice === q.answer) {
        floors++;
        score += 25 + floors * 5;
        if (btns[choice]) btns[choice].classList.add('ok');
        if (window.DuoSound) window.DuoSound.correct();
        const col = BLOCK_COLS[(floors - 1) % BLOCK_COLS.length];
        const bw = Math.max(96, 190 - Math.min(80, floors * 4));
        dropAnim = { y: 12, targetY: H - 24 - Math.min(7, floors) * 26, col, w: bw, floorNum: floors };
      } else {
        lives--;
        shake = 0.4;
        if (btns[choice]) btns[choice].classList.add('err');
        if (btns[q.answer]) btns[q.answer].classList.add('ok');
        if (window.DuoSound) window.DuoSound.wrong();
      }
      updateHud();

      setTimeout(() => {
        if (!running) return;
        if (dropAnim) {
          blocks.push({ col: dropAnim.col, w: dropAnim.w, floorNum: dropAnim.floorNum });
          dropAnim = null;
        }
        if (lives <= 0) {
          running = false;
          ctx.finish({
            score,
            won: floors >= 5,
            subtitle: `Tháp Công Thức của bạn đạt độ cao ${floors} tầng!`,
            stats: [
              { label: 'ĐỘ CAO THÁP', value: `${floors} tầng 🗼`, color: 'green' },
              { label: 'ĐIỂM SỐ', value: `${score}`, color: 'blue' }
            ]
          });
          return;
        }
        qIdx++;
        loadQuestion();
      }, 460);
    }

    function draw() {
      if (!running) return;
      if (shake > 0) shake = Math.max(0, shake - 0.02);
      if (dropAnim) dropAnim.y += (dropAnim.targetY - dropAnim.y) * 0.25;

      g.save();
      if (shake > 0) g.translate((Math.random() - 0.5) * 10, 0);

      // Sky transitions to deep space as tower climbs!
      const bg = g.createLinearGradient(0, 0, 0, H);
      if (floors >= 10) { bg.addColorStop(0, '#020617'); bg.addColorStop(1, '#312E81'); }
      else if (floors >= 5) { bg.addColorStop(0, '#1E1B4B'); bg.addColorStop(1, '#0284C7'); }
      else { bg.addColorStop(0, '#0284C7'); bg.addColorStop(1, '#38BDF8'); }
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);

      // Ground
      if (floors < 6) {
        g.fillStyle = '#15803D';
        g.fillRect(0, H - 22, W, 22);
      }

      // Draw top 7 visible stacked blocks
      const visible = blocks.slice(-7);
      const baseY = H - 22;
      visible.forEach((b, i) => {
        const y = baseY - (i + 1) * 26;
        g.fillStyle = b.col;
        g.fillRect(W / 2 - b.w / 2, y, b.w, 24);
        g.strokeStyle = 'rgba(255,255,255,0.45)';
        g.lineWidth = 2;
        g.strokeRect(W / 2 - b.w / 2, y, b.w, 24);
        g.fillStyle = '#FFFFFF';
        g.font = '900 12px Nunito, sans-serif';
        g.textAlign = 'center';
        g.fillText(`Tầng ${b.floorNum}`, W / 2, y + 16);
      });

      // Dropping block
      if (dropAnim) {
        g.fillStyle = dropAnim.col;
        g.fillRect(W / 2 - dropAnim.w / 2, dropAnim.y, dropAnim.w, 24);
        g.fillStyle = '#FFFFFF';
        g.font = '900 12px Nunito, sans-serif';
        g.textAlign = 'center';
        g.fillText(`Tầng ${dropAnim.floorNum}`, W / 2, dropAnim.y + 16);
      }

      // Altitude label
      g.fillStyle = 'rgba(15,23,42,0.55)';
      g.fillRect(10, 10, 130, 26);
      g.fillStyle = '#FCD34D';
      g.font = '900 12px Nunito, sans-serif';
      g.textAlign = 'left';
      g.fillText(floors >= 10 ? '🚀 TẦNG VŨ TRỤ' : floors >= 5 ? '☁️ TẦNG MÂY' : '🏙️ MẶT ĐẤT', 18, 27);

      g.restore();
      rafId = requestAnimationFrame(draw);
    }

    loadQuestion();
    rafId = requestAnimationFrame(draw);

    return () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }
});
