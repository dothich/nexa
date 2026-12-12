// ==================== PC #1: MƯA THIÊN THẠCH CÔNG THỨC (CANVAS 60FPS) ====================
D4CGame.register('pc-meteor', {
  mount(bodyEl, ctx) {
    const LETTERS = ['A', 'B', 'C', 'D'];
    let pool = D4CGame.shuffle(D4CGame.getMcqPool('all'));
    let qIdx = 0;
    let score = 0;
    let destroyed = 0;
    let shields = 3;
    let combo = 0;
    let wave = 1;
    let locked = false;
    let running = true;
    let rafId = null;

    // Canvas entities
    const W = 780, H = 250;
    const stars = Array.from({ length: 55 }, () => ({
      x: Math.random() * W, y: Math.random() * (H - 40),
      r: 0.8 + Math.random() * 1.6, a: 0.3 + Math.random() * 0.7
    }));
    let meteor = { x: W / 2, y: 24, vy: 22, r: 24 };
    let laser = null;      // { x1, y1, x2, y2, life }
    let particles = [];
    let shake = 0;
    let lastTs = performance.now();

    bodyEl.innerHTML = `
      <div style="max-width:820px;width:100%;margin:0 auto;display:flex;flex-direction:column;gap:12px;">
        <div class="game-canvas-frame">
          <canvas id="meteorCanvas" width="${W}" height="${H}"></canvas>
        </div>
        <div id="meteorQBox" class="blitz-q-card" style="padding:16px 18px;"></div>
        <div style="text-align:center;font-size:12px;font-weight:700;color:var(--text-muted);">
          💡 Mẹo PC: Bấm nhanh phím <b>1, 2, 3, 4</b> (hoặc <b>A, B, C, D</b>) để bắn laser phá thiên thạch trước khi chạm thành phố!
        </div>
      </div>`;

    const canvas = document.getElementById('meteorCanvas');
    const g = canvas.getContext('2d');
    const qBox = document.getElementById('meteorQBox');

    function updateHud() {
      ctx.topRightEl.innerHTML = `
        <span class="blitz-pill score">☄️ ${score}</span>
        <span class="blitz-pill">Wave ${wave}</span>
        <span class="blitz-pill">${'🛡️'.repeat(shields)}${'🖤'.repeat(Math.max(0, 3 - shields))}</span>`;
    }

    function spawnMeteor() {
      if (qIdx >= pool.length) { pool = D4CGame.shuffle(pool); qIdx = 0; }
      const q = pool[qIdx];
      wave = 1 + Math.floor(destroyed / 4);
      meteor = {
        x: 120 + Math.random() * (W - 240),
        y: 26,
        vy: Math.min(46, 15 + wave * 3.8),
        r: 23,
        sub: q._sub || 'Lớp 12'
      };
      locked = false;
      renderQuestion(q);
      updateHud();
    }

    function renderQuestion(q) {
      qBox.innerHTML = `
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:var(--text-muted);margin-bottom:6px;">
          <span>${q._sub || 'Tổng hợp'} • Đã phá: ${destroyed}/20 thiên thạch</span>
          <span>Combo: 🔥 x${Math.max(1, combo)}</span>
        </div>
        <div class="blitz-q-text" style="font-size:15.5px;margin-bottom:12px;">${q.question}</div>
        <div class="blitz-opts">
          ${q.options.map((opt, i) => `
            <button class="blitz-opt" data-mopt="${i}">
              <span class="blitz-opt-key">${i + 1}</span>
              <span class="blitz-opt-val"><b>${LETTERS[i]}.</b> ${opt}</span>
            </button>`).join('')}
        </div>`;
      qBox.querySelectorAll('.blitz-opt').forEach(b => b.addEventListener('click', () => answer(Number(b.dataset.mopt))));
      ctx.renderMath(qBox);
    }

    function burst(x, y, color) {
      for (let i = 0; i < 28; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 190;
        particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0.65, color, r: 2.5 + Math.random() * 3 });
      }
    }

    function answer(choice) {
      if (!running || locked) return;
      const q = pool[qIdx];
      locked = true;
      const btns = qBox.querySelectorAll('.blitz-opt');
      if (choice === q.answer) {
        combo++;
        destroyed++;
        const pts = 20 + Math.min(40, combo * 5) + Math.round((H - meteor.y) / 10);
        score += pts;
        if (btns[choice]) btns[choice].classList.add('ok');
        laser = { x1: W / 2, y1: H - 34, x2: meteor.x, y2: meteor.y, life: 0.25 };
        burst(meteor.x, meteor.y, '#58CC02');
        burst(meteor.x, meteor.y, '#FFC800');
        if (window.DuoSound) window.DuoSound.correct();
        meteor.y = -999; // hide until next spawn
        updateHud();

        setTimeout(() => {
          if (!running) return;
          if (destroyed >= 20) {
            running = false;
            ctx.finish({
              score: score + shields * 50,
              won: true,
              subtitle: 'Thành phố đã được bảo vệ an toàn qua 20 thiên thạch!',
              stats: [
                { label: 'THIÊN THẠCH PHÁ', value: '20 / 20', color: 'green' },
                { label: 'LÁ CHẮN CÒN', value: `${shields} / 3 🛡️`, color: 'blue' }
              ]
            });
            return;
          }
          qIdx++;
          spawnMeteor();
        }, 320);
      } else {
        combo = 0;
        shields--;
        shake = 0.35;
        if (btns[choice]) btns[choice].classList.add('err');
        if (btns[q.answer]) btns[q.answer].classList.add('ok');
        burst(meteor.x, meteor.y, '#FF4B4B');
        if (window.DuoSound) window.DuoSound.wrong();
        updateHud();
        setTimeout(() => {
          if (!running) return;
          if (shields <= 0) {
            running = false;
            ctx.finish({
              score,
              won: destroyed >= 5,
              subtitle: `Đã phá hủy ${destroyed} thiên thạch (đến Wave ${wave})!`,
              stats: [
                { label: 'THIÊN THẠCH PHÁ', value: `${destroyed}`, color: 'green' },
                { label: 'WAVE CAO NHẤT', value: `Wave ${wave}`, color: 'blue' }
              ]
            });
            return;
          }
          qIdx++;
          spawnMeteor();
        }, 650);
      }
    }

    function onKey(e) {
      if (!running || locked) return;
      const k = e.key.toLowerCase();
      const map = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
      if (k in map) { e.preventDefault(); answer(map[k]); }
    }
    document.addEventListener('keydown', onKey);

    function draw(ts) {
      if (!running) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      // Update meteor
      if (!locked && meteor.y > -100) {
        meteor.y += meteor.vy * dt;
        if (meteor.y >= H - 46) {
          // Hit city!
          locked = true;
          combo = 0;
          shields--;
          shake = 0.45;
          burst(meteor.x, H - 40, '#FF4B4B');
          if (window.DuoSound) window.DuoSound.wrong();
          updateHud();
          setTimeout(() => {
            if (!running) return;
            if (shields <= 0) {
              running = false;
              ctx.finish({
                score,
                won: destroyed >= 5,
                subtitle: `Thiên thạch rơi trúng thành phố! Phá được ${destroyed} thiên thạch.`,
                stats: [
                  { label: 'THIÊN THẠCH PHÁ', value: `${destroyed}`, color: 'green' },
                  { label: 'WAVE ĐẠT ĐƯỢC', value: `Wave ${wave}`, color: 'blue' }
                ]
              });
              return;
            }
            qIdx++;
            spawnMeteor();
          }, 550);
        }
      }

      if (laser) { laser.life -= dt; if (laser.life <= 0) laser = null; }
      if (shake > 0) shake = Math.max(0, shake - dt);
      particles = particles.filter(p => {
        p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
        return p.life > 0;
      });

      // Render
      g.save();
      if (shake > 0) g.translate((Math.random() - 0.5) * 10, (Math.random() - 0.5) * 10);

      // Night sky gradient
      const bg = g.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#090D1F');
      bg.addColorStop(1, '#1E1B4B');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);

      // Stars
      for (const s of stars) {
        g.fillStyle = `rgba(255,255,255,${s.a})`;
        g.beginPath(); g.arc(s.x, s.y, s.r, 0, Math.PI * 2); g.fill();
      }

      // City skyline & defense turret
      g.fillStyle = '#1E293B';
      for (let i = 0; i < 16; i++) {
        const bh = 18 + ((i * 37) % 28);
        g.fillRect(i * 50 + 4, H - bh, 40, bh);
      }
      // Shield dome
      if (shields > 0) {
        g.strokeStyle = shields === 1 ? 'rgba(255,75,75,0.55)' : 'rgba(28,176,246,0.45)';
        g.lineWidth = 3;
        g.beginPath(); g.moveTo(0, H - 36); g.lineTo(W, H - 36); g.stroke();
      }
      // Laser turret center
      g.fillStyle = '#58CC02';
      g.beginPath(); g.arc(W / 2, H - 22, 16, Math.PI, 0); g.fill();
      g.fillStyle = '#89E219';
      g.fillRect(W / 2 - 4, H - 40, 8, 18);

      // Meteor
      if (meteor.y > -100) {
        // Flame tail
        const tail = g.createLinearGradient(meteor.x, meteor.y - 54, meteor.x, meteor.y);
        tail.addColorStop(0, 'rgba(255,150,0,0)');
        tail.addColorStop(1, 'rgba(255,75,75,0.85)');
        g.fillStyle = tail;
        g.beginPath();
        g.moveTo(meteor.x - 16, meteor.y);
        g.lineTo(meteor.x, meteor.y - 56);
        g.lineTo(meteor.x + 16, meteor.y);
        g.fill();

        // Core rock
        g.fillStyle = '#F97316';
        g.beginPath(); g.arc(meteor.x, meteor.y, meteor.r, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FEF08A';
        g.beginPath(); g.arc(meteor.x - 5, meteor.y - 5, meteor.r * 0.48, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#FFFFFF';
        g.font = 'bold 12px Nunito, sans-serif';
        g.textAlign = 'center';
        g.fillText(meteor.sub || '☄️', meteor.x, meteor.y + 38);
      }

      // Laser beam
      if (laser) {
        g.strokeStyle = '#89E219';
        g.lineWidth = 6;
        g.beginPath(); g.moveTo(laser.x1, laser.y1); g.lineTo(laser.x2, laser.y2); g.stroke();
        g.strokeStyle = '#FFFFFF';
        g.lineWidth = 2;
        g.beginPath(); g.moveTo(laser.x1, laser.y1); g.lineTo(laser.x2, laser.y2); g.stroke();
      }

      // Particles
      for (const p of particles) {
        g.globalAlpha = Math.max(0, p.life / 0.65);
        g.fillStyle = p.color;
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
      }
      g.globalAlpha = 1;
      g.restore();

      rafId = requestAnimationFrame(draw);
    }

    spawnMeteor();
    rafId = requestAnimationFrame(draw);

    return () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('keydown', onKey);
    };
  }
});
