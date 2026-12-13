// ==================== PC #6: ĐẤU BOSS CHƯƠNG (RPG BOSS BATTLE) ====================
D4CGame.register('pc-boss', {
  mount(bodyEl, ctx) {
    const LETTERS = ['A', 'B', 'C', 'D'];
    const ALL_BOSSES = [
      { id: 'toan',   name: 'Trùm Tích Phân & Đạo Hàm', icon: '👹', sub: 'Toán 12',           hp: 1000, col: '#1CB0F6' },
      { id: 'vat-li', name: 'Trùm Hạt Nhân & Từ Trường', icon: '⚡', sub: 'Vật lí 12',         hp: 1000, col: '#FF9600' },
      { id: 'hoa',    name: 'Trùm Polymer & Điện Hóa',   icon: '🧪', sub: 'Hóa học 12',        hp: 1000, col: '#10B981' },
      { id: 'anh',    name: 'Trùm Ngữ Pháp THPT',        icon: '🐉', sub: 'Tiếng Anh 12',      hp: 900,  col: '#CE82FF' },
      { id: 'dgnl',   name: 'Trùm Tư Duy ĐGNL',          icon: '🧠', sub: 'Đánh giá năng lực', hp: 1000, col: '#6366F1' }
    ];
    const pickedIds = Array.isArray(ctx.selectedSubjects) && ctx.selectedSubjects.length ? ctx.selectedSubjects : ALL_BOSSES.map(b => b.id);
    const BOSSES = ALL_BOSSES.filter(b => pickedIds.includes(b.id));
    if (BOSSES.length > 1) {
      BOSSES.unshift({
        id: 'mix',
        name: `Liên Minh ${BOSSES.length} Trùm (${ctx.subjectSummary || 'Tổng hợp'})`,
        icon: '👑',
        sub: ctx.subjectSummary || 'Tổng hợp các môn đã chọn',
        hp: 1200,
        col: '#EF4444'
      });
    }

    let alive = true;
    let boss = null;
    let bossHp = 1000;
    let playerHp = 100;
    let fury = 0;
    let doubleDmg = false;
    let shieldOn = false;
    let pool = [];
    let idx = 0;
    let hits = 0;
    let locked = false;
    let qStart = 0;

    function renderSelect() {
      ctx.topRightEl.innerHTML = `<span class="blitz-pill">⚔️ Chọn Boss</span>`;
      bodyEl.innerHTML = `
        <div style="max-width:740px;width:100%;margin:auto;text-align:center;">
          <h2 style="font-family:var(--font-head);font-size:24px;font-weight:900;margin-bottom:6px;">⚔️ Chọn Trùm Cuối Để Khiêu Chiến</h2>
          <p style="font-size:13.5px;color:var(--text-muted);font-weight:600;margin-bottom:18px;">Trả lời nhanh dưới 6 giây để tung đòn <b>Chí Mạng</b> &amp; tích thanh Nộ mở kỹ năng đặc biệt!</p>
          <div class="arcade-grid">
            ${BOSSES.map(b => `
              <button class="arcade-card" style="--ac-col:${b.col};text-align:left;" data-bid="${b.id}">
                <div class="ac-top"><div class="ac-ico">${b.icon}</div><span class="ac-num">${b.hp} HP</span></div>
                <div class="ac-title">${b.name}</div>
                <div class="ac-desc">Môn: <b>${b.sub}</b> • Đánh bại Boss để nhận thưởng lớn!</div>
                <div class="ac-foot"><span class="ac-best">🔥 Khó</span><span class="ac-play">KHIÊU CHIẾN →</span></div>
              </button>`).join('')}
          </div>
        </div>`;
      bodyEl.querySelectorAll('[data-bid]').forEach(btn => btn.addEventListener('click', () => {
        const found = BOSSES.find(x => x.id === btn.dataset.bid);
        if (found) startBattle(found);
      }));
    }

    function startBattle(b) {
      boss = b;
      bossHp = b.hp;
      playerHp = 100;
      fury = 20;
      doubleDmg = false;
      shieldOn = false;
      hits = 0;
      pool = D4CGame.shuffle(b.id === 'mix' ? D4CGame.getMcqPool(pickedIds) : D4CGame.getMcqPool(b.id));
      if (pool.length < 5) pool = D4CGame.shuffle(D4CGame.getMcqPool('all'));
      idx = 0;
      renderArena();
      loadQ();
    }

    function renderArena() {
      bodyEl.innerHTML = `
        <div style="max-width:840px;width:100%;margin:0 auto;display:grid;gap:12px;">
          <div class="duo-card" style="background:linear-gradient(135deg,#1E1B4B,#312E81);color:#fff;border-color:#4F46E5;padding:16px 18px;">
            <div style="display:grid;grid-template-columns:1fr auto 1fr;gap:14px;align-items:center;">
              <div>
                <div style="font-size:12px;font-weight:900;color:#86EFAC;">🐃 CHIẾN BINH NEXA</div>
                <div style="height:14px;background:rgba(255,255,255,0.18);border-radius:999px;overflow:hidden;margin:6px 0;">
                  <div id="rpgPlayerBar" style="height:100%;width:100%;background:#10B981;transition:width .25s;"></div>
                </div>
                <div id="rpgPlayerTxt" style="font-size:12px;font-weight:800;">❤️ 100 / 100 HP • ⚡ Nộ: 20%</div>
              </div>

              <div id="rpgBattleLog" style="text-align:center;font-family:var(--font-head);font-size:13px;font-weight:900;color:#FCD34D;min-width:130px;">VS</div>

              <div style="text-align:right;">
                <div style="font-size:12px;font-weight:900;color:#FCA5A5;">${boss.icon} ${boss.name}</div>
                <div style="height:14px;background:rgba(255,255,255,0.18);border-radius:999px;overflow:hidden;margin:6px 0;">
                  <div id="rpgBossBar" style="height:100%;width:100%;background:#FF4B4B;transition:width .25s;margin-left:auto;"></div>
                </div>
                <div id="rpgBossTxt" style="font-size:12px;font-weight:800;">💀 ${bossHp} / ${boss.hp} HP</div>
              </div>
            </div>

            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.16);">
              <button class="duo-btn duo-btn-sm duo-btn-gold" id="skThunder">⚡ Sấm Sét x2 (60% Nộ)</button>
              <button class="duo-btn duo-btn-sm duo-btn-blue" id="skShield">🛡️ Khiên Chắn (40% Nộ)</button>
              <button class="duo-btn duo-btn-sm duo-btn-green" id="skHeal">❤️ Hồi +30 HP (50% Nộ)</button>
            </div>
          </div>

          <div id="rpgQBox" class="blitz-q-card"></div>
        </div>`;

      document.getElementById('skThunder').addEventListener('click', () => {
        if (fury < 60 || doubleDmg) return;
        fury -= 60; doubleDmg = true;
        if (window.DuoSound) window.DuoSound.pop();
        setLog('⚡ Sấm Sét kích hoạt (x2 DMG)!');
        updateBars();
      });
      document.getElementById('skShield').addEventListener('click', () => {
        if (fury < 40 || shieldOn) return;
        fury -= 40; shieldOn = true;
        if (window.DuoSound) window.DuoSound.pop();
        setLog('🛡️ Khiên Phép bảo vệ!');
        updateBars();
      });
      document.getElementById('skHeal').addEventListener('click', () => {
        if (fury < 50 || playerHp >= 100) return;
        fury -= 50; playerHp = Math.min(100, playerHp + 30);
        if (window.DuoSound) window.DuoSound.correct();
        setLog('❤️ Hồi phục +30 HP!');
        updateBars();
      });
      updateBars();
    }

    function setLog(txt) {
      const el = document.getElementById('rpgBattleLog');
      if (el) el.textContent = txt;
    }

    function updateBars() {
      const pBar = document.getElementById('rpgPlayerBar');
      const bBar = document.getElementById('rpgBossBar');
      if (pBar) pBar.style.width = `${Math.max(0, playerHp)}%`;
      if (bBar) bBar.style.width = `${Math.max(0, (bossHp / boss.hp) * 100)}%`;
      const pTxt = document.getElementById('rpgPlayerTxt');
      const bTxt = document.getElementById('rpgBossTxt');
      if (pTxt) pTxt.textContent = `❤️ ${playerHp}/100 HP • ⚡ Nộ: ${fury}%${shieldOn ? ' 🛡️' : ''}${doubleDmg ? ' ⚡x2' : ''}`;
      if (bTxt) bTxt.textContent = `💀 ${Math.max(0, bossHp)} / ${boss.hp} HP`;
      ctx.topRightEl.innerHTML = `<span class="blitz-pill score">⚔️ ${hits} đòn</span><span class="blitz-pill">❤️ ${playerHp}</span>`;

      const tBtn = document.getElementById('skThunder');
      const sBtn = document.getElementById('skShield');
      const hBtn = document.getElementById('skHeal');
      if (tBtn) tBtn.disabled = fury < 60 || doubleDmg;
      if (sBtn) sBtn.disabled = fury < 40 || shieldOn;
      if (hBtn) hBtn.disabled = fury < 50 || playerHp >= 100;
    }

    function loadQ() {
      if (idx >= pool.length) { pool = D4CGame.shuffle(pool); idx = 0; }
      const q = pool[idx];
      locked = false;
      qStart = Date.now();
      const qBox = document.getElementById('rpgQBox');
      qBox.innerHTML = `
        <div class="blitz-q-text" style="font-size:16px;">${q.question}</div>
        <div class="blitz-opts">
          ${q.options.map((opt, i) => `
            <button class="blitz-opt" data-ropt="${i}">
              <span class="blitz-opt-key">${LETTERS[i]}</span>
              <span class="blitz-opt-val">${opt}</span>
            </button>`).join('')}
        </div>`;
      qBox.querySelectorAll('.blitz-opt').forEach(b => b.addEventListener('click', () => strike(Number(b.dataset.ropt))));
      ctx.renderMath(qBox);
    }

    function strike(choice) {
      if (!alive || locked) return;
      const q = pool[idx];
      locked = true;
      const btns = document.querySelectorAll('#rpgQBox .blitz-opt');
      const sec = (Date.now() - qStart) / 1000;

      if (choice === q.answer) {
        hits++;
        const isCrit = sec <= 6.5;
        let dmg = isCrit ? 170 : 120;
        if (doubleDmg) { dmg *= 2; doubleDmg = false; }
        bossHp = Math.max(0, bossHp - dmg);
        fury = Math.min(100, fury + 35);
        if (btns[choice]) btns[choice].classList.add('ok');
        if (window.DuoSound) window.DuoSound.correct();
        setLog(isCrit ? `💥 CHÍ MẠNG -${dmg} HP!` : `⚔️ Trúng đòn -${dmg} HP!`);
      } else {
        if (btns[choice]) btns[choice].classList.add('err');
        if (btns[q.answer]) btns[q.answer].classList.add('ok');
        if (window.DuoSound) window.DuoSound.wrong();
        if (shieldOn) {
          shieldOn = false;
          setLog('🛡️ Khiên đã đỡ trọn đòn Boss!');
        } else {
          playerHp = Math.max(0, playerHp - 25);
          setLog('👹 Boss phản đòn -25 HP!');
        }
      }
      updateBars();

      setTimeout(() => {
        if (!alive) return;
        if (bossHp <= 0) {
          alive = false;
          const totalScore = 250 + playerHp * 3;
          ctx.finish({
            score: totalScore,
            won: true,
            subtitle: `🏆 Đã hạ gục ${boss.name}!`,
            stats: [
              { label: 'MÁU CÒN LẠI', value: `${playerHp} HP`, color: 'green' },
              { label: 'SỐ ĐÒN TRÚNG', value: `${hits} đòn`, color: 'blue' }
            ]
          });
          return;
        }
        if (playerHp <= 0) {
          alive = false;
          ctx.finish({
            score: hits * 25,
            won: false,
            subtitle: `Bạn đã gục trước ${boss.name} (còn ${bossHp} HP)!`,
            stats: [
              { label: 'SÁT THƯƠNG GÂY RA', value: `${boss.hp - bossHp} HP`, color: 'green' },
              { label: 'SỐ ĐÒN TRÚNG', value: `${hits} đòn`, color: 'blue' }
            ]
          });
          return;
        }
        idx++;
        loadQ();
      }, 600);
    }

    if (BOSSES.length === 1) startBattle(BOSSES[0]);
    else renderSelect();
    return () => { alive = false; };
  }
});
