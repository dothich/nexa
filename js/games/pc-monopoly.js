// ==================== PC #10: CỜ TỈ PHÚ ÔN THI (MONOPOLY 12 — 1V1 VS CÚ XANH BOT) ====================
D4CGame.register('pc-monopoly', {
  mount(bodyEl, ctx) {
    const LETTERS = ['A', 'B', 'C', 'D'];
    const TILES = [
      { name: '🏁 Xuất Phát', type: 'start', price: 0 },
      { name: 'THPT Chu Văn An', type: 'prop', price: 120, rent: 45, col: '#1CB0F6' },
      { name: 'Sở GD Hà Nội', type: 'prop', price: 150, rent: 55, col: '#1CB0F6' },
      { name: '🎲 Cơ Hội', type: 'chance', price: 0 },
      { name: 'Chuyên KHTN', type: 'prop', price: 180, rent: 70, col: '#58CC02' },
      { name: 'ĐH Bách Khoa HN', type: 'prop', price: 200, rent: 80, col: '#58CC02' },
      { name: '☕ Giải Lao', type: 'rest', price: 0 },
      { name: 'Sở GD Nghệ An', type: 'prop', price: 160, rent: 60, col: '#FF9600' },
      { name: 'Phan Bội Châu', type: 'prop', price: 190, rent: 75, col: '#FF9600' },
      { name: '⚡ Khí Vận', type: 'chance', price: 0 },
      { name: 'ĐH Ngoại Thương', type: 'prop', price: 220, rent: 90, col: '#CE82FF' },
      { name: 'ĐH Y Hà Nội', type: 'prop', price: 240, rent: 95, col: '#CE82FF' },
      { name: 'THPT Lê Hồng Phong', type: 'prop', price: 210, rent: 85, col: '#FF4B4B' },
      { name: 'ĐHQG TP.HCM', type: 'prop', price: 260, rent: 110, col: '#FF4B4B' },
      { name: '🎲 Cơ Hội', type: 'chance', price: 0 },
      { name: 'ĐHQG Hà Nội', type: 'prop', price: 280, rent: 120, col: '#6366F1' }
    ];

    const owners = {}; // tileIdx -> 'player' | 'bot'
    let pPos = 0, bPos = 0;
    let pMoney = 500, bMoney = 500;
    let turn = 1;
    const MAX_TURNS = 10;
    let busy = false;
    let alive = true;
    let pool = D4CGame.shuffle(D4CGame.getMcqPool('all'));
    let qIdx = 0;

    bodyEl.innerHTML = `
      <div style="max-width:860px;width:100%;margin:0 auto;display:grid;gap:12px;">
        <div id="mpBoard" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;"></div>
        <div id="mpActionBox" class="duo-card" style="padding:14px 16px;"></div>
      </div>`;

    function updateHud() {
      ctx.topRightEl.innerHTML = `
        <span class="blitz-pill score">👤 ${pMoney}đ</span>
        <span class="blitz-pill">🦉 ${bMoney}đ</span>
        <span class="blitz-pill">Lượt ${turn}/${MAX_TURNS}</span>`;
    }

    function renderBoard() {
      const bEl = document.getElementById('mpBoard');
      if (!bEl) return;
      bEl.innerHTML = TILES.map((t, i) => {
        const own = owners[i];
        const borderCol = own === 'player' ? '#58CC02' : own === 'bot' ? '#FF4B4B' : 'var(--border)';
        const bg = own === 'player' ? 'rgba(88,204,2,0.12)' : own === 'bot' ? 'rgba(255,75,75,0.1)' : 'var(--bg)';
        return `
          <div style="padding:8px 10px;border-radius:12px;border:2.5px solid ${borderCol};background:${bg};min-height:66px;display:flex;flex-direction:column;justify-content:space-between;">
            <div style="font-size:11.5px;font-weight:900;color:var(--text-strong);line-height:1.25;">${t.name}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;font-weight:800;color:var(--text-muted);margin-top:4px;">
              <span>${t.price ? `${t.price}đ` : ''} ${own === 'player' ? '🚩Bạn' : own === 'bot' ? '🚩Bot' : ''}</span>
              <span style="font-size:15px;">${pPos === i ? '👤' : ''}${bPos === i ? '🦉' : ''}</span>
            </div>
          </div>`;
      }).join('');
      updateHud();
    }

    function showRollPanel(logMsg = 'Đến lượt bạn! Tung xúc xắc để di chuyển trên bàn cờ.') {
      const box = document.getElementById('mpActionBox');
      if (!box) return;
      box.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div style="font-size:14px;font-weight:800;color:var(--text-strong);">${logMsg}</div>
          <button class="duo-btn duo-btn-green" id="mpRollBtn">🎲 Tung Xúc Xắc (Lượt ${turn}/${MAX_TURNS})</button>
        </div>`;
      document.getElementById('mpRollBtn').addEventListener('click', playerRoll);
    }

    function askQuiz(promptTitle, onResult) {
      if (qIdx >= pool.length) { pool = D4CGame.shuffle(pool); qIdx = 0; }
      const q = pool[qIdx++];
      const box = document.getElementById('mpActionBox');
      box.innerHTML = `
        <div style="font-size:12.5px;font-weight:900;color:var(--duo-blue);margin-bottom:6px;">${promptTitle}</div>
        <div class="blitz-q-text" style="font-size:14.5px;margin-bottom:10px;">${q.question}</div>
        <div class="blitz-opts">
          ${q.options.map((opt, i) => `
            <button class="blitz-opt" style="padding:9px 12px;font-size:13px;" data-mpo="${i}">
              <span class="blitz-opt-key">${LETTERS[i]}</span>
              <span class="blitz-opt-val">${opt}</span>
            </button>`).join('')}
        </div>`;
      box.querySelectorAll('.blitz-opt').forEach(b => b.addEventListener('click', () => {
        const ok = Number(b.dataset.mpo) === q.answer;
        if (window.DuoSound) (ok ? window.DuoSound.correct() : window.DuoSound.wrong());
        onResult(ok);
      }));
      ctx.renderMath(box);
    }

    function playerRoll() {
      if (!alive || busy) return;
      busy = true;
      const dice = 1 + Math.floor(Math.random() * 6);
      const prev = pPos;
      pPos = (pPos + dice) % TILES.length;
      if (pPos < prev) pMoney += 150;
      if (window.DuoSound) window.DuoSound.pop();
      renderBoard();

      const tile = TILES[pPos];
      if (tile.type === 'prop' && !owners[pPos]) {
        askQuiz(`🎲 Bạn tung được ${dice} → vào "${tile.name}"! Trả lời ĐÚNG để mua với giá ưu đãi ${Math.round(tile.price / 2)}đ:`, (ok) => {
          let msg = '';
          if (ok && pMoney >= Math.round(tile.price / 2)) {
            pMoney -= Math.round(tile.price / 2);
            owners[pPos] = 'player';
            msg = `✅ Chính xác! Bạn đã sở hữu "${tile.name}"!`;
          } else if (ok) {
            owners[pPos] = 'player';
            msg = `✅ Chính xác! Tặng quyền sở hữu "${tile.name}"!`;
          } else {
            msg = `❌ Trả lời sai — bỏ lỡ cơ hội mua "${tile.name}".`;
          }
          botTurn(msg);
        });
      } else if (tile.type === 'prop' && owners[pPos] === 'bot') {
        askQuiz(`🎲 Bạn tung được ${dice} → vào đất của Cú Xanh Bot ("${tile.name}")! Trả lời ĐÚNG để giảm 50% tiền thuê:`, (ok) => {
          const rent = ok ? Math.round(tile.rent / 2) : tile.rent;
          pMoney -= rent; bMoney += rent;
          botTurn(`${ok ? '🛡️ Giảm 50% tiền thuê' : '💸 Trả đủ tiền thuê'}: -${rent}đ cho Cú Xanh Bot!`);
        });
      } else if (tile.type === 'chance') {
        const bonus = 80;
        pMoney += bonus;
        botTurn(`🎲 Bạn tung được ${dice} → Ô Cơ Hội: nhận học bổng +${bonus}đ!`);
      } else {
        botTurn(`🎲 Bạn tung được ${dice} → dừng tại "${tile.name}".`);
      }
    }

    function botTurn(prevMsg) {
      renderBoard();
      setTimeout(() => {
        if (!alive) return;
        const bDice = 1 + Math.floor(Math.random() * 6);
        const prev = bPos;
        bPos = (bPos + bDice) % TILES.length;
        if (bPos < prev) bMoney += 150;
        const bt = TILES[bPos];
        let bLog = `🦉 Cú Xanh Bot tung ${bDice} → "${bt.name}"`;
        if (bt.type === 'prop' && !owners[bPos] && bMoney >= bt.price && Math.random() < 0.7) {
          bMoney -= bt.price; owners[bPos] = 'bot'; bLog += ' (Bot mua!)';
        } else if (bt.type === 'prop' && owners[bPos] === 'player') {
          bMoney -= bt.rent; pMoney += bt.rent; bLog += ` (Bot trả bạn +${bt.rent}đ!)`;
        }
        turn++;
        busy = false;
        renderBoard();

        if (turn > MAX_TURNS || pMoney <= 0 || bMoney <= 0) {
          alive = false;
          const pAssets = pMoney + Object.entries(owners).filter(([, v]) => v === 'player').reduce((s, [k]) => s + TILES[k].price, 0);
          const bAssets = bMoney + Object.entries(owners).filter(([, v]) => v === 'bot').reduce((s, [k]) => s + TILES[k].price, 0);
          const won = pAssets >= bAssets;
          ctx.finish({
            score: Math.max(50, Math.round(pAssets / 3)),
            won,
            subtitle: won ? `🏆 Bạn thắng Cú Xanh Bot! Tài sản: ${pAssets}đ vs ${bAssets}đ.` : `Cú Xanh Bot thắng sát nút (${bAssets}đ vs ${pAssets}đ)!`,
            stats: [
              { label: 'TÀI SẢN CỦA BẠN', value: `${pAssets}đ`, color: 'green' },
              { label: 'TÀI SẢN BOT', value: `${bAssets}đ`, color: 'blue' }
            ]
          });
          return;
        }
        showRollPanel(`${prevMsg} • ${bLog}`);
      }, 450);
    }

    renderBoard();
    showRollPanel();
    return () => { alive = false; };
  }
});
