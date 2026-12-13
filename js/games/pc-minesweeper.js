// ==================== PC #8: DÒ MÌN LÝ THUYẾT (MINESWEEPER 9×9 + GỠ BOM ĐÚNG/SAI 10s) ====================
D4CGame.register('pc-minesweeper', {
  mount(bodyEl, ctx) {
    const ROWS = 9, COLS = 9, MINES = 10;
    const NUM_COLS = ['', '#1CB0F6', '#10B981', '#FF4B4B', '#7C3AED', '#EA580C', '#0EA5E9', '#1F2937', '#64748B'];
    let board = [];
    let firstClick = true;
    let flagMode = false;
    let revealedCount = 0;
    let defusedCount = 0;
    let alive = true;
    let defuseTimer = null;
    let tfPool = D4CGame.shuffle(D4CGame.getTfStatements('all'));
    let tfIdx = 0;

    function initBoard() {
      board = Array.from({ length: ROWS }, () =>
        Array.from({ length: COLS }, () => ({ mine: false, adj: 0, open: false, flag: false, defused: false }))
      );
    }

    function placeMines(safeR, safeC) {
      let placed = 0;
      while (placed < MINES) {
        const r = Math.floor(Math.random() * ROWS);
        const c = Math.floor(Math.random() * COLS);
        if (board[r][c].mine || (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1)) continue;
        board[r][c].mine = true;
        placed++;
      }
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (board[r][c].mine) continue;
          let cnt = 0;
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && board[nr][nc].mine) cnt++;
          }
          board[r][c].adj = cnt;
        }
      }
    }

    bodyEl.innerHTML = `
      <div style="max-width:540px;width:100%;margin:0 auto;display:grid;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <button class="duo-btn duo-btn-sm duo-btn-ghost" id="msFlagBtn">🚩 Chế độ cắm cờ: TẮT</button>
          <span style="font-size:12px;font-weight:700;color:var(--text-muted);">Chuột trái mở ô • Chuột phải cắm cờ • Trúng mìn được <b>Gỡ bom 10s</b>!</span>
        </div>
        <div id="msGrid" style="display:grid;grid-template-columns:repeat(${COLS},1fr);gap:4px;background:var(--surface-soft);padding:10px;border-radius:16px;border:2.5px solid var(--border);"></div>
        <div id="msDefuseBox" class="duo-card hidden" style="border-color:var(--duo-red);background:rgba(255,75,75,0.08);"></div>
      </div>`;

    const gridEl = document.getElementById('msGrid');
    const defuseBox = document.getElementById('msDefuseBox');

    document.getElementById('msFlagBtn').addEventListener('click', e => {
      flagMode = !flagMode;
      e.currentTarget.textContent = `🚩 Chế độ cắm cờ: ${flagMode ? 'BẬT' : 'TẮT'}`;
      e.currentTarget.className = `duo-btn duo-btn-sm ${flagMode ? 'duo-btn-gold' : 'duo-btn-ghost'}`;
    });

    function updateHud() {
      const flags = board.flat().filter(x => x.flag).length;
      ctx.topRightEl.innerHTML = `
        <span class="blitz-pill">💣 ${MINES - defusedCount} mìn</span>
        <span class="blitz-pill">🚩 ${flags}</span>
        <span class="blitz-pill score">🛡️ ${defusedCount} gỡ</span>`;
    }

    function floodOpen(r, c) {
      const stack = [[r, c]];
      while (stack.length) {
        const [cr, cc] = stack.pop();
        const cell = board[cr][cc];
        if (cell.open || cell.flag || cell.mine) continue;
        cell.open = true;
        revealedCount++;
        if (cell.adj === 0) {
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            const nr = cr + dr, nc = cc + dc;
            if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && !board[nr][nc].open) stack.push([nr, nc]);
          }
        }
      }
    }

    function triggerDefuse(r, c) {
      if (tfIdx >= tfPool.length) { tfPool = D4CGame.shuffle(tfPool); tfIdx = 0; }
      const stmt = tfPool[tfIdx++];
      let sec = 10;
      defuseBox.classList.remove('hidden');
      defuseBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong style="color:var(--duo-red);font-size:14px;">💣 TRÚNG MÌN! GỠ BOM BẰNG CÂU ĐÚNG / SAI (${stmt.subject})</strong>
          <span id="msDefTimer" style="font-weight:900;color:var(--duo-red);font-size:15px;">⏱ 10s</span>
        </div>
        <div style="font-size:15px;font-weight:800;margin-bottom:12px;color:var(--text-strong);">${stmt.text}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <button class="duo-btn duo-btn-green" id="msDefT">✓ ĐÚNG</button>
          <button class="duo-btn duo-btn-red" id="msDefF">✕ SAI</button>
        </div>`;
      ctx.renderMath(defuseBox);

      const resolveDefuse = (ans) => {
        clearInterval(defuseTimer);
        defuseBox.classList.add('hidden');
        if (ans === stmt.answer) {
          board[r][c].defused = true;
          board[r][c].open = true;
          defusedCount++;
          if (window.DuoSound) window.DuoSound.correct();
          renderGrid();
        } else {
          alive = false;
          if (window.DuoSound) window.DuoSound.wrong();
          ctx.finish({
            score: revealedCount * 3 + defusedCount * 40,
            won: false,
            subtitle: `💥 Mìn đã phát nổ! Đáp án gỡ bom là ${stmt.answer ? 'ĐÚNG' : 'SAI'}.`,
            stats: [
              { label: 'Ô ĐÃ MỞ', value: `${revealedCount} / ${ROWS * COLS - MINES}`, color: 'blue' },
              { label: 'BOM ĐÃ GỠ', value: `${defusedCount} 🛡️`, color: 'green' }
            ]
          });
        }
      };

      document.getElementById('msDefT').addEventListener('click', () => resolveDefuse(true));
      document.getElementById('msDefF').addEventListener('click', () => resolveDefuse(false));

      clearInterval(defuseTimer);
      defuseTimer = setInterval(() => {
        sec--;
        const tEl = document.getElementById('msDefTimer');
        if (tEl) tEl.textContent = `⏱ ${sec}s`;
        if (sec <= 0) resolveDefuse(null);
      }, 1000);
    }

    function onCellClick(r, c, isRight) {
      if (!alive || !defuseBox.classList.contains('hidden')) return;
      const cell = board[r][c];
      if (cell.open) return;

      if (isRight || flagMode) {
        cell.flag = !cell.flag;
        if (window.DuoSound) window.DuoSound.pop();
        renderGrid();
        return;
      }
      if (cell.flag) return;
      if (firstClick) { firstClick = false; placeMines(r, c); }

      if (cell.mine) {
        triggerDefuse(r, c);
        return;
      }
      floodOpen(r, c);
      if (window.DuoSound) window.DuoSound.pop();
      renderGrid();

      if (revealedCount >= ROWS * COLS - MINES) {
        alive = false;
        ctx.finish({
          score: 260 + defusedCount * 50,
          won: true,
          subtitle: '🏆 Tuyệt vời! Bạn đã quét sạch toàn bộ bàn cờ Dò Mìn 9×9!',
          stats: [
            { label: 'Ô AN TOÀN', value: `${revealedCount}/${ROWS * COLS - MINES}`, color: 'green' },
            { label: 'BOM ĐÃ GỠ', value: `${defusedCount} 🛡️`, color: 'blue' }
          ]
        });
      }
    }

    function renderGrid() {
      gridEl.innerHTML = '';
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const cell = board[r][c];
          const btn = document.createElement('button');
          btn.style.cssText = `
            aspect-ratio:1;border-radius:9px;font-weight:900;font-size:15px;cursor:pointer;
            border:2px solid ${cell.open ? 'var(--border)' : 'var(--border-strong)'};
            background:${cell.defused ? 'rgba(88,204,2,0.2)' : cell.open ? 'var(--bg)' : 'var(--surface-soft)'};
            color:${cell.open && cell.adj ? NUM_COLS[cell.adj] : 'var(--text-strong)'};
          `;
          btn.textContent = cell.defused ? '🛡️' : cell.open ? (cell.adj || '') : (cell.flag ? '🚩' : '');
          btn.addEventListener('click', () => onCellClick(r, c, false));
          btn.addEventListener('contextmenu', e => { e.preventDefault(); onCellClick(r, c, true); });
          gridEl.appendChild(btn);
        }
      }
      updateHud();
    }

    initBoard();
    renderGrid();

    return () => {
      alive = false;
      clearInterval(defuseTimer);
    };
  }
});
