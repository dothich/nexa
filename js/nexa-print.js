// ==================== NEXA CLEAN PRINT / PDF EXAM EXPORTER (A4 STUDENT SHEET + ANSWER KEY) ====================
window.NexaPrint = (function () {
  const LETTERS = ['A', 'B', 'C', 'D'];
  const TF_LETTERS = ['a', 'b', 'c', 'd'];

  function ic(name, sz = 15) {
    return window.nxIcon ? window.nxIcon(name, sz) : '';
  }

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  let currentExam = null;

  function ensureModal() {
    let m = document.getElementById('nexaPrintModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'nexaPrintModal';
    m.className = 'modal-backdrop hidden';
    m.innerHTML = `
      <div class="modal-box" style="max-width:480px;">
        <div class="modal-head">
          <h3 style="font-size:16px;font-weight:800;display:flex;align-items:center;gap:8px;">
            ${ic('file-text', 17)} In / Xuất Đề Thi PDF Chuẩn A4
          </h3>
          <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="NexaPrint.close()">Đóng</button>
        </div>
        <div class="modal-body" id="nexaPrintBody"></div>
      </div>`;
    m.addEventListener('click', e => { if (e.target === m) close(); });
    document.body.appendChild(m);
    return m;
  }

  function close() {
    document.getElementById('nexaPrintModal')?.classList.add('hidden');
  }

  function openPrintModal(exam) {
    if (!exam || !Array.isArray(exam.questions) || !exam.questions.length) {
      if (window.showToast) window.showToast('Đề này chưa có danh sách câu hỏi văn bản để xuất PDF!');
      return;
    }
    const textQs = exam.questions.filter(q => q.question && !(q.crops && q.crops.length));
    if (!textQs.length) {
      if (window.showToast) window.showToast('Đề dạng ảnh cắt gốc chưa hỗ trợ xuất bản in chữ — hãy dùng đề Scan AI hoặc đề lý thuyết!');
      return;
    }
    currentExam = { ...exam, questions: textQs };
    ensureModal().classList.remove('hidden');
    const body = document.getElementById('nexaPrintBody');
    if (!body) return;

    const mcqC = textQs.filter(q => q.qType === 'mcq').length;
    const tfC = textQs.filter(q => q.qType === 'tf').length;
    const shC = textQs.filter(q => q.qType === 'short').length;

    body.innerHTML = `
      <div style="display:grid;gap:12px;">
        <div style="padding:12px 14px;border-radius:8px;background:var(--surface-soft);border:1px solid var(--border);">
          <div style="font-weight:800;font-size:14.5px;color:var(--text-strong);">${esc(currentExam.title || 'Đề thi NEXA')}</div>
          <div style="font-size:12px;font-weight:600;color:var(--text-muted);margin-top:4px;">
            ${esc(currentExam.subject || 'Tổng hợp')} • ${textQs.length} câu (${mcqC} TN${tfC ? ` • ${tfC} Đ/S` : ''}${shC ? ` • ${shC} TLN` : ''}) • ${currentExam.timeLimit || 50} phút
          </div>
        </div>

        <div style="display:grid;gap:8px;">
          <button type="button" class="duo-btn duo-btn-green" style="justify-content:flex-start;padding:12px 14px;text-align:left;" onclick="NexaPrint.exportHtml(false)">
            ${ic('file-text', 18)}
            <div>
              <div style="font-weight:800;">Bản Đề Học Sinh (Không hiện đáp án)</div>
              <div style="font-size:11.5px;opacity:.9;font-weight:500;">Đủ khung Họ tên, SBD, Mã đề chuẩn A4 — sẵn sàng in phát giấy hoặc lưu PDF</div>
            </div>
          </button>

          <button type="button" class="duo-btn duo-btn-blue" style="justify-content:flex-start;padding:12px 14px;text-align:left;" onclick="NexaPrint.exportHtml(true)">
            ${ic('check-circle', 18)}
            <div>
              <div style="font-weight:800;">Bản Giáo Viên (Đáp án &amp; Lời giải chi tiết)</div>
              <div style="font-size:11.5px;opacity:.9;font-weight:500;">Tô đậm đáp án đúng, kèm bảng đáp án tổng hợp + lời giải KaTeX chuẩn từng câu</div>
            </div>
          </button>
        </div>

        <div style="font-size:12px;color:var(--text-muted);line-height:1.45;">
          Mẹo: Khi cửa sổ in hiện ra, chọn máy in <b>Lưu dưới dạng PDF (Save as PDF)</b> và tắt mục "Đầu trang và chân trang" để bản PDF sạch đẹp nhất.
        </div>
      </div>`;
  }

  async function openForCommunityId(examId) {
    if (window.DuoScanner?.getSavedCount) {
      try {
        const saved = JSON.parse(localStorage.getItem('d4c_scanned_exams_v1') || '[]');
        const hit = saved.find(x => x.id === examId);
        if (hit && hit.questions?.length) {
          openPrintModal(hit);
          return;
        }
      } catch {}
    }
    try {
      if (window.showToast) window.showToast('Đang tải đề để chuẩn bị bản in...');
      const resp = await fetch(`https://onthi12-api.phong-xac-suat-online.workers.dev/api/user-exams/${encodeURIComponent(examId)}`);
      const data = await resp.json();
      if (!resp.ok || !data.ok || !data.exam) throw new Error(data.error || 'Không tải được đề.');
      openPrintModal(data.exam);
    } catch (err) {
      if (window.showToast) window.showToast(`Lỗi tải đề in: ${err.message}`);
    }
  }

  function buildPrintableDocument(exam, withAnswers) {
    const qs = exam.questions || [];
    const mcqs = qs.filter(q => q.qType === 'mcq');
    const tfs = qs.filter(q => q.qType === 'tf');
    const shorts = qs.filter(q => q.qType === 'short');

    const renderMcq = (q, i) => {
      const opts = q.options || [];
      const shortOpts = opts.every(o => String(o || '').length <= 22);
      const medOpts = !shortOpts && opts.every(o => String(o || '').length <= 48);
      const colsClass = shortOpts ? 'opts-4' : medOpts ? 'opts-2' : 'opts-1';
      return `
        <div class="q-item">
          <div class="q-stem"><strong>Câu ${i + 1}.</strong> ${q.question}</div>
          ${q.image ? `<div class="q-img"><img src="${q.image}" alt="Hình câu ${i + 1}" /></div>` : ''}
          <div class="opts ${colsClass}">
            ${opts.map((o, oi) => {
              const isRight = withAnswers && q.answer === oi;
              return `<div class="opt ${isRight ? 'is-right' : ''}"><strong>${LETTERS[oi]}.</strong> ${o}</div>`;
            }).join('')}
          </div>
          ${withAnswers && q.explain ? `<div class="q-exp"><strong>Lời giải:</strong> ${q.explain}</div>` : ''}
        </div>`;
    };

    const renderTf = (q, i) => `
      <div class="q-item">
        <div class="q-stem"><strong>Câu ${i + 1}.</strong> ${q.question}</div>
        ${q.image ? `<div class="q-img"><img src="${q.image}" alt="Hình câu ${i + 1}" /></div>` : ''}
        <div class="tf-list">
          ${(q.items || []).map((it, idx) => `
            <div class="tf-line">
              <strong>${TF_LETTERS[idx]})</strong> ${it.text}
              ${withAnswers && typeof it.answer === 'boolean' ? ` <span class="tf-key">[${it.answer ? 'ĐÚNG' : 'SAI'}]</span>` : ''}
            </div>`).join('')}
        </div>
        ${withAnswers && q.explain ? `<div class="q-exp"><strong>Lời giải:</strong> ${q.explain}</div>` : ''}
      </div>`;

    const renderShort = (q, i) => `
      <div class="q-item">
        <div class="q-stem"><strong>Câu ${i + 1}.</strong> ${q.question}</div>
        ${q.image ? `<div class="q-img"><img src="${q.image}" alt="Hình câu ${i + 1}" /></div>` : ''}
        ${withAnswers
          ? `<div class="q-exp"><strong>Đáp số:</strong> ${esc(q.answer || '—')}${q.unit ? ` (${esc(q.unit)})` : ''}${q.explain ? `<br><strong>Lời giải:</strong> ${q.explain}` : ''}</div>`
          : `<div class="short-blank">Đáp số: ........................................... ${q.unit ? `(${esc(q.unit)})` : ''}</div>`}
      </div>`;

    const answerSummaryHtml = withAnswers && mcqs.length ? `
      <div class="ans-table-wrap">
        <div class="part-title">BẢNG ĐÁP ÁN TỔNG HỢP PHẦN I (TRẮC NGHIỆM)</div>
        <div class="ans-grid">
          ${mcqs.map((q, i) => `<div class="ans-cell"><span>${i + 1}</span><b>${typeof q.answer === 'number' ? LETTERS[q.answer] : '—'}</b></div>`).join('')}
        </div>
      </div>` : '';

    return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${esc(exam.title || 'Đề thi NEXA')}${withAnswers ? ' — Đáp án & Lời giải' : ''}</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css">
  <style>
    @page { size: A4; margin: 16mm 15mm; }
    * { box-sizing: border-box; }
    body {
      font-family: "Times New Roman", "Be Vietnam Pro", Georgia, serif;
      font-size: 12.5pt;
      line-height: 1.48;
      color: #111;
      margin: 0;
      padding: 20px;
      background: #f3f4f6;
    }
    .sheet {
      max-width: 210mm;
      margin: 0 auto;
      background: #fff;
      padding: 18mm 16mm;
      box-shadow: 0 2px 12px rgba(0,0,0,0.08);
    }
    .toolbar {
      max-width: 210mm;
      margin: 0 auto 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      font-family: system-ui, sans-serif;
    }
    .tb-btn {
      padding: 9px 16px;
      border-radius: 7px;
      border: 1px solid #cbd5e1;
      background: #4f46e5;
      color: #fff;
      font-weight: 700;
      font-size: 13.5px;
      cursor: pointer;
    }
    .tb-btn.sec { background: #fff; color: #0f172a; }
    .exam-header {
      display: grid;
      grid-template-columns: 1fr 1.2fr;
      gap: 12px;
      border-bottom: 1.5px solid #111;
      padding-bottom: 10px;
      margin-bottom: 12px;
      text-align: center;
    }
    .hdr-left h4, .hdr-right h4 { margin: 0; font-size: 11.5pt; text-transform: uppercase; }
    .hdr-sub { font-size: 11pt; font-style: italic; margin-top: 3px; }
    .student-row {
      display: flex;
      justify-content: space-between;
      gap: 14px;
      font-size: 11.5pt;
      margin-bottom: 14px;
      padding-bottom: 8px;
      border-bottom: 1px dashed #94a3b8;
    }
    .part-title {
      font-weight: 700;
      font-size: 12pt;
      margin: 14px 0 8px;
      text-transform: uppercase;
    }
    .q-item { margin-bottom: 11px; break-inside: avoid; }
    .q-stem { margin-bottom: 4px; }
    .q-img { text-align: center; margin: 6px 0; }
    .q-img img { max-height: 170px; max-width: 90%; object-fit: contain; }
    .opts { display: grid; gap: 3px 14px; margin-left: 12px; }
    .opts-4 { grid-template-columns: repeat(4, 1fr); }
    .opts-2 { grid-template-columns: repeat(2, 1fr); }
    .opts-1 { grid-template-columns: 1fr; }
    .opt.is-right { font-weight: 700; color: #047857; text-decoration: underline; }
    .tf-list { margin-left: 14px; display: grid; gap: 3px; }
    .tf-key { font-weight: 700; color: #047857; }
    .q-exp {
      margin: 5px 0 0 12px;
      padding: 6px 10px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 5px;
      font-size: 11pt;
    }
    .short-blank { margin: 4px 0 0 12px; font-style: italic; color: #475569; }
    .ans-table-wrap { margin-top: 18px; padding-top: 10px; border-top: 1.5px solid #111; break-inside: avoid; }
    .ans-grid { display: grid; grid-template-columns: repeat(10, 1fr); border-top: 1px solid #111; border-left: 1px solid #111; margin-top: 6px; }
    .ans-cell { border-right: 1px solid #111; border-bottom: 1px solid #111; text-align: center; padding: 3px 2px; font-size: 10.5pt; display: flex; flex-direction: column; }
    .ans-cell span { font-size: 9pt; color: #475569; }
    .end-mark { text-align: center; font-weight: 700; margin-top: 18px; letter-spacing: 0.08em; }
    @media print {
      body { background: #fff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { box-shadow: none; padding: 0; max-width: none; }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div style="font-size:13px;color:#334155;"><strong>NEXA Print Studio</strong> — Bản ${withAnswers ? 'Đáp án & Lời giải chi tiết' : 'Đề Học Sinh (A4)'}</div>
    <div style="display:flex;gap:8px;">
      <button class="tb-btn" onclick="window.print()">In / Lưu PDF ngay</button>
      <button class="tb-btn sec" onclick="window.close()">Đóng tab</button>
    </div>
  </div>
  <div class="sheet">
    <div class="exam-header">
      <div class="hdr-left">
        <h4>HỌC VIỆN LUYỆN THI NEXA</h4>
        <div class="hdr-sub">Đề ôn luyện chuẩn GDPT 2018</div>
      </div>
      <div class="hdr-right">
        <h4>${esc(exam.title || 'ĐỀ KIỂM TRA')}</h4>
        <div class="hdr-sub">Môn: ${esc(exam.subject || 'Tổng hợp')} • Thời gian: ${exam.timeLimit || 50} phút${withAnswers ? ' (CÓ ĐÁP ÁN)' : ''}</div>
      </div>
    </div>
    ${!withAnswers ? `
      <div class="student-row">
        <span>Họ và tên thí sinh: ....................................................</span>
        <span>Số báo danh: ..........................</span>
      </div>` : ''}

    ${mcqs.length ? `<div class="part-title">PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn (${mcqs.length} câu)</div>${mcqs.map(renderMcq).join('')}` : ''}
    ${tfs.length ? `<div class="part-title">PHẦN II. Câu trắc nghiệm đúng sai (${tfs.length} câu)</div>${tfs.map(renderTf).join('')}` : ''}
    ${shorts.length ? `<div class="part-title">PHẦN III. Câu trắc nghiệm trả lời ngắn (${shorts.length} câu)</div>${shorts.map(renderShort).join('')}` : ''}

    ${answerSummaryHtml}
    <div class="end-mark">——— HẾT ———</div>
  </div>
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"></script>
  <script>
    window.addEventListener('load', function() {
      if (window.renderMathInElement) {
        renderMathInElement(document.body, {
          delimiters: [
            { left: '$$', right: '$$', display: true },
            { left: '$', right: '$', display: false }
          ],
          throwOnError: false
        });
      }
      setTimeout(function() { window.print(); }, 450);
    });
  </script>
</body>
</html>`;
  }

  function exportHtml(withAnswers) {
    if (!currentExam) return;
    const html = buildPrintableDocument(currentExam, !!withAnswers);
    const w = window.open('', '_blank');
    if (!w) {
      if (window.showToast) window.showToast('Trình duyệt đang chặn cửa sổ bật lên — hãy cho phép mở tab mới để xuất PDF!');
      return;
    }
    w.document.open();
    w.document.write(html);
    w.document.close();
    close();
  }

  return {
    openPrintModal,
    openForCommunityId,
    exportHtml,
    close
  };
})();
