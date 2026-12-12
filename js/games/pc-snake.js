// ==================== PC #9: RẮN SĂN ĐÁP ÁN (SNAKE QUIZ — WASD / MŨI TÊN) ====================
D4CGame.register('pc-snake', {
  mount(bodyEl, ctx) {
    const LETTERS = ['A', 'B', 'C', 'D'];
    const APPLE_COLS = ['#EF4444', '#1CB0F6', '#F59E0B', '#CE82FF'];
    const COLS = 24, ROWS = 13, CELL = 30;
    const W = COLS * CELL, H = ROWS * CELL;

    let pool = D4CGame.shuffle(D4CGame.getMcqPool('all'));
    let qIdx = 0;
    let snake = [{ x: 6, y: 6 }, { x: 5, y: 6 }, { x: 4, y: 6 }];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let apples = [];
    let score = 0;
    let eaten = 0;
    let lives = 3;
    let running = true;
    let tickId = null;

    bodyEl.innerHTML = `
      <div style="max-width:760px;width:100%;margin:0 auto;display:grid;gap:10px;">
        <div id="snQBox" class="duo-card" style="padding:12px 16px;"></div>
        <div class="game-canvas-frame">
          <canvas id="snCanvas" width="${W}" height="${H}"></canvas>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700;color:var(--text-muted);">
          <span>⌨️ Dùng phím <b>W A S D</b> hoặc <b>Phím Mũi Tên ↑ ↓ ← →</b> để lái rắn ăn đúng quả táo A/B/C/D!</span>
          <span>Đụng tường sẽ xuyên sang bờ bên kia!</span>
        </div>
      </div>`;

    const canvas = document.getElementById('snCanvas');
    const g = canvas.getContext('2d');

    function updateHud() {
      ctx.topRightEl.innerHTML = `
        <span class="blitz-pill score">🐍 ${score}</span>
        <span class="blitz-pill">🍎 ${eaten}</span>
        <span class="blitz-pill">${'❤️'.repeat(lives)}${'🖤'.repeat(Math.max(0, 3 - lives))}</span>`;
    }

    function spawnApples() {
      apples = [];
      const occupied = new Set(snake.map(s => `${s.x},${s.y}`));
      for (let i = 0; i < 4; i++) {
        let ax, ay, tries = 0;
        do {
          ax = 1 + Math.floor(Math.random() * (COLS - 2));
          ay = 1 + Math.floor(Math.random() * (ROWS - 2));
          tries++;
        } while (occupied.has(`${ax},${ay}`) && tries < 80);
        occupied.add(`${ax},${ay}`);
        apples.push({ x: ax, y: ay, idx: i });
      }
    }

    function loadQuestion() {
      if (qIdx >= pool.length) { pool = D4CGame.shuffle(pool); qIdx = 0; }
      const q = pool[qIdx];
      const box = document.getElementById('snQBox');
      box.innerHTML = `
        <div style="font-size:14.5px;font-weight:800;color:var(--text-strong);margin-bottom:8px;">${q.question}</div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;font-size:13px;font-weight:700;">
          ${q.options.map((opt, i) => `
            <div style="display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:10px;background:var(--surface-soft);border:1.5px solid ${APPLE_COLS[i]};">
              <span style="width:20px;height:20px;border-radius:50%;background:${APPLE_COLS[i]};color:#fff;display:grid;place-items:center;font-size:11px;font-weight:900;flex-shrink:0;">${LETTERS[i]}</span>
              <span>${opt}</span>
            </div>`).join('')}
        </div>`;
      ctx.renderMath(box);
      spawnApples();
      updateHud();
    }

    function onKey(e) {
      const k = e.key.toLowerCase();
      if ((k === 'arrowup' || k === 'w') && dir.y !== 1) { e.preventDefault(); nextDir = { x: 0, y: -1 }; }
      else if ((k === 'arrowdown' || k === 's') && dir.y !== -1) { e.preventDefault(); nextDir = { x: 0, y: 1 }; }
      else if ((k === 'arrowleft' || k === 'a') && dir.x !== 1) { e.preventDefault(); nextDir = { x: -1, y: 0 }; }
      else if ((k === 'arrowright' || k === 'd') && dir.x !== -1) { e.preventDefault(); nextDir = { x: 1, y: 0 }; }
    }
    document.addEventListener('keydown', onKey);

    function step() {
      if (!running) return;
      dir = nextDir;
      const head = {
        x: (snake[0].x + dir.x + COLS) % COLS,
        y: (snake[0].y + dir.y + ROWS) % ROWS
      };

      // Self collision check
      if (snake.some(s => s.x === head.x && s.y === head.y)) {
        lives--;
        if (window.DuoSound) window.DuoSound.wrong();
        if (lives <= 0) { endGame(); return; }
        snake = snake.slice(0, 3);
        updateHud();
      } else {
        snake.unshift(head);
        const hitApple = apples.find(a => a.x === head.x && a.y === head.y);
        if (hitApple) {
          const q = pool[qIdx];
          if (hitApple.idx === q.answer) {
            eaten++;
            score += 35;
            if (window.DuoSound) window.DuoSound.correct();
            qIdx++;
            loadQuestion();
          } else {
            lives--;
            snake.pop();
            if (snake.length > 3) snake.pop();
            if (window.DuoSound) window.DuoSound.wrong();
            updateHud();
            if (lives <= 0) { endGame(); return; }
            qIdx++;
            loadQuestion();
          }
        } else {
          snake.pop();
        }
      }
      draw();
    }

    function endGame() {
      running = false;
      clearInterval(tickId);
      ctx.finish({
        score,
        won: eaten >= 4,
        subtitle: `Rắn đã săn thành công ${eaten} quả táo đáp án đúng!`,
        stats: [
          { label: 'TÁO ĐÚNG', value: `${eaten} 🍎`, color: 'green' },
          { label: 'ĐỘ DÀI RẮN', value: `${snake.length}`, color: 'blue' }
        ]
      });
    }

    function draw() {
      g.fillStyle = '#0F172A';
      g.fillRect(0, 0, W, H);
      // Subtle grid
      g.strokeStyle = 'rgba(255,255,255,0.04)';
      g.lineWidth = 1;
      for (let x = 0; x <= COLS; x++) { g.beginPath(); g.moveTo(x * CELL, 0); g.lineTo(x * CELL, H); g.stroke(); }
      for (let y = 0; y <= ROWS; y++) { g.beginPath(); g.moveTo(0, y * CELL); g.lineTo(W, y * CELL); g.stroke(); }

      // Apples
      for (const a of apples) {
        const cx = a.x * CELL + CELL / 2, cy = a.y * CELL + CELL / 2;
        g.fillStyle = APPLE_COLS[a.idx];
        g.beginPath(); g.arc(cx, cy, CELL * 0.42, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF';
        g.font = 'bold 14px Nunito, sans-serif';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(LETTERS[a.idx], cx, cy + 1);
      }

      // Snake
      snake.forEach((s, i) => {
        g.fillStyle = i === 0 ? '#89E219' : '#58CC02';
        g.fillRect(s.x * CELL + 2, s.y * CELL + 2, CELL - 4, CELL - 4);
      });
    }

    loadQuestion();
    draw();
    tickId = setInterval(step, 145);

    return () => {
      running = false;
      clearInterval(tickId);
      document.removeEventListener('keydown', onKey);
    };
  }
});
