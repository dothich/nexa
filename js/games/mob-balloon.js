// ==================== MOBILE #2: BẮN BÓNG ĐÁP ÁN (BALLOON POP — VERTICAL CANVAS) ====================
D4CGame.register('mob-balloon', {
  mount(bodyEl, ctx) {
    const LETTERS = ['A', 'B', 'C', 'D'];
    const COLS = ['#EF4444', '#0EA5E9', '#F59E0B', '#A855F7'];
    const W = 420, H = 410;

    let pool = D4CGame.shuffle(D4CGame.getMcqPool('all'));
    let qIdx = 0;
    let score = 0;
    let popped = 0;
    let combo = 0;
    let lives = 3;
    let balloons = [];
    let particles = [];
    let running = true;
    let roundLocked = false;
    let rafId = null;
    let lastTs = performance.now();

    bodyEl.innerHTML = `
      <div style="max-width:440px;width:100%;margin:0 auto;display:grid;gap:10px;">
        <div id="blQBox" class="duo-card" style="padding:11px 13px;"></div>
        <div class="game-canvas-frame" style="max-width:440px;">
          <canvas id="blCanvas" width="${W}" height="${H}" style="cursor:pointer;"></canvas>
        </div>
      </div>`;

    const canvas = document.getElementById('blCanvas');
    const g = canvas.getContext('2d');

    function updateHud() {
      ctx.topRightEl.innerHTML = `
        <span class="blitz-pill score">🎈 ${score}</span>
        <span class="blitz-pill">🔥 ${combo}</span>
        <span class="blitz-pill">${'❤️'.repeat(lives)}${'🖤'.repeat(Math.max(0, 3 - lives))}</span>`;
    }

    function burst(x, y, col) {
      for (let i = 0; i < 20; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 50 + Math.random() * 160;
        particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.5, col, r: 3 + Math.random() * 3 });
      }
    }

    function spawnRound() {
      if (qIdx >= pool.length) { pool = D4CGame.shuffle(pool); qIdx = 0; }
      const q = pool[qIdx];
      roundLocked = false;
      const spd = Math.min(72, 34 + popped * 2.2);
      const order = D4CGame.shuffle([0, 1, 2, 3]);
      balloons = order.map((optIdx, lane) => ({
        optIdx,
        x: 56 + lane * 102,
        y: H + 35 + Math.random() * 65,
        r: 36,
        vy: spd + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
        col: COLS[optIdx],
        alive: true
      }));

      const qBox = document.getElementById('blQBox');
      qBox.innerHTML = `
        <div style="font-size:13.5px;font-weight:800;color:var(--text-strong);margin-bottom:6px;line-height:1.4;">${q.question}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;font-size:12px;font-weight:700;">
          ${q.options.map((opt, i) => `
            <div style="display:flex;align-items:center;gap:5px;padding:4px 7px;border-radius:9px;background:var(--surface-soft);border:1.5px solid ${COLS[i]};">
              <span style="width:18px;height:18px;border-radius:50%;background:${COLS[i]};color:#fff;display:grid;place-items:center;font-size:10.5px;font-weight:900;flex-shrink:0;">${LETTERS[i]}</span>
              <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;">${opt}</span>
            </div>`).join('')}
        </div>`;
      ctx.renderMath(qBox);
      updateHud();
    }

    function endGame() {
      running = false;
      ctx.finish({
        score,
        won: popped >= 5,
        subtitle: `Bạn đã bắn nổ chuẩn xác ${popped} quả bóng đáp án!`,
        stats: [
          { label: 'BÓNG NỔ ĐÚNG', value: `${popped} 🎈`, color: 'green' },
          { label: 'ĐIỂM SỐ', value: `${score}`, color: 'blue' }
        ]
      });
    }

    canvas.addEventListener('pointerdown', e => {
      if (!running || roundLocked) return;
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (W / r.width);
      const my = (e.clientY - r.top) * (H / r.height);
      const hit = balloons.find(b => b.alive && Math.hypot(b.x - mx, b.y - my) <= b.r + 12);
      if (!hit) return;

      hit.alive = false;
      burst(hit.x, hit.y, hit.col);
      const q = pool[qIdx];
      roundLocked = true;

      if (hit.optIdx === q.answer) {
        popped++;
        combo++;
        score += 25 + Math.min(35, combo * 5);
        if (window.DuoSound) window.DuoSound.correct();
      } else {
        combo = 0;
        lives--;
        if (window.DuoSound) window.DuoSound.wrong();
      }
      updateHud();
      setTimeout(() => {
        if (!running) return;
        if (lives <= 0) { endGame(); return; }
        qIdx++;
        spawnRound();
      }, 360);
    });

    function draw(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const q = pool[qIdx];
      for (const b of balloons) {
        if (!b.alive) continue;
        b.y -= b.vy * dt;
        b.x += Math.sin(ts / 400 + b.phase) * 18 * dt;
        if (b.y < -42 && b.optIdx === q.answer && !roundLocked) {
          roundLocked = true;
          combo = 0;
          lives--;
          if (window.DuoSound) window.DuoSound.wrong();
          updateHud();
          setTimeout(() => {
            if (!running) return;
            if (lives <= 0) { endGame(); return; }
            qIdx++;
            spawnRound();
          }, 320);
        }
      }
      particles = particles.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; return p.life > 0; });

      // Sky gradient
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0EA5E9');
      bg.addColorStop(1, '#1E1B4B');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);

      // Soft clouds
      g.fillStyle = 'rgba(255,255,255,0.12)';
      g.beginPath(); g.arc(85, 70, 32, 0, Math.PI * 2); g.arc(115, 70, 24, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(320, 120, 34, 0, Math.PI * 2); g.arc(355, 120, 26, 0, Math.PI * 2); g.fill();

      // Balloons
      for (const b of balloons) {
        if (!b.alive) continue;
        // String
        g.strokeStyle = 'rgba(255,255,255,0.6)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(b.x, b.y + b.r);
        g.quadraticCurveTo(b.x + 8, b.y + b.r + 18, b.x - 4, b.y + b.r + 36);
        g.stroke();

        // Body
        g.save();
        g.shadowColor = b.col;
        g.shadowBlur = 14;
        g.fillStyle = b.col;
        g.beginPath(); g.ellipse(b.x, b.y, b.r * 0.9, b.r * 1.05, 0, 0, Math.PI * 2); g.fill();
        g.restore();

        // Shine
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.beginPath(); g.ellipse(b.x - 11, b.y - 12, 7, 12, -0.4, 0, Math.PI * 2); g.fill();

        // Letter
        g.fillStyle = '#FFFFFF';
        g.font = '900 24px Nunito, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(LETTERS[b.optIdx], b.x, b.y + 2);
      }

      // Particles
      for (const p of particles) {
        g.globalAlpha = Math.max(0, p.life / 0.5);
        g.fillStyle = p.col;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;

      rafId = requestAnimationFrame(draw);
    }

    spawnRound();
    rafId = requestAnimationFrame(draw);

    return () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }
});
