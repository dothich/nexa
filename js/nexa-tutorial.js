// ==================== NEXA INTERACTIVE ANIMATED VIDEO TUTORIAL PLAYER ====================
window.NexaTutorial = (function () {
  const SCENES = [
    {
      id: 'welcome',
      dur: 7.5,
      badge: '01 / 05 • CHÀO MỪNG TỚI NEXA',
      title: 'Học Viện Luyện Thi Thế Hệ Mới',
      sub: 'Chào mừng bạn gia nhập NEXA! Cùng xem nhanh 40 giây để làm chủ 699 Đề Bộ GD, ĐGNL, Scan Đề AI và 14 Game ôn thi cực cuốn nhé.',
      renderStage() {
        const mascot = window.DuoMascot ? window.DuoMascot.render('jump', 112, ['grad-cap']) : '🐃';
        return `
          <div class="ntv-scene ntv-s1">
            <div class="ntv-glow-ring"></div>
            <div class="ntv-mascot-pop">${mascot}</div>
            <div class="ntv-s1-title">NE<span>XA</span> ACADEMY</div>
            <div class="ntv-pills-row">
              <span class="ntv-chip">📚 699 Đề Bộ GD</span>
              <span class="ntv-chip">🧠 2.585 Câu ĐGNL</span>
              <span class="ntv-chip">📸 AI Scan PDF/Word</span>
              <span class="ntv-chip">🎮 14 Game Chọn Môn</span>
            </div>
          </div>`;
      }
    },
    {
      id: 'modes',
      dur: 12.0,
      badge: '02 / 05 • PHÂN BIỆT 2 CHẾ ĐỘ LÀM ĐỀ (QUAN TRỌNG)',
      title: 'Phòng Thi 50p (Mặc định) vs Chế Độ Luyện Tập',
      sub: 'Khi mở bất kỳ đề nào, NEXA mặc định vào PHÒNG THI 50p với đồng hồ đếm ngược cỡ lớn (nộp bài mới chấm). Muốn xem đáp án ngay từng câu? Bấm nút "Luyện tập" góc trên!',
      renderStage() {
        return `
          <div class="ntv-scene ntv-s2">
            <div class="ntv-mode-bar">
              <span class="ntv-seg-demo active-exam">⏱️ Phòng thi 50p (Mặc định)</span>
              <span class="ntv-seg-demo active-prac">📖 Luyện tập</span>
              <span class="ntv-cursor-dot" aria-hidden="true">👆</span>
            </div>
            <div class="ntv-compare-grid">
              <div class="ntv-cmp-card exam">
                <div class="ntv-cmp-head">
                  <span class="ntv-tag-exam">MẶC ĐỊNH KHI VÀO ĐỀ</span>
                  <div class="ntv-big-clock">⏱ 49:58</div>
                </div>
                <h4>⏱️ PHÒNG THI 50 PHÚT</h4>
                <ul>
                  <li>✅ Đồng hồ đếm ngược <b>cỡ lớn</b> áp lực như thi thật</li>
                  <li>✅ Chọn đáp án toàn bộ đề, <b>Nộp bài mới chấm điểm</b></li>
                  <li>✅ Tính điểm thang 10 chuẩn Bộ GD &amp; lưu Bảng xếp hạng</li>
                </ul>
              </div>
              <div class="ntv-cmp-card prac">
                <div class="ntv-cmp-head">
                  <span class="ntv-tag-prac">BẤM CHUYỂN 1 CHẠM</span>
                  <div class="ntv-mini-clock">📖 Xem ĐA ngay</div>
                </div>
                <h4>📖 CHẾ ĐỘ LUYỆN TẬP</h4>
                <ul>
                  <li>✅ Chọn câu nào <b>hiện đúng/sai &amp; lời giải ngay lập tức</b></li>
                  <li>✅ Đồng hồ đếm tăng nhẹ nhàng, không bị tự nộp bài</li>
                  <li>✅ Phù hợp khi mới học dạng bài mới hoặc dò công thức</li>
                </ul>
              </div>
            </div>
          </div>`;
      }
    },
    {
      id: 'metro',
      dur: 8.5,
      badge: '03 / 05 • LỘ TRÌNH METRO KHÔNG MẤT TIM',
      title: 'Học Tự Do ∞ — Sai Tự Lưu Vào Kho Câu Sai',
      sub: 'NEXA bỏ hoàn toàn giới hạn Tim! Bạn học thoải mái không sợ khóa bài: làm đúng nối Combo XP + Xu Tri Thức, làm sai hệ thống tự gom vào Kho Câu Sai để ôn lại cuối bài.',
      renderStage() {
        return `
          <div class="ntv-scene ntv-s3">
            <div class="ntv-metro-demo">
              <div class="ntv-st done"><b>✓</b><span>Trạm 01</span></div>
              <div class="ntv-rail-line"></div>
              <div class="ntv-st cur"><b>02</b><span>Đang học</span></div>
              <div class="ntv-rail-line"></div>
              <div class="ntv-st chest"><b>🎁</b><span>+45 🪙</span></div>
              <div class="ntv-rail-line"></div>
              <div class="ntv-st"><b>03</b><span>Đỉnh cao</span></div>
            </div>
            <div class="ntv-s3-badges">
              <span class="ntv-b-ok">∞ Học tự do không mất Tim</span>
              <span class="ntv-b-warn">🛡️ Tự gom câu sai để ôn lại</span>
              <span class="ntv-b-gold">🪙 Tích Xu đổi phụ kiện Trâu Chàm</span>
            </div>
          </div>`;
      }
    },
    {
      id: 'scan',
      dur: 9.0,
      badge: '04 / 05 • SCAN ĐỀ AI & ĐỀ CỦA NGƯỜI DÙNG',
      title: 'Chụp Ảnh / Tải PDF & Word → Tạo Đề Cộng Đồng',
      sub: 'Vào mục 📸 Scan AI để chụp đề giấy hoặc tải file PDF / Word (.docx). Đặt tên đề để lưu vào tab "📂 Đề đã tạo" và góp vào mục "👤 Đề của người dùng" trong kho đề!',
      renderStage() {
        return `
          <div class="ntv-scene ntv-s4">
            <div class="ntv-flow">
              <div class="ntv-fbox"><span>📷📄</span><b>Ảnh • PDF • Word</b></div>
              <div class="ntv-arrow">→</div>
              <div class="ntv-fbox ai"><span>🤖</span><b>AI Giải &amp; Dựng 3 Phần</b></div>
              <div class="ntv-arrow">→</div>
              <div class="ntv-fbox save"><span>📂👤</span><b>Đề đã tạo &amp; Kho Cộng đồng</b></div>
            </div>
            <div class="ntv-s4-note">✨ Tự tách chuẩn Trắc nghiệm • Đúng/Sai • Trả lời ngắn + cắt hình vẽ tự động!</div>
          </div>`;
      }
    },
    {
      id: 'ready',
      dur: 7.0,
      badge: '05 / 05 • SẴN SÀNG BỨT PHÁ 9+',
      title: '14 Game Chọn Môn & Đua Top Cùng Bạn Bè!',
      sub: 'Giải trí bằng 14 Game học thuật (chọn 1 môn, nhiều môn hoặc tất cả), giữ chuỗi Streak cùng Trâu Chàm NEXA và chinh phục kỳ thi 2027 nhé!',
      renderStage() {
        const mascot = window.DuoMascot ? window.DuoMascot.render('king', 108, ['crown', 'sunglasses']) : '🐃';
        return `
          <div class="ntv-scene ntv-s5">
            <div class="ntv-mascot-pop">${mascot}</div>
            <div class="ntv-s5-title">Chúc bạn ôn thi bùng nổ trên NEXA! 🚀</div>
            <div class="ntv-pills-row">
              <span class="ntv-chip">🗺️ Cờ Tỉ Phú</span>
              <span class="ntv-chip">💰 Ai Là Triệu Phú</span>
              <span class="ntv-chip">🐍 Rắn Săn Đáp Án</span>
              <span class="ntv-chip">⚔️ Đấu Boss RPG</span>
            </div>
          </div>`;
      }
    }
  ];

  const TOTAL_DUR = SCENES.reduce((s, x) => s + x.dur, 0);
  let playing = false;
  let elapsed = 0;
  let lastTs = 0;
  let rafId = null;
  let currentSceneIdx = -1;

  function fmtSec(s) {
    const t = Math.max(0, Math.floor(s));
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  }

  function getSceneAt(sec) {
    let acc = 0;
    for (let i = 0; i < SCENES.length; i++) {
      if (sec < acc + SCENES[i].dur || i === SCENES.length - 1) return i;
      acc += SCENES[i].dur;
    }
    return SCENES.length - 1;
  }

  function getSceneStart(idx) {
    let acc = 0;
    for (let i = 0; i < idx; i++) acc += SCENES[i].dur;
    return acc;
  }

  function ensureModal() {
    let m = document.getElementById('nexaTutorialModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'nexaTutorialModal';
    m.className = 'modal-backdrop hidden';
    m.innerHTML = `
      <div class="modal-box ntv-modal-box">
        <div class="modal-head">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:20px;">🎬</span>
            <h3 style="font-size:16.5px;font-weight:900;">Video Hướng Dẫn Nhanh NEXA (45 giây)</h3>
          </div>
          <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="NexaTutorial.close()">Đóng</button>
        </div>
        <div class="ntv-player-wrap">
          <div class="ntv-screen" id="ntvScreen">
            <div class="ntv-badge" id="ntvBadge"></div>
            <div class="ntv-stage-slot" id="ntvStageSlot"></div>
            <div class="ntv-subtitles" id="ntvSubtitles"></div>
          </div>

          <div class="ntv-controls">
            <div class="ntv-scrubber" id="ntvScrubber" title="Tua video">
              <div class="ntv-scrub-fill" id="ntvScrubFill"></div>
            </div>
            <div class="ntv-ctrl-row">
              <div style="display:flex;align-items:center;gap:6px;">
                <button class="duo-btn duo-btn-sm duo-btn-blue" id="ntvBtnPlay" onclick="NexaTutorial.togglePlay()">⏸ Tạm dừng</button>
                <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="NexaTutorial.prevScene()" title="Cảnh trước">⏮</button>
                <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="NexaTutorial.nextScene()" title="Cảnh tiếp">⏭</button>
                <span class="ntv-time" id="ntvTime">0:00 / ${fmtSec(TOTAL_DUR)}</span>
              </div>
              <button class="duo-btn duo-btn-sm duo-btn-green" onclick="NexaTutorial.close()">🚀 Đã hiểu — Bắt đầu học!</button>
            </div>
            <div class="ntv-chapters" id="ntvChapters">
              ${SCENES.map((sc, i) => `<button class="ntv-ch-btn" data-ntv-ch="${i}" onclick="NexaTutorial.jumpScene(${i})">${i + 1}. ${sc.id === 'modes' ? 'Phòng thi 50p vs Luyện tập' : sc.id === 'welcome' ? 'Giới thiệu' : sc.id === 'metro' ? 'Lộ trình Metro' : sc.id === 'scan' ? 'Scan PDF/Word' : '14 Game'}</button>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
    m.addEventListener('click', e => { if (e.target === m) close(); });
    document.body.appendChild(m);

    const scrub = document.getElementById('ntvScrubber');
    scrub.addEventListener('click', e => {
      const r = scrub.getBoundingClientRect();
      const frac = Math.max(0, Math.min(1, (e.clientX - r.left) / Math.max(1, r.width)));
      elapsed = frac * TOTAL_DUR;
      syncVisuals(true);
    });
    return m;
  }

  function syncVisuals(forceScene = false) {
    const idx = getSceneAt(elapsed);
    const sc = SCENES[idx];
    if (forceScene || idx !== currentSceneIdx) {
      currentSceneIdx = idx;
      const badgeEl = document.getElementById('ntvBadge');
      const stageEl = document.getElementById('ntvStageSlot');
      const subEl = document.getElementById('ntvSubtitles');
      if (badgeEl) badgeEl.textContent = sc.badge;
      if (stageEl) stageEl.innerHTML = sc.renderStage();
      if (subEl) subEl.innerHTML = `<strong>${sc.title}:</strong> ${sc.sub}`;
      document.querySelectorAll('.ntv-ch-btn').forEach((b, i) => b.classList.toggle('active', i === idx));
    }
    const fill = document.getElementById('ntvScrubFill');
    const timeEl = document.getElementById('ntvTime');
    if (fill) fill.style.width = `${Math.min(100, (elapsed / TOTAL_DUR) * 100)}%`;
    if (timeEl) timeEl.textContent = `${fmtSec(elapsed)} / ${fmtSec(TOTAL_DUR)}`;
    const btnPlay = document.getElementById('ntvBtnPlay');
    if (btnPlay) btnPlay.textContent = playing ? '⏸ Tạm dừng' : (elapsed >= TOTAL_DUR - 0.1 ? '🔄 Xem lại' : '▶ Phát tiếp');
  }

  function tick(ts) {
    if (!playing) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.1, (ts - lastTs) / 1000);
    lastTs = ts;
    elapsed += dt;
    if (elapsed >= TOTAL_DUR) {
      elapsed = TOTAL_DUR;
      playing = false;
      syncVisuals(false);
      return;
    }
    syncVisuals(false);
    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    cancelAnimationFrame(rafId);
    playing = true;
    lastTs = 0;
    syncVisuals(false);
    rafId = requestAnimationFrame(tick);
  }

  function open(startIdx = 0) {
    ensureModal().classList.remove('hidden');
    currentSceneIdx = -1;
    elapsed = getSceneStart(startIdx);
    syncVisuals(true);
    startLoop();
  }

  function close() {
    playing = false;
    cancelAnimationFrame(rafId);
    const m = document.getElementById('nexaTutorialModal');
    if (m) m.classList.add('hidden');
  }

  function togglePlay() {
    if (playing) {
      playing = false;
      cancelAnimationFrame(rafId);
      syncVisuals(false);
    } else {
      if (elapsed >= TOTAL_DUR - 0.1) elapsed = 0;
      startLoop();
    }
  }

  function jumpScene(idx) {
    const safe = Math.max(0, Math.min(SCENES.length - 1, idx));
    elapsed = getSceneStart(safe);
    syncVisuals(true);
    if (!playing) startLoop();
  }

  function prevScene() { jumpScene(Math.max(0, currentSceneIdx - 1)); }
  function nextScene() { jumpScene(Math.min(SCENES.length - 1, currentSceneIdx + 1)); }

  return { open, close, togglePlay, jumpScene, prevScene, nextScene };
})();
