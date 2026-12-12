// ==================== PC #9: RẮN SĂN ĐÁP ÁN (SMOOTH, EASY-TO-PLAY, GLOSSY GRAPHICS) ====================
D4CGame.register('pc-snake', {
  mount(bodyEl, ctx) {
    const LETTERS = ['A', 'B', 'C', 'D'];
    const APPLE_COLS = ['#EF4444', '#0EA5E9', '#F59E0B', '#A855F7'];
    const COLS = 22, ROWS = 12, CELL = 32;
    const W = COLS * CELL, H = ROWS * CELL;
    const SPEEDS = { slow: { label: '🐢 Chậm (Dễ)', ms: 235 }, normal: { label: '🐍 Vừa phải', ms: 185 }, fast: { label: '⚡ Siêu tốc', ms: 135 } };

    let speedKey = 'slow';
    let pool = D4CGame.shuffle(D4CGame.getMcqPool('all'));
    let qIdx = 0;
    let snake = [{ x: 6, y: 6 }, { x: 5, y: 6 }, { x: 4, y: 6 }];
    let dir = { x: 1, y: 0 };
    let dirQueue = []; // 2-step input buffer prevents accidental self-turns
    let apples = [];
    let particles = [];
    let score = 0;
    let eaten = 0;
    let lives = 3;
    let paused = true; // Starts paused on each new question until user presses arrow/WASD or Space!
    let running = true;
    let lastMove = performance.now();
    let rafId = null;

    bodyEl.innerHTML = `
      <div style="max-width:760px;width:100%;margin:0 auto;display:grid;gap:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="duo-btn duo-btn-sm duo-btn-green" id="snSpdSlow">🐢 Chậm (Dễ)</button>
            <button class="duo-btn duo-btn-sm duo-btn-ghost" id="snSpdNorm">🐍 Vừa phải</button>
            <button class="duo-btn duo-btn-sm duo-btn-ghost" id="snSpdFast">⚡ Siêu tốc</button>
          </div>
          <button class="duo-btn duo-btn-sm duo-btn-gold" id="snPauseBtn">▶️ Bắt đầu / Tạm dừng (Space)</button>
        </div>

        <div id="snQBox" class="duo-card" style="padding:12px 16px;"></div>

        <div class="game-canvas-frame" style="box-shadow:0 12px 32px rgba(15,23,42,0.28);">
          <canvas id="snCanvas" width="${W}" height="${H}"></canvas>
        </div>

        <div style="text-align:center;font-size:12px;font-weight:700;color:var(--text-muted);">
          💡 <b>Siêu dễ chơi:</b> Rắn tự dừng cho bạn đọc kỹ đề → bấm <b>W A S D</b> hoặc <b>Mũi tên ↑ ↓ ← →</b> để bắt đầu di chuyển ăn đúng quả táo <b>A / B / C / D</b>! Bấm <b>Space</b> để tạm dừng bất cứ lúc nào.
        </div>
      </div>`;

    const canvas = document.getElementById('snCanvas');
    const g = canvas.getContext('2d');

    function setSpeed(k) {
      speedKey = k;
      ['slow', 'normal', 'fast'].forEach(id => {
        const b = document.getElementById(id === 'slow' ? 'snSpdSlow' : id === 'normal' ? 'snSpdNorm' : 'snSpdFast');
        if (b) b.className = `duo-btn duo-btn-sm ${id === k ? 'duo-btn-green' : 'duo-btn-ghost'}`;
      });
    }
    document.getElementById('snSpdSlow').addEventListener('click', () => setSpeed('slow'));
    document.getElementById('snSpdNorm').addEventListener('click', () => setSpeed('normal'));
    document.getElementById('snSpdFast').addEventListener('click', () => setSpeed('fast'));
    document.getElementById('snPauseBtn').addEventListener('click', () => {
      paused = !paused;
      lastMove = performance.now();
      updateHud();
    });

    function updateHud() {
      ctx.topRightEl.innerHTML = `
        <span class="blitz-pill score">🐍 ${score}</span>
        <span class="blitz-pill">🍎 ${eaten}</span>
        <span class="blitz-pill">${'❤️'.repeat(lives)}${'🖤'.repeat(Math.max(0, 3 - lives))}</span>`;
      const pb = document.getElementById('snPauseBtn');
      if (pb) pb.textContent = paused ? '▶️ Tiếp tục chạy (Space)' : '⏸ Tạm dừng đọc đề (Space)';
    }

    function spawnApples() {
      apples = [];
      const occupied = new Set(snake.map(s => `${s.x},${s.y}`));
      // Spread apples nicely into 4 distinct quadrants so they never cluster
      const quads = [
        [2, Math.floor(COLS / 2) - 2, 1, Math.floor(ROWS / 2) - 1],
        [Math.floor(COLS / 2) + 1, COLS - 3, 1, Math.floor(ROWS / 2) - 1],
        [2, Math.floor(COLS / 2) - 2, Math.floor(ROWS / 2) + 1, ROWS - 2],
        [Math.floor(COLS / 2) + 1, COLS - 3, Math.floor(ROWS / 2) + 1, ROWS - 2]
      ];
      for (let i = 0; i < 4; i++) {
        const [x0, x1, y0, y1] = quads[i];
        let ax, ay, tries = 0;
        do {
          ax = x0 + Math.floor(Math.random() * Math.max(1, x1 - x0 + 1));
          ay = y0 + Math.floor(Math.random() * Math.max(1, y1 - y0 + 1));
          tries++;
        } while ((occupied.has(`${ax},${ay}`) || Math.hypot(ax - snake[0].x, ay - snake[0].y) < 3) && tries < 60);
        occupied.add(`${ax},${ay}`);
        apples.push({ x: ax, y: ay, idx: i });
      }
    }

    function burst(cx, cy, color) {
      for (let i = 0; i < 20; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 40 + Math.random() * 140;
        particles.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.55, color, r: 3 + Math.random() * 2.5 });
      }
    }

    function loadQuestion(autoPause = true) {
      if (qIdx >= pool.length) { pool = D4CGame.shuffle(pool); qIdx = 0; }
      const q = pool[qIdx];
      if (autoPause) paused = true;
      dirQueue = [];
      const box = document.getElementById('snQBox');
      box.innerHTML = `
        <div style="font-size:14.5px;font-weight:800;color:var(--text-strong);margin-bottom:8px;">${q.question}</div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;font-size:13px;font-weight:700;">
          ${q.options.map((opt, i) => `
            <div style="display:flex;align-items:center;gap:7px;padding:6px 10px;border-radius:11px;background:var(--surface-soft);border:2px solid ${APPLE_COLS[i]};">
              <span style="width:22px;height:22px;border-radius:50%;background:${APPLE_COLS[i]};color:#fff;display:grid;place-items:center;font-size:12px;font-weight:900;flex-shrink:0;">${LETTERS[i]}</span>
              <span>${opt}</span>
            </div>`).join('')}
        </div>`;
      ctx.renderMath(box);
      spawnApples();
      updateHud();
    }

    function enqueueDir(nx, ny) {
      const ref = dirQueue.length ? dirQueue[dirQueue.length - 1] : dir;
      if (ref.x === -nx && ref.y === -ny) return; // Block 180-degree self-reversal
      if (paused) { paused = false; lastMove = performance.now(); updateHud(); }
      if (ref.x === nx && ref.y === ny) return;
      if (dirQueue.length < 2) dirQueue.push({ x: nx, y: ny });
    }

    function onKey(e) {
      const k = e.key.toLowerCase();
      if (k === ' ') { e.preventDefault(); paused = !paused; lastMove = performance.now(); updateHud(); return; }
      if (k === 'arrowup' || k === 'w') { e.preventDefault(); enqueueDir(0, -1); }
      else if (k === 'arrowdown' || k === 's') { e.preventDefault(); enqueueDir(0, 1); }
      else if (k === 'arrowleft' || k === 'a') { e.preventDefault(); enqueueDir(-1, 0); }
      else if (k === 'arrowright' || k === 'd') { e.preventDefault(); enqueueDir(1, 0); }
    }
    document.addEventListener('keydown', onKey);

    function stepSnake() {
      if (dirQueue.length) dir = dirQueue.shift();
      const head = {
        x: (snake[0].x + dir.x + COLS) % COLS,
        y: (snake[0].y + dir.y + ROWS) % ROWS
      };

      snake.unshift(head);
      const hitApple = apples.find(a => a.x === head.x && a.y === head.y);
      if (hitApple) {
        const q = pool[qIdx];
        const cx = head.x * CELL + CELL / 2, cy = head.y * CELL + CELL / 2;
        if (hitApple.idx === q.answer) {
          eaten++;
          score += speedKey === 'fast' ? 50 : speedKey === 'normal' ? 40 : 30;
          burst(cx, cy, '#58CC02');
          burst(cx, cy, '#FFC800');
          if (window.DuoSound) window.DuoSound.correct();
          qIdx++;
          loadQuestion(true);
        } else {
          lives--;
          snake.pop();
          burst(cx, cy, '#FF4B4B');
          if (window.DuoSound) window.DuoSound.wrong();
          updateHud();
          if (lives <= 0) { endGame(); return; }
          qIdx++;
          loadQuestion(true);
        }
      } else {
        snake.pop();
      }
    }

    function endGame() {
      running = false;
      ctx.finish({
        score,
        won: eaten >= 3,
        subtitle: `Rắn đã săn thành công ${eaten} quả táo đáp án đúng!`,
        stats: [
          { label: 'TÁO ĐÚNG', value: `${eaten} 🍎`, color: 'green' },
          { label: 'ĐỘ DÀI RẮN', value: `${snake.length}`, color: 'blue' }
        ]
      });
    }

    function loop(ts) {
      if (!running) return;
      const ms = SPEEDS[speedKey].ms;
      if (!paused && ts - lastMove >= ms) {
        lastMove = ts;
        stepSnake();
      }
      particles = particles.filter(p => { p.x += p.vx * 0.016; p.y += p.vy * 0.016; p.life -= 0.016; return p.life > 0; });

      // Render lush dark-emerald arena
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0B132B');
      bg.addColorStop(1, '#111827');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);

      // Soft checkerboard grass tiles
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if ((r + c) % 2 === 0) {
            g.fillStyle = 'rgba(255,255,255,0.025)';
            g.fillRect(c * CELL, r * CELL, CELL, CELL);
          }
        }
      }

      // Glowing pulsing Apples
      const pulse = 1 + Math.sin(ts / 220) * 0.07;
      for (const a of apples) {
        const cx = a.x * CELL + CELL / 2, cy = a.y * CELL + CELL / 2;
        const col = APPLE_COLS[a.idx];
        g.save();
        g.shadowColor = col;
        g.shadowBlur = 14;
        g.fillStyle = col;
        g.beginPath(); g.arc(cx, cy, CELL * 0.43 * pulse, 0, Math.PI * 2); g.fill();
        g.restore();
        // Gloss highlight
        g.fillStyle = 'rgba(255,255,255,0.35)';
        g.beginPath(); g.arc(cx - 4, cy - 5, 4, 0, Math.PI * 2); g.fill();
        // Letter
        g.fillStyle = '#FFFFFF';
        g.font = '900 15px Nunito, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(LETTERS[a.idx], cx, cy + 1);
      }

      // Glossy Rounded Snake
      for (let i = snake.length - 1; i >= 0; i--) {
        const s = snake[i];
        const cx = s.x * CELL + CELL / 2, cy = s.y * CELL + CELL / 2;
        const rad = i === 0 ? CELL * 0.48 : CELL * (0.43 - Math.min(0.14, i * 0.01));
        g.fillStyle = i === 0 ? '#89E219' : (i % 2 === 0 ? '#58CC02' : '#46A302');
        g.beginPath(); g.arc(cx, cy, rad, 0, Math.PI * 2); g.fill();

        if (i === 0) {
          // Cute directional eyes
          const ex1 = cx + dir.x * 5 - dir.y * 5, ey1 = cy + dir.y * 5 + dir.x * 5;
          const ex2 = cx + dir.x * 5 + dir.y * 5, ey2 = cy + dir.y * 5 - dir.x * 5;
          g.fillStyle = '#FFFFFF';
          g.beginPath(); g.arc(ex1, ey1, 4.2, 0, Math.PI * 2); g.arc(ex2, ey2, 4.2, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#0F172A';
          g.beginPath(); g.arc(ex1 + dir.x * 1.5, ey1 + dir.y * 1.5, 2.2, 0, Math.PI * 2); g.arc(ex2 + dir.x * 1.5, ey2 + dir.y * 1.5, 2.2, 0, Math.PI * 2); g.fill();
        }
      }

      // Particles
      for (const p of particles) {
        g.globalAlpha = Math.max(0, p.life / 0.55);
        g.fillStyle = p.color;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;

      // Paused reading overlay pill
      if (paused) {
        g.fillStyle = 'rgba(15,23,42,0.58)';
        g.fillRect(W / 2 - 195, H / 2 - 26, 390, 52);
        g.strokeStyle = '#58CC02';
        g.lineWidth = 2.5;
        g.strokeRect(W / 2 - 195, H / 2 - 26, 390, 52);
        g.fillStyle = '#FFFFFF';
        g.font = '900 15px Nunito, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('📖 Đọc đề xong bấm WASD / Mũi tên để chạy!', W / 2, H / 2);
      }

      rafId = requestAnimationFrame(loop);
    }

    loadQuestion(true);
    rafId = requestAnimationFrame(loop);

    return () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', onKey);
    };
  }
});
