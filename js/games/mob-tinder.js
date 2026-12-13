// ==================== MOBILE #1: QUẸT ĐÚNG / SAI SIÊU TỐC (TINDER SWIPE QUIZ) ====================
D4CGame.register('mob-tinder', {
  mount(bodyEl, ctx) {
    let pool = D4CGame.shuffle(D4CGame.getTfStatements('all'));
    let idx = 0;
    let score = 0;
    let rightCount = 0;
    let combo = 0;
    let maxCombo = 0;
    let lives = 3;
    let locked = false;
    let alive = true;

    // Drag state
    let dragging = false;
    let startX = 0;
    let dx = 0;

    bodyEl.innerHTML = `
      <div style="max-width:440px;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:14px;align-items:center;">
        <div style="font-size:12.5px;font-weight:800;color:var(--text-muted);text-align:center;">
          👈 Vuốt TRÁI = <b>SAI</b> &nbsp;•&nbsp; Vuốt PHẢI = <b>ĐÚNG</b> 👉
        </div>

        <div id="tnDeck" style="position:relative;width:100%;height:330px;display:grid;place-items:center;touch-action:none;user-select:none;"></div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;">
          <button class="duo-btn duo-btn-red duo-btn-lg" id="tnBtnFalse">✕ SAI</button>
          <button class="duo-btn duo-btn-green duo-btn-lg" id="tnBtnTrue">✓ ĐÚNG</button>
        </div>
      </div>`;

    const deckEl = document.getElementById('tnDeck');

    function updateHud() {
      ctx.topRightEl.innerHTML = `
        <span class="blitz-pill score">👆 ${score}</span>
        <span class="blitz-pill">🔥 ${combo}</span>
        <span class="blitz-pill">${'❤️'.repeat(lives)}${'🖤'.repeat(Math.max(0, 3 - lives))}</span>`;
    }

    function renderCard() {
      if (idx >= pool.length) { pool = D4CGame.shuffle(pool); idx = 0; }
      const item = pool[idx];
      locked = false;
      dx = 0;

      deckEl.innerHTML = `
        <div style="position:absolute;inset:12px 14px 0;border-radius:24px;background:var(--surface-soft);border:2px solid var(--border);transform:scale(0.95) translateY(10px);opacity:0.65;"></div>
        <div id="tnCard" style="position:relative;width:100%;height:100%;border-radius:24px;background:var(--bg);border:3px solid var(--border);box-shadow:0 14px 32px rgba(15,23,42,0.16);padding:22px 20px;display:flex;flex-direction:column;justify-content:space-between;cursor:grab;transition:transform .22s ease,border-color .15s ease;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="ac-tag" style="background:var(--duo-blue-soft);color:var(--duo-blue);font-size:12px;">${item.subject}</span>
            <span style="font-size:12px;font-weight:900;color:var(--text-muted);">Thẻ #${idx + 1}</span>
          </div>
          <div id="tnStamp" style="position:absolute;top:52px;left:50%;transform:translateX(-50%);padding:6px 18px;border-radius:12px;font-family:var(--font-head);font-size:22px;font-weight:900;opacity:0;pointer-events:none;border:3px solid transparent;"></div>
          <div style="font-size:17px;font-weight:800;line-height:1.52;color:var(--text-strong);text-align:center;margin:auto 0;overflow-y:auto;max-height:210px;">
            ${item.text}
          </div>
          <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);text-align:center;">Kéo thả thẻ sang trái / phải hoặc chạm nút bên dưới</div>
        </div>`;

      ctx.renderMath(deckEl);
      const card = document.getElementById('tnCard');
      const stamp = document.getElementById('tnStamp');

      card.addEventListener('pointerdown', e => {
        if (!alive || locked) return;
        dragging = true;
        startX = e.clientX;
        dx = 0;
        card.style.transition = 'none';
        card.setPointerCapture(e.pointerId);
      });

      card.addEventListener('pointermove', e => {
        if (!dragging || locked) return;
        dx = e.clientX - startX;
        const rot = Math.max(-18, Math.min(18, dx * 0.08));
        card.style.transform = `translateX(${dx}px) rotate(${rot}deg)`;
        if (dx > 30) {
          card.style.borderColor = '#10B981';
          stamp.textContent = '✓ ĐÚNG';
          stamp.style.color = '#10B981';
          stamp.style.borderColor = '#10B981';
          stamp.style.opacity = String(Math.min(1, (dx - 25) / 70));
        } else if (dx < -30) {
          card.style.borderColor = '#FF4B4B';
          stamp.textContent = '✕ SAI';
          stamp.style.color = '#FF4B4B';
          stamp.style.borderColor = '#FF4B4B';
          stamp.style.opacity = String(Math.min(1, (-dx - 25) / 70));
        } else {
          card.style.borderColor = 'var(--border)';
          stamp.style.opacity = '0';
        }
      });

      const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        card.style.transition = 'transform .24s ease, opacity .24s ease';
        if (dx > 80) commit(true);
        else if (dx < -80) commit(false);
        else {
          card.style.transform = 'translateX(0) rotate(0deg)';
          card.style.borderColor = 'var(--border)';
          stamp.style.opacity = '0';
        }
      };
      card.addEventListener('pointerup', endDrag);
      card.addEventListener('pointercancel', endDrag);
      updateHud();
    }

    function commit(choiceBool) {
      if (!alive || locked) return;
      locked = true;
      const item = pool[idx];
      const card = document.getElementById('tnCard');
      if (card) {
        card.style.transition = 'transform .26s ease, opacity .26s ease';
        card.style.transform = `translateX(${choiceBool ? 340 : -340}px) rotate(${choiceBool ? 22 : -22}deg)`;
        card.style.opacity = '0';
      }

      if (choiceBool === item.answer) {
        rightCount++;
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        score += 15 + Math.min(30, combo * 3);
        if (window.DuoSound) window.DuoSound.correct();
      } else {
        combo = 0;
        lives--;
        if (window.DuoSound) window.DuoSound.wrong();
        if (window.showToast) window.showToast(`❌ Sai rồi! Nhận định đó là ${item.answer ? 'ĐÚNG' : 'SAI'}!`);
      }
      updateHud();

      setTimeout(() => {
        if (!alive) return;
        if (lives <= 0) {
          alive = false;
          ctx.finish({
            score,
            won: rightCount >= 6,
            subtitle: `Bạn đã quẹt đúng ${rightCount} nhận định (Combo max 🔥${maxCombo})!`,
            stats: [
              { label: 'QUẸT ĐÚNG', value: `${rightCount} thẻ`, color: 'green' },
              { label: 'COMBO MAX', value: `🔥 ${maxCombo}`, color: 'blue' }
            ]
          });
          return;
        }
        idx++;
        renderCard();
      }, 270);
    }

    document.getElementById('tnBtnTrue').addEventListener('click', () => commit(true));
    document.getElementById('tnBtnFalse').addEventListener('click', () => commit(false));

    renderCard();
    return () => { alive = false; };
  }
});
