// ==================== PC #10: CỜ TỈ PHÚ ÔN THI (CLASSIC 6×6 PERIMETER BOARD • 3D DICE • STEP HOP) ====================
D4CGame.register('pc-monopoly', {
  mount(bodyEl, ctx) {
    const LETTERS = ['A', 'B', 'C', 'D'];
    const DICE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

    // 20-tile clockwise perimeter on a 6×6 grid:
    // Top row (0..5): (1,1)->(1,6)
    // Right col (6..9): (2,6)->(5,6)
    // Bottom row (10..15): (6,6)->(6,1)
    // Left col (16..19): (5,1)->(2,1)
    const TILES = [
      { r: 1, c: 1, name: 'XUẤT PHÁT', icon: '🏁', type: 'start',  price: 0,   sub: '+200đ qua vòng' },
      { r: 1, c: 2, name: 'THPT Chu Văn An', icon: '🏫', type: 'prop', price: 120, rent: 45, col: '#0EA5E9' },
      { r: 1, c: 3, name: 'Sở GD Hà Nội',    icon: '🏛️', type: 'prop', price: 140, rent: 55, col: '#0EA5E9' },
      { r: 1, c: 4, name: 'CƠ HỘI',          icon: '🎲', type: 'chance', price: 0, sub: 'Học bổng / Thử thách' },
      { r: 1, c: 5, name: 'Chuyên KHTN',     icon: '📐', type: 'prop', price: 160, rent: 65, col: '#22C55E' },
      { r: 1, c: 6, name: 'GIẢI LAO',        icon: '☕', type: 'rest', price: 0,   sub: 'Nghỉ lấy sức +40đ' },

      { r: 2, c: 6, name: 'ĐH Bách Khoa',    icon: '⚙️', type: 'prop', price: 180, rent: 75, col: '#22C55E' },
      { r: 3, c: 6, name: 'Sở GD Nghệ An',   icon: '📜', type: 'prop', price: 170, rent: 70, col: '#F59E0B' },
      { r: 4, c: 6, name: 'KHÍ VẬN',         icon: '⚡', type: 'chance', price: 0, sub: 'Quà bất ngờ' },
      { r: 5, c: 6, name: 'Phan Bội Châu',   icon: '🌟', type: 'prop', price: 200, rent: 80, col: '#F59E0B' },

      { r: 6, c: 6, name: 'HỌC BỔNG',        icon: '🎁', type: 'bonus', price: 0,  sub: 'Nhận ngay +120đ' },
      { r: 6, c: 5, name: 'ĐH Ngoại Thương', icon: '🌐', type: 'prop', price: 220, rent: 90, col: '#A855F7' },
      { r: 6, c: 4, name: 'ĐH Y Hà Nội',     icon: '🩺', type: 'prop', price: 240, rent: 100, col: '#A855F7' },
      { r: 6, c: 3, name: 'CƠ HỘI',          icon: '🎲', type: 'chance', price: 0, sub: 'Quay vận may' },
      { r: 6, c: 2, name: 'Lê Hồng Phong',   icon: '🏆', type: 'prop', price: 230, rent: 95, col: '#EF4444' },
      { r: 6, c: 1, name: 'PHÒNG ÔN THI',    icon: '📚', type: 'rest', price: 0,   sub: 'Ôn nhẹ +50đ' },

      { r: 5, c: 1, name: 'Sở GD TP.HCM',    icon: '🏙️', type: 'prop', price: 250, rent: 105, col: '#EF4444' },
      { r: 4, c: 1, name: 'ĐHQG TP.HCM',     icon: '🧠', type: 'prop', price: 280, rent: 120, col: '#6366F1' },
      { r: 3, c: 1, name: 'KHÍ VẬN',         icon: '⚡', type: 'chance', price: 0, sub: 'Rương bí ẩn' },
      { r: 2, c: 1, name: 'ĐHQG Hà Nội',     icon: '👑', type: 'prop', price: 300, rent: 135, col: '#6366F1' }
    ];

    const owners = {}; // tileIdx -> 'player' | 'bot'
    let pPos = 0, bPos = 0;
    let pMoney = 600, bMoney = 600;
    let turn = 1;
    const MAX_TURNS = 12;
    let busy = false;
    let alive = true;
    let diceVal = 6;
    let logLines = ['🏁 Chào mừng đến Cờ Tỉ Phú NEXA! Tung xúc xắc để bắt đầu ván 1v1 với Trâu Chàm Bot.'];
    let pool = D4CGame.shuffle(D4CGame.getMcqPool('all'));
    let qIdx = 0;

    function pushLog(msg) {
      logLines.unshift(msg);
      logLines = logLines.slice(0, 4);
      const lEl = document.getElementById('mpLogList');
      if (lEl) lEl.innerHTML = logLines.map((m, i) => `<div style="opacity:${i === 0 ? 1 : 0.65};">${m}</div>`).join('');
    }

    function countProps(who) {
      return Object.values(owners).filter(v => v === who).length;
    }

    function netWorth(who) {
      const cash = who === 'player' ? pMoney : bMoney;
      const land = Object.entries(owners).filter(([, v]) => v === who).reduce((s, [k]) => s + TILES[k].price, 0);
      return cash + land;
    }

    bodyEl.innerHTML = `
      <div class="mp-wrap">
        <div class="mp-board" id="mpBoard">
          ${TILES.map((t, i) => {
            const isCorner = (i % 5 === 0);
            return `
              <div class="mp-tile ${isCorner ? 'corner' : ''}" id="mpTile_${i}" style="grid-row:${t.r};grid-column:${t.c};">
                ${t.col ? `<div class="mp-stripe" style="background:${t.col};"></div>` : ''}
                <div class="mp-t-ico">${t.icon}</div>
                <div class="mp-t-name">${t.name}</div>
                <div class="mp-t-meta" id="mpMeta_${i}">${t.price ? `${t.price}đ` : (t.sub || '')}</div>
                <div class="mp-pawns" id="mpPawns_${i}"></div>
              </div>`;
          }).join('')}

          <div class="mp-center">
            <div class="mp-center-head">
              <div class="mp-player-card you">
                <div class="mp-pc-name">👤 BẠN</div>
                <div class="mp-pc-money" id="mpYouMoney">600đ</div>
                <div class="mp-pc-sub" id="mpYouSub">0 trường • Tổng 600đ</div>
              </div>
              <div class="mp-dice-box">
                <div class="mp-dice-face" id="mpDiceFace">⚅</div>
                <div class="mp-turn-tag" id="mpTurnTag">Lượt 1 / ${MAX_TURNS}</div>
              </div>
              <div class="mp-player-card bot">
                <div class="mp-pc-name">🐃 TRÂU CHÀM BOT</div>
                <div class="mp-pc-money" id="mpBotMoney">600đ</div>
                <div class="mp-pc-sub" id="mpBotSub">0 trường • Tổng 600đ</div>
              </div>
            </div>

            <div class="mp-log" id="mpLogList"></div>

            <div id="mpCenterAction" style="display:flex;justify-content:center;gap:10px;margin-top:4px;">
              <button class="duo-btn duo-btn-green duo-btn-lg" id="mpRollBtn">🎲 TUNG XÚC XẮC</button>
            </div>
          </div>
        </div>

        <div id="mpQuizOverlay" class="mp-quiz-overlay hidden"></div>
      </div>`;

    document.getElementById('mpRollBtn').addEventListener('click', playerRoll);

    function syncVisuals() {
      TILES.forEach((t, i) => {
        const tileEl = document.getElementById(`mpTile_${i}`);
        const metaEl = document.getElementById(`mpMeta_${i}`);
        const pawnEl = document.getElementById(`mpPawns_${i}`);
        if (!tileEl) return;
        const own = owners[i];
        tileEl.classList.toggle('own-you', own === 'player');
        tileEl.classList.toggle('own-bot', own === 'bot');
        tileEl.classList.toggle('active-you', pPos === i);
        if (metaEl && t.price) {
          metaEl.innerHTML = own === 'player'
            ? `<span style="color:#4ADE80;">🏠 Bạn</span>`
            : own === 'bot'
              ? `<span style="color:#F87171;">🏠 Bot</span>`
              : `${t.price}đ`;
        }
        if (pawnEl) {
          pawnEl.innerHTML = `${pPos === i ? '<span class="mp-pawn you" title="Bạn">👤</span>' : ''}${bPos === i ? '<span class="mp-pawn bot" title="Trâu Chàm Bot">🐃</span>' : ''}`;
        }
      });

      const ym = document.getElementById('mpYouMoney');
      const ys = document.getElementById('mpYouSub');
      const bm = document.getElementById('mpBotMoney');
      const bs = document.getElementById('mpBotSub');
      const tt = document.getElementById('mpTurnTag');
      if (ym) ym.textContent = `${pMoney}đ`;
      if (ys) ys.textContent = `${countProps('player')} trường • Tổng ${netWorth('player')}đ`;
      if (bm) bm.textContent = `${bMoney}đ`;
      if (bs) bs.textContent = `${countProps('bot')} trường • Tổng ${netWorth('bot')}đ`;
      if (tt) tt.textContent = `Lượt ${Math.min(turn, MAX_TURNS)} / ${MAX_TURNS}`;

      ctx.topRightEl.innerHTML = `
        <span class="blitz-pill score">👤 ${netWorth('player')}đ</span>
        <span class="blitz-pill">🐃 ${netWorth('bot')}đ</span>
        <span class="blitz-pill">Lượt ${Math.min(turn, MAX_TURNS)}/${MAX_TURNS}</span>`;
    }

    function animateDice(finalVal, cb) {
      const df = document.getElementById('mpDiceFace');
      let ticks = 0;
      const iv = setInterval(() => {
        if (!alive) { clearInterval(iv); return; }
        ticks++;
        if (df) {
          df.textContent = DICE_FACES[Math.floor(Math.random() * 6)];
          df.style.transform = `rotate(${(ticks % 2 ? 14 : -14)}deg) scale(1.12)`;
        }
        if (ticks >= 7) {
          clearInterval(iv);
          diceVal = finalVal;
          if (df) {
            df.textContent = DICE_FACES[finalVal - 1];
            df.style.transform = 'rotate(0deg) scale(1)';
          }
          cb();
        }
      }, 65);
    }

    function hopPawn(who, steps, cb) {
      let left = steps;
      const iv = setInterval(() => {
        if (!alive) { clearInterval(iv); return; }
        if (who === 'player') {
          pPos = (pPos + 1) % TILES.length;
          if (pPos === 0) { pMoney += 200; pushLog('🏁 Bạn đi qua Xuất Phát: nhận +200đ!'); }
        } else {
          bPos = (bPos + 1) % TILES.length;
          if (bPos === 0) { bMoney += 200; pushLog('🏁 Trâu Chàm Bot qua Xuất Phát: +200đ!'); }
        }
        if (window.DuoSound) window.DuoSound.pop();
        syncVisuals();
        left--;
        if (left <= 0) {
          clearInterval(iv);
          setTimeout(cb, 180);
        }
      }, 150);
    }

    function openQuizModal(title, badge, onDone) {
      if (qIdx >= pool.length) { pool = D4CGame.shuffle(pool); qIdx = 0; }
      const q = pool[qIdx++];
      const ov = document.getElementById('mpQuizOverlay');
      ov.classList.remove('hidden');
      ov.innerHTML = `
        <div class="mp-quiz-card">
          <div style="font-size:12px;font-weight:900;color:var(--duo-gold);letter-spacing:.04em;margin-bottom:4px;">${badge}</div>
          <div style="font-family:var(--font-head);font-size:15.5px;font-weight:900;color:var(--text-strong);margin-bottom:10px;">${title}</div>
          <div class="blitz-q-text" style="font-size:15px;margin-bottom:12px;">${q.question}</div>
          <div class="blitz-opts">
            ${q.options.map((opt, i) => `
              <button class="blitz-opt" data-mqo="${i}">
                <span class="blitz-opt-key">${LETTERS[i]}</span>
                <span class="blitz-opt-val">${opt}</span>
              </button>`).join('')}
          </div>
        </div>`;
      ctx.renderMath(ov);
      ov.querySelectorAll('.blitz-opt').forEach(b => b.addEventListener('click', () => {
        const ch = Number(b.dataset.mqo);
        const ok = ch === q.answer;
        const btns = ov.querySelectorAll('.blitz-opt');
        if (ok) { if (btns[ch]) btns[ch].classList.add('ok'); if (window.DuoSound) window.DuoSound.correct(); }
        else { if (btns[ch]) btns[ch].classList.add('err'); if (btns[q.answer]) btns[q.answer].classList.add('ok'); if (window.DuoSound) window.DuoSound.wrong(); }
        setTimeout(() => {
          ov.classList.add('hidden');
          onDone(ok);
        }, 520);
      }));
    }

    function playerRoll() {
      if (!alive || busy) return;
      busy = true;
      const btn = document.getElementById('mpRollBtn');
      if (btn) btn.disabled = true;
      const rolled = 1 + Math.floor(Math.random() * 6);
      animateDice(rolled, () => {
        hopPawn('player', rolled, () => {
          const tile = TILES[pPos];
          if (tile.type === 'prop' && !owners[pPos]) {
            const discPrice = Math.round(tile.price * 0.6);
            openQuizModal(
              `Trả lời ĐÚNG để mua "${tile.name}" với giá ưu đãi ${discPrice}đ!`,
              `🎲 BẠN TUNG ĐƯỢC ${rolled} • CƠ HỘI MUA TRƯỜNG`,
              (ok) => {
                if (ok) {
                  if (pMoney >= discPrice) pMoney -= discPrice;
                  owners[pPos] = 'player';
                  pushLog(`✅ Bạn giải chuẩn và sở hữu ${tile.icon} ${tile.name}!`);
                } else {
                  pushLog(`❌ Chưa đúng — bỏ lỡ cơ hội mua ${tile.name}.`);
                }
                syncVisuals();
                runBotTurn();
              }
            );
          } else if (tile.type === 'prop' && owners[pPos] === 'bot') {
            openQuizModal(
              `Bạn vào trường của Trâu Chàm Bot! Trả lời ĐÚNG để giảm 50% học phí (${Math.round(tile.rent / 2)}đ thay vì ${tile.rent}đ)!`,
              `💸 ĐẤT CỦA BOT • ${tile.name}`,
              (ok) => {
                const fee = ok ? Math.round(tile.rent / 2) : tile.rent;
                pMoney -= fee; bMoney += fee;
                pushLog(`${ok ? '🛡️ Giảm 50%!' : '💸 Trả đủ!'} Bạn nộp ${fee}đ tại ${tile.name}.`);
                syncVisuals();
                runBotTurn();
              }
            );
          } else if (tile.type === 'bonus') {
            pMoney += 120;
            pushLog(`🎁 Ô Học Bổng! Bạn nhận +120đ!`);
            syncVisuals();
            runBotTurn();
          } else if (tile.type === 'rest') {
            pMoney += 45;
            pushLog(`☕ Dừng chân tại ${tile.name}: hồi sức +45đ!`);
            syncVisuals();
            runBotTurn();
          } else if (tile.type === 'chance') {
            const gain = 90;
            pMoney += gain;
            pushLog(`⚡ Ô Cơ Hội / Khí Vận: nhận thưởng +${gain}đ!`);
            syncVisuals();
            runBotTurn();
          } else {
            pushLog(`🎲 Bạn dừng tại ${tile.name}.`);
            syncVisuals();
            runBotTurn();
          }
        });
      });
    }

    function runBotTurn() {
      setTimeout(() => {
        if (!alive) return;
        const bRoll = 1 + Math.floor(Math.random() * 6);
        animateDice(bRoll, () => {
          hopPawn('bot', bRoll, () => {
            const bt = TILES[bPos];
            if (bt.type === 'prop' && !owners[bPos] && bMoney >= bt.price && Math.random() < 0.72) {
              bMoney -= bt.price; owners[bPos] = 'bot';
              pushLog(`🐃 Trâu Chàm Bot tung ${bRoll} và mua ${bt.name}!`);
            } else if (bt.type === 'prop' && owners[bPos] === 'player') {
              bMoney -= bt.rent; pMoney += bt.rent;
              pushLog(`💰 Trâu Chàm Bot bước vào ${bt.name} của bạn → nộp +${bt.rent}đ!`);
            } else if (bt.type === 'bonus' || bt.type === 'chance') {
              bMoney += 70;
              pushLog(`🐃 Trâu Chàm Bot nhặt được +70đ tại ${bt.name}.`);
            } else {
              pushLog(`🐃 Trâu Chàm Bot tung ${bRoll} → ${bt.name}.`);
            }
            turn++;
            busy = false;
            syncVisuals();

            if (turn > MAX_TURNS || pMoney <= 0 || bMoney <= 0) {
              alive = false;
              const pTotal = netWorth('player');
              const bTotal = netWorth('bot');
              const won = pTotal >= bTotal;
              ctx.finish({
                score: Math.max(80, Math.round(pTotal / 3)),
                won,
                subtitle: won ? `🏆 Bạn thắng Trâu Chàm Bot (${pTotal}đ vs ${bTotal}đ)!` : `Trâu Chàm Bot thắng sát nút (${bTotal}đ vs ${pTotal}đ)!`,
                stats: [
                  { label: 'TỔNG TÀI SẢN BẠN', value: `${pTotal}đ`, color: 'green' },
                  { label: 'TỔNG TÀI SẢN BOT', value: `${bTotal}đ`, color: 'blue' }
                ]
              });
              return;
            }
            const btn = document.getElementById('mpRollBtn');
            if (btn) btn.disabled = false;
          });
        });
      }, 360);
    }

    pushLog(logLines[0]);
    syncVisuals();

    return () => { alive = false; };
  }
});
