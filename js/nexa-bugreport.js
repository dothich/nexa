// ==================== NEXA FLOATING BUG REPORT WIDGET & ADMIN PATCH QUEUE ====================
window.NexaBugReport = (() => {
  const API_BASE = 'https://onthi12-api.phong-xac-suat-online.workers.dev';
  const ADMIN_KEY_STORAGE = 'nexa_admin_key_v1';
  let adminFilter = 'all';
  let cachedReports = [];
  let cachedCounts = { total: 0, open: 0, in_progress: 0, fixed: 0 };

  const CATEGORIES = [
    { id: 'Sai đáp án / Đề bài', icon: '📝' },
    { id: 'Lỗi hiển thị công thức / Ảnh', icon: '📐' },
    { id: 'Lỗi Scan AI / File PDF-Word', icon: '📸' },
    { id: 'Lỗi Phòng thi / Đồng hồ', icon: '⏱️' },
    { id: 'Lỗi Game / Giao diện', icon: '🎮' },
    { id: 'Góp ý tính năng mới', icon: '💡' }
  ];

  function getSavedAdminKey() {
    try { return localStorage.getItem(ADMIN_KEY_STORAGE) || ''; } catch { return ''; }
  }
  function setSavedAdminKey(k) {
    try {
      if (k) localStorage.setItem(ADMIN_KEY_STORAGE, k);
      else localStorage.removeItem(ADMIN_KEY_STORAGE);
    } catch {}
  }

  function getReporterName() {
    if (window.DuoCloud && window.DuoCloud.isLoggedIn && window.DuoCloud.isLoggedIn()) {
      const u = window.DuoCloud.getUser();
      if (u) return `${u.displayName || u.username} (@${u.username})`;
    }
    if (window.DuoState) {
      const s = window.DuoState.get();
      if (s && s.displayName) return s.displayName;
    }
    return 'Học sinh NEXA';
  }

  function detectPageContext() {
    const parts = [];
    if (window.activeTab) parts.push(`Tab: ${window.activeTab}`);
    const examTitle = document.getElementById('activeExamTitle')?.textContent?.trim();
    const quizVis = !document.getElementById('quizView')?.classList.contains('hidden');
    if (quizVis && examTitle) parts.push(`Phòng thi: ${examTitle}`);
    const lessonVis = !document.getElementById('duoLessonView')?.classList.contains('hidden');
    if (lessonVis) parts.push('Đang học Trạm lý thuyết');
    return parts.join(' • ') || 'Trang chủ NEXA';
  }

  function detectDeviceInfo() {
    const w = window.innerWidth, h = window.innerHeight;
    const isMob = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
    return `${isMob ? 'Mobile' : 'Desktop'} ${w}×${h}`;
  }

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ==================== FLOATING WIDGET (BOTTOM-RIGHT, LIKE ZALO/HOTLINE) ====================
  function mountFloatingWidget() {
    if (document.getElementById('nxFabStack')) return;
    const stack = document.createElement('div');
    stack.id = 'nxFabStack';
    stack.className = 'nx-fab-stack';
    stack.innerHTML = `
      <button type="button" id="nxFabAdminBtn" class="nx-fab-btn nx-fab-admin" onclick="NexaBugReport.openAdmin()" title="Khu vực Admin: Lỗi cần vá">
        <span class="nx-fab-ico">${window.nxIcon ? window.nxIcon('shield', 18) : 'Admin'}</span>
        <span class="nx-fab-lbl">Admin</span>
        <span id="nxFabAdminBadge" class="nx-fab-badge hidden">0</span>
      </button>
      <button type="button" id="nxFabBugBtn" class="nx-fab-btn nx-fab-bug" onclick="NexaBugReport.openReportModal()" title="Báo lỗi cho Admin sửa ngay">
        <span class="nx-fab-ico">${window.nxIcon ? window.nxIcon('bug', 18) : 'Lỗi'}</span>
        <span class="nx-fab-lbl">Báo lỗi</span>
      </button>`;
    document.body.appendChild(stack);
    refreshAdminBadgeSilent();
  }

  async function refreshAdminBadgeSilent() {
    const key = getSavedAdminKey();
    const badge = document.getElementById('nxFabAdminBadge');
    if (!key || !badge) return;
    try {
      const resp = await fetch(`${API_BASE}/api/admin/bug-reports`, {
        headers: { 'X-Admin-Key': key }
      });
      if (!resp.ok) return;
      const data = await resp.json();
      if (data && data.ok && data.counts) {
        cachedCounts = data.counts;
        const pending = (data.counts.open || 0) + (data.counts.in_progress || 0);
        badge.textContent = pending > 99 ? '99+' : String(pending);
        badge.classList.toggle('hidden', pending <= 0);
      }
    } catch {}
  }

  // ==================== USER REPORT MODAL ====================
  function ensureModal(id, title, maxW = '540px') {
    let m = document.getElementById(id);
    if (m) return m;
    m = document.createElement('div');
    m.id = id;
    m.className = 'modal-backdrop hidden';
    m.innerHTML = `
      <div class="modal-box" style="max-width:${maxW};max-height:90vh;display:flex;flex-direction:column;">
        <div class="modal-head">
          <h3>${title}</h3>
          <button type="button" class="modal-close" onclick="NexaBugReport.closeModal('${id}')">✕</button>
        </div>
        <div class="modal-body" id="${id}Body" style="overflow-y:auto;"></div>
      </div>`;
    m.addEventListener('click', e => { if (e.target === m) closeModal(id); });
    document.body.appendChild(m);
    return m;
  }

  function closeModal(id) {
    document.getElementById(id)?.classList.add('hidden');
  }

  function openReportModal(prefill) {
    if (window.DuoSound) window.DuoSound.pop();
    const isQReport = !!(prefill && prefill.isQuestion);
    const m = ensureModal('nxBugReportModal', isQReport ? 'Báo Sai Câu Hỏi Cho Admin' : 'Báo Lỗi Cho Admin NEXA', '540px');
    const body = document.getElementById('nxBugReportModalBody');
    const ctx = (prefill && prefill.pageContext) ? prefill.pageContext : detectPageContext();
    const defaultCat = (prefill && prefill.category) ? prefill.category : CATEGORIES[0].id;
    const defaultMsg = (prefill && prefill.message) ? prefill.message : '';

    const quickReasons = isQReport ? [
      'Đáp án đúng bị sai',
      'Đề bị thiếu / lỗi công thức',
      'Lời giải sai hoặc mâu thuẫn',
      'Thiếu hình vẽ / bảng số liệu'
    ] : [];

    body.innerHTML = `
      <form id="nxBugForm" style="display:grid;gap:12px;">
        <div style="padding:10px 13px;border-radius:8px;background:var(--nx-primary-soft);border:1px solid var(--nx-primary);font-size:13px;font-weight:700;color:var(--text-strong);line-height:1.5;">
          ${isQReport
            ? `Đã tự động gắn ngữ cảnh <b>${esc(prefill.shortLabel || ctx)}</b>. Chọn nhanh lý do hoặc ghi chú thêm — báo cáo sẽ chuyển thẳng vào hàng đợi <b>Lỗi cần vá</b> của Admin.`
            : `Phát hiện câu sai đáp án, lỗi công thức hay lỗi web? Gửi ngay tại đây — tin nhắn sẽ chuyển thẳng vào mục <b>Lỗi cần vá</b> của Admin để sửa sớm nhất.`}
        </div>

        ${quickReasons.length ? `
          <div>
            <label style="display:block;font-size:12px;font-weight:800;color:var(--text-muted);margin-bottom:6px;">Chọn nhanh nguyên nhân (1 chạm)</label>
            <div class="nx-bug-cats">
              ${quickReasons.map(r => `<button type="button" class="nx-bug-cat-chip" onclick="NexaBugReport.appendQuickReason('${esc(r)}')">+ ${esc(r)}</button>`).join('')}
            </div>
          </div>` : ''}

        <div>
          <label style="display:block;font-size:12.5px;font-weight:800;color:var(--text-muted);margin-bottom:6px;">Loại lỗi bạn gặp phải</label>
          <div class="nx-bug-cats" id="nxBugCatGrid">
            ${CATEGORIES.map(c => `
              <button type="button" class="nx-bug-cat-chip ${c.id === defaultCat ? 'active' : ''}" data-cat="${esc(c.id)}" onclick="NexaBugReport.pickCat(this)">
                ${c.icon} ${esc(c.id)}
              </button>`).join('')}
          </div>
          <input type="hidden" id="nxBugCatVal" value="${esc(defaultCat)}" />
        </div>

        <div>
          <label for="nxBugMsg" style="display:block;font-size:12.5px;font-weight:800;color:var(--text-muted);margin-bottom:5px;">Mô tả chi tiết lỗi *</label>
          <textarea id="nxBugMsg" rows="${isQReport ? 5 : 4}" required minlength="4" maxlength="2000" placeholder="VD: Câu 12 Đề Toán Sở Hà Nội bị thiếu dấu căn ở đáp án B, hoặc nút Scan không mở được trên iPhone..." style="width:100%;padding:10px 12px;border-radius:8px;border:1px solid var(--border);background:var(--surface-soft);color:var(--text-strong);font-family:var(--font-body);font-size:13.5px;resize:vertical;">${esc(defaultMsg)}</textarea>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:8px 12px;border-radius:8px;border:1px solid var(--border);background:var(--surface-soft);font-size:12px;font-weight:700;color:var(--text-muted);">
          <span>Vị trí tự đính kèm: <b style="color:var(--text-strong);">${esc(ctx)}</b></span>
          <span>Người báo: <b style="color:var(--text-strong);">${esc(getReporterName())}</b></span>
        </div>

        <button type="submit" id="nxBugSubmitBtn" class="duo-btn duo-btn-green duo-btn-lg" style="width:100%;">
          Gửi báo lỗi cho Admin
        </button>
      </form>`;

    document.getElementById('nxBugForm').addEventListener('submit', async e => {
      e.preventDefault();
      const btn = document.getElementById('nxBugSubmitBtn');
      const category = document.getElementById('nxBugCatVal').value;
      const message = document.getElementById('nxBugMsg').value.trim();
      if (message.length < 4) {
        if (window.showToast) window.showToast('⚠️ Vui lòng nhập mô tả lỗi ít nhất 4 ký tự!');
        return;
      }
      btn.disabled = true;
      btn.textContent = '⏳ Đang gửi tới Admin...';
      try {
        const resp = await fetch(`${API_BASE}/api/bug-reports`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            category,
            message,
            pageContext: ctx,
            reporter: getReporterName(),
            deviceInfo: detectDeviceInfo()
          })
        });
        const data = await resp.json().catch(() => ({}));
        if (!resp.ok || !data.ok) throw new Error(data.error || 'Không gửi được báo lỗi.');
        if (window.DuoSound) window.DuoSound.fanfare();
        closeModal('nxBugReportModal');
        if (window.showToast) window.showToast('✅ Đã gửi báo lỗi thành công tới Admin! Cảm ơn bạn đã góp ý!');
        refreshAdminBadgeSilent();
      } catch (err) {
        if (window.DuoSound) window.DuoSound.wrong();
        btn.disabled = false;
        btn.textContent = '🚀 GỬI BÁO LỖI CHO ADMIN';
        if (window.showToast) window.showToast(`⚠️ ${err.message || 'Lỗi kết nối mạng!'}`);
      }
    });

    m.classList.remove('hidden');
    setTimeout(() => document.getElementById('nxBugMsg')?.focus(), 80);
  }

  function pickCat(btn) {
    document.querySelectorAll('#nxBugCatGrid .nx-bug-cat-chip').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const inp = document.getElementById('nxBugCatVal');
    if (inp) inp.value = btn.dataset.cat || CATEGORIES[0].id;
    if (window.DuoSound) window.DuoSound.pop();
  }

  // ==================== ADMIN PATCH QUEUE ("🛡️ LỖI CẦN VÁ — CHỈ ADMIN") ====================
  function openAdmin() {
    if (window.DuoSound) window.DuoSound.pop();
    const m = ensureModal('nxAdminBugsModal', '🛡️ Lỗi Cần Vá — Khu Vực Riêng Admin', '820px');
    m.classList.remove('hidden');
    const key = getSavedAdminKey();
    if (!key) renderAdminLogin('');
    else loadAdminReports();
  }

  function renderAdminLogin(errMsg) {
    const body = document.getElementById('nxAdminBugsModalBody');
    if (!body) return;
    body.innerHTML = `
      <form id="nxAdminAuthForm" style="display:grid;gap:12px;max-width:420px;margin:12px auto;">
        <div style="text-align:center;">
          <div style="font-size:44px;margin-bottom:4px;">🛡️</div>
          <h3 style="font-family:var(--font-head);font-size:19px;font-weight:900;color:var(--text-strong);">Xác Thực Quyền Admin NEXA</h3>
          <p style="font-size:13px;color:var(--text-muted);font-weight:600;margin-top:4px;">Chỉ Admin (HenryTheNormie) mới được xem &amp; quản lý danh sách lỗi cần vá do người dùng gửi về.</p>
        </div>
        ${errMsg ? `<div class="auth-err">⚠️ ${esc(errMsg)}</div>` : ''}
        <div>
          <label for="nxAdminKeyInp" style="display:block;font-size:12.5px;font-weight:800;color:var(--text-muted);margin-bottom:5px;">Nhập mã bí mật Admin</label>
          <input type="password" id="nxAdminKeyInp" class="auth-inp" required placeholder="Nhập mã quản trị..." autocomplete="off" />
        </div>
        <button type="submit" id="nxAdminLoginBtn" class="duo-btn duo-btn-blue duo-btn-lg" style="width:100%;">🔓 MỞ KHÓA KHO LỖI CẦN VÁ</button>
      </form>`;

    document.getElementById('nxAdminAuthForm').addEventListener('submit', async e => {
      e.preventDefault();
      const k = document.getElementById('nxAdminKeyInp').value.trim();
      if (!k) return;
      const btn = document.getElementById('nxAdminLoginBtn');
      btn.disabled = true;
      btn.textContent = '⏳ Đang xác thực...';
      setSavedAdminKey(k);
      await loadAdminReports();
    });
    setTimeout(() => document.getElementById('nxAdminKeyInp')?.focus(), 60);
  }

  async function loadAdminReports() {
    const body = document.getElementById('nxAdminBugsModalBody');
    if (!body) return;
    const key = getSavedAdminKey();
    if (!key) { renderAdminLogin(''); return; }

    body.innerHTML = `<div style="text-align:center;padding:32px;font-weight:800;color:var(--text-muted);">⏳ Đang tải danh sách lỗi cần vá từ máy chủ...</div>`;
    try {
      const resp = await fetch(`${API_BASE}/api/admin/bug-reports`, {
        headers: { 'X-Admin-Key': key }
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.status === 403) {
        setSavedAdminKey('');
        renderAdminLogin(data.error || 'Sai mã bí mật Admin!');
        return;
      }
      if (!resp.ok || !data.ok) throw new Error(data.error || 'Không tải được dữ liệu.');
      cachedReports = data.reports || [];
      cachedCounts = data.counts || { total: 0, open: 0, in_progress: 0, fixed: 0 };
      const pending = (cachedCounts.open || 0) + (cachedCounts.in_progress || 0);
      const badge = document.getElementById('nxFabAdminBadge');
      if (badge) {
        badge.textContent = pending > 99 ? '99+' : String(pending);
        badge.classList.toggle('hidden', pending <= 0);
      }
      renderAdminList();
    } catch (err) {
      body.innerHTML = `<div style="text-align:center;padding:24px;color:var(--duo-red);font-weight:800;">⚠️ ${esc(err.message)}<div style="margin-top:12px;"><button class="duo-btn duo-btn-blue duo-btn-sm" onclick="NexaBugReport.loadAdminReports()">Thử lại</button></div></div>`;
    }
  }

  function setAdminFilter(f) {
    adminFilter = f;
    if (window.DuoSound) window.DuoSound.pop();
    renderAdminList();
  }

  function logoutAdmin() {
    setSavedAdminKey('');
    document.getElementById('nxFabAdminBadge')?.classList.add('hidden');
    if (window.showToast) window.showToast('🔒 Đã khóa phiên Admin.');
    renderAdminLogin('');
  }

  function renderAdminList() {
    const body = document.getElementById('nxAdminBugsModalBody');
    if (!body) return;
    const list = cachedReports.filter(r => adminFilter === 'all' || r.status === adminFilter);
    const statusBadge = st => {
      if (st === 'fixed') return `<span class="tag tag-green">✅ Đã vá</span>`;
      if (st === 'in_progress') return `<span class="tag tag-gold">🔧 Đang vá</span>`;
      return `<span class="tag tag-amber" style="background:#FEE2E2;color:#DC2626;">🔴 Lỗi mới</span>`;
    };

    body.innerHTML = `
      <div style="display:grid;gap:14px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="duo-btn duo-btn-sm ${adminFilter === 'all' ? 'duo-btn-blue' : 'duo-btn-ghost'}" onclick="NexaBugReport.setAdminFilter('all')">Tất cả (${cachedCounts.total})</button>
            <button class="duo-btn duo-btn-sm ${adminFilter === 'open' ? 'duo-btn-red' : 'duo-btn-ghost'}" onclick="NexaBugReport.setAdminFilter('open')">🔴 Chưa vá (${cachedCounts.open})</button>
            <button class="duo-btn duo-btn-sm ${adminFilter === 'in_progress' ? 'duo-btn-gold' : 'duo-btn-ghost'}" onclick="NexaBugReport.setAdminFilter('in_progress')">🔧 Đang vá (${cachedCounts.in_progress})</button>
            <button class="duo-btn duo-btn-sm ${adminFilter === 'fixed' ? 'duo-btn-green' : 'duo-btn-ghost'}" onclick="NexaBugReport.setAdminFilter('fixed')">✅ Đã vá (${cachedCounts.fixed})</button>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="NexaBugReport.loadAdminReports()">🔄 Làm mới</button>
            <button class="duo-btn duo-btn-ghost duo-btn-sm" style="color:var(--duo-red);" onclick="NexaBugReport.logoutAdmin()">🔒 Khóa</button>
          </div>
        </div>

        ${!list.length ? `
          <div style="text-align:center;padding:34px 16px;border-radius:16px;background:var(--surface-soft);border:1.5px dashed var(--border);">
            <div style="font-size:36px;margin-bottom:6px;">🎉</div>
            <div style="font-weight:900;font-size:16px;color:var(--text-strong);">Không có lỗi nào trong mục này!</div>
            <div style="font-size:13px;color:var(--text-muted);font-weight:600;margin-top:4px;">Mọi báo lỗi người dùng gửi từ nút 🐞 góc dưới phải sẽ tự động chuyển về đây.</div>
          </div>` : `
          <div style="display:grid;gap:10px;">
            ${list.map(r => {
              const dt = r.createdAt ? new Date(r.createdAt).toLocaleString('vi-VN') : '';
              return `
                <div class="nx-admin-bug-card status-${esc(r.status)}">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                      ${statusBadge(r.status)}
                      <span class="tag tag-purple">${esc(r.category)}</span>
                      <span style="font-size:12px;font-weight:800;color:var(--text-strong);">👤 ${esc(r.reporter)}</span>
                    </div>
                    <span style="font-size:11.5px;font-weight:700;color:var(--text-muted);">🕒 ${esc(dt)}</span>
                  </div>
                  <div style="font-size:14px;font-weight:700;color:var(--text-strong);white-space:pre-wrap;line-height:1.55;margin-bottom:8px;">${esc(r.message)}</div>
                  <div style="font-size:11.5px;font-weight:700;color:var(--text-muted);margin-bottom:10px;">
                    📍 ${esc(r.pageContext || 'Không rõ')} • 💻 ${esc(r.deviceInfo || 'Không rõ')}
                  </div>
                  ${r.adminNote ? `<div style="padding:7px 10px;border-radius:10px;background:var(--nx-primary-soft);font-size:12.5px;font-weight:700;color:var(--nx-primary);margin-bottom:10px;">📝 Ghi chú Admin: ${esc(r.adminNote)}</div>` : ''}
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    ${r.status !== 'in_progress' ? `<button class="duo-btn duo-btn-gold duo-btn-sm" onclick="NexaBugReport.updateStatus('${esc(r.id)}','in_progress')">🔧 Đang vá</button>` : ''}
                    ${r.status !== 'fixed' ? `<button class="duo-btn duo-btn-green duo-btn-sm" onclick="NexaBugReport.updateStatus('${esc(r.id)}','fixed')">✅ Đánh dấu Đã vá</button>` : `<button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="NexaBugReport.updateStatus('${esc(r.id)}','open')">↩️ Mở lại</button>`}
                    <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="NexaBugReport.editNote('${esc(r.id)}')">📝 Ghi chú</button>
                    <button class="duo-btn duo-btn-ghost duo-btn-sm" style="color:var(--duo-red);margin-left:auto;" onclick="NexaBugReport.deleteReport('${esc(r.id)}')">🗑️ Xóa</button>
                  </div>
                </div>`;
            }).join('')}
          </div>`}
      </div>`;
  }

  async function updateStatus(id, status, noteOverride) {
    const key = getSavedAdminKey();
    const hit = cachedReports.find(x => x.id === id);
    const adminNote = noteOverride !== undefined ? noteOverride : (hit?.adminNote || '');
    try {
      const resp = await fetch(`${API_BASE}/api/admin/bug-reports/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'X-Admin-Key': key },
        body: JSON.stringify({ status, adminNote })
      });
      if (!resp.ok) throw new Error('Cập nhật thất bại.');
      if (window.DuoSound) window.DuoSound.pop();
      await loadAdminReports();
    } catch (err) {
      if (window.showToast) window.showToast(`⚠️ ${err.message}`);
    }
  }

  async function editNote(id) {
    const hit = cachedReports.find(x => x.id === id);
    const next = window.prompt('Nhập ghi chú vá lỗi của Admin:', hit?.adminNote || '');
    if (next === null) return;
    await updateStatus(id, hit?.status || 'in_progress', next.trim());
  }

  async function deleteReport(id) {
    if (!window.confirm('Xóa báo lỗi này khỏi danh sách Admin?')) return;
    const key = getSavedAdminKey();
    try {
      const resp = await fetch(`${API_BASE}/api/admin/bug-reports/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: { 'X-Admin-Key': key }
      });
      if (!resp.ok) throw new Error('Xóa thất bại.');
      if (window.DuoSound) window.DuoSound.pop();
      await loadAdminReports();
    } catch (err) {
      if (window.showToast) window.showToast(`⚠️ ${err.message}`);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountFloatingWidget);
  } else {
    mountFloatingWidget();
  }

  function openQuestionReport(opts) {
    const o = opts || {};
    const examTitle = String(o.examTitle || 'Đề đang làm').trim();
    const examId = String(o.examId || '').trim();
    const qNum = o.qNum != null ? `Câu ${o.qNum}` : 'Câu hiện tại';
    const snippet = String(o.questionText || '').replace(/\s+/g, ' ').trim().slice(0, 180);
    const ansLine = o.currentAnswer ? `\nĐáp án hệ thống hiện tại: ${o.currentAnswer}` : '';
    const idTag = examId ? ` [ID: ${examId}]` : '';
    const pageContext = `${examTitle}${idTag} · ${qNum}`;
    const message = `[${examTitle}${idTag} — ${qNum}]\nTrích đề: "${snippet}${snippet.length >= 180 ? '...' : ''}"${ansLine}\nLỗi phát hiện: `;

    openReportModal({
      isQuestion: true,
      shortLabel: `${examTitle} — ${qNum}`,
      category: 'Sai đề / Đáp án',
      pageContext,
      message
    });
    const ta = document.getElementById('nxBugMsg');
    if (ta) {
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
    }
  }

  function appendQuickReason(reason) {
    const ta = document.getElementById('nxBugMsg');
    if (!ta) return;
    const cur = ta.value;
    if (cur.includes(reason)) return;
    const sep = cur.endsWith(' ') || cur.endsWith('\n') || !cur ? '' : '; ';
    ta.value = `${cur}${sep}${reason}`;
    ta.focus();
  }

  return {
    openReportModal,
    openQuestionReport,
    appendQuickReason,
    pickCat,
    openAdmin,
    loadAdminReports,
    setAdminFilter,
    logoutAdmin,
    updateStatus,
    editNote,
    deleteReport,
    closeModal
  };
})();
