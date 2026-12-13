// ==================== D4C AI EXAM SCANNER (1–12 PHOTOS -> INTERACTIVE MOET EXAM • GEMINI 4 HYDROGEN) ====================
window.DuoScanner = (function () {
  const API_BASE = 'https://onthi12-api.phong-xac-suat-online.workers.dev';
  const STORAGE_KEY = 'd4c_scanned_exams_v1';
  const API_KEY_STORE = 'd4c_gemini_user_key';
  const MAX_PHOTOS = 12;
  const BATCH_SIZE = 3; // 3 trang/đợt giữ trọn bài đọc hiểu + câu hỏi mà vẫn siêu nhanh!
  const LETTERS = ['A', 'B', 'C', 'D'];

  let photos = []; // { id, dataUrl, rot: 0|90|180|270, name }
  let solveAnswers = true;
  let subjectHint = 'Tự nhận diện';
  let timeLimit = 50;
  let scanning = false;
  let serverHasKey = null;
  let serverKeyCount = 0;
  let draftExam = null;
  let draftNameEdited = false;
  let showNameConfirm = false;
  let modalView = 'scan'; // 'scan' | 'history'
  let historySearch = '';

  function getSavedExams() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
  }

  function saveExamsList(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
    } catch {
      // Nếu vượt dung lượng localStorage do có nhiều hình cắt -> giữ 8 đề gần nhất
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 8))); } catch {}
    }
  }

  function getUserApiKey() {
    return (localStorage.getItem(API_KEY_STORE) || '').trim();
  }

  function setUserApiKey(k) {
    const clean = String(k || '').trim();
    if (clean) localStorage.setItem(API_KEY_STORE, clean);
    else localStorage.removeItem(API_KEY_STORE);
  }

  async function checkServerKey() {
    if (serverHasKey !== null) return serverHasKey;
    try {
      const r = await fetch(`${API_BASE}/api/health`);
      const j = await r.json();
      serverHasKey = !!j.scannerReady;
      serverKeyCount = Number(j.scannerKeys || (serverHasKey ? 1 : 0));
    } catch {
      serverHasKey = false;
    }
    return serverHasKey;
  }

  // ==================== IMAGE PRE-PROCESSING & DIAGRAM CROPPING ====================
  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = () => reject(new Error('Không đọc được ảnh'));
      fr.readAsDataURL(file);
    });
  }

  function compressAndRotate(dataUrl, rotDeg = 0, maxDim = 1600, quality = 0.85) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const swap = (rotDeg % 180) !== 0;
        const srcW = img.naturalWidth || img.width;
        const srcH = img.naturalHeight || img.height;
        const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
        const dw = Math.max(1, Math.round(srcW * scale));
        const dh = Math.max(1, Math.round(srcH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = swap ? dh : dw;
        canvas.height = swap ? dw : dh;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rotDeg * Math.PI) / 180);
        ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => reject(new Error('Ảnh bị lỗi định dạng'));
      img.src = dataUrl;
    });
  }

  function cropFigFromDataUrl(dataUrl, figBox) {
    if (!Array.isArray(figBox) || figBox.length !== 4) return Promise.resolve('');
    return new Promise(resolve => {
      const img = new Image();
      img.onload = () => {
        const [y0, x0, y1, x1] = figBox;
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        const sx = Math.max(0, Math.floor((x0 / 1000) * w) - 6);
        const sy = Math.max(0, Math.floor((y0 / 1000) * h) - 6);
        const sw = Math.min(w - sx, Math.ceil(((x1 - x0) / 1000) * w) + 12);
        const sh = Math.min(h - sy, Math.ceil(((y1 - y0) / 1000) * h) + 12);
        if (sw < 24 || sh < 24) { resolve(''); return; }
        const c = document.createElement('canvas');
        const sc = Math.min(1, 640 / Math.max(sw, sh));
        c.width = Math.round(sw * sc);
        c.height = Math.round(sh * sc);
        const g = c.getContext('2d');
        g.fillStyle = '#ffffff';
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve('');
      img.src = dataUrl;
    });
  }

  // ==================== MODAL UI ====================
  function ensureModal() {
    let m = document.getElementById('scannerModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'scannerModal';
    m.className = 'modal-backdrop hidden';
    m.innerHTML = `
      <div class="modal-box" style="max-width:780px;max-height:92vh;display:flex;flex-direction:column;">
        <div class="modal-head">
          <h3 style="font-size:17px;font-weight:900;">📸 Scan Đề Thi Từ Ảnh (Gemini 4 Hydrogen)</h3>
          <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="DuoScanner.close()">Đóng</button>
        </div>
        <div class="modal-body" id="scannerModalBody" style="overflow-y:auto;"></div>
      </div>`;
    m.addEventListener('click', e => { if (e.target === m && !scanning) close(); });
    document.body.appendChild(m);
    return m;
  }

  async function open(view = 'scan') {
    draftExam = null;
    draftNameEdited = false;
    showNameConfirm = false;
    modalView = view === 'history' ? 'history' : 'scan';
    ensureModal().classList.remove('hidden');
    renderStudio();
    await checkServerKey();
    if (!draftExam && !scanning) renderStudio();
  }

  function openHistory() {
    open('history');
  }

  function switchModalView(v) {
    if (scanning) return;
    modalView = v === 'history' ? 'history' : 'scan';
    draftExam = null;
    showNameConfirm = false;
    if (window.DuoSound) window.DuoSound.pop();
    renderStudio();
  }

  function renderModalTabsHtml() {
    const cnt = getSavedExams().length;
    return `
      <div style="display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap;">
        <button class="duo-btn duo-btn-sm ${modalView === 'scan' ? 'duo-btn-blue' : 'duo-btn-ghost'}" style="flex:1;" onclick="DuoScanner.switchModalView('scan')" ${scanning ? 'disabled' : ''}>
          📸 Scan Đề Mới
        </button>
        <button class="duo-btn duo-btn-sm ${modalView === 'history' ? 'duo-btn-green' : 'duo-btn-ghost'}" style="flex:1;" onclick="DuoScanner.switchModalView('history')" ${scanning ? 'disabled' : ''}>
          📂 Lịch Sử Đề Tạo (${cnt})
        </button>
      </div>`;
  }

  function renderHistory(body) {
    const all = getSavedExams();
    const q = historySearch.trim().toLowerCase();
    const list = q ? all.filter(ex => (ex.title || '').toLowerCase().includes(q) || (ex.subject || '').toLowerCase().includes(q)) : all;
    const mascotHtml = window.DuoMascot ? window.DuoMascot.render('idle', 78, window.DuoState ? window.DuoState.get().equippedAcc : []) : '🐃';

    body.innerHTML = `
      ${renderModalTabsHtml()}
      <div style="display:grid;gap:12px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-family:var(--font-head);font-size:17px;font-weight:900;color:var(--text-strong);">📂 Lịch Sử Đề Đã Tạo (${all.length} đề)</div>
            <div style="font-size:12.5px;color:var(--text-muted);font-weight:600;">Mọi đề bạn đã scan đều lưu sẵn trên máy để mở ra làm lại bất cứ lúc nào!</div>
          </div>
          ${all.length >= 3 ? `<input type="text" class="filter-input-bare" style="max-width:240px;padding:7px 12px;border:2px solid var(--border);border-radius:12px;background:var(--bg);" placeholder="🔍 Tìm tên đề đã tạo..." value="${historySearch.replace(/"/g, '&quot;')}" oninput="DuoScanner.setHistorySearch(this.value)" />` : ''}
        </div>

        ${!list.length ? `
          <div style="text-align:center;padding:28px 16px;border-radius:18px;background:var(--surface-soft);border:2px dashed var(--border);">
            <div style="display:flex;justify-content:center;margin-bottom:8px;">${mascotHtml}</div>
            <div style="font-family:var(--font-head);font-size:16px;font-weight:900;color:var(--text-strong);margin-bottom:4px;">
              ${all.length ? 'Không tìm thấy đề nào khớp từ khóa!' : 'Bạn chưa tạo đề scan nào!'}
            </div>
            <p style="font-size:13px;color:var(--text-muted);font-weight:600;margin-bottom:14px;">
              ${all.length ? 'Thử gõ từ khóa ngắn hơn nhé.' : 'Chụp ảnh đề giấy (1–12 trang), đặt tên dễ nhớ rồi lưu vào đây để luyện lại bất cứ lúc nào.'}
            </p>
            ${!all.length ? `<button class="duo-btn duo-btn-blue duo-btn-sm" onclick="DuoScanner.switchModalView('scan')">📸 Scan Đề Đầu Tiên Ngay</button>` : ''}
          </div>` : `
          <div style="display:grid;gap:10px;">
            ${list.map(ex => {
              const qs = ex.questions || [];
              const mcqC = qs.filter(x => x.qType === 'mcq').length;
              const tfC = qs.filter(x => x.qType === 'tf').length;
              const shC = qs.filter(x => x.qType === 'short').length;
              const dt = ex.createdAt ? new Date(ex.createdAt).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
              return `
                <div style="padding:14px 16px;border-radius:16px;background:var(--surface-soft);border:2px solid var(--border);display:grid;gap:10px;">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
                    <div style="min-width:0;flex:1;">
                      <div style="font-family:var(--font-head);font-size:15.5px;font-weight:900;color:var(--text-strong);word-break:break-word;">${ex.title}</div>
                      <div style="font-size:12px;color:var(--text-muted);font-weight:700;margin-top:3px;">
                        ${ex.subject || 'Tổng hợp'} • 🕒 ${dt || 'Đã lưu'} • ⏱ ${ex.timeLimit || 50} phút
                      </div>
                    </div>
                    <span class="tag ${ex.solveAnswers ? 'tag-green' : 'tag-blue'}">${ex.solveAnswers ? '✅ Có ĐA AI' : '📝 Tự làm'}</span>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <span class="tag tag-blue">${qs.length} câu tổng</span>
                    ${mcqC ? `<span class="tag tag-green">${mcqC} TN</span>` : ''}
                    ${tfC ? `<span class="tag tag-purple">${tfC} Đ/S</span>` : ''}
                    ${shC ? `<span class="tag tag-gold">${shC} TLN</span>` : ''}
                  </div>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button class="duo-btn duo-btn-green duo-btn-sm" style="flex:1;" onclick="DuoScanner.launchSaved('${ex.id}')">🚀 Vào làm lại ngay</button>
                    <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="DuoScanner.renameSaved('${ex.id}')">✏️ Đổi tên</button>
                    <button class="duo-btn duo-btn-ghost duo-btn-sm" style="color:var(--duo-red);" onclick="DuoScanner.deleteSaved('${ex.id}')">🗑️ Xóa</button>
                  </div>
                </div>`;
            }).join('')}
          </div>`}
      </div>`;
  }

  function setHistorySearch(val) {
    historySearch = String(val || '');
    const body = document.getElementById('scannerModalBody');
    if (body && modalView === 'history') renderHistory(body);
  }

  function renameSaved(examId) {
    const saved = getSavedExams();
    const hit = saved.find(x => x.id === examId);
    if (!hit) return;
    const nextTitle = window.prompt('Đặt tên mới cho đề thi này (để dễ tìm làm lại trong Lịch sử đề tạo):', hit.title || '');
    if (nextTitle === null) return;
    const clean = nextTitle.trim();
    if (!clean) return;
    hit.title = clean;
    saveExamsList(saved);
    if (window.DuoSound) window.DuoSound.pop();
    if (window.showToast) window.showToast(`✅ Đã đổi tên thành "${clean}"!`);
    renderStudio();
    if (window.renderBankView && window.activeTab === 'bank') window.renderBankView();
    if (window.renderLearnPath) window.renderLearnPath();
  }

  function close() {
    if (scanning) return;
    const m = document.getElementById('scannerModal');
    if (m) m.classList.add('hidden');
  }

  function renderStudio(statusMsg = '', progressPct = 0) {
    const body = document.getElementById('scannerModalBody');
    if (!body) return;
    const userKey = getUserApiKey();
    const needsKey = serverHasKey === false && !userKey;

    if (draftExam) {
      renderPreview(body);
      return;
    }

    if (modalView === 'history') {
      renderHistory(body);
      return;
    }

    body.innerHTML = `
      ${renderModalTabsHtml()}
      <div class="scan-studio">
        <div class="scan-dropzone" id="scanDropzone">
          <div style="font-size:36px;line-height:1;margin-bottom:6px;">📷</div>
          <div style="font-family:var(--font-head);font-size:16px;font-weight:900;color:var(--text-strong);">
            Chọn hoặc chụp từ 1 đến ${MAX_PHOTOS} ảnh đề thi
          </div>
          <div style="font-size:12.5px;font-weight:600;color:var(--text-muted);margin:4px 0 12px;">
            Hỗ trợ trọn bộ 3 dạng chuẩn Bộ GD&amp;ĐT: <b>Trắc nghiệm (A/B/C/D)</b> • <b>Đúng/Sai (a/b/c/d)</b> • <b>Trả lời ngắn</b> + tự cắt hình vẽ!
          </div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
            <label class="duo-btn duo-btn-blue duo-btn-sm" style="cursor:pointer;">
              🖼️ Chọn nhiều ảnh (${photos.length}/${MAX_PHOTOS})
              <input type="file" id="scanFileInput" accept="image/*" multiple style="display:none;" ${scanning ? 'disabled' : ''} />
            </label>
            <label class="duo-btn duo-btn-green duo-btn-sm" style="cursor:pointer;">
              📸 Chụp bằng Camera
              <input type="file" id="scanCamInput" accept="image/*" capture="environment" style="display:none;" ${scanning ? 'disabled' : ''} />
            </label>
            ${photos.length ? `<button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="DuoScanner.clearPhotos()" ${scanning ? 'disabled' : ''}>🗑️ Xóa tất cả</button>` : ''}
          </div>
        </div>

        ${photos.length ? `
          <div class="scan-thumb-grid">
            ${photos.map((p, i) => `
              <div class="scan-thumb">
                <div class="st-badge">Trang ${i + 1}</div>
                <img src="${p.dataUrl}" alt="Trang ${i + 1}" style="transform:rotate(${p.rot}deg);" />
                <div class="st-actions">
                  <button onclick="DuoScanner.movePhoto(${i}, -1)" title="Đưa lên trước" ${i === 0 || scanning ? 'disabled' : ''}>◀</button>
                  <button onclick="DuoScanner.rotatePhoto(${i})" title="Xoay 90°" ${scanning ? 'disabled' : ''}>↻</button>
                  <button onclick="DuoScanner.movePhoto(${i}, 1)" title="Đưa ra sau" ${i === photos.length - 1 || scanning ? 'disabled' : ''}>▶</button>
                  <button onclick="DuoScanner.removePhoto(${i})" title="Xóa ảnh" style="color:var(--duo-red);" ${scanning ? 'disabled' : ''}>✕</button>
                </div>
              </div>`).join('')}
          </div>` : ''}

        <!-- Hỏi rõ người dùng: Có cần AI giải đáp án không? -->
        <div class="scan-opt-card">
          <div style="font-weight:900;font-size:14px;color:var(--text-strong);margin-bottom:8px;">
            🤖 Bạn có cần AI (Google Gemini 4 Hydrogen) giải đáp án ra luôn không?
          </div>
          <div class="scan-solve-grid">
            <button class="scan-solve-btn ${solveAnswers ? 'active' : ''}" onclick="DuoScanner.setSolveMode(true)" ${scanning ? 'disabled' : ''}>
              <div style="font-size:18px;">✅</div>
              <div>
                <strong>Có — Giải đáp án &amp; lời giải</strong>
                <small>Dùng API Gemini 4 Hydrogen giải chi tiết từng câu rồi tạo đề chấm điểm tự động</small>
              </div>
            </button>
            <button class="scan-solve-btn ${!solveAnswers ? 'active' : ''}" onclick="DuoScanner.setSolveMode(false)" ${scanning ? 'disabled' : ''}>
              <div style="font-size:18px;">📝</div>
              <div>
                <strong>Không — Chỉ tạo đề để tự làm</strong>
                <small>Quét siêu nhanh chuyển ảnh thành đề trên máy (không cần giải đáp án trước)</small>
              </div>
            </button>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
          <div>
            <label style="font-size:12px;font-weight:800;color:var(--text-muted);display:block;margin-bottom:4px;">Môn học gợi ý</label>
            <select id="scanSubjectSel" class="filter-select" style="width:100%;" onchange="DuoScanner.setSubjectHint(this.value)" ${scanning ? 'disabled' : ''}>
              ${['Tự nhận diện', 'Toán học 12', 'Vật lí 12', 'Hóa học 12', 'Tiếng Anh 12', 'Đánh giá năng lực'].map(s => `<option value="${s}" ${s === subjectHint ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="font-size:12px;font-weight:800;color:var(--text-muted);display:block;margin-bottom:4px;">Thời gian phòng thi</label>
            <select id="scanTimeSel" class="filter-select" style="width:100%;" onchange="DuoScanner.setTimeLimit(Number(this.value))" ${scanning ? 'disabled' : ''}>
              <option value="50" ${timeLimit === 50 ? 'selected' : ''}>50 phút (Lý / Hóa / Anh)</option>
              <option value="90" ${timeLimit === 90 ? 'selected' : ''}>90 phút (Toán 12)</option>
              <option value="150" ${timeLimit === 150 ? 'selected' : ''}>150 phút (ĐGNL)</option>
            </select>
          </div>
        </div>

        <details class="scan-key-box" ${needsKey ? 'open' : ''}>
          <summary style="cursor:pointer;font-size:12.5px;font-weight:800;color:${needsKey ? 'var(--duo-red)' : 'var(--text-muted)'};">
            ${serverHasKey
              ? `🔑 Kết nối API Gemini 4 Hydrogen: Đã sẵn sàng qua máy chủ D4C (${serverKeyCount >= 2 ? `${serverKeyCount} khóa dự phòng tự động đổi khi quá tải` : 'tùy chọn nhập khóa riêng'})`
              : (userKey ? '🔑 Đã lưu khóa API Google AI Studio cá nhân trên máy bạn' : '🔑 Nhập khóa API miễn phí Google AI Studio (Gemini 4 Hydrogen)')}
          </summary>
          <div style="margin-top:8px;display:grid;gap:6px;">
            <div style="font-size:12px;color:var(--text-muted);font-weight:600;">
              Lấy miễn phí trong 10 giây tại <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:var(--duo-blue);font-weight:800;">aistudio.google.com/apikey</a> (chỉ lưu cục bộ trên trình duyệt của bạn).
            </div>
            <input type="password" id="scanApiKeyInp" class="auth-inp" placeholder="Dán khóa API dạng AIzaSy..." value="${userKey.replace(/"/g, '&quot;')}" oninput="DuoScanner.saveKeyInput(this.value)" />
          </div>
        </details>

        ${scanning ? `
          <div class="scan-progress-box">
            <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:900;color:var(--duo-blue);margin-bottom:6px;">
              <span>⏳ ${statusMsg || 'Đang phân tích đề thi bằng Gemini 4 Hydrogen...'}</span>
              <span>${progressPct}%</span>
            </div>
            <div class="hub-progress-track" style="height:10px;"><div class="hub-progress-fill" style="width:${progressPct}%;background:var(--duo-blue);"></div></div>
          </div>` : ''}

        <button class="duo-btn duo-btn-green duo-btn-lg" style="width:100%;" onclick="DuoScanner.startScan()" ${!photos.length || scanning ? 'disabled' : ''}>
          ${scanning ? '⏳ Đang quét & dựng đề...' : `🚀 QUÉT ${photos.length || ''} ẢNH & TẠO ĐỀ NGAY`}
        </button>
      </div>`;

    const fi = document.getElementById('scanFileInput');
    const ci = document.getElementById('scanCamInput');
    if (fi) fi.addEventListener('change', e => addFiles(e.target.files));
    if (ci) ci.addEventListener('change', e => addFiles(e.target.files));

    const dz = document.getElementById('scanDropzone');
    if (dz) {
      dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('drag'); });
      dz.addEventListener('dragleave', () => dz.classList.remove('drag'));
      dz.addEventListener('drop', e => {
        e.preventDefault();
        dz.classList.remove('drag');
        if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
      });
    }
  }

  async function addFiles(fileList) {
    const arr = Array.from(fileList || []).filter(f => f.type.startsWith('image/'));
    if (!arr.length) return;
    const room = MAX_PHOTOS - photos.length;
    if (room <= 0) {
      if (window.showToast) window.showToast(`Tối đa ${MAX_PHOTOS} ảnh mỗi lần quét!`);
      return;
    }
    for (const f of arr.slice(0, room)) {
      try {
        const url = await readFileAsDataUrl(f);
        photos.push({ id: `${Date.now()}_${Math.random()}`, dataUrl: url, rot: 0, name: f.name });
      } catch {}
    }
    if (window.DuoSound) window.DuoSound.pop();
    renderStudio();
  }

  function rotatePhoto(idx) {
    if (!photos[idx]) return;
    photos[idx].rot = (photos[idx].rot + 90) % 360;
    renderStudio();
  }

  function movePhoto(idx, delta) {
    const ni = idx + delta;
    if (ni < 0 || ni >= photos.length) return;
    [photos[idx], photos[ni]] = [photos[ni], photos[idx]];
    renderStudio();
  }

  function removePhoto(idx) {
    photos.splice(idx, 1);
    renderStudio();
  }

  function clearPhotos() {
    photos = [];
    renderStudio();
  }

  function setSolveMode(v) { solveAnswers = !!v; renderStudio(); }
  function setSubjectHint(v) { subjectHint = v; }
  function setTimeLimit(v) { timeLimit = v || 50; }
  function saveKeyInput(v) { setUserApiKey(v); }

  // ==================== MULTI-PAGE SCAN PIPELINE ====================
  async function startScan() {
    if (!photos.length || scanning) return;
    scanning = true;
    const allQuestions = [];
    let detectedTitle = '';
    let detectedSubject = subjectHint !== 'Tự nhận diện' ? subjectHint : 'Tổng hợp';

    try {
      renderStudio('Đang nén & tối ưu độ nét ảnh chụp...', 8);
      const prepared = [];
      for (let i = 0; i < photos.length; i++) {
        const cleanUrl = await compressAndRotate(photos[i].dataUrl, photos[i].rot, 1600, 0.85);
        prepared.push(cleanUrl);
      }

      const totalBatches = Math.ceil(prepared.length / BATCH_SIZE);
      const customApiKey = getUserApiKey();

      for (let b = 0; b < totalBatches; b++) {
        const startIdx = b * BATCH_SIZE;
        const slice = prepared.slice(startIdx, startIdx + BATCH_SIZE);
        const pct = Math.min(92, Math.round(15 + ((b + 0.4) / totalBatches) * 75));
        renderStudio(
          `${solveAnswers ? 'AI đang đọc & giải đáp án' : 'AI đang số hóa'} trang ${startIdx + 1}–${startIdx + slice.length} / ${prepared.length}...`,
          pct
        );

        const prevLastQuestion = allQuestions.length ? (allQuestions[allQuestions.length - 1].num || allQuestions.length) : 0;
        let data = null;
        for (let tries = 0; tries < 2; tries++) {
          const resp = await fetch(`${API_BASE}/api/scan-exam`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              images: slice.map(url => ({ mimeType: 'image/jpeg', data: url.split(',')[1] })),
              solveAnswers,
              subjectHint,
              prevLastQuestion,
              customApiKey
            })
          });
          data = await resp.json().catch(() => ({ ok: false, error: 'Phản hồi máy chủ không hợp lệ.' }));
          if (resp.ok && data.ok) break;
          if ((resp.status === 502 || resp.status === 503 || resp.status === 429) && tries === 0) {
            renderStudio(`Máy chủ AI đang đông, tự động thử lại trang ${startIdx + 1}–${startIdx + slice.length}...`, pct);
            await new Promise(r => setTimeout(r, 2500));
            continue;
          }
          throw new Error(data.error || `Lỗi quét đề (${resp.status})`);
        }

        if (!detectedTitle && data.title) detectedTitle = data.title;
        if (detectedSubject === 'Tổng hợp' && data.subject) detectedSubject = data.subject;

        // Crop any detected figures directly from the compressed batch pages
        for (const q of (data.questions || [])) {
          let figImg = '';
          if (Array.isArray(q.figBox) && q.figBox.length === 4) {
            const localPage = slice[q.pageIdx] || slice[0];
            figImg = await cropFigFromDataUrl(localPage, q.figBox);
          }
          allQuestions.push({
            ...q,
            uid: `sc_${Date.now()}_${allQuestions.length + 1}`,
            image: figImg || undefined
          });
        }
      }

      if (!allQuestions.length) {
        throw new Error('Không tìm thấy câu hỏi nào trong ảnh. Hãy thử chụp rõ nét và đủ ánh sáng hơn!');
      }

      renderStudio('Hoàn tất dựng đề!', 100);
      draftNameEdited = false;
      showNameConfirm = false;
      draftExam = {
        id: `scan_${Date.now()}`,
        title: detectedTitle || `Đề tự Scan (${new Date().toLocaleDateString('vi-VN')})`,
        subject: detectedSubject,
        type: detectedSubject.includes('Toán') ? 'math-moet' : detectedSubject.includes('Anh') ? 'english-moet' : 'physics-moet',
        curriculum: '2018',
        timeLimit,
        solveAnswers,
        createdAt: Date.now(),
        questions: allQuestions
      };

      // Persist immediately in local scanned bank
      const saved = getSavedExams();
      saved.unshift(draftExam);
      saveExamsList(saved);
      if (window.renderBankView && window.activeTab === 'bank') window.renderBankView();
      if (window.renderLearnPath) window.renderLearnPath();
      if (window.DuoSound) window.DuoSound.fanfare();
      scanning = false;
      renderStudio();
    } catch (err) {
      scanning = false;
      if (window.DuoSound) window.DuoSound.wrong();
      if (window.showToast) window.showToast(`⚠️ ${err.message}`);
      renderStudio();
    }
  }

  // ==================== PREVIEW, NAMING PROMPT & LAUNCH ====================
  function renderPreview(body) {
    const qs = draftExam.questions || [];
    const mcqC = qs.filter(q => q.qType === 'mcq').length;
    const tfC = qs.filter(q => q.qType === 'tf').length;
    const shC = qs.filter(q => q.qType === 'short').length;

    body.innerHTML = `
      <div style="display:grid;gap:12px;">
        <div style="padding:14px 16px;border-radius:16px;background:var(--duo-green-soft);border:2px solid var(--duo-green);">
          <div style="font-size:12px;font-weight:900;color:var(--duo-green-dark);margin-bottom:6px;">
            ✅ QUÉT THÀNH CÔNG ${qs.length} CÂU HỎI (${draftExam.solveAnswers ? 'ĐÃ CÓ ĐÁP ÁN TỪ GEMINI 4 HYDROGEN' : 'CHẾ ĐỘ TỰ LÀM KHÔNG ĐÁP ÁN'})
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <span class="tag tag-blue">Phần I Trắc nghiệm: ${mcqC} câu</span>
            <span class="tag tag-purple">Phần II Đúng/Sai: ${tfC} câu</span>
            <span class="tag tag-gold">Phần III Trả lời ngắn: ${shC} câu</span>
            <span class="tag tag-green">⏱ ${draftExam.timeLimit} phút</span>
          </div>
        </div>

        <!-- Nhắc người dùng đặt tên đề trước khi vào làm để lưu vào Lịch sử đề tạo -->
        <div style="padding:14px 16px;border-radius:16px;background:${showNameConfirm ? 'var(--duo-gold-soft)' : 'var(--duo-blue-soft)'};border:2.5px solid ${showNameConfirm ? 'var(--duo-gold)' : 'var(--duo-blue)'};">
          <label for="scanDraftTitleInp" style="display:block;font-family:var(--font-head);font-size:14.5px;font-weight:900;color:var(--text-strong);margin-bottom:4px;">
            ✏️ Bạn muốn đặt tên đề thi này là gì?
          </label>
          <div style="font-size:12.5px;font-weight:700;color:var(--text-muted);margin-bottom:8px;line-height:1.45;">
            💡 Hãy đặt tên dễ nhớ (VD: <b>Đề KT 15p Lý Chương 2</b>, <b>Đề thi thử Toán THPT Chu Văn An</b>...) để hệ thống tự lưu vào mục <b>📂 Lịch sử đề tạo</b> — sau này bạn có thể mở ra làm lại bất cứ lúc nào!
          </div>
          <div style="display:flex;gap:8px;align-items:center;">
            <input type="text" id="scanDraftTitleInp" class="auth-inp" placeholder="Nhập tên đề thi của bạn..." value="${draftExam.title.replace(/"/g, '&quot;')}" oninput="DuoScanner.updateDraftTitle(this.value)" onkeydown="if(event.key==='Enter'){DuoScanner.launchDraft(true);}" style="font-weight:900;flex:1;background:var(--bg);" />
            <button type="button" class="duo-btn duo-btn-sm duo-btn-ghost" onclick="DuoScanner.clearDraftTitle()" title="Xóa tên gợi ý để gõ tên mới">✕</button>
          </div>
          ${showNameConfirm ? `
            <div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:var(--bg);font-size:12.5px;font-weight:800;color:var(--duo-orange-dark);">
              👆 Gợi ý: Bạn đang dùng tên tự động. Có thể gõ tên riêng ngay ở ô trên rồi bấm <b>Vào làm ngay</b>, hoặc bấm <b>Giữ tên này &amp; Vào làm luôn</b> bên dưới!
            </div>` : ''}
        </div>

        <div style="max-height:240px;overflow-y:auto;display:grid;gap:8px;padding-right:4px;" id="scanPreviewList">
          ${qs.map((q, i) => `
            <div style="padding:10px 12px;border-radius:12px;border:1.5px solid var(--border);background:var(--surface-soft);font-size:13px;">
              <div style="font-weight:900;color:var(--duo-blue);font-size:11.5px;margin-bottom:3px;">
                Câu ${i + 1} • ${q.qType === 'mcq' ? 'Trắc nghiệm' : q.qType === 'tf' ? 'Đúng / Sai' : 'Trả lời ngắn'}
                ${q.qType === 'mcq' && typeof q.answer === 'number' ? ` • ĐA: <b style="color:var(--duo-green-dark);">${LETTERS[q.answer]}</b>` : ''}
                ${q.qType === 'short' && q.answer ? ` • ĐA: <b style="color:var(--duo-green-dark);">${q.answer}</b>` : ''}
              </div>
              <div style="font-weight:700;color:var(--text-strong);">${q.question}</div>
              ${q.image ? `<img src="${q.image}" alt="Hình câu ${i + 1}" style="max-height:110px;border-radius:8px;margin-top:6px;border:1px solid var(--border);" />` : ''}
            </div>`).join('')}
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          ${showNameConfirm
            ? `<button class="duo-btn duo-btn-green duo-btn-lg" style="flex:1;" onclick="DuoScanner.launchDraft(true)">✅ GIỮ TÊN NÀY &amp; VÀO LÀM LUÔN</button>`
            : `<button class="duo-btn duo-btn-green duo-btn-lg" style="flex:1;" onclick="DuoScanner.launchDraft(false)">🚀 LƯU TÊN &amp; VÀO PHÒNG THI NGAY</button>`}
          <button class="duo-btn duo-btn-ghost duo-btn-lg" onclick="DuoScanner.switchModalView('history')">📂 Lịch sử đề tạo</button>
          <button class="duo-btn duo-btn-ghost duo-btn-lg" onclick="DuoScanner.backToStudio()">← Quét đề khác</button>
        </div>
      </div>`;

    if (window.renderMathIn) window.renderMathIn(body);
    setTimeout(() => {
      const inp = document.getElementById('scanDraftTitleInp');
      if (inp && showNameConfirm) { inp.focus(); inp.select(); }
    }, 30);
  }

  function updateDraftTitle(val) {
    if (!draftExam) return;
    draftNameEdited = true;
    showNameConfirm = false;
    draftExam.title = val.trim() || draftExam.title;
    const saved = getSavedExams();
    const hit = saved.find(x => x.id === draftExam.id);
    if (hit) { hit.title = draftExam.title; saveExamsList(saved); }
  }

  function clearDraftTitle() {
    const inp = document.getElementById('scanDraftTitleInp');
    if (inp) {
      inp.value = '';
      inp.focus();
      draftNameEdited = true;
    }
  }

  function backToStudio() {
    draftExam = null;
    draftNameEdited = false;
    showNameConfirm = false;
    photos = [];
    renderStudio();
  }

  function launchSaved(examId) {
    const exam = getSavedExams().find(x => x.id === examId);
    if (!exam) return;
    close();
    if (window.launchInteractiveQuiz) {
      window.launchInteractiveQuiz({
        ...exam,
        questions: (exam.questions || []).map(q => ({ ...q }))
      });
    }
  }

  function launchDraft(forceProceed = false) {
    if (!draftExam) return;
    const inp = document.getElementById('scanDraftTitleInp');
    const typed = inp ? inp.value.trim() : '';
    if (!typed) {
      showNameConfirm = true;
      if (window.showToast) window.showToast('✏️ Hãy nhập tên cho đề thi để dễ tìm làm lại trong Lịch sử đề tạo nhé!');
      renderStudio();
      return;
    }
    // Cập nhật tên mới nhất vào Lịch sử đề tạo
    draftExam.title = typed;
    const saved = getSavedExams();
    const hit = saved.find(x => x.id === draftExam.id);
    if (hit) { hit.title = draftExam.title; saveExamsList(saved); }

    // Nhắc nhẹ 1 lần nếu người dùng chưa đặt tên riêng
    if (!forceProceed && !draftNameEdited) {
      showNameConfirm = true;
      if (window.DuoSound) window.DuoSound.pop();
      renderStudio();
      return;
    }

    if (window.renderBankView && window.activeTab === 'bank') window.renderBankView();
    if (window.renderLearnPath) window.renderLearnPath();
    const ex = draftExam;
    close();
    if (window.launchInteractiveQuiz) {
      window.launchInteractiveQuiz({
        ...ex,
        questions: (ex.questions || []).map(q => ({ ...q }))
      });
    }
  }

  function deleteSaved(examId) {
    const next = getSavedExams().filter(x => x.id !== examId);
    saveExamsList(next);
    if (modalView === 'history') renderStudio();
    if (window.renderBankView && window.activeTab === 'bank') window.renderBankView();
    if (window.renderLearnPath) window.renderLearnPath();
    if (window.showToast) window.showToast('🗑️ Đã xóa đề khỏi Lịch sử đề tạo.');
  }

  function renderSavedBannerHtml() {
    const saved = getSavedExams();
    return `
      <div class="scan-entry-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
          <div>
            <div style="font-size:11px;font-weight:900;color:var(--duo-blue);letter-spacing:.05em;">📸 AI EXAM SCANNER • GEMINI 4 HYDROGEN (3 KHÓA DỰ PHÒNG)</div>
            <div style="font-family:var(--font-head);font-size:17px;font-weight:900;color:var(--text-strong);margin-top:2px;">Chụp 1–12 ảnh đề giấy → Biến thành đề thi tương tác ngay!</div>
            <div style="font-size:12.5px;font-weight:600;color:var(--text-muted);margin-top:2px;">Tự tách chuẩn Trắc nghiệm / Đúng-Sai / Trả lời ngắn, đặt tên &amp; lưu vào <b>Lịch sử đề tạo</b> để làm lại bất cứ lúc nào.</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="duo-btn duo-btn-blue duo-btn-sm" onclick="DuoScanner.open('scan')">📸 Scan Đề Ngay</button>
            <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="DuoScanner.openHistory()">📂 Lịch sử đề tạo (${saved.length})</button>
          </div>
        </div>
        ${saved.length ? `
          <div style="margin-top:12px;padding-top:10px;border-top:1.5px solid var(--border);display:grid;gap:6px;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <span style="font-size:12px;font-weight:900;color:var(--text-muted);">📂 LỊCH SỬ ĐỀ TẠO GẦN ĐÂY (${saved.length})</span>
              <button class="duo-btn duo-btn-sm duo-btn-ghost" style="padding:4px 10px;font-size:11.5px;" onclick="DuoScanner.openHistory()">Xem tất cả →</button>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px;">
              ${saved.slice(0, 6).map(ex => `
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:12px;background:var(--bg);border:1.5px solid var(--border);">
                  <div style="min-width:0;flex:1;cursor:pointer;" onclick="DuoScanner.launchSaved('${ex.id}')">
                    <div style="font-weight:800;font-size:13px;color:var(--text-strong);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${ex.title}</div>
                    <div style="font-size:11.5px;color:var(--text-muted);font-weight:700;">${ex.questions.length} câu • ${ex.solveAnswers ? '✅ Có ĐA' : '📝 Tự làm'}</div>
                  </div>
                  <button class="duo-btn duo-btn-sm duo-btn-green" onclick="DuoScanner.launchSaved('${ex.id}')">Làm lại</button>
                  <button class="duo-btn duo-btn-sm duo-btn-ghost" style="padding:5px 7px;" onclick="DuoScanner.renameSaved('${ex.id}')" title="Đổi tên">✏️</button>
                  <button class="duo-btn duo-btn-sm duo-btn-ghost" style="color:var(--duo-red);padding:5px 7px;" onclick="DuoScanner.deleteSaved('${ex.id}')" title="Xóa">✕</button>
                </div>`).join('')}
            </div>
          </div>` : ''}
      </div>`;
  }

  return {
    open,
    openHistory,
    switchModalView,
    setHistorySearch,
    renameSaved,
    close,
    rotatePhoto,
    movePhoto,
    removePhoto,
    clearPhotos,
    setSolveMode,
    setSubjectHint,
    setTimeLimit,
    saveKeyInput,
    startScan,
    updateDraftTitle,
    clearDraftTitle,
    backToStudio,
    launchDraft,
    launchSaved,
    deleteSaved,
    renderSavedBannerHtml
  };
})();
