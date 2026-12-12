// ==================== PC #4: THỦ THÀNH TRI THỨC (TOWER DEFENSE QUIZ — CANVAS 2D) ====================
D4CGame.register('pc-tower', {
  mount(bodyEl, ctx) {
    const LETTERS = ['A', 'B', 'C', 'D'];
    const W = 780, H = 250;
    const PATH = [
      { x: 0, y: 60 }, { x: 190, y: 60 }, { x: 190, y: 190 },
      { x: 430, y: 190 }, { x: 430, y: 65 }, { x: 640, y: 65 },
      { x: 640, y: 170 }, { x: 760, y: 170 }
    ];
    const PADS = [
      { x: 110, y: 130 }, { x: 270, y: 120 }, { x: 350, y: 120 },
      { x: 520, y: 135 }, { x: 560, y: 205 }, { x: 700, y: 105 }
    ];
    const TOWER_TYPES = {
      math: { name: '📐 Pháo Toán', cost: 50, range: 135, dmg: 22, rate: 0.65, color: '#1CB0F6' },
      phys: { name: '⚡ Tháp Sét Lý', cost: 80, range: 175, dmg: 38, rate: 0.85, color: '#FF9600' },
      chem: { name: '🧪 Tháp Axit Hóa', cost: 100, range: 145, dmg: 52, rate: 1.0, color: '#58CC02' }
    };

    let selectedType = 'math';
    let gold = 100;
    let castleHp = 100;
    let wave = 1;
    let kills = 0;
    let score = 0;
    let running = true;
    let rafId = null;

    let towers = []; // { padIdx, x, y, type, cd, lv }
    let enemies = [];
    let bullets = [];
    let spawnRemain = 6;
    let spawnCd = 0.8;
    let lastTs = performance.now();

    let pool = D4CGame.shuffle(D4CGame.getMcqPool('all'));
    let qIdx = 0;
    let qLocked = false;

    bodyEl.innerHTML = `
      <div style="max-width:840px;width:100%;margin:0 auto;display:grid;gap:10px;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="duo-btn duo-btn-sm duo-btn-blue" id="tdSelMath">📐 Pháo Toán (50🪙)</button>
            <button class="duo-btn duo-btn-sm duo-btn-ghost" id="tdSelPhys">⚡ Tháp Sét (80🪙)</button>
            <button class="duo-btn duo-btn-sm duo-btn-ghost" id="tdSelChem">🧪 Tháp Axit (100🪙)</button>
          </div>
          <span style="font-size:12px;font-weight:800;color:var(--text-muted);">👉 Click ô tròn trên bản đồ để xây / nâng cấp tháp!</span>
        </div>

        <div class="game-canvas-frame">
          <canvas id="tdCanvas" width="${W}" height="${H}" style="cursor:pointer;"></canvas>
        </div>

        <div id="tdQBox" class="blitz-q-card" style="padding:14px 16px;"></div>
      </div>`;

    const canvas = document.getElementById('tdCanvas');
    const g = canvas.getContext('2d');

    function setSel(t) {
      selectedType = t;
      ['math', 'phys', 'chem'].forEach(k => {
        const b = document.getElementById(k === 'math' ? 'tdSelMath' : k === 'phys' ? 'tdSelPhys' : 'tdSelChem');
        if (b) b.className = `duo-btn duo-btn-sm ${k === t ? 'duo-btn-blue' : 'duo-btn-ghost'}`;
      });
    }
    document.getElementById('tdSelMath').addEventListener('click', () => setSel('math'));
    document.getElementById('tdSelPhys').addEventListener('click', () => setSel('phys'));
    document.getElementById('tdSelChem').addEventListener('click', () => setSel('chem'));

    function updateHud() {
      ctx.topRightEl.innerHTML = `
        <span class="blitz-pill score">🪙 ${gold}</span>
        <span class="blitz-pill">🏰 ${castleHp} HP</span>
        <span class="blitz-pill">Wave ${wave}/5</span>`;
    }

    canvas.addEventListener('click', e => {
      if (!running) return;
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (W / r.width);
      const my = (e.clientY - r.top) * (H / r.height);
      const padIdx = PADS.findIndex(p => Math.hypot(p.x - mx, p.y - my) <= 24);
      if (padIdx === -1) return;

      const existing = towers.find(t => t.padIdx === padIdx);
      if (existing) {
        const upCost = 60 * existing.lv;
        if (gold >= upCost && existing.lv < 3) {
          gold -= upCost;
          existing.lv++;
          existing.dmg = Math.round(existing.dmg * 1.45);
          if (window.DuoSound) window.DuoSound.correct();
          updateHud();
        }
        return;
      }
      const spec = TOWER_TYPES[selectedType];
      if (gold >= spec.cost) {
        gold -= spec.cost;
        towers.push({ padIdx, x: PADS[padIdx].x, y: PADS[padIdx].y, type: selectedType, dmg: spec.dmg, range: spec.range, rate: spec.rate, color: spec.color, cd: 0, lv: 1 });
        if (window.DuoSound) window.DuoSound.pop();
        updateHud();
      } else if (window.showToast) {
        window.showToast(`Cần ${spec.cost} 🪙! Trả lời câu hỏi bên dưới để kiếm thêm Vàng!`);
      }
    });

    function loadQuestion() {
      if (qIdx >= pool.length) { pool = D4CGame.shuffle(pool); qIdx = 0; }
      const q = pool[qIdx];
      qLocked = false;
      const box = document.getElementById('tdQBox');
      box.innerHTML = `
        <div style="font-size:12px;font-weight:900;color:var(--duo-gold);margin-bottom:5px;">🪙 TRẢ LỜI ĐÚNG KIẾM +45 VÀNG XÂY THÁP (${q._sub || 'Lớp 12'})</div>
        <div class="blitz-q-text" style="font-size:14.5px;margin-bottom:10px;">${q.question}</div>
        <div class="blitz-opts">
          ${q.options.map((opt, i) => `
            <button class="blitz-opt" style="padding:9px 12px;font-size:13.5px;" data-tdo="${i}">
              <span class="blitz-opt-key">${LETTERS[i]}</span>
              <span class="blitz-opt-val">${opt}</span>
            </button>`).join('')}
        </div>`;
      box.querySelectorAll('.blitz-opt').forEach(b => b.addEventListener('click', () => {
        if (!running || qLocked) return;
        qLocked = true;
        const ch = Number(b.dataset.tdo);
        const btns = box.querySelectorAll('.blitz-opt');
        if (ch === q.answer) {
          gold += 45; score += 20;
          if (btns[ch]) btns[ch].classList.add('ok');
          if (window.DuoSound) window.DuoSound.correct();
        } else {
          if (btns[ch]) btns[ch].classList.add('err');
          if (btns[q.answer]) btns[q.answer].classList.add('ok');
          if (window.DuoSound) window.DuoSound.wrong();
        }
        updateHud();
        setTimeout(() => { if (running) { qIdx++; loadQuestion(); } }, 450);
      }));
      ctx.renderMath(box);
    }

    function step(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      // Spawn enemies
      if (spawnRemain > 0) {
        spawnCd -= dt;
        if (spawnCd <= 0) {
          spawnRemain--;
          spawnCd = Math.max(0.9, 1.9 - wave * 0.16);
          const hp = 45 + wave * 28;
          enemies.push({ x: PATH[0].x, y: PATH[0].y, wp: 1, hp, maxHp: hp, spd: 34 + wave * 5 });
        }
      } else if (enemies.length === 0) {
        if (wave >= 5) {
          running = false;
          ctx.finish({
            score: score + castleHp * 3 + kills * 10,
            won: true,
            subtitle: '🏰 Xuất sắc! Thành trì D4C đã trụ vững qua cả 5 sóng quái vật!',
            stats: [
              { label: 'QUÁI TIÊU DIỆT', value: `${kills}`, color: 'green' },
              { label: 'MÁU THÀNH CÒN', value: `${castleHp} HP`, color: 'blue' }
            ]
          });
          return;
        }
        wave++;
        gold += 35;
        spawnRemain = 5 + wave * 2;
        spawnCd = 1.6;
        updateHud();
      }

      // Move enemies
      enemies = enemies.filter(en => {
        const target = PATH[en.wp];
        if (!target) {
          castleHp = Math.max(0, castleHp - 15);
          if (window.DuoSound) window.DuoSound.wrong();
          updateHud();
          return false;
        }
        const dx = target.x - en.x, dy = target.y - en.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= en.spd * dt + 2) {
          en.x = target.x; en.y = target.y; en.wp++;
        } else {
          en.x += (dx / dist) * en.spd * dt;
          en.y += (dy / dist) * en.spd * dt;
        }
        return en.hp > 0;
      });

      if (castleHp <= 0) {
        running = false;
        ctx.finish({
          score: score + kills * 10,
          won: wave >= 3,
          subtitle: `Thành trì thất thủ ở Wave ${wave}/5! Đã diệt ${kills} quái.`,
          stats: [
            { label: 'WAVE ĐẠT ĐƯỢC', value: `Wave ${wave}/5`, color: 'blue' },
            { label: 'QUÁI TIÊU DIỆT', value: `${kills}`, color: 'green' }
          ]
        });
        return;
      }

      // Towers fire
      for (const tw of towers) {
        tw.cd = Math.max(0, tw.cd - dt);
        if (tw.cd > 0) continue;
        const target = enemies.find(en => Math.hypot(en.x - tw.x, en.y - tw.y) <= tw.range);
        if (target) {
          tw.cd = tw.rate;
          bullets.push({ x: tw.x, y: tw.y, target, dmg: tw.dmg, color: tw.color, spd: 320 });
        }
      }

      // Move bullets
      bullets = bullets.filter(b => {
        if (!b.target || b.target.hp <= 0) return false;
        const dx = b.target.x - b.x, dy = b.target.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist <= 12) {
          b.target.hp -= b.dmg;
          if (b.target.hp <= 0) { kills++; gold += 12; score += 15; updateHud(); }
          return false;
        }
        b.x += (dx / dist) * b.spd * dt;
        b.y += (dy / dist) * b.spd * dt;
        return true;
      });

      // Draw lush dark tactical terrain
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0B1D1A');
      bg.addColorStop(1, '#0F172A');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);

      // Bordered Stone Road
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.strokeStyle = '#1E293B';
      g.lineWidth = 36;
      g.beginPath();
      PATH.forEach((p, i) => i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
      g.stroke();
      g.strokeStyle = '#334155';
      g.lineWidth = 28;
      g.beginPath();
      PATH.forEach((p, i) => i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
      g.stroke();
      // Dashed center lane
      g.strokeStyle = 'rgba(255,255,255,0.16)';
      g.lineWidth = 2;
      g.setLineDash([8, 10]);
      g.beginPath();
      PATH.forEach((p, i) => i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
      g.stroke();
      g.setLineDash([]);

      // Castle with glowing gate
      g.save();
      g.shadowColor = '#22C55E';
      g.shadowBlur = 16;
      g.fillStyle = '#16A34A';
      g.fillRect(W - 38, 140, 34, 60);
      g.restore();
      g.font = '24px sans-serif';
      g.textAlign = 'center';
      g.fillText('🏰', W - 21, 178);

      // Pads & Detailed Glowing Towers
      PADS.forEach((p, idx) => {
        const tw = towers.find(t => t.padIdx === idx);
        if (!tw) {
          g.strokeStyle = 'rgba(251,191,36,0.75)';
          g.lineWidth = 2;
          g.setLineDash([4, 4]);
          g.beginPath(); g.arc(p.x, p.y, 19, 0, Math.PI * 2); g.stroke();
          g.setLineDash([]);
          g.fillStyle = 'rgba(251,191,36,0.14)';
          g.beginPath(); g.arc(p.x, p.y, 18, 0, Math.PI * 2); g.fill();
          g.fillStyle = '#FCD34D';
          g.font = '900 17px sans-serif';
          g.fillText('+', p.x, p.y + 6);
        } else {
          g.save();
          g.shadowColor = tw.color;
          g.shadowBlur = 14;
          g.fillStyle = tw.color;
          g.beginPath(); g.arc(tw.x, tw.y, 19, 0, Math.PI * 2); g.fill();
          g.restore();
          g.strokeStyle = '#FFFFFF';
          g.lineWidth = 2;
          g.beginPath(); g.arc(tw.x, tw.y, 19, 0, Math.PI * 2); g.stroke();
          g.fillStyle = '#FFFFFF';
          g.font = '900 12px Nunito, sans-serif';
          g.fillText(`Lv${tw.lv}`, tw.x, tw.y + 4);
        }
      });

      // Enemies with glow & crisp HP bar
      for (const en of enemies) {
        g.save();
        g.shadowColor = '#EF4444';
        g.shadowBlur = 10;
        g.fillStyle = '#EF4444';
        g.beginPath(); g.arc(en.x, en.y, 12.5, 0, Math.PI * 2); g.fill();
        g.restore();
        g.fillStyle = '#FEF08A';
        g.beginPath(); g.arc(en.x - 4, en.y - 3, 2.3, 0, Math.PI * 2); g.arc(en.x + 4, en.y - 3, 2.3, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#0F172A';
        g.fillRect(en.x - 15, en.y - 22, 30, 5);
        g.fillStyle = '#22C55E';
        g.fillRect(en.x - 15, en.y - 22, 30 * Math.max(0, en.hp / en.maxHp), 5);
      }

      // Glowing Bullets
      for (const b of bullets) {
        g.save();
        g.shadowColor = b.color;
        g.shadowBlur = 10;
        g.fillStyle = '#FFFFFF';
        g.beginPath(); g.arc(b.x, b.y, 5, 0, Math.PI * 2); g.fill();
        g.strokeStyle = b.color;
        g.lineWidth = 2.5;
        g.stroke();
        g.restore();
      }

      rafId = requestAnimationFrame(step);
    }

    updateHud();
    loadQuestion();
    rafId = requestAnimationFrame(step);

    return () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }
});
