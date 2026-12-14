// ==================== NEXA — SMART COACH, RADAR 5 MÔN & BẢNG NHÁP VẼ TAY ====================
window.DuoCoach = (function () {
  const AXES = [
    { key: 'toan',    label: 'Toán 12',   icon: '📐', color: '#4F46E5', match: 'toán' },
    { key: 'vat-li',  label: 'Vật lí 12', icon: '⚡', color: '#F59E0B', match: 'vật lí' },
    { key: 'hoa',     label: 'Hóa 12',    icon: '🧪', color: '#10B981', match: 'hóa' },
    { key: 'anh',     label: 'Anh 12',    icon: '🇬🇧', color: '#8B5CF6', match: 'anh' },
    { key: 'dgnl',    label: 'ĐGNL',      icon: '🧠', color: '#0EA5E9', match: 'đgnl|năng lực' }
  ];

  function computeSubjectScores() {
    const state = window.DuoState ? window.DuoState.get() : { completedNodes: {} };
    const hist = JSON.parse(localStorage.getItem('ont12_history') || '[]');
    const doneNodes = state.completedNodes || {};

    return AXES.map(ax => {
      // 1. Path progress (0..100)
      let totalNodes = 0, completed = 0, nextNode = null;
      if (window.DuoPaths) {
        const units = window.DuoPaths.getUnits(ax.key) || [];
        for (const u of units) {
          for (const n of (u.nodes || [])) {
            if (n.kind === 'chest') continue;
            totalNodes++;
            if (doneNodes[n.id]) completed++;
            else if (!nextNode) nextNode = { subKey: ax.key, unitId: u.id, nodeId: n.id, label: n.label, unitTitle: u.title };
          }
        }
      }
      const pathPct = totalNodes ? Math.round((completed / totalNodes) * 100) : 0;

      // 2. Exam average score (0..100)
      const re = new RegExp(ax.match, 'i');
      const subHist = hist.filter(h => re.test(String(h.subject || h.title || '')));
      const avgExam = subHist.length
        ? Math.round((subHist.reduce((s, h) => s + (parseFloat(h.score) || 0), 0) / subHist.length) * 10)
        : null;

      // Combined mastery score (0..100)
      let mastery;
      if (avgExam !== null && completed > 0) mastery = Math.round(avgExam * 0.65 + pathPct * 0.35);
      else if (avgExam !== null) mastery = avgExam;
      else mastery = pathPct;

      return { ...ax, pathPct, completed, totalNodes, avgExam, examCount: subHist.length, mastery, nextNode };
    });
  }

  function renderSmartCoachHtml() {
    const stats = computeSubjectScores();
    const srs = (window.DuoState && DuoState.getSrsStats) ? DuoState.getSrsStats() : { dueNow: 0, total: 0 };
    const dueCount = Number(srs.dueNow ?? srs.due ?? 0);
    const s = window.DuoState ? window.DuoState.get() : { daily: { xp: 0 }, dailyGoal: 50 };
    const goalRem = Math.max(0, (s.dailyGoal || 50) - (s.daily?.xp || 0));

    let badge = '🎯 SMART COACH HÔM NAY';
    let title = '';
    let desc = '';
    let ctaText = '';
    let ctaAction = '';

    if (dueCount >= 3) {
      badge = '🛡️ ƯU TIÊN SỐ 1 • HỘP NHỚ SRS';
      title = `Có ${dueCount} câu sai đã đến hạn ôn lại hôm nay!`;
      desc = 'Ôn đúng nhịp ngắt quãng SRS (Hộp 0 → 1 → 2) giúp đẩy kiến thức sang trí nhớ dài hạn nhanh gấp đôi.';
      ctaText = '🔥 Mở Hộp Nhớ SRS (+35 XP)';
      ctaAction = 'openSrsModal()';
    } else {
      // Pick the subject with the lowest mastery score (preferring ones that have an incomplete next node)
      const sorted = [...stats].sort((a, b) => a.mastery - b.mastery);
      const weakest = sorted.find(x => x.nextNode) || sorted[0];
      if (weakest && weakest.nextNode) {
        title = `Đề xuất kéo điểm môn ${weakest.icon} ${weakest.label} (${weakest.mastery}/100)`;
        desc = `Bài tiếp theo: "${weakest.nextNode.label}". ${goalRem > 0 ? `Còn thiếu ${goalRem} XP để hoàn thành mục tiêu hôm nay!` : 'Bạn đã đạt mục tiêu XP ngày — học thêm để giữ Top Giải đấu!'}`;
        ctaText = `🚀 Học ngay (+30 XP)`;
        ctaAction = `launchPathNode('${weakest.nextNode.subKey}','${weakest.nextNode.unitId}','${weakest.nextNode.nodeId}',false)`;
      } else {
        title = 'Phong độ xuất sắc trên cả 5 môn!';
        desc = 'Thử sức ngay 1 đề Đánh giá năng lực V-ACT 120 câu hoặc đề Bộ GD&ĐT để giữ vững phong độ 9+.';
        ctaText = '📚 Mở Kho 699 Đề';
        ctaAction = `switchTab('bank')`;
      }
    }

    return `
      <div class="smart-coach-card">
        <div class="sc-left">
          <div class="sc-badge">${badge}</div>
          <div class="sc-title">${title}</div>
          <div class="sc-desc">${desc}</div>
        </div>
        <button class="duo-btn duo-btn-green duo-btn-sm sc-cta" onclick="${ctaAction}">${ctaText}</button>
      </div>`;
  }

  function renderRadarChartHtml() {
    const stats = computeSubjectScores();
    const cx = 170, cy = 148, R = 96;
    const N = stats.length;
    const angle = i => (-Math.PI / 2) + (i * 2 * Math.PI / N);
    const pt = (i, frac) => [cx + Math.cos(angle(i)) * R * frac, cy + Math.sin(angle(i)) * R * frac];

    // Background concentric pentagons (20%, 40%, 60%, 80%, 100%)
    const rings = [0.2, 0.4, 0.6, 0.8, 1.0].map(f => {
      const pts = stats.map((_, i) => pt(i, f).map(v => v.toFixed(1)).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="var(--border)" stroke-width="1.4" />`;
    }).join('');

    // Spokes
    const spokes = stats.map((_, i) => {
      const [x, y] = pt(i, 1);
      return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-width="1.3" />`;
    }).join('');

    // Data polygon (minimum visual radius 0.12 so empty chart still looks clean)
    const dataPts = stats.map((st, i) => pt(i, Math.max(0.12, st.mastery / 100)));
    const polyStr = dataPts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');

    const dots = dataPts.map((p, i) =>
      `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="5" fill="${stats[i].color}" stroke="#fff" stroke-width="2" />`
    ).join('');

    const labels = stats.map((st, i) => {
      const [x, y] = pt(i, 1.24);
      return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="11.5" font-weight="800" fill="var(--text-strong)">${st.label} (${st.mastery})</text>`;
    }).join('');

    const sorted = [...stats].sort((a, b) => b.mastery - a.mastery);
    const best = sorted[0];
    const weak = sorted[sorted.length - 1];

    return `
      <div class="radar-wrap">
        <svg viewBox="0 0 340 296" class="radar-svg" role="img" aria-label="Biểu đồ Radar năng lực 5 môn">
          ${rings}
          ${spokes}
          <polygon points="${polyStr}" fill="rgba(79, 70, 229, 0.22)" stroke="#4F46E5" stroke-width="3" stroke-linejoin="round" />
          ${dots}
          ${labels}
        </svg>
        <div class="radar-summary">
          <div class="radar-pill ok">💪 Mạnh nhất: <strong>${best.icon} ${best.label} (${best.mastery}/100)</strong></div>
          <div class="radar-pill warn">🎯 Cần kéo lên: <strong>${weak.icon} ${weak.label} (${weak.mastery}/100)</strong></div>
        </div>
      </div>`;
  }

  // ==================== FLOATING SCRATCHPAD (HANDWRITING CANVAS) ====================
  let padOpen = false;
  let padInited = false;
  let drawing = false;
  let tool = 'pen'; // 'pen' | 'eraser'
  let penColor = '#1F2937';
  let penSize = 3;
  let strokes = [];
  let currentStroke = null;
  let canvasEl = null;
  let ctx = null;

  function ensurePadDom() {
    if (padInited) return;
    padInited = true;
    const panel = document.createElement('div');
    panel.id = 'duoScratchpad';
    panel.className = 'scratchpad-panel hidden';
    panel.innerHTML = `
      <div class="sp-head">
        <strong>✏️ Bảng Nháp Vẽ Tay</strong>
        <div class="sp-tools">
          <button class="sp-dot active" data-spcol="#1F2937" style="background:#1F2937;" title="Mực đen"></button>
          <button class="sp-dot" data-spcol="#4F46E5" style="background:#4F46E5;" title="Mực xanh chàm"></button>
          <button class="sp-dot" data-spcol="#F43F5E" style="background:#F43F5E;" title="Mực đỏ"></button>
          <button class="sp-dot" data-spcol="#10B981" style="background:#10B981;" title="Mực ngọc lục"></button>
          <button class="duo-btn duo-btn-sm duo-btn-ghost" id="spBtnSize" title="Đổi nét bút">Nét: Mảnh</button>
          <button class="duo-btn duo-btn-sm duo-btn-ghost" id="spBtnEraser" title="Cục tẩy">🧹 Tẩy</button>
          <button class="duo-btn duo-btn-sm duo-btn-ghost" id="spBtnUndo" title="Hoàn tác">↩️</button>
          <button class="duo-btn duo-btn-sm duo-btn-ghost" id="spBtnClear" title="Xóa sạch">🗑️</button>
          <button class="duo-btn duo-btn-sm duo-btn-red" id="spBtnClose" title="Thu gọn bảng nháp">✕</button>
        </div>
      </div>
      <div class="sp-canvas-wrap">
        <canvas id="spCanvas"></canvas>
      </div>`;
    document.body.appendChild(panel);

    canvasEl = document.getElementById('spCanvas');
    ctx = canvasEl.getContext('2d');

    panel.querySelectorAll('.sp-dot').forEach(b => b.addEventListener('click', () => {
      tool = 'pen';
      penColor = b.dataset.spcol;
      panel.querySelectorAll('.sp-dot').forEach(x => x.classList.toggle('active', x === b));
      document.getElementById('spBtnEraser').classList.remove('duo-btn-blue');
    }));
    document.getElementById('spBtnSize').addEventListener('click', e => {
      penSize = penSize === 3 ? 6 : 3;
      e.currentTarget.textContent = penSize === 3 ? 'Nét: Mảnh' : 'Nét: Đậm';
    });
    document.getElementById('spBtnEraser').addEventListener('click', e => {
      tool = tool === 'eraser' ? 'pen' : 'eraser';
      e.currentTarget.classList.toggle('duo-btn-blue', tool === 'eraser');
    });
    document.getElementById('spBtnUndo').addEventListener('click', () => {
      strokes.pop();
      redrawPad();
    });
    document.getElementById('spBtnClear').addEventListener('click', () => {
      strokes = [];
      redrawPad();
    });
    document.getElementById('spBtnClose').addEventListener('click', () => toggleScratchpad(false));

    const getPos = e => {
      const r = canvasEl.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    canvasEl.addEventListener('pointerdown', e => {
      e.preventDefault();
      canvasEl.setPointerCapture(e.pointerId);
      drawing = true;
      const p = getPos(e);
      currentStroke = { tool, color: penColor, size: tool === 'eraser' ? 20 : penSize, pts: [p] };
      strokes.push(currentStroke);
      redrawPad();
    });
    canvasEl.addEventListener('pointermove', e => {
      if (!drawing || !currentStroke) return;
      e.preventDefault();
      currentStroke.pts.push(getPos(e));
      redrawPad();
    });
    const endDraw = () => { drawing = false; currentStroke = null; };
    canvasEl.addEventListener('pointerup', endDraw);
    canvasEl.addEventListener('pointercancel', endDraw);
    window.addEventListener('resize', () => { if (padOpen) resizePad(); });
  }

  function resizePad() {
    if (!canvasEl) return;
    const wrap = canvasEl.parentElement;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(280, wrap.clientWidth);
    const h = Math.max(220, wrap.clientHeight);
    canvasEl.width = Math.floor(w * dpr);
    canvasEl.height = Math.floor(h * dpr);
    canvasEl.style.width = `${w}px`;
    canvasEl.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    redrawPad();
  }

  function redrawPad() {
    if (!ctx || !canvasEl) return;
    const w = canvasEl.clientWidth || 300;
    const h = canvasEl.clientHeight || 220;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const st of strokes) {
      if (!st.pts.length) continue;
      ctx.beginPath();
      ctx.strokeStyle = st.tool === 'eraser' ? '#FFFFFF' : st.color;
      ctx.lineWidth = st.size;
      ctx.moveTo(st.pts[0].x, st.pts[0].y);
      for (let i = 1; i < st.pts.length; i++) ctx.lineTo(st.pts[i].x, st.pts[i].y);
      if (st.pts.length === 1) ctx.lineTo(st.pts[0].x + 0.1, st.pts[0].y + 0.1);
      ctx.stroke();
    }
  }

  function toggleScratchpad(forceState = null) {
    ensurePadDom();
    padOpen = forceState !== null ? !!forceState : !padOpen;
    const el = document.getElementById('duoScratchpad');
    el.classList.toggle('hidden', !padOpen);
    if (padOpen) {
      requestAnimationFrame(() => resizePad());
    }
    if (window.DuoSound) window.DuoSound.pop();
  }

  return {
    computeSubjectScores,
    renderSmartCoachHtml,
    renderRadarChartHtml,
    toggleScratchpad
  };
})();
