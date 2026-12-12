// ==================== D4C — GIANT UNHINGED OWL WIDGET (8 MOODS) & REMINDER NOTIFICATIONS ====================
window.DuoWidget = (function () {
  const NOTIF_KEY = 'd4c_notif_cfg';

  const MOODS = [
    {
      id: 'cool',
      tag: '😎 ĐÃ HỌC • NGẦU LÒI',
      theme: 'theme-cool',
      cta: '🚀 Học thêm giữ Top',
      quotes: [
        'Đỉnh nóc kịch trần! Hôm nay giữ Streak gọn ơ luôn bro!',
        'Học xong sớm thế này mới là dân chơi hệ 9+ chứ!',
        'Cú đeo kính râm ngồi chill chờ cậu lên Top 1 Giải đấu đây!',
        'Chuỗi ngày an toàn tuyệt đối! Làm thêm bài nữa cho bạn bè hết cửa đuổi!'
      ]
    },
    {
      id: 'king',
      tag: '👑 VUA STREAK • HUYỀN THOẠI',
      theme: 'theme-king',
      cta: '👑 Bảo vệ ngôi vương',
      quotes: [
        'Thần đồng lớp 12 đây rồi! Cả lớp nhìn chuỗi Streak mà nể!',
        'Vương miện này sinh ra là để dành cho cậu đấy!',
        'Cứ tốc độ cày này thì THPT QG với ĐGNL chỉ là chuyện nhỏ!',
        'Đừng để ai cướp mất ngôi đầu bảng D4C tuần này nhé!'
      ]
    },
    {
      id: 'morning',
      tag: '🌅 SÁNG SỚM • NẠP CAFFEINE',
      theme: 'theme-morning',
      cta: '☕ Khởi động 5 phút',
      quotes: [
        'Chào buổi sáng! Làm nhẹ 1 bài 5 phút cho não tỉnh táo hơn cả cà phê nào!',
        'Sáng nay học sớm 1 bài, cả ngày tha hồ đi chơi không lo mất Streak!',
        'Cú vừa pha xong ly cà phê, cậu vào làm 10 câu lý thuyết lấy hên đi!',
        'Người thành công thường học D4C trước 11 giờ trưa đấy!'
      ]
    },
    {
      id: 'sassy',
      tag: '😒 CHIỀU • CÀ KHỊA NHẸ',
      theme: 'theme-sassy',
      cta: '📱 Tắt TikTok học ngay',
      quotes: [
        'Lướt TikTok 2 tiếng rồi mà vẫn bảo "chưa có thời gian" mở D4C à?',
        'Cầm điện thoại bấm lia lịa mà né mỗi cái icon màu xanh lá là sao nhỉ?',
        'Bạn bè cậu vừa cày thêm 80 XP rồi kìa, định đứng nhìn thật à?',
        '5 phút học công thức nhanh hơn 1 trận game nhiều, vào làm lẹ đi!'
      ]
    },
    {
      id: 'melting',
      tag: '🫠 CHIỀU TỐI • TAN CHẢY MEME',
      theme: 'theme-melting',
      cta: '🧊 Cứu Cú khỏi tan chảy',
      quotes: [
        'Mình đang tan chảy thành vũng nước xanh lè vì chờ cậu vào học đây này... 🫠',
        'Nóng lòng chờ cậu ôn bài quá nên Cú sắp bốc hơi luôn rồi...',
        'Một bài 3 phút thôi là Cú đông cứng lại bình thường ngay, làm ơn đó!',
        'Cậu không vào học là mai chỉ còn lại vũng nước màu xanh trên màn hình thôi...'
      ]
    },
    {
      id: 'guilt',
      tag: '🥺 TỐI • TÂM LÝ CHIẾN',
      theme: 'theme-guilt',
      cta: '💔 Dỗ Cú bằng 1 bài học',
      quotes: [
        'Những thông báo này có vẻ không hiệu quả nữa rồi. Mình tạm dừng gửi nhé... 💔',
        'Không sao đâu, cậu cứ đi chơi đi... Cú ngồi một mình ôn công thức cũng quen rồi 🥺',
        'Chuỗi Streak mình với cậu xây bao ngày... cậu nỡ bỏ thật sao?',
        'Cú chỉ cần 3 phút của cậu thôi mà... khó đến thế sao? 🥺'
      ]
    },
    {
      id: 'panic',
      tag: '😰 KHUYA • SẮP CHÁY STREAK',
      theme: 'theme-panic',
      cta: '🔥 CỨU STREAK NGAY',
      quotes: [
        'CỨU TÔI!! Ngọn lửa Streak đang tắt dần rồi, đổ mồ hôi hột luôn nè!!',
        'Báo động đỏ! Chỉ còn vài tiếng nữa là chuỗi ngày cày cuốc bay màu!',
        'Đừng ngủ vội!! Làm 1 bài siêu tốc cứu cái Streak rồi ngủ cho ngon!',
        'Tim Cú đang đập 200 nhịp/phút rồi! Bấm nút xanh cứu lửa lẹ lên!!'
      ]
    },
    {
      id: 'rage',
      tag: '🔥 23H • TỐI HẬU THƯ',
      theme: 'theme-rage',
      cta: '🚨 HỌC NGAY KẺO TOANG',
      quotes: [
        'HỌC 5 PHÚT THÔI MÀ, ĐỪNG ĐỂ TAO PHẢI QUA TẬN NHÀ!!',
        'CÒN CHƯA HỌC HẢ?! Đồng hồ sắp điểm 00:00 rồi đó bạn hiền!!',
        'Bốc hỏa thật sự rồi nha! Bấm vào làm 10 câu công thức NGAY LẬP TỨC!!',
        'Nhớ lấy cái Streak của bạn! 1 bài thôi, không là Cú dỗi 1 tuần luôn!!'
      ]
    }
  ];

  const NOTIF_TITLES = [
    'Cú Xanh D4C nhắc nhẹ... 🔥',
    'CẢNH BÁO MẤT STREAK! 🚨',
    'Cú Xanh đang nhìn bạn đấy 😒',
    'Thông báo cuối cùng từ D4C... 💔',
    'Đừng để Cú phải qua tận nhà! 🔥'
  ];

  let previewIdx = null; // null = auto by time/streak; 0..7 = user previewing mood
  let quoteOffset = 0;
  let tickTimer = null;
  let notifInterval = null;
  let toastTimeout = null;

  function getNotifCfg() {
    try {
      const saved = JSON.parse(localStorage.getItem(NOTIF_KEY) || 'null');
      return Object.assign({ enabled: false, time: '20:30', lastSentDate: '' }, saved || {});
    } catch {
      return { enabled: false, time: '20:30', lastSentDate: '' };
    }
  }

  function saveNotifCfg(cfg) {
    localStorage.setItem(NOTIF_KEY, JSON.stringify(cfg));
  }

  function getAutoMoodIndex() {
    const s = window.DuoState ? window.DuoState.get() : { daily: { xp: 0 } };
    const streak = window.Store ? window.Store.getStreak() : 1;
    const studiedToday = (s.daily && s.daily.xp > 0);
    if (studiedToday) {
      return streak >= 7 ? 1 : 0; // king or cool
    }
    const h = new Date().getHours();
    const m = new Date().getMinutes();
    const hm = h * 60 + m;
    if (hm < 11 * 60 + 30) return 2;        // morning
    if (hm < 17 * 60) return 3;             // sassy
    if (hm < 19 * 60) return 4;             // melting
    if (hm < 21 * 60) return 5;             // guilt
    if (hm < 22 * 60 + 30) return 6;        // panic
    return 7;                                // rage
  }

  function getCurrentMoodObj() {
    const idx = previewIdx !== null ? previewIdx : getAutoMoodIndex();
    return { idx, mood: MOODS[idx] || MOODS[0] };
  }

  function formatCountdownToMidnight() {
    const now = new Date();
    const end = new Date(now);
    end.setHours(24, 0, 0, 0);
    const diff = Math.max(0, Math.floor((end - now) / 1000));
    const hh = String(Math.floor(diff / 3600)).padStart(2, '0');
    const mm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const ss = String(diff % 60).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  function renderWidgetHtml() {
    const s = window.DuoState ? window.DuoState.get() : { daily: { xp: 0 }, equippedAcc: [] };
    const streak = window.Store ? window.Store.getStreak() : 1;
    const studiedToday = !!(s.daily && s.daily.xp > 0);
    const { idx, mood } = getCurrentMoodObj();
    const quote = mood.quotes[(quoteOffset + new Date().getDate()) % mood.quotes.length];
    const cfg = getNotifCfg();
    const owlHtml = window.DuoMascot ? window.DuoMascot.render(mood.id, 134, s.equippedAcc) : '';
    const showTimer = !studiedToday || previewIdx >= 3;

    // Pick quick-launch action: Smart Coach's weakest next node or first lesson
    let launchCall = `DuoWidget.quickSaveStreak()`;

    return `
      <section class="d4c-owl-widget ${mood.theme}" id="d4cOwlWidget" aria-label="Widget Cú Xanh D4C">
        <div class="ow-top-row">
          <span class="ow-badge">${mood.tag}</span>
          <div class="ow-top-actions">
            <button class="ow-mini-btn" onclick="DuoWidget.cycleMood()" title="Xem thử cả 8 biểu cảm Cú Xanh cực bựa">🎭 Đổi mặt (${idx + 1}/8)</button>
            ${previewIdx !== null ? `<button class="ow-mini-btn" onclick="DuoWidget.resetAutoMood()" title="Quay về chế độ tự động theo giờ">↻ Tự động</button>` : ''}
          </div>
        </div>

        <div class="ow-main">
          <button class="ow-mascot-btn" onclick="DuoWidget.nextQuote()" title="Bấm vào Cú để nghe câu cà khịa khác!">
            ${owlHtml}
          </button>

          <div class="ow-right">
            <div class="ow-bubble" onclick="DuoWidget.nextQuote()" title="Bấm để đổi câu thoại">${quote}</div>

            <div class="ow-metrics">
              <div class="ow-streak-box">
                <span class="ow-fire">🔥</span>
                <strong>${streak}</strong>
                <small>ngày</small>
              </div>
              ${showTimer ? `
                <div class="ow-timer-box">
                  <small>HẾT HẠN STREAK TRONG</small>
                  <strong id="owCountdown">${formatCountdownToMidnight()}</strong>
                </div>` : `
                <div class="ow-timer-box ok">
                  <small>TRẠNG THÁI HÔM NAY</small>
                  <strong>✓ ĐÃ GIỮ STREAK (+${s.daily?.xp || 0} XP)</strong>
                </div>`}
            </div>

            <button class="duo-btn duo-btn-green ow-cta" onclick="${launchCall}">${mood.cta}</button>
          </div>
        </div>

        <div class="ow-notif-bar">
          <div class="ow-notif-left">
            <span class="ow-notif-ico">🔔</span>
            <div>
              <div class="ow-notif-title">Cú Xanh Nhắc Học Hàng Ngày</div>
              <div class="ow-notif-sub">${cfg.enabled ? `Đang bật • Nhắc lúc <b>${cfg.time}</b> nếu chưa học` : 'Bật để Cú Xanh đòi nợ đúng giờ mỗi tối'}</div>
            </div>
          </div>
          <div class="ow-notif-controls">
            <input type="time" class="ow-time-input" id="owNotifTime" value="${cfg.time}" onchange="DuoWidget.setRemindTime(this.value)" aria-label="Chọn giờ nhắc học" />
            <button class="duo-btn duo-btn-sm ${cfg.enabled ? 'duo-btn-green' : 'duo-btn-ghost'}" onclick="DuoWidget.toggleReminders()">
              ${cfg.enabled ? '✓ Đang bật' : 'Bật nhắc'}
            </button>
            <button class="duo-btn duo-btn-sm duo-btn-gold" onclick="DuoWidget.sendTestNotification()" title="Bắn thử thông báo Cú Xanh ngay!">🔔 Test thử</button>
          </div>
        </div>
      </section>`;
  }

  function refreshWidgetDom() {
    const el = document.getElementById('d4cOwlWidget');
    if (!el) return;
    el.outerHTML = renderWidgetHtml();
  }

  function cycleMood() {
    if (previewIdx === null) previewIdx = (getAutoMoodIndex() + 1) % MOODS.length;
    else previewIdx = (previewIdx + 1) % MOODS.length;
    quoteOffset = 0;
    if (window.DuoSound) window.DuoSound.pop();
    refreshWidgetDom();
  }

  function resetAutoMood() {
    previewIdx = null;
    quoteOffset = 0;
    if (window.DuoSound) window.DuoSound.pop();
    refreshWidgetDom();
  }

  function nextQuote() {
    quoteOffset++;
    if (window.DuoSound) window.DuoSound.pop();
    refreshWidgetDom();
  }

  function quickSaveStreak() {
    if (window.DuoCoach) {
      const stats = window.DuoCoach.computeSubjectScores();
      const sorted = [...stats].sort((a, b) => a.mastery - b.mastery);
      const target = sorted.find(x => x.nextNode) || sorted[0];
      if (target && target.nextNode && window.launchPathNode) {
        window.launchPathNode(target.nextNode.subKey, target.nextNode.unitId, target.nextNode.nodeId, false);
        return;
      }
    }
    const firstBtn = document.querySelector('#viewLearn .path-node.current, #viewLearn .path-node.open');
    if (firstBtn) firstBtn.click();
  }

  // ==================== NOTIFICATION ENGINE (NATIVE OS + IN-APP DUOLINGO BANNER) ====================
  function showInAppPushBanner(title, body, moodId = 'rage') {
    let banner = document.getElementById('d4cPushBanner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'd4cPushBanner';
      banner.className = 'd4c-push-banner';
      document.body.appendChild(banner);
    }
    const owlMini = window.DuoMascot ? window.DuoMascot.render(moodId, 46, []) : '🦉';
    banner.innerHTML = `
      <div class="dpb-ico">${owlMini}</div>
      <div class="dpb-body">
        <div class="dpb-head"><strong>${title}</strong><span>vừa xong • D4C</span></div>
        <div class="dpb-text">${body}</div>
      </div>
      <button class="duo-btn duo-btn-green duo-btn-sm" onclick="DuoWidget.dismissBanner();DuoWidget.quickSaveStreak();">Học ngay</button>
      <button class="dpb-close" onclick="DuoWidget.dismissBanner()" aria-label="Đóng">✕</button>`;

    requestAnimationFrame(() => banner.classList.add('show'));
    if (window.DuoSound) window.DuoSound.pop();
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => dismissBanner(), 7500);
  }

  function dismissBanner() {
    const banner = document.getElementById('d4cPushBanner');
    if (banner) banner.classList.remove('show');
  }

  async function fireNotification(title, body, moodId = 'rage') {
    // 1. Always show the iconic Duolingo slide-down banner inside D4C
    showInAppPushBanner(title, body, moodId);

    // 2. Also fire real OS/Browser Notification if permitted
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
        const opts = {
          body,
          icon: './assets/icon-192.png',
          badge: './assets/icon-192.png',
          tag: 'd4c-streak-reminder',
          renotify: true
        };
        if (reg && reg.showNotification) {
          await reg.showNotification(title, opts);
        } else {
          new Notification(title, opts);
        }
      } catch {}
    }
  }

  async function toggleReminders() {
    const cfg = getNotifCfg();
    if (!cfg.enabled) {
      if ('Notification' in window && Notification.permission === 'default') {
        try { await Notification.requestPermission(); } catch {}
      }
      cfg.enabled = true;
      saveNotifCfg(cfg);
      if (window.DuoSound) window.DuoSound.correct();
      if (window.showToast) window.showToast(`🔔 Đã bật Cú Xanh nhắc học mỗi ngày lúc ${cfg.time}!`);
    } else {
      cfg.enabled = false;
      saveNotifCfg(cfg);
      if (window.DuoSound) window.DuoSound.pop();
      if (window.showToast) window.showToast('🔕 Đã tạm tắt nhắc học hàng ngày.');
    }
    refreshWidgetDom();
  }

  function setRemindTime(val) {
    if (!val) return;
    const cfg = getNotifCfg();
    cfg.time = val;
    saveNotifCfg(cfg);
    refreshWidgetDom();
    if (window.showToast) window.showToast(`⏰ Đã đặt giờ Cú Xanh đòi nợ: ${val}`);
  }

  async function sendTestNotification() {
    if ('Notification' in window && Notification.permission === 'default') {
      try { await Notification.requestPermission(); } catch {}
    }
    const { mood } = getCurrentMoodObj();
    const title = NOTIF_TITLES[Math.floor(Math.random() * NOTIF_TITLES.length)];
    const pool = [...MOODS[3].quotes, ...MOODS[4].quotes, ...MOODS[5].quotes, ...MOODS[6].quotes, ...MOODS[7].quotes];
    const body = pool[Math.floor(Math.random() * pool.length)];
    await fireNotification(title, body, mood.id === 'cool' || mood.id === 'king' ? 'rage' : mood.id);
  }

  function startSchedulers() {
    if (!tickTimer) {
      tickTimer = setInterval(() => {
        const el = document.getElementById('owCountdown');
        if (el) el.textContent = formatCountdownToMidnight();
      }, 1000);
    }
    if (!notifInterval) {
      notifInterval = setInterval(() => {
        const cfg = getNotifCfg();
        if (!cfg.enabled) return;
        const today = new Date().toISOString().slice(0, 10);
        if (cfg.lastSentDate === today) return;
        const s = window.DuoState ? window.DuoState.get() : { daily: { xp: 0 } };
        if (s.daily && s.daily.xp > 0) return;

        const now = new Date();
        const [rh, rm] = (cfg.time || '20:30').split(':').map(Number);
        if (now.getHours() * 60 + now.getMinutes() >= (rh * 60 + rm)) {
          cfg.lastSentDate = today;
          saveNotifCfg(cfg);
          const { mood } = getCurrentMoodObj();
          const title = NOTIF_TITLES[Math.floor(Math.random() * NOTIF_TITLES.length)];
          const body = mood.quotes[Math.floor(Math.random() * mood.quotes.length)];
          fireNotification(title, body, mood.id);
        }
      }, 30000);
    }
  }

  startSchedulers();

  return {
    renderWidgetHtml,
    cycleMood,
    resetAutoMood,
    nextQuote,
    quickSaveStreak,
    toggleReminders,
    setRemindTime,
    sendTestNotification,
    dismissBanner
  };
})();
