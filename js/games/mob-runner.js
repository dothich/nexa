// ==================== MOBILE #5: CHẠY ĐUA VƯỢT CỔNG (3-LANE RUNNER — SWIPE / TAP) ====================
D4CGame.register('mob-runner', {
  mount(bodyEl, ctx) {
    const LETTERS = ['A', 'B', 'C'];
    const LANE_COLS = ['#EF4444', '#0EA5E9', '#22C55E'];
    const W = 420, H = 390;
    const LANE_W = W / 3;

    let pool = D4CGame.shuffle(D4CGame.getMcqPool('all'));
    let qIdx = 0;
    let current3 = null; // { qText, opts: [s0,s1,s2], ansIdx: 0..2 }
    let lane = 1; // 0, 1, 2
    let playerX = LANE_W * 1.5;
    let gateY = -40;
    let gateSpeed = 95;
    let roadOff = 0;
    let passed = 0;
    let score = 0;
    let lives = 3;
    let running = true;
    let rafId = null;
    let lastTs = performance.now();
    let touchStartX = null;

    bodyEl.innerHTML = `
      <div style="max-width:440px;width:100%;margin:0 auto;display:grid;gap:10px;">
        <div id="rnQBox" class="duo-card" style="padding:10px 12px;"></div>
        <div class="game-canvas-frame" style="max-width:440px;">
          <canvas id="rnCanvas" width="${W}" height="${H}" style="cursor:pointer;"></canvas>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          <button class="duo-btn duo-btn-sm duo-btn-red" id="rnL0">⬅ Làn A</button>
          <button class="duo-btn duo-btn-sm duo-btn-blue" id="rnL1">⬆ Làn B</button>
          <button class="duo-btn duo-btn-sm duo-btn-green" id="rnL2">Làn C ➡</button>
        </div>
      </div>`;

    const canvas = document.getElementById('rnCanvas');
    const g = canvas.getContext('2d');

    function setLane(l) {
      lane = Math.max(0, Math.min(2, l));
      if (window.DuoSound) window.DuoSound.pop();
    }
    document.getElementById('rnL0').addEventListener('click', () => setLane(0));
    document.getElementById('rnL1').addEventListener('click', () => setLane(1));
    document.getElementById('rnL2').addEventListener('click', () => setLane(2));

    canvas.addEventListener('pointerdown', e => {
      touchStartX = e.clientX;
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (W / r.width);
      setLane(Math.floor(mx / LANE_W));
    });
    canvas.addEventListener('pointerup', e => {
      if (touchStartX === null) return;
      const dx = e.clientX - touchStartX;
      touchStartX = null;
      if (dx > 40) setLane(lane + 1);
      else if (dx < -40) setLane(lane - 1);
    });

    function onKey(e) {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') { e.preventDefault(); setLane(lane - 1); }
      else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') { e.preventDefault(); setLane(lane + 1); }
    }
    document.addEventListener('keydown', onKey);

    function updateHud() {
      ctx.topRightEl.innerHTML = `
        <span class="blitz-pill score">🏃 ${score}</span>
        <span class="blitz-pill">${passed} cổng</span>
        <span class="blitz-pill">${'❤️'.repeat(lives)}${'🖤'.repeat(Math.max(0, 3 - lives))}</span>`;
    }

    function nextGate() {
      if (qIdx >= pool.length) { pool = D4CGame.shuffle(pool); qIdx = 0; }
      const q = pool[qIdx++];
      const wrongIdxs = D4CGame.shuffle([0, 1, 2, 3].filter(i => i !== q.answer)).slice(0, 2);
      const trio = D4CGame.shuffle([q.answer, ...wrongIdxs]);
      current3 = {
        qText: q.question,
        opts: trio.map(i => q.options[i]),
        ansIdx: trio.indexOf(q.answer)
      };
      gateY = -44;
      gateSpeed = Math.min(160, 82 + passed * 5.5);

      const box = document.getElementById('rnQBox');
      box.innerHTML = `
        <div style="font-size:13.5px;font-weight:800;color:var(--text-strong);margin-bottom:6px;line-height:1.38;">${current3.qText}</div>
        <div style="display:grid;gap:4px;font-size:12px;font-weight:700;">
          ${current3.opts.map((opt, i) => `
            <div style="display:flex;align-items:center;gap:6px;padding:3px 7px;border-radius:8px;background:var(--surface-soft);border-left:4px solid ${LANE_COLS[i]};">
              <strong style="color:${LANE_COLS[i]};">${LETTERS[i]}.</strong><span>${opt}</span>
            </div>`).join('')}
        </div>`;
      ctx.renderMath(box);
      updateHud();
    }

    function loop(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      roadOff = (roadOff + gateSpeed * 1.8 * dt) % 40;
      const targetX = lane * LANE_W + LANE_W / 2;
      playerX += (targetX - playerX) * Math.min(1, dt * 16);
      gateY += gateSpeed * dt;

      // Gate check at player Y (H - 58)
      if (gateY >= H - 72) {
        if (lane === current3.ansIdx) {
          passed++;
          score += 30;
          if (window.DuoSound) window.DuoSound.correct();
        } else {
          lives--;
          if (window.DuoSound) window.DuoSound.wrong();
          if (lives <= 0) {
            running = false;
            ctx.finish({
              score,
              won: passed >= 5,
              subtitle: `Trâu Chàm đã vượt qua ${passed} cổng đáp án!`,
              stats: [
                { label: 'CỔNG VƯỢT QUA', value: `${passed}`, color: 'green' },
                { label: 'ĐIỂM TỐC ĐỘ', value: `${score}`, color: 'blue' }
              ]
            });
            return;
          }
        }
        nextGate();
      }

      // Draw 3-lane Neon Road
      g.fillStyle = '#0F172A';
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 3; i++) {
        g.fillStyle = i === lane ? 'rgba(88,204,2,0.09)' : 'rgba(255,255,255,0.02)';
        g.fillRect(i * LANE_W, 0, LANE_W, H);
      }
      g.strokeStyle = 'rgba(255,255,255,0.22)';
      g.lineWidth = 3;
      g.setLineDash([18, 22]);
      g.lineDashOffset = -roadOff;
      for (let i = 1; i < 3; i++) {
        g.beginPath(); g.moveTo(i * LANE_W, 0); g.lineTo(i * LANE_W, H); g.stroke();
      }
      g.setLineDash([]);

      // Draw 3 Gates
      for (let i = 0; i < 3; i++) {
        const gx = i * LANE_W + 10;
        g.save();
        g.shadowColor = LANE_COLS[i];
        g.shadowBlur = 12;
        g.fillStyle = LANE_COLS[i];
        g.fillRect(gx, gateY, LANE_W - 20, 42);
        g.restore();
        g.fillStyle = '#FFFFFF';
        g.font = '900 22px Nunito, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(LETTERS[i], i * LANE_W + LANE_W / 2, gateY + 22);
      }

      // Draw Running Buffalo Player
      const py = H - 48;
      g.save();
      g.shadowColor = '#10B981';
      g.shadowBlur = 14;
      g.fillStyle = '#10B981';
      g.beginPath(); g.arc(playerX, py, 24, 0, Math.PI * 2); g.fill();
      g.restore();
      g.font = '26px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('🐃', playerX, py + 2);

      rafId = requestAnimationFrame(loop);
    }

    nextGate();
    rafId = requestAnimationFrame(loop);

    return () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', onKey);
    };
  }
});
