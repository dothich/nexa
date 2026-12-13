// ==================== PC #2: ĐUA GÕ SIÊU TỐC (ENGLISH TYPE RACER — WPM) ====================
D4CGame.register('pc-typeracer', {
  mount(bodyEl, ctx) {
    const rawWords = D4CGame.getTypingWords();
    const TOTAL = Math.min(12, rawWords.length);
    const words = D4CGame.shuffle(rawWords).slice(0, TOTAL);
    let idx = 0;
    let typedChars = 0;
    let totalKeystrokes = 0;
    let botPct = 0;
    let startedAt = null;
    let finished = false;
    let botTimer = null;

    bodyEl.innerHTML = `
      <div style="max-width:780px;width:100%;margin:0 auto;display:grid;gap:14px;">
        <div class="duo-card" style="padding:16px 18px;background:linear-gradient(135deg,#0F172A,#1E293B);color:#fff;border-color:#334155;">
          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;margin-bottom:8px;opacity:.9;">
            <span>🏎️ XE CỦA BẠN</span>
            <span id="trProgText">0 / ${TOTAL} từ</span>
          </div>
          <div style="position:relative;height:34px;border-radius:12px;background:rgba(255,255,255,0.12);margin-bottom:12px;overflow:hidden;border:1.5px dashed rgba(255,255,255,0.28);">
            <div id="trPlayerBar" style="height:100%;width:0%;background:linear-gradient(90deg,#58CC02,#89E219);transition:width .25s ease;"></div>
            <span id="trPlayerCar" style="position:absolute;top:50%;left:2%;transform:translateY(-50%);font-size:22px;transition:left .25s ease;">🏎️</span>
            <span style="position:absolute;right:8px;top:50%;transform:translateY(-50%);font-size:16px;">🏁</span>
          </div>

          <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;margin-bottom:6px;opacity:.85;">
            <span>🐃 XE TRÂU XANH BOT (32 WPM)</span>
            <span id="trBotPct">0%</span>
          </div>
          <div style="position:relative;height:28px;border-radius:12px;background:rgba(255,255,255,0.1);overflow:hidden;">
            <div id="trBotBar" style="height:100%;width:0%;background:linear-gradient(90deg,#FF9600,#FFC800);transition:width .4s linear;"></div>
            <span id="trBotCar" style="position:absolute;top:50%;left:2%;transform:translateY(-50%);font-size:18px;transition:left .4s linear;">🐃</span>
            <span style="position:absolute;right:8px;top:50%;transform:translateY(-50%);font-size:14px;">🏁</span>
          </div>
        </div>

        <div class="duo-card" style="text-align:center;padding:24px 20px;">
          <div id="trUnit" style="font-size:12px;font-weight:900;color:var(--duo-blue);text-transform:uppercase;letter-spacing:.06em;">UNIT 1 • TIẾNG ANH 12</div>
          <div id="trMeaning" style="font-family:var(--font-head);font-size:24px;font-weight:900;color:var(--text-strong);margin:6px 0 14px;"></div>
          <div id="trGhost" style="font-family:monospace;font-size:28px;font-weight:900;letter-spacing:3px;margin-bottom:14px;min-height:38px;"></div>
          <input id="trInput" type="text" autocomplete="off" spellcheck="false" placeholder="Gõ từ tiếng Anh chuẩn chính tả tại đây..."
            style="width:100%;max-width:440px;padding:13px 16px;border-radius:14px;border:2.5px solid var(--duo-blue);font-size:18px;font-weight:800;text-align:center;background:var(--bg);color:var(--text-strong);outline:none;" />
          <div style="display:flex;justify-content:center;gap:10px;margin-top:12px;flex-wrap:wrap;">
            <button class="duo-btn duo-btn-sm duo-btn-ghost" id="trBtnHint">💡 Gợi ý 1 chữ cái</button>
            <button class="duo-btn duo-btn-sm duo-btn-ghost" id="trBtnSkip">⏭ Bỏ qua từ này</button>
          </div>
        </div>
      </div>`;

    const inp = document.getElementById('trInput');
    let hintRevealed = 1;

    function calcWpm() {
      if (!startedAt) return 0;
      const mins = Math.max(0.05, (Date.now() - startedAt) / 60000);
      return Math.round((typedChars / 5) / mins);
    }

    function updateHud() {
      const wpm = calcWpm();
      const acc = totalKeystrokes > 0 ? Math.min(100, Math.round((typedChars / totalKeystrokes) * 100)) : 100;
      ctx.topRightEl.innerHTML = `<span class="blitz-pill score">⌨️ ${wpm} WPM</span><span class="blitz-pill">🎯 ${acc}%</span>`;
    }

    function renderWord() {
      const w = words[idx];
      if (!w) return;
      document.getElementById('trUnit').textContent = `${w.unit} • TIẾNG ANH 12 (${w.word.length} ký tự)`;
      document.getElementById('trMeaning').textContent = `"${w.meaning}"`;
      renderGhost(inp.value);
      updateHud();
    }

    function renderGhost(val) {
      const target = words[idx].word;
      const lowVal = (val || '').toLowerCase();
      let html = '';
      for (let i = 0; i < target.length; i++) {
        const ch = target[i];
        if (i < lowVal.length) {
          const ok = lowVal[i] === ch.toLowerCase();
          html += `<span style="color:${ok ? '#58CC02' : '#FF4B4B'};text-decoration:${ok ? 'none' : 'underline'};">${lowVal[i]}</span>`;
        } else if (i < hintRevealed || ch === '-') {
          html += `<span style="color:var(--duo-blue);opacity:0.75;">${ch}</span>`;
        } else {
          html += `<span style="color:var(--border-strong);">_</span>`;
        }
      }
      document.getElementById('trGhost').innerHTML = html;
    }

    function advanceWord(skipped = false) {
      if (finished) return;
      if (!skipped) {
        typedChars += words[idx].word.length;
        if (window.DuoSound) window.DuoSound.correct();
      } else {
        if (window.DuoSound) window.DuoSound.wrong();
      }
      idx++;
      hintRevealed = 1;
      inp.value = '';
      const pct = Math.round((idx / TOTAL) * 100);
      document.getElementById('trProgText').textContent = `${idx} / ${TOTAL} từ`;
      document.getElementById('trPlayerBar').style.width = `${pct}%`;
      document.getElementById('trPlayerCar').style.left = `${Math.min(88, 2 + pct * 0.86)}%`;

      if (idx >= TOTAL) {
        finishRace(true);
      } else {
        renderWord();
      }
    }

    function finishRace(playerFinished) {
      if (finished) return;
      finished = true;
      clearInterval(botTimer);
      const wpm = calcWpm();
      const acc = totalKeystrokes > 0 ? Math.min(100, Math.round((typedChars / totalKeystrokes) * 100)) : 100;
      const beatBot = playerFinished && botPct < 100;
      const score = Math.round(wpm * 4 + acc * 1.5 + (beatBot ? 120 : 0));
      ctx.finish({
        score,
        won: beatBot,
        subtitle: beatBot ? '🏆 Bạn đã vượt mặt Xe Trâu Xanh Bot về đích đầu tiên!' : 'Xe Trâu Xanh Bot vừa chạm đích trước một chút — thử lại nhé!',
        stats: [
          { label: 'TỐC ĐỘ GÕ', value: `${wpm} WPM`, color: 'green' },
          { label: 'CHÍNH XÁC', value: `${acc}%`, color: 'blue' }
        ]
      });
    }

    inp.addEventListener('input', () => {
      if (finished) return;
      if (!startedAt) {
        startedAt = Date.now();
        botTimer = setInterval(() => {
          if (finished) return;
          botPct = Math.min(100, botPct + 1.45);
          const bBar = document.getElementById('trBotBar');
          const bCar = document.getElementById('trBotCar');
          const bTxt = document.getElementById('trBotPct');
          if (bBar) bBar.style.width = `${botPct}%`;
          if (bCar) bCar.style.left = `${Math.min(88, 2 + botPct * 0.86)}%`;
          if (bTxt) bTxt.textContent = `${Math.round(botPct)}%`;
          updateHud();
          if (botPct >= 100) finishRace(false);
        }, 450);
      }
      totalKeystrokes++;
      const target = words[idx].word.toLowerCase();
      renderGhost(inp.value);
      if (inp.value.trim().toLowerCase() === target) {
        advanceWord(false);
      }
    });

    document.getElementById('trBtnHint').addEventListener('click', () => {
      hintRevealed = Math.min(words[idx].word.length, hintRevealed + 1);
      renderGhost(inp.value);
      inp.focus();
    });
    document.getElementById('trBtnSkip').addEventListener('click', () => {
      advanceWord(true);
      inp.focus();
    });

    renderWord();
    setTimeout(() => inp.focus(), 60);

    return () => {
      finished = true;
      clearInterval(botTimer);
    };
  }
});
