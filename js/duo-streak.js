// ==================== NEXA — STREAK SOCIETY (5 VIP TIERS) & MONTHLY STREAK CALENDAR ====================
window.DuoStreak = (function () {
  const TIERS = [
    { min: 1,   id: 'starter',  name: 'Ngọn Lửa Khởi Đầu',    icon: '🔥', color: '#FF9600', bg: 'linear-gradient(135deg,#FF9600,#F97316)', next: 7 },
    { min: 7,   id: 'platinum', name: 'Hội Chuỗi Bạch Kim',   icon: '💎', color: '#1CB0F6', bg: 'linear-gradient(135deg,#0EA5E9,#2563EB)', next: 30 },
    { min: 30,  id: 'legend',   name: 'Hội Chuỗi Huyền Thoại',icon: '⚡', color: '#CE82FF', bg: 'linear-gradient(135deg,#A855F7,#7C3AED)', next: 100 },
    { min: 100, id: 'royal',    name: 'Hội Chuỗi Hoàng Gia',  icon: '👑', color: '#FF4B4B', bg: 'linear-gradient(135deg,#EF4444,#B91C1C)', next: 365 },
    { min: 365, id: 'immortal', name: 'Thần Thánh 365 Ngày',  icon: '🌈', color: '#FFC800', bg: 'linear-gradient(135deg,#F59E0B,#EC4899,#6366F1)', next: null }
  ];

  const now0 = new Date();
  let viewYear = now0.getFullYear();
  let viewMonth = now0.getMonth(); // 0..11

  function getTier(streakDays) {
    const d = Math.max(1, Number(streakDays) || 1);
    let current = TIERS[0];
    for (const t of TIERS) {
      if (d >= t.min) current = t;
    }
    return current;
  }

  function getFrozenDays() {
    try {
      const s = window.DuoState ? window.DuoState.get() : {};
      return (s && s.frozenDays && typeof s.frozenDays === 'object') ? s.frozenDays : {};
    } catch {
      return {};
    }
  }

  function dateKey(y, m0, d) {
    return `${y}-${String(m0 + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  function todayKey() {
    const t = new Date();
    return dateKey(t.getFullYear(), t.getMonth(), t.getDate());
  }

  function renderCalendarCardHtml(containerId = 'd4cStreakCard') {
    const s = window.DuoState ? window.DuoState.get() : { weekLog: {}, freezes: 1 };
    const streak = window.Store ? window.Store.getStreak() : 1;
    const tier = getTier(streak);
    const weekLog = s.weekLog || {};
    const frozen = getFrozenDays();
    const tKey = todayKey();

    // Progress toward next VIP tier
    let progressHtml = '';
    if (tier.next) {
      const prevMin = tier.min === 1 ? 0 : tier.min;
      const pct = Math.min(100, Math.max(5, Math.round(((streak - prevMin) / (tier.next - prevMin)) * 100)));
      const rem = Math.max(0, tier.next - streak);
      const nextTier = TIERS.find(t => t.min === tier.next);
      progressHtml = `
        <div class="ss-prog-wrap">
          <div class="ss-prog-head">
            <span>Tiến độ lên <b>${nextTier.icon} ${nextTier.name} (${tier.next} ngày)</b></span>
            <span>còn <b>${rem} ngày</b></span>
          </div>
          <div class="ss-prog-track"><div class="ss-prog-fill" style="width:${pct}%;"></div></div>
        </div>`;
    } else {
      progressHtml = `<div class="ss-prog-wrap"><b>🏆 Bạn đã chạm đỉnh cao nhất của Hội Chuỗi VIP NEXA!</b></div>`;
    }

    // Build month calendar grid (Mon = 0 .. Sun = 6)
    const firstDay = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const startPad = (firstDay.getDay() + 6) % 7; // Monday first

    let activeDaysCount = 0;
    let frozenDaysCount = 0;
    let monthXp = 0;
    const cells = [];

    for (let i = 0; i < startPad; i++) {
      cells.push('<div class="sc-day empty"></div>');
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const k = dateKey(viewYear, viewMonth, d);
      const xp = Number(weekLog[k] || 0);
      const isActive = xp > 0;
      const isFrozen = !isActive && !!frozen[k];
      const isToday = k === tKey;

      if (isActive) { activeDaysCount++; monthXp += xp; }
      if (isFrozen) frozenDaysCount++;

      // Check adjacent days for continuous streak bar visual
      const prevK = d > 1 ? dateKey(viewYear, viewMonth, d - 1) : '';
      const nextK = d < daysInMonth ? dateKey(viewYear, viewMonth, d + 1) : '';
      const prevLit = prevK && (Number(weekLog[prevK] || 0) > 0 || !!frozen[prevK]);
      const nextLit = nextK && (Number(weekLog[nextK] || 0) > 0 || !!frozen[nextK]);

      const cls = [
        'sc-day',
        isActive ? 'active' : '',
        isFrozen ? 'frozen' : '',
        isToday ? 'today' : '',
        (isActive || isFrozen) && prevLit ? 'link-l' : '',
        (isActive || isFrozen) && nextLit ? 'link-r' : ''
      ].filter(Boolean).join(' ');

      const tip = isActive
        ? `${d}/${viewMonth + 1}/${viewYear}: Đã học (+${xp} XP)`
        : isFrozen
          ? `${d}/${viewMonth + 1}/${viewYear}: Đã dùng Đóng băng Streak 🧊`
          : `${d}/${viewMonth + 1}/${viewYear}: Chưa học`;

      cells.push(`<div class="${cls}" title="${tip}"><span>${isFrozen ? '🧊' : d}</span></div>`);
    }

    const monthLabel = `Tháng ${viewMonth + 1} / ${viewYear}`;

    return `
      <div class="duo-card streak-society-card" id="${containerId}">
        <div class="ss-banner" style="background:${tier.bg};">
          <div class="ss-banner-top">
            <div>
              <div class="ss-kicker">🔥 HỘI CHUỖI VIP • STREAK SOCIETY</div>
              <div class="ss-title">${tier.icon} ${tier.name}</div>
            </div>
            <div class="ss-big-num">
              <strong>${streak}</strong>
              <span>ngày</span>
            </div>
          </div>
          ${progressHtml}
          <div class="ss-tier-pills">
            ${TIERS.map(t => `<span class="ss-tpill ${streak >= t.min ? 'unlocked' : ''}" title="${t.name} (${t.min}+ ngày)">${t.icon} ${t.min}d</span>`).join('')}
          </div>
        </div>

        <div class="sc-header">
          <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="DuoStreak.shiftMonth(-1)">◀</button>
          <div class="sc-month-title">📅 ${monthLabel}</div>
          <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="DuoStreak.shiftMonth(1)">▶</button>
        </div>

        <div class="sc-summary-row">
          <div class="sc-sum-pill ok">🔥 <b>${activeDaysCount}</b> ngày học (+${monthXp} XP)</div>
          <div class="sc-sum-pill ice">🧊 Đóng băng: <b>${s.freezes || 0}</b> sẵn có${frozenDaysCount ? ` (${frozenDaysCount} đã dùng)` : ''}</div>
        </div>

        <div class="sc-weekdays">
          <span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span>CN</span>
        </div>
        <div class="sc-grid">
          ${cells.join('')}
        </div>

        <div class="sc-legend">
          <span><i class="sc-dot-l active"></i> Đã giữ chuỗi</span>
          <span><i class="sc-dot-l frozen"></i> Đóng băng Streak</span>
          <span><i class="sc-dot-l today"></i> Hôm nay</span>
          <button class="duo-side-link" style="margin-left:auto;" onclick="DuoStreak.closeModal();switchTab('shop');">🧊 Mua Đóng băng (200 🪙)</button>
        </div>
      </div>`;
  }

  function refreshDom() {
    const pCard = document.getElementById('d4cStreakCard');
    if (pCard) pCard.outerHTML = renderCalendarCardHtml('d4cStreakCard');
    const mCard = document.getElementById('d4cStreakModalCard');
    if (mCard) mCard.outerHTML = renderCalendarCardHtml('d4cStreakModalCard');
  }

  function shiftMonth(delta) {
    viewMonth += delta;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    else if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    if (window.DuoSound) window.DuoSound.pop();
    refreshDom();
  }

  function openModal() {
    let modal = document.getElementById('streakCalendarModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'streakCalendarModal';
      modal.className = 'modal-backdrop hidden';
      modal.innerHTML = `
        <div class="modal-box" style="max-width:540px;">
          <div class="modal-head">
            <h3 style="font-size:17px;font-weight:900;">🔥 Hội Chuỗi VIP &amp; Lịch Chuỗi</h3>
            <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="DuoStreak.closeModal()">Đóng</button>
          </div>
          <div class="modal-body" id="streakCalendarModalBody" style="padding:12px;"></div>
        </div>`;
      modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
      document.body.appendChild(modal);
    }
    const body = document.getElementById('streakCalendarModalBody');
    if (body) body.innerHTML = renderCalendarCardHtml('d4cStreakModalCard');
    modal.classList.remove('hidden');
    if (window.DuoSound) window.DuoSound.pop();
  }

  function closeModal() {
    const modal = document.getElementById('streakCalendarModal');
    if (modal) modal.classList.add('hidden');
  }

  function applyHudVipStyle() {
    const streak = window.Store ? window.Store.getStreak() : 1;
    const tier = getTier(streak);
    document.querySelectorAll('.hud-stat.streak').forEach(btn => {
      btn.style.color = tier.color;
      btn.title = `${tier.icon} ${tier.name} — Chuỗi ${streak} ngày (bấm xem Lịch chuỗi)`;
    });
  }

  return {
    getTier,
    renderCalendarCardHtml,
    shiftMonth,
    openModal,
    closeModal,
    applyHudVipStyle
  };
})();
