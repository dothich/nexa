// ==================== D4C EXAM SCANNER ENGINE (GEMINI 4 HYDROGEN INTERACTIONS API) ====================
const GEMINI_INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1/interactions';
const MODEL_ID = 'gemini-4-hydrogen';

const SCAN_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string' },
    subject: {
      type: 'string',
      enum: ['Toán học 12', 'Vật lí 12', 'Hóa học 12', 'Tiếng Anh 12', 'Đánh giá năng lực', 'Tổng hợp']
    },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          num: { type: 'integer' },
          partLabel: { type: 'string' },
          qType: { type: 'string', enum: ['mcq', 'tf', 'short'] },
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          items: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                text: { type: 'string' },
                answer: { type: ['boolean', 'null'] }
              },
              required: ['text', 'answer']
            }
          },
          answerIndex: { type: ['integer', 'null'] },
          shortAnswer: { type: 'string' },
          explain: { type: 'string' },
          pageIdx: { type: 'integer' },
          figBox: { type: 'array', items: { type: 'integer' } }
        },
        required: ['num', 'qType', 'question', 'options', 'items', 'answerIndex', 'shortAnswer', 'explain', 'pageIdx', 'figBox']
      }
    }
  },
  required: ['title', 'subject', 'questions']
};

function buildPrompt({ solveAnswers, subjectHint, prevLastQuestion }) {
  const solveRule = solveAnswers
    ? `CHẾ ĐỘ CÓ GIẢI ĐÁP ÁN (BẮT BUỘC):
- Nếu trong ảnh có sẵn bảng đáp án hoặc khoanh tròn đáp án đúng rõ ràng, ưu tiên đọc chính xác đáp án đó và kiểm tra lại.
- Nếu đề KHÔNG có sẵn đáp án, hãy TỰ GIẢI CHÍNH XÁC từng câu và TUYỆT ĐỐI KHÔNG ĐỂ TRỐNG ĐÁP ÁN (không trả về null):
  * Với qType="mcq": BẮT BUỘC điền answerIndex (0=A, 1=B, 2=C, 3=D) và explain (lời giải ngắn gọn, rõ ràng). Nếu thiếu ngữ cảnh trang trước, hãy chọn phương án hợp lý nhất theo kiến thức/ngữ pháp và ghi chú trong explain.
  * Với qType="tf": giải đúng từng ý hiển thị -> BẮT BUỘC điền answer=true hoặc false (không null) cho mọi ý trong items, kèm explain giải thích từng ý.
  * Với qType="short": giải ra kết quả số cuối cùng gọn gàng (VD: "12,5" hoặc "-4" hoặc "0,25") vào shortAnswer, kèm explain.`
    : `CHẾ ĐỘ KHÔNG CẦN GIẢI ĐÁP ÁN:
- Chỉ trích xuất thật chính xác đề bài, công thức và các lựa chọn.
- Nếu trang ảnh KHÔNG có bảng đáp án in sẵn: đặt answerIndex=null (với mcq), answer=null cho từng ý (với tf), shortAnswer="" (với short) và explain="".`;

  const contRule = prevLastQuestion
    ? `\nNGỮ CẢNH TRANG TRƯỚC: Câu cuối cùng của đợt trước là Câu ${prevLastQuestion}. Không lặp lại câu đã trích xuất đầy đủ ở trang trước; nếu câu đó bị cắt dở sang đầu trang này thì ghép hoàn chỉnh.`
    : '';

  return `Bạn là chuyên gia số hóa đề thi THPT Quốc Gia Việt Nam (chương trình GDPT 2018 & 2006) cực kỳ chính xác.
Hãy đọc toàn bộ các trang ảnh đề thi theo đúng thứ tự (pageIdx bắt đầu từ 0) và trích xuất TẤT CẢ câu hỏi thành JSON đúng schema.

QUY TẮC PHÂN LOẠI 3 DẠNG CÂU HỎI CHUẨN BỘ GD&ĐT:
1. Trắc nghiệm 4 phương án A, B, C, D -> qType = "mcq":
   - options phải có ĐÚNG 4 phần tử tương ứng A, B, C, D (BỎ tiền tố "A.", "B.", "C.", "D." ở đầu mỗi lựa chọn).
   - items = [], shortAnswer = "".
2. Câu trắc nghiệm Đúng / Sai có 4 ý a), b), c), d) -> qType = "tf":
   - question là phần dẫn/đề chung của câu.
   - items có ĐÚNG 4 phần tử tương ứng a, b, c, d (BỎ tiền tố "a)", "b)", "c)", "d)" ở đầu mỗi ý).
   - options = [], answerIndex = null, shortAnswer = "".
3. Câu trả lời ngắn (không có A/B/C/D và không có 4 ý Đúng/Sai a,b,c,d) -> qType = "short":
   - options = [], items = [], answerIndex = null.

QUY TẮC CÔNG THỨC TOÁN / LÝ / HÓA (KATEX) & HÌNH VẼ:
- MỌI công thức toán học, phân số, căn bậc hai/ba, lũy thừa, tích phân, đạo hàm, vectơ, công thức hóa học phải bọc trong dấu $...$ chuẩn LaTeX KaTeX (VD: $\\frac{x+1}{x-2}$, $\\sqrt{x^2+1}$, $\\vec{u}=(1;-2;3)$, $\\text{H}_2\\text{SO}_4$, $\\Delta U = A + Q$).
- KHÔNG được để lỗi ký tự đặc biệt hay vỡ công thức. Dùng \\Delta thay cho ký hiệu tổng sigma nếu là độ biến thiên.
- Nếu câu hỏi có đồ thị hàm số, hình học không gian, mạch điện, bảng biến thiên hoặc hình minh họa quan trọng: trả về figBox = [y0, x0, y1, x1] theo thang tọa độ chuẩn hóa 0..1000 trên trang pageIdx (nếu không có hình vẽ thì figBox = []).
- Môn học gợi ý từ người dùng: ${subjectHint || 'Tự nhận diện'}.${contRule}

${solveRule}`;
}

function fixBalancedDollar(str) {
  let s = String(str || '').trim();
  // Repair LaTeX commands mangled when JSON.parse interprets \t, \f, \b, \r as control chars
  s = s
    .replace(/\t(ext|imes|an|o\b|heta|au|riangle|op)/g, '\\t$1')
    .replace(/\f(rac|orall)/g, '\\f$1')
    .replace(/\x08(eta|ar|egin|inom|ig|ot)/g, '\\b$1')
    .replace(/\r(ight|ho|angle|m\b|ef)/g, '\\r$1');
  // Normalize \( ... \) and \[ ... \] into $...$ for KaTeX auto-render consistency
  s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$').replace(/\\\[([\s\S]*?)\\\]/g, '$$$1$$');
  // Replace escaped \$ temporarily to count real math $
  const placeholder = '__ESCAPED_DOLLAR__';
  const temp = s.replace(/\\\$/g, placeholder);
  const count = (temp.match(/\$/g) || []).length;
  if (count % 2 === 1) s += '$';
  return s;
}

function stripOptPrefix(str) {
  return fixBalancedDollar(String(str || '').replace(/^\s*([A-Da-d])[\.\)\:\-]\s*/, '').trim());
}

export function normalizeScannedPayload(raw, solveAnswers) {
  const title = String(raw?.title || 'Đề thi tự Scan NEXA').trim().slice(0, 120) || 'Đề thi tự Scan NEXA';
  const subject = String(raw?.subject || 'Tổng hợp').trim();
  const inQs = Array.isArray(raw?.questions) ? raw.questions : [];
  const outQs = [];

  for (let i = 0; i < inQs.length; i++) {
    const q = inQs[i] || {};
    const qText = fixBalancedDollar(q.question || '');
    if (!qText || qText.length < 3) continue;

    const qType = ['mcq', 'tf', 'short'].includes(q.qType) ? q.qType : 'mcq';
    const num = Number.isInteger(q.num) && q.num > 0 ? q.num : (outQs.length + 1);
    const pageIdx = Number.isInteger(q.pageIdx) && q.pageIdx >= 0 ? q.pageIdx : 0;
    let figBox = [];
    if (Array.isArray(q.figBox) && q.figBox.length === 4 && q.figBox.every(v => Number.isFinite(Number(v)))) {
      const [y0, x0, y1, x1] = q.figBox.map(v => Math.max(0, Math.min(1000, Math.round(Number(v)))));
      if (y1 - y0 >= 40 && x1 - x0 >= 40) figBox = [y0, x0, y1, x1];
    }

    const base = {
      uid: `scan_${num}_${i}`,
      num,
      partLabel: String(q.partLabel || '').trim(),
      qType,
      question: qText,
      explain: solveAnswers ? fixBalancedDollar(q.explain || '') : '',
      pageIdx,
      figBox
    };

    if (qType === 'mcq') {
      const opts = (Array.isArray(q.options) ? q.options : []).slice(0, 4).map(stripOptPrefix);
      while (opts.length < 4) opts.push('(Thiếu phương án)');
      let ans = (typeof q.answerIndex === 'number' && q.answerIndex >= 0 && q.answerIndex <= 3) ? q.answerIndex : null;
      if (!solveAnswers && ans === null) ans = null;
      outQs.push({ ...base, options: opts, answer: ans });
    } else if (qType === 'tf') {
      const rawItems = Array.isArray(q.items) ? q.items.slice(0, 4) : [];
      const items = rawItems
        .map(it => ({
          text: stripOptPrefix(it?.text || ''),
          answer: typeof it?.answer === 'boolean' ? it.answer : null
        }))
        .filter(it => it.text && it.text !== '(Thiếu mệnh đề)');
      if (!items.length) continue;
      outQs.push({ ...base, items });
    } else {
      const ansStr = String(q.shortAnswer || '').trim();
      const accept = [];
      if (ansStr) {
        accept.push(ansStr);
        const dotForm = ansStr.replace(/,/g, '.').replace(/\s+/g, '');
        const commaForm = dotForm.replace(/\./g, ',');
        if (!accept.includes(dotForm)) accept.push(dotForm);
        if (!accept.includes(commaForm)) accept.push(commaForm);
      }
      outQs.push({ ...base, answer: ansStr, accept });
    }
  }

  return { title, subject, questions: outQs };
}

function extractInteractionText(respJson) {
  if (typeof respJson?.output_text === 'string' && respJson.output_text.trim()) {
    return respJson.output_text.trim();
  }
  const steps = Array.isArray(respJson?.steps) ? respJson.steps : [];
  let collected = '';
  for (const st of steps) {
    if (st?.type !== 'model_output') continue;
    for (const part of (st.content || [])) {
      if (part?.type === 'text' && typeof part.text === 'string') {
        collected += part.text;
      }
    }
  }
  if (collected.trim()) return collected.trim();
  // Fallback in case outputs[] format is returned
  const outputs = Array.isArray(respJson?.outputs) ? respJson.outputs : [];
  for (const o of outputs) {
    if (o?.type === 'text' && typeof o.text === 'string') collected += o.text;
  }
  return collected.trim();
}

export async function handleScanExam(request, env, jsonResp) {
  const body = await request.json().catch(() => ({}));
  const images = Array.isArray(body.images) ? body.images.slice(0, 4) : [];
  const rawText = String(body.rawText || '').trim().slice(0, 32000);
  const sourceFileName = String(body.sourceFileName || '').trim().slice(0, 120);
  if (!images.length && !rawText) {
    return jsonResp(request, { ok: false, error: 'Chưa có ảnh hoặc nội dung file đề thi nào để quét!' }, 400);
  }

  const keyCandidates = [
    String(body.customApiKey || '').trim(),
    String(env.GEMINI_API_KEY || '').trim(),
    String(env.GEMINI_API_KEY_2 || '').trim(),
    String(env.GEMINI_API_KEY_3 || '').trim()
  ].filter(Boolean);
  const apiKeys = [...new Set(keyCandidates)];
  if (!apiKeys.length) {
    return jsonResp(request, {
      ok: false,
      code: 'NO_API_KEY',
      error: 'Chưa cấu hình khóa API Google (Gemini 4 Hydrogen). Hãy dán khóa miễn phí lấy tại aistudio.google.com/apikey vào ô Khóa API!'
    }, 400);
  }

  const solveAnswers = body.solveAnswers !== false;
  const subjectHint = String(body.subjectHint || 'Tự nhận diện').slice(0, 40);
  const prevLastQuestion = Number.isInteger(body.prevLastQuestion) ? body.prevLastQuestion : 0;

  const inputParts = [];
  for (const img of images) {
    const mime = String(img?.mimeType || 'image/jpeg');
    const data = String(img?.data || '').replace(/^data:[^;]+;base64,/, '').trim();
    if (!data) continue;
    inputParts.push({ type: 'image', mime_type: mime, data });
  }
  if (!inputParts.length && !rawText) {
    return jsonResp(request, { ok: false, error: 'Dữ liệu ảnh hoặc file không hợp lệ.' }, 400);
  }
  const promptText = buildPrompt({ solveAnswers, subjectHint, prevLastQuestion });
  if (rawText) {
    inputParts.push({
      type: 'text',
      text: `${promptText}\n\n=== NỘI DUNG FILE ĐỀ THI${sourceFileName ? ` (${sourceFileName})` : ''} ===\n${rawText}`
    });
  } else {
    inputParts.push({ type: 'text', text: promptText });
  }

  const FALLBACK_1 = 'gemini-3.5-flash-lite';
  const FALLBACK_2 = 'gemini-3.1-flash-lite';
  // Ưu tiên giữ nguyên chất lượng Gemini 4 Hydrogen bằng cách xoay ngay sang Key 2 -> Key 3 khi Key 1 quá tải/hết quota!
  const models = [MODEL_ID, FALLBACK_1, FALLBACK_2];
  const plan = [];
  for (let mIdx = 0; mIdx < models.length; mIdx++) {
    for (let kIdx = 0; kIdx < apiKeys.length; kIdx++) {
      const isLastKeyOfModel = kIdx === apiKeys.length - 1;
      plan.push({
        model: models[mIdx],
        key: apiKeys[kIdx],
        keySlot: kIdx + 1,
        // Đổi sang khóa dự phòng gần như tức thì (150ms); chỉ chờ ngắn khi đổi sang tầng model kế tiếp
        waitMs: isLastKeyOfModel ? (mIdx < models.length - 1 ? 800 : 0) : 150
      });
    }
  }

  let lastStatus = 500;
  let lastErrText = '';
  let usedModel = MODEL_ID;
  let usedKeySlot = 1;

  for (let i = 0; i < plan.length; i++) {
    usedModel = plan[i].model;
    usedKeySlot = plan[i].keySlot;
    const reqPayload = {
      model: usedModel,
      store: false,
      input: inputParts,
      generation_config: {
        thinking_level: solveAnswers ? 'medium' : 'low',
        temperature: 0.1
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: SCAN_SCHEMA
      }
    };

    const resp = await fetch(GEMINI_INTERACTIONS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': plan[i].key
      },
      body: JSON.stringify(reqPayload)
    });

    lastStatus = resp.status;
    if (resp.ok) {
      const data = await resp.json();
      const rawText = extractInteractionText(data);
      if (!rawText) {
        if (i + 1 < plan.length) {
          if (plan[i].waitMs > 0) await new Promise(r => setTimeout(r, plan[i].waitMs));
          continue;
        }
        return jsonResp(request, { ok: false, error: 'AI không trả về dữ liệu câu hỏi.' }, 502);
      }
      let parsed;
      try {
        const cleanJson = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
        parsed = JSON.parse(cleanJson);
      } catch (e) {
        if (i + 1 < plan.length) {
          if (plan[i].waitMs > 0) await new Promise(r => setTimeout(r, plan[i].waitMs));
          continue;
        }
        return jsonResp(request, { ok: false, error: 'Lỗi phân tích JSON từ AI: ' + e.message }, 502);
      }
      const normalized = normalizeScannedPayload(parsed, solveAnswers);
      return jsonResp(request, {
        ok: true,
        model: usedModel,
        keySlot: usedKeySlot,
        keyPoolSize: apiKeys.length,
        solveAnswers,
        ...normalized
      });
    }

    lastErrText = await resp.text().catch(() => '');
    const retryable = [401, 403, 429, 500, 502, 503, 504].includes(resp.status);
    if (retryable && i + 1 < plan.length) {
      if (plan[i].waitMs > 0) await new Promise(r => setTimeout(r, plan[i].waitMs));
      continue;
    }
    break;
  }

  if (lastStatus === 401 || lastStatus === 403) {
    return jsonResp(request, { ok: false, code: 'BAD_API_KEY', error: 'Các khóa API Google đều bị từ chối hoặc chưa bật quyền Gemini API.' }, 401);
  }
  if (lastStatus === 429) {
    return jsonResp(request, { ok: false, code: 'RATE_LIMIT', error: `Cả ${apiKeys.length} khóa API miễn phí đang tạm chạm giới hạn tốc độ (429). Đợi 15–30 giây rồi bấm quét lại nhé!` }, 429);
  }
  return jsonResp(request, { ok: false, error: `Lỗi Google API (${lastStatus}): ${lastErrText.slice(0, 260)}` }, 502);
}
