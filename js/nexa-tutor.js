// ==================== NEXA AI TUTOR (1-CLICK STEP-BY-STEP EXPLAIN + SIMILAR DRILL • KEYS #2 & #3) ====================
window.NexaTutor = (function () {
  const API_BASE = 'https://onthi12-api.phong-xac-suat-online.workers.dev';
  const CACHE_KEY = 'nexa_tutor_cache_v1';
  const LETTERS = ['A', 'B', 'C', 'D'];
  let activePayload = null;
  let activeExplain = null;
  let similarState = null;
  let loadingExplain = false;
  let loadingSimilar = false;
  let memCache = {};

  try {
    memCache = JSON.parse(sessionStorage.getItem(CACHE_KEY) || '{}') || {};
  } catch { memCache = {}; }

  const ic = (name, sz = 15) => (window.nxIcon ? window.nxIcon(name, sz) : '');
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // Bảo vệ thẻ HTML nhưng vẫn giữ nguyên toàn bộ công thức $...$ cho KaTeX auto-render
  const safeMath = s => esc(s).replace(/\n/g, '<br>');

  function makeCacheKey(p) {
    const q = String(p.question || '').replace(/\s+/g, ' ').trim().slice(0, 140);
    return `${p.subject || ''}|${q}|${p.userAnswer || ''}`;
  }

  function saveCache(k, data) {
    memCache[k] = data;
    try {
      const keys = Object.keys(memCache);
      if (keys.length > 25) delete memCache[keys[0]];
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(memCache));
    } catch {}
  }

  function ensureModal() {
    let m = document.getElementById('nexaTutorModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'nexaTutorModal';
    m.className = 'modal-backdrop hidden';
    m.innerHTML = `
      <div class="modal-box" style="max-width:660px;max-height:92vh;display:flex;flex-direction:column;">
        <div class="modal-head">
          <h3 style="display:flex;align-items:center;gap:8px;font-size:16px;font-weight:800;">
            ${ic('sparkles', 17)} Gia sư AI NEXA — Giải thích từng bước
          </h3>
          <button type="button" class="modal-close" onclick="NexaTutor.close()">✕</button>
        </div>
        <div class="modal-body" id="nexaTutorBody" style="overflow-y:auto;"></div>
      </div>`;
    m.addEventListener('click', e => { if (e.target === m) close(); });
    document.body.appendChild(m);
    return m;
  }

  function close() {
    document.getElementById('nexaTutorModal')?.classList.add('hidden');
  }

  function render() {
    const body = document.getElementById('nexaTutorBody');
    if (!body || !activePayload) return;

    const qSnippet = String(activePayload.question || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    let explainHtml = '';

    if (loadingExplain) {
      explainHtml = `
        <div class="nx-tutor-loading">
          <div class="nx-tutor-spin">${ic('loader', 20)}</div>
          <div>
            <div style="font-weight:800;color:var(--text-strong);">Gia sư AI đang phân tích từng bước...</div>
            <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">Đang dùng kênh API Tutor riêng (Khóa #2 &amp; #3) — không ảnh hưởng hạn mức Scan đề.</div>
          </div>
        </div>`;
    } else if (activeExplain && activeExplain.error) {
      explainHtml = `
        <div class="nx-guide-trap">
          <div style="font-weight:800;color:#e11d48;margin-bottom:6px;">Không gọi được Gia sư AI</div>
          <div style="font-size:13px;margin-bottom:10px;">${esc(activeExplain.error)}</div>
          <button type="button" class="duo-btn duo-btn-blue duo-btn-sm" onclick="NexaTutor.retryExplain()">Thử lại ngay</button>
        </div>`;
    } else if (activeExplain && activeExplain.result) {
      const r = activeExplain.result;
      explainHtml = `
        <div class="nx-guide-summary">
          <div style="font-size:11px;font-weight:900;text-transform:uppercase;color:var(--nx-primary);margin-bottom:4px;">Bản chất &amp; Kết luận nhanh</div>
          <div>${safeMath(r.summary)}</div>
        </div>

        ${(r.steps && r.steps.length) ? `
          <div>
            <div style="font-size:12.5px;font-weight:800;color:var(--text-strong);margin-bottom:7px;">Các bước giải chi tiết</div>
            <div class="nx-tutor-steps">
              ${r.steps.map((st, idx) => `
                <div class="nx-tutor-step">
                  <span class="nx-tutor-step-num">${idx + 1}</span>
                  <div style="min-width:0;flex:1;">${safeMath(st)}</div>
                </div>`).join('')}
            </div>
          </div>` : ''}

        ${r.whyWrong ? `
          <div class="nx-tutor-box">
            <div style="font-size:11.5px;font-weight:800;color:var(--text-muted);margin-bottom:3px;">Phân tích lỗi hay nhầm</div>
            <div style="font-size:13px;line-height:1.55;color:var(--text-strong);">${safeMath(r.whyWrong)}</div>
          </div>` : ''}

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px;">
          ${r.formulaTip ? `
            <div class="nx-guide-fitem">
              <div style="font-size:11px;font-weight:900;text-transform:uppercase;color:var(--nx-primary);margin-bottom:3px;">Công thức / Mẹo nhớ</div>
              <div>${safeMath(r.formulaTip)}</div>
            </div>` : ''}
          ${r.trapNote ? `
            <div class="nx-guide-trap">
              <div style="font-size:11px;font-weight:900;text-transform:uppercase;color:#b45309;margin-bottom:3px;">Bẫy đề thi</div>
              <div>${safeMath(r.trapNote)}</div>
            </div>` : ''}
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding-top:4px;border-top:1px solid var(--border);">
          <span style="font-size:11.5px;color:var(--text-muted);font-weight:700;">
            ${activeExplain.fromCache ? 'Đã lưu đệm phiên học (0 token)' : `Kênh Tutor #${activeExplain.keySlot || 2} • ${esc(activeExplain.model || 'Gemini')}`}
          </span>
          <button type="button" class="duo-btn duo-btn-green duo-btn-sm" onclick="NexaTutor.generateSimilar()" ${loadingSimilar ? 'disabled' : ''}>
            ${ic('repeat', 14)} ${similarState && similarState.question ? 'Tạo câu tương tự khác' : 'Làm thử 1 câu tương tự'}
          </button>
        </div>`;
    }

    let similarHtml = '';
    if (loadingSimilar) {
      similarHtml = `
        <div class="nx-tutor-loading">
          <div class="nx-tutor-spin">${ic('loader', 18)}</div>
          <div style="font-size:13px;font-weight:700;color:var(--text-strong);">Đang tạo 1 câu tương tự đổi số liệu để bạn kiểm tra độ hiểu bài...</div>
        </div>`;
    } else if (similarState && similarState.error) {
      similarHtml = `<div class="nx-guide-trap">Không tạo được câu tương tự: ${esc(similarState.error)}</div>`;
    } else if (similarState && similarState.question) {
      const sq = similarState.question;
      const chosen = similarState.chosen;
      const revealed = chosen !== null && chosen !== undefined;
      similarHtml = `
        <div class="nx-tutor-similar">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
            <span style="font-size:11.5px;font-weight:900;text-transform:uppercase;color:var(--nx-primary);letter-spacing:.04em;">Bài kiểm tra lại hiểu bài (Câu tương tự)</span>
            ${revealed ? `<span class="nx-m-pill ${chosen === sq.answer ? 'mastered' : 'weak'}">${chosen === sq.answer ? 'Chuẩn xác!' : `Đáp án đúng: ${LETTERS[sq.answer]}`}</span>` : ''}
          </div>
          <div style="font-size:14px;font-weight:700;color:var(--text-strong);line-height:1.55;margin-bottom:10px;">${safeMath(sq.question)}</div>
          <div style="display:grid;gap:7px;">
            ${(sq.options || []).map((opt, idx) => {
              let cls = 'opt';
              if (revealed) {
                if (idx === sq.answer) cls += ' correct';
                else if (idx === chosen && chosen !== sq.answer) cls += ' wrong';
              }
              return `
                <button type="button" class="${cls}" style="padding:9px 12px;font-size:13.5px;" ${revealed ? 'disabled' : ''} onclick="NexaTutor.answerSimilar(${idx})">
                  <span class="opt-letter">${LETTERS[idx]}</span>
                  <span>${safeMath(opt)}</span>
                </button>`;
            }).join('')}
          </div>
          ${revealed ? `
            <div class="explain-box" style="margin-top:10px;">
              <strong>Lời giải câu tương tự:</strong> ${safeMath(sq.explain || '')}
            </div>` : ''}
        </div>`;
    }

    body.innerHTML = `
      <div style="display:grid;gap:12px;">
        <div class="nx-tutor-qpreview">
          <div style="font-size:11px;font-weight:800;color:var(--text-muted);margin-bottom:3px;">
            ${esc(activePayload.subject || 'THPT 12')}${activePayload.correctAnswer ? ` • Đáp án đúng: ${esc(activePayload.correctAnswer)}` : ''}${activePayload.userAnswer ? ` • Bạn chọn: ${esc(activePayload.userAnswer)}` : ''}
          </div>
          <div style="font-size:13px;font-weight:600;color:var(--text-strong);line-height:1.5;">${safeMath(qSnippet)}</div>
        </div>
        ${explainHtml}
        ${similarHtml}
      </div>`;

    if (window.renderMathIn) window.renderMathIn(body);
  }

  async function fetchExplain(forceRefresh = false) {
    const ck = makeCacheKey(activePayload);
    if (!forceRefresh && memCache[ck]) {
      activeExplain = { ...memCache[ck], fromCache: true };
      loadingExplain = false;
      render();
      return;
    }
    loadingExplain = true;
    activeExplain = null;
    render();
    try {
      const resp = await fetch(`${API_BASE}/api/ai-tutor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'explain', ...activePayload })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok) throw new Error(data.error || `HTTP ${resp.status}`);
      activeExplain = { result: data.result, model: data.model, keySlot: data.keySlot, fromCache: false };
      saveCache(ck, activeExplain);
    } catch (err) {
      activeExplain = { error: err?.message || 'Lỗi kết nối máy chủ Gia sư AI.' };
    } finally {
      loadingExplain = false;
      render();
    }
  }

  function openExplain(payload) {
    if (!payload || !payload.question) return;
    if (window.DuoSound) window.DuoSound.pop();
    activePayload = {
      subject: payload.subject || 'THPT 12',
      qType: payload.qType || 'mcq',
      question: String(payload.question || ''),
      options: Array.isArray(payload.options) ? payload.options : [],
      items: Array.isArray(payload.items) ? payload.items : [],
      correctAnswer: String(payload.correctAnswer || ''),
      userAnswer: String(payload.userAnswer || ''),
      existingExplain: String(payload.existingExplain || '')
    };
    similarState = null;
    loadingSimilar = false;
    const m = ensureModal();
    m.classList.remove('hidden');
    fetchExplain(false);
  }

  function retryExplain() {
    if (!activePayload) return;
    fetchExplain(true);
  }

  async function generateSimilar() {
    if (!activePayload || loadingSimilar) return;
    if (window.DuoSound) window.DuoSound.pop();
    loadingSimilar = true;
    similarState = null;
    render();
    try {
      const resp = await fetch(`${API_BASE}/api/ai-tutor`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'similar', ...activePayload })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || !data.ok || !data.question) throw new Error(data.error || `HTTP ${resp.status}`);
      similarState = { question: data.question, chosen: null };
    } catch (err) {
      similarState = { error: err?.message || 'Không tạo được câu tương tự.' };
    } finally {
      loadingSimilar = false;
      render();
    }
  }

  function answerSimilar(idx) {
    if (!similarState || !similarState.question || similarState.chosen !== null) return;
    similarState.chosen = idx;
    const isRight = idx === similarState.question.answer;
    if (window.DuoSound) {
      if (isRight) window.DuoSound.correct(2);
      else window.DuoSound.wrong();
    }
    render();
  }

  return {
    openExplain,
    retryExplain,
    generateSimilar,
    answerSimilar,
    close
  };
})();
