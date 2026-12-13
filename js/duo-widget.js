// ==================== NEXA — CYBER-INDIGO BUFFALO WIDGET (8 MOODS), 3-PHASE STREAK-SAVER & REAL EXTERNAL WEB PUSH ====================
window.DuoWidget = (function () {
  const NOTIF_KEY = 'd4c_notif_cfg';
  const API_BASE = 'https://onthi12-api.phong-xac-suat-online.workers.dev';
  const FALLBACK_VAPID_PUB = 'BNTwgd27Kg8cyBiOxqae9mkemC_BIxePnFm2IAUxd26OXD7NfYvIVAftChX5tn4VXO3ryiyOwN-46JZ7a_7v7BU';

  const MOODS = [
    {
      id: 'cool',
      tag: '😎 ĐÃ HỌC • NGẦU LÒI',
      theme: 'theme-cool',
      quotes: [
        'Đỉnh nóc kịch trần! Hôm nay giữ Streak gọn ơ luôn bro!',
        'Học xong sớm thế này mới là dân chơi hệ 9+ chứ!',
        'Trâu đeo kính râm ngồi chill chờ cậu lên Top 1 Giải đấu đây!',
        'Chuỗi ngày an toàn tuyệt đối! Làm thêm bài nữa cho bạn bè hết cửa đuổi!'
      ]
    },
    {
      id: 'king',
      tag: '👑 VUA STREAK • HUYỀN THOẠI',
      theme: 'theme-king',
      quotes: [
        'Thần đồng lớp 12 đây rồi! Cả lớp nhìn chuỗi Streak mà nể!',
        'Vương miện này sinh ra là để dành cho cậu đấy!',
        'Cứ tốc độ cày này thì THPT QG với ĐGNL chỉ là chuyện nhỏ!',
        'Đừng để ai cướp mất ngôi đầu bảng NEXA tuần này nhé!'
      ]
    },
    {
      id: 'morning',
      tag: '🌅 SÁNG SỚM • NẠP CAFFEINE',
      theme: 'theme-morning',
      quotes: [
        'Chào buổi sáng! Làm nhẹ 10 câu Anh hoặc Lý giữ chuỗi cho tỉnh táo nào!',
        'Sáng nay giữ chuỗi sớm, cả ngày tha hồ đi chơi không sợ Trâu đòi nợ!',
        'Trâu vừa pha xong ly cà phê, cậu vào làm 10 câu lý thuyết lấy hên đi!',
        'Người thành công thường giữ chuỗi NEXA trước 11 giờ trưa đấy!'
      ]
    },
    {
      id: 'sassy',
      tag: '😒 CHIỀU • CÀ KHỊA NHẸ',
      theme: 'theme-sassy',
      quotes: [
        'Lướt TikTok 2 tiếng rồi mà vẫn bảo "chưa có thời gian" mở NEXA à?',
        'Cầm điện thoại bấm lia lịa mà né mỗi chú Trâu Chàm Ánh Kim là sao nhỉ?',
        'Bạn bè cậu vừa cày thêm 80 XP rồi kìa, định đứng nhìn thật à?',
        '3 phút làm 10 câu Anh/Lý nhanh hơn 1 trận game nhiều, vào làm lẹ đi!'
      ]
    },
    {
      id: 'melting',
      tag: '🫠 CHIỀU TỐI • TAN CHẢY MEME',
      theme: 'theme-melting',
      quotes: [
        'Mình đang tan chảy thành vũng chàm ánh kim vì chờ cậu vào giữ chuỗi đây này... 🫠',
        'Nóng lòng chờ cậu ôn bài quá nên Trâu sắp bốc hơi luôn rồi...',
        'Một bài 10 câu thôi là Trâu đông cứng lại bình thường ngay, làm ơn đó!',
        'Cậu không vào học là mai chỉ còn lại vũng nước màu xanh chàm trên màn hình thôi...'
      ]
    },
    {
      id: 'guilt',
      tag: '🥺 TỐI • TÂM LÝ CHIẾN',
      theme: 'theme-guilt',
      quotes: [
        'Những thông báo này có vẻ không hiệu quả nữa rồi. Mình tạm dừng gửi nhé... 💔',
        'Không sao đâu, cậu cứ đi chơi đi... Trâu ngồi một mình gặm công thức cũng quen rồi 🥺',
        'Chuỗi Streak mình với cậu cày bao ngày... cậu nỡ bỏ thật sao?',
        'Trâu chỉ cần 3 phút của cậu thôi mà... khó đến thế sao? 🥺'
      ]
    },
    {
      id: 'panic',
      tag: '😰 KHUYA • SẮP CHÁY STREAK',
      theme: 'theme-panic',
      quotes: [
        'CỨU TÔI!! Ngọn lửa Streak đang tắt dần rồi, đổ mồ hôi hột luôn nè!!',
        'Báo động đỏ! Chỉ còn vài tiếng nữa là chuỗi ngày cày cuốc bay màu!',
        'Đừng ngủ vội!! Làm 10 câu Anh/Lý cứu cái Streak rồi ngủ cho ngon!',
        'Tim Trâu đang đập 200 nhịp/phút rồi! Bấm nút giữ chuỗi lẹ lên!!'
      ]
    },
    {
      id: 'rage',
      tag: '🔥 23H • TỐI HẬU THƯ',
      theme: 'theme-rage',
      quotes: [
        'HỌC 3 PHÚT THÔI MÀ, ĐỪNG ĐỂ TRÂU PHÌ KHÓI QUA TẬN NHÀ HÚC!!',
        'CÒN CHƯA CÀY HẢ?! Đồng hồ sắp điểm 00:00 rồi đó bạn hiền!!',
        'Phì khói mũi thật sự rồi nha! Bấm vào làm 10 câu Anh/Lý NGAY LẬP TỨC!!',
        'Nhớ lấy cái Streak của bạn! 1 bài thôi, không là Trâu dỗi 1 tuần luôn!!'
      ]
    }
  ];

  const NOTIF_TITLES = [
    'Trâu Chàm NEXA nhắc nhẹ... 🐃🔥',
    'CẢNH BÁO MẤT STREAK! 🚨',
    'Trâu Chàm đang lườm bạn đấy 😒',
    'Thông báo cuối cùng từ Trâu NEXA... 💔',
    'Đừng để Trâu phì khói qua tận nhà! 🐃🔥'
  ];

  let previewIdx = null;
  let quoteOffset = 0;
  let tickTimer = null;
  let toastTimeout = null;

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getNotifCfg() {
    try {
      const saved = JSON.parse(localStorage.getItem(NOTIF_KEY) || 'null');
      return Object.assign({ enabled: false, time: '20:30', pushEndpoint: '', pushActive: false }, saved || {});
    } catch {
      return { enabled: false, time: '20:30', pushEndpoint: '', pushActive: false };
    }
  }

  function saveNotifCfg(cfg) {
    localStorage.setItem(NOTIF_KEY, JSON.stringify(cfg));
  }

  // ==================== 3-PHASE SEMESTER SCHEDULE FOR STREAK-SAVER ====================
  // < 2027-01-15: Học kì 1 (Tiếng Anh HK1 & Lý thuyết Vật lí HK1)
  // 2027-01-15 .. 2027-03-14: Học kì 1 + 2 (Tiếng Anh & Lý thuyết Vật lí HK1 + HK2)
  // >= 2027-03-15: Cả năm học (Tổng ôn Tiếng Anh & Lý thuyết Vật lí cả năm gồm cả TN + Đúng/Sai)
  function getSemesterPhase(now = new Date()) {
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const ymd = y * 10000 + m * 100 + d;

    if (ymd < 20270115) {
      return {
        id: 'hk1',
        short: 'Học kì 1',
        label: 'Học kì 1 (Anh HK1 • Lý thuyết Vật lí HK1)',
        nextHint: 'Tự mở HK1+HK2 từ 15/01/2027'
      };
    }
    if (ymd < 20270315) {
      return {
        id: 'hk12',
        short: 'HK1 + HK2',
        label: 'HK1 + HK2 (Anh & Lý thuyết Vật lí cả 2 kì)',
        nextHint: 'Tự mở Tổng ôn Cả năm từ 15/03/2027'
      };
    }
    return {
      id: 'full',
      short: 'Cả năm học',
      label: 'Cả năm học (Tổng ôn Anh & Lý thuyết Vật lí + Đ/S)',
      nextHint: 'Chế độ tổng ôn cả năm đang bật'
    };
  }

  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function collectStreakPools(phaseId) {
    const physBank = window.PHYSICS_THEORY_BANK || [];
    const engBank = window.ENGLISH_VOCAB_BANK || [];
    const minedPhys = (window.MINED_THEORY_BANK && window.MINED_THEORY_BANK.physics) || { mcq: [], tf: [] };
    const minedEng = (window.MINED_THEORY_BANK && window.MINED_THEORY_BANK.english) || { mcq: [], tf: [] };

    let physMcq = [];
    let physTf = [];
    let engMcq = [];
    let engTf = [];

    if (phaseId === 'hk1') {
      // Vật lí HK1: Chương 1 (Vật lí nhiệt) + Chương 2 (Khí lí tưởng)
      physMcq = [
        ...(physBank[0]?.mcq || []),
        ...(physBank[1]?.mcq || []),
        ...minedPhys.mcq.filter(q => q.chapter === 'p_c1' || q.chapter === 'p_c2')
      ];
      physTf = [...(physBank[0]?.tf || []), ...(physBank[1]?.tf || [])];

      // Tiếng Anh HK1: Unit 1-5 + nửa đầu Ngữ pháp cốt lõi
      const u2Mcq = engBank[1]?.mcq || [];
      const gramMcq = engBank[3]?.mcq || [];
      engMcq = [
        ...(engBank[0]?.mcq || []),
        ...u2Mcq.slice(0, Math.ceil(u2Mcq.length / 2)),
        ...gramMcq.slice(0, Math.ceil(gramMcq.length / 2)),
        ...minedEng.mcq.filter(q => q.chapter === engBank[0]?.id || q.chapter === engBank[1]?.id)
      ];
      engTf = [...(engBank[0]?.tf || []), ...(engBank[1]?.tf || []).slice(0, 1)];
    } else {
      // HK1 + HK2 và Cả năm học: toàn bộ 4 chương Lý thuyết Vật lí & toàn bộ Tiếng Anh 12
      physMcq = [...physBank.flatMap(c => c.mcq || []), ...minedPhys.mcq];
      physTf = [...physBank.flatMap(c => c.tf || []), ...minedPhys.tf];
      engMcq = [...engBank.flatMap(u => u.mcq || []), ...minedEng.mcq];
      engTf = [...engBank.flatMap(u => u.tf || []), ...minedEng.tf];
    }

    return {
      physMcq: physMcq.map((q, i) => ({ ...q, qType: 'mcq', uid: `ss_p_${i}_${q.id || i}` })),
      physTf: physTf.map((q, i) => ({ ...q, qType: 'tf', uid: `ss_ptf_${i}_${q.id || i}` })),
      engMcq: engMcq.map((q, i) => ({ ...q, qType: 'mcq', uid: `ss_e_${i}_${q.id || i}` })),
      engTf: engTf.map((q, i) => ({ ...q, qType: 'tf', uid: `ss_etf_${i}_${q.id || i}` }))
    };
  }

  function startStreakSaver(mode = 'mix') {
    const phase = getSemesterPhase();
    const pools = collectStreakPools(phase.id);
    let picked = [];
    let label = '';
    let subName = 'Giữ chuỗi NEXA';

    const includeTf = phase.id === 'full'; // Từ 15/03/2027: tổng ôn cả năm gồm 8 TN + 2 Đ/S!

    if (mode === 'physics') {
      label = `⚡ Lý thuyết Vật lí — ${phase.short}`;
      subName = 'Vật lí 12';
      if (includeTf && pools.physTf.length >= 2) {
        picked = [...shuffleArr(pools.physMcq).slice(0, 8), ...shuffleArr(pools.physTf).slice(0, 2)];
      } else {
        picked = shuffleArr(pools.physMcq).slice(0, 10);
      }
    } else if (mode === 'english') {
      label = `🇬🇧 Tiếng Anh — ${phase.short}`;
      subName = 'Tiếng Anh 12';
      if (includeTf && pools.engTf.length >= 2) {
        picked = [...shuffleArr(pools.engMcq).slice(0, 8), ...shuffleArr(pools.engTf).slice(0, 2)];
      } else {
        picked = shuffleArr(pools.engMcq).slice(0, 10);
      }
    } else {
      label = `🎲 Trộn Anh + Lý — ${phase.short}`;
      subName = 'Tiếng Anh & Vật lí';
      if (includeTf && pools.physTf.length >= 1 && pools.engTf.length >= 1) {
        picked = shuffleArr([
          ...shuffleArr(pools.physMcq).slice(0, 4),
          ...shuffleArr(pools.engMcq).slice(0, 4),
          ...shuffleArr(pools.physTf).slice(0, 1),
          ...shuffleArr(pools.engTf).slice(0, 1)
        ]);
      } else {
        picked = shuffleArr([
          ...shuffleArr(pools.physMcq).slice(0, 5),
          ...shuffleArr(pools.engMcq).slice(0, 5)
        ]);
      }
    }

    if (!picked.length) {
      if (window.showToast) window.showToast('Không tìm thấy câu hỏi giữ chuỗi!');
      return;
    }

    if (window.DuoSound) window.DuoSound.pop();
    if (window.startDuoLesson) {
      window.startDuoLesson({
        nodeId: null,
        title: `Kiểm tra giữ chuỗi: ${label}`,
        kicker: `🔥 GIỮ CHUỖI STREAK • ${phase.short.toUpperCase()}`,
        baseXp: 35,
        isHeartPractice: false,
        isMistakeDrill: false,
        isLegendary: false,
        subjectName: subName,
        pages: null,
        questions: picked
      });
    }
  }

  // ==================== MOOD & WIDGET RENDERING ====================
  function getAutoMoodIndex() {
    const s = window.DuoState ? window.DuoState.get() : { daily: { xp: 0 } };
    const streak = window.Store ? window.Store.getStreak() : 1;
    const studiedToday = (s.daily && s.daily.xp > 0);
    if (studiedToday) return streak >= 7 ? 1 : 0;
    const now = new Date();
    const hm = now.getHours() * 60 + now.getMinutes();
    if (hm < 11 * 60 + 30) return 2;
    if (hm < 17 * 60) return 3;
    if (hm < 19 * 60) return 4;
    if (hm < 21 * 60) return 5;
    if (hm < 22 * 60 + 30) return 6;
    return 7;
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

  function syncIconAndBadge() {
    const s = window.DuoState ? window.DuoState.get() : { daily: { xp: 0 } };
    const studiedToday = !!(s.daily && s.daily.xp > 0);
    const { mood } = getCurrentMoodObj();

    // 1. Update Home Screen PWA App Badge (red dot '1' when not studied today)
    if (typeof navigator !== 'undefined') {
      if (studiedToday && navigator.clearAppBadge) {
        navigator.clearAppBadge().catch(() => {});
      } else if (!studiedToday && navigator.setAppBadge) {
        navigator.setAppBadge(1).catch(() => {});
      }
    }

    // 2. Update live browser tab Favicon to match current buffalo mood
    if (typeof document !== 'undefined' && window.DuoMascot) {
      const bgMap = {
        cool: '#4F46E5', king: '#F59E0B', morning: '#0EA5E9', sassy: '#7C3AED',
        melting: '#10B981', guilt: '#334155', panic: '#EA580C', rage: '#E11D48'
      };
      const bg = bgMap[mood.id] || '#4F46E5';
      const innerSvg = window.DuoMascot.render(mood.id, 64, [])
        .replace(/<svg[^>]*>/, '')
        .replace(/<\/svg>\s*$/, '');
      const fullSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="28" fill="${bg}"/>${innerSvg}</svg>`;
      let link = document.getElementById('dynamicFavicon') || document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.id = 'dynamicFavicon';
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.type = 'image/svg+xml';
      link.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(fullSvg);
    }
  }

  function renderNotifSettingsHtml() {
    const cfg = getNotifCfg();
    const pushStatusText = cfg.enabled
      ? (cfg.pushActive
          ? `✅ Đang đẩy ra ngoài màn hình khóa • 3 nấc: <b>16:00 → ${cfg.time} → 22:45</b> (tự im khi đã học)`
          : `Đang bật nhắc lúc <b>${cfg.time}</b> (bấm "Bật Push ngoài" để nhận khi tắt app)`)
      : 'Bật để nhận <b>Thông báo đẩy ra màn hình khóa</b> 3 nấc (16:00 → 20:30 → 22:45) kể cả khi tắt App!';

    return `
      <div id="profileNotifSettings" style="padding:12px 14px;border-radius:14px;background:var(--surface-soft);border:2px solid var(--border);display:grid;gap:10px;">
        <div style="display:flex;align-items:flex-start;gap:10px;">
          <span style="font-size:20px;line-height:1.2;">🔔</span>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:900;font-size:14px;color:var(--text-strong);">Thông Báo Đẩy Ngoài Màn Hình (3 Nấc Cực Bựa)</div>
            <div style="font-size:12.5px;color:var(--text-muted);font-weight:600;margin-top:2px;line-height:1.45;">${pushStatusText}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <label style="font-size:12.5px;font-weight:800;color:var(--text-muted);">Giờ nấc 2:</label>
          <input type="time" class="filter-select" style="padding:6px 10px;width:auto;" id="owNotifTime" value="${cfg.time}" onchange="DuoWidget.setRemindTime(this.value)" aria-label="Chọn giờ nấc 2" />
          <button class="duo-btn duo-btn-sm ${cfg.enabled && cfg.pushActive ? 'duo-btn-green' : 'duo-btn-blue'}" onclick="DuoWidget.toggleReminders()">
            ${cfg.enabled && cfg.pushActive ? '✓ Đang đẩy Push' : '🔔 Bật Push ngoài'}
          </button>
          <button class="duo-btn duo-btn-sm duo-btn-gold" onclick="DuoWidget.sendTestNotification()">🚀 Test đẩy ra ngoài</button>
        </div>
      </div>`;
  }

  function renderWidgetHtml() {
    const s = window.DuoState ? window.DuoState.get() : { daily: { xp: 0 }, equippedAcc: [] };
    const streak = window.Store ? window.Store.getStreak() : 1;
    const studiedToday = !!(s.daily && s.daily.xp > 0);
    const { idx, mood } = getCurrentMoodObj();
    const quote = mood.quotes[(quoteOffset + new Date().getDate()) % mood.quotes.length];
    const phase = getSemesterPhase();
    const mascotHtml = window.DuoMascot ? window.DuoMascot.render(mood.id, 134, s.equippedAcc) : '';
    const showTimer = !studiedToday || previewIdx >= 3;

    // Keep dynamic favicon & PWA badge synced with current buffalo mood
    setTimeout(syncIconAndBadge, 0);

    return `
      <section class="d4c-owl-widget ${mood.theme}" id="d4cOwlWidget" aria-label="Widget Trâu Chàm NEXA">
        <div class="ow-top-row">
          <span class="ow-badge">${mood.tag}</span>
          <div class="ow-top-actions">
            <button class="ow-mini-btn" onclick="DuoWidget.cycleMood()" title="Xem thử cả 8 biểu cảm Trâu Chàm cực bựa">🎭 Đổi mặt (${idx + 1}/8)</button>
            ${previewIdx !== null ? `<button class="ow-mini-btn" onclick="DuoWidget.resetAutoMood()" title="Quay về chế độ tự động theo giờ">↻ Tự động</button>` : ''}
            <button class="ow-mini-btn" onclick="switchTab('profile')" title="Cài đặt Thông báo & Giao diện trong Hồ sơ">⚙️</button>
          </div>
        </div>

        <div class="ow-main">
          <button class="ow-mascot-btn" onclick="DuoWidget.nextQuote()" title="Bấm vào Trâu Chàm để nghe câu cà khịa khác!">
            ${mascotHtml}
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

            <div class="ow-phase-pill">
              📅 <strong>Giữ chuỗi:</strong> ${phase.label} <span style="opacity:.82;">• ${phase.nextHint}</span>
            </div>

            <div class="ow-streak-picks">
              <button class="duo-btn duo-btn-green duo-btn-sm ow-pick-btn" onclick="DuoWidget.startStreakSaver('physics')">⚡ Lý thuyết Lý (10c)</button>
              <button class="duo-btn duo-btn-blue duo-btn-sm ow-pick-btn" onclick="DuoWidget.startStreakSaver('english')">🇬🇧 Tiếng Anh (10c)</button>
              <button class="duo-btn duo-btn-gold duo-btn-sm ow-pick-btn" onclick="DuoWidget.startStreakSaver('mix')">🎲 Trộn cả 2 (10c)</button>
            </div>
          </div>
        </div>
      </section>`;
  }

  function refreshWidgetDom() {
    const el = document.getElementById('d4cOwlWidget');
    if (el) el.outerHTML = renderWidgetHtml();
    const profNotif = document.getElementById('profileNotifSettings');
    if (profNotif) profNotif.outerHTML = renderNotifSettingsHtml();
    syncIconAndBadge();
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
    startStreakSaver('mix');
  }

  // ==================== REAL EXTERNAL WEB PUSH (VAPID + CLOUDFLARE WORKER) ====================
  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const rawData = atob(base64);
    const out = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) out[i] = rawData.charCodeAt(i);
    return out;
  }

  async function subscribeExternalPush(remindTime) {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      return { ok: false, reason: 'no_push_api' };
    }
    if (!('Notification' in window)) {
      return { ok: false, reason: 'no_notif_api' };
    }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      return { ok: false, reason: 'denied' };
    }

    const reg = await navigator.serviceWorker.ready;
    let vapidPub = FALLBACK_VAPID_PUB;
    try {
      const r = await fetch(`${API_BASE}/api/push/vapid`);
      const j = await r.json();
      if (j && j.publicKey) vapidPub = j.publicKey;
    } catch {}

    let sub = null;
    try {
      sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPub)
        });
      }
    } catch (err) {
      return { ok: false, reason: err && err.name ? err.name : 'push_unavailable' };
    }

    const s = window.DuoState ? window.DuoState.get() : { daily: { xp: 0 }, displayName: '' };
    const studiedDate = (s.daily && s.daily.xp > 0) ? todayStr() : '';
    const subJson = sub.toJSON();
    const headers = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('ont12_cloud_token') || '';
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const resp = await fetch(`${API_BASE}/api/push/subscribe`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        subscription: subJson,
        remindTime: remindTime || '20:30',
        tzOffset: -new Date().getTimezoneOffset(),
        lastStudiedDate: studiedDate,
        displayName: s.displayName || ''
      })
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data.ok) {
      return { ok: false, reason: data.error || 'server_err' };
    }
    return { ok: true, endpoint: subJson.endpoint };
  }

  function showInAppPushBanner(title, body, moodId = 'rage') {
    let banner = document.getElementById('d4cPushBanner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'd4cPushBanner';
      banner.className = 'd4c-push-banner';
      document.body.appendChild(banner);
    }
    const mascotMini = window.DuoMascot ? window.DuoMascot.render(moodId, 46, []) : '🐃';
    banner.innerHTML = `
      <div class="dpb-ico">${mascotMini}</div>
      <div class="dpb-body">
        <div class="dpb-head"><strong>${title}</strong><span>vừa xong • NEXA</span></div>
        <div class="dpb-text">${body}</div>
      </div>
      <button class="duo-btn duo-btn-green duo-btn-sm" onclick="DuoWidget.dismissBanner();DuoWidget.startStreakSaver('mix');">Giữ chuỗi</button>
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

  async function toggleReminders() {
    const cfg = getNotifCfg();
    if (!cfg.enabled || !cfg.pushActive) {
      if (window.showToast) window.showToast('⏳ Đang kích hoạt Thông báo đẩy ngoài màn hình...');
      const res = await subscribeExternalPush(cfg.time);
      if (res.ok) {
        cfg.enabled = true;
        cfg.pushActive = true;
        cfg.pushEndpoint = res.endpoint;
        saveNotifCfg(cfg);
        if (window.DuoSound) window.DuoSound.correct();
        if (window.showToast) window.showToast(`🔔 Đã bật Thông báo ngoài màn hình (16:00 → ${cfg.time} → 22:45)!`);
      } else if (res.reason === 'denied') {
        if (window.showToast) window.showToast('⚠️ Bạn đã chặn quyền Thông báo! Hãy bật lại trong Cài đặt trình duyệt.');
      } else if (res.reason === 'no_push_api' || res.reason === 'no_notif_api') {
        cfg.enabled = true;
        cfg.pushActive = false;
        saveNotifCfg(cfg);
        if (window.showToast) window.showToast('📱 Trên iPhone, hãy bấm "📲 Cài App" ra màn hình chính trước để nhận thông báo ngoài màn hình khóa!');
      } else {
        if (window.showToast) window.showToast(`⚠️ Chưa kết nối được Push: ${res.reason}`);
      }
    } else {
      cfg.enabled = false;
      cfg.pushActive = false;
      saveNotifCfg(cfg);
      if (cfg.pushEndpoint) {
        fetch(`${API_BASE}/api/push/unsubscribe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: cfg.pushEndpoint })
        }).catch(() => {});
      }
      if (window.DuoSound) window.DuoSound.pop();
      if (window.showToast) window.showToast('🔕 Đã tắt thông báo đẩy ngoài màn hình.');
    }
    refreshWidgetDom();
  }

  async function setRemindTime(val) {
    if (!val) return;
    const cfg = getNotifCfg();
    cfg.time = val;
    saveNotifCfg(cfg);
    if (cfg.enabled && cfg.pushActive) {
      await subscribeExternalPush(val);
    }
    refreshWidgetDom();
    if (window.showToast) window.showToast(`⏰ Đã cập nhật lịch 3 nấc: 16:00 → ${val} → 22:45!`);
  }

  async function sendTestNotification() {
    const cfg = getNotifCfg();
    const { mood } = getCurrentMoodObj();
    const title = NOTIF_TITLES[Math.floor(Math.random() * NOTIF_TITLES.length)];
    const pool = [...MOODS[3].quotes, ...MOODS[4].quotes, ...MOODS[5].quotes, ...MOODS[6].quotes, ...MOODS[7].quotes];
    const body = pool[Math.floor(Math.random() * pool.length)];

    // Try real external OS Push via Cloudflare Worker first!
    let endpoint = cfg.pushEndpoint;
    if (!endpoint && 'Notification' in window && Notification.permission !== 'denied') {
      const subRes = await subscribeExternalPush(cfg.time);
      if (subRes.ok) {
        cfg.enabled = true;
        cfg.pushActive = true;
        cfg.pushEndpoint = subRes.endpoint;
        endpoint = subRes.endpoint;
        saveNotifCfg(cfg);
        refreshWidgetDom();
      }
    }

    let sentExternal = false;
    if (endpoint) {
      try {
        const r = await fetch(`${API_BASE}/api/push/test`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint, title, body })
        });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.ok) sentExternal = true;
      } catch {}
    }

    if (sentExternal) {
      if (window.showToast) window.showToast('🚀 Đã bắn thông báo đẩy ra BÊN NGOÀI màn hình thiết bị!');
    } else if ('Notification' in window && Notification.permission === 'granted') {
      try {
        const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
        const opts = { body, icon: './assets/icon-192.png', badge: './assets/icon-192.png', tag: 'd4c-local-test', renotify: true };
        if (reg && reg.showNotification) await reg.showNotification(title, opts);
        else new Notification(title, opts);
        sentExternal = true;
      } catch {}
    }

    // Always also show in-app preview banner so user sees immediate feedback
    showInAppPushBanner(title, body, mood.id === 'cool' || mood.id === 'king' ? 'rage' : mood.id);
  }

  function notifyStudiedToday() {
    syncIconAndBadge();
    const cfg = getNotifCfg();
    if (!cfg.pushEndpoint) return;
    fetch(`${API_BASE}/api/push/ping-studied`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint: cfg.pushEndpoint, date: todayStr() })
    }).catch(() => {});
  }

  function startSchedulers() {
    if (!tickTimer) {
      tickTimer = setInterval(() => {
        const el = document.getElementById('owCountdown');
        if (el) el.textContent = formatCountdownToMidnight();
      }, 1000);
    }
    // Listen for SW notification click message
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', ev => {
        if (ev.data && ev.data.type === 'D4C_OPEN_STREAK_SAVE') {
          startStreakSaver('mix');
        }
      });
    }
  }

  startSchedulers();

  return {
    getSemesterPhase,
    startStreakSaver,
    renderWidgetHtml,
    renderNotifSettingsHtml,
    syncIconAndBadge,
    cycleMood,
    resetAutoMood,
    nextQuote,
    quickSaveStreak,
    toggleReminders,
    setRemindTime,
    sendTestNotification,
    notifyStudiedToday,
    dismissBanner
  };
})();
