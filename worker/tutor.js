// ==================== NEXA AI TUTOR ENGINE (DEDICATED 2-KEY POOL: GEMINI_API_KEY_2 & GEMINI_API_KEY_3) ====================
const GEMINI_INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1/interactions';
const TUTOR_MODELS = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];

const EXPLAIN_SCHEMA = {
  type: 'object',
  properties: {
    summary: { type: 'string' },
    steps: { type: 'array', items: { type: 'string' } },
    whyWrong: { type: 'string' },
    trapNote: { type: 'string' },
    formulaTip: { type: 'string' }
  },
  required: ['summary', 'steps', 'whyWrong', 'trapNote', 'formulaTip']
};

const SIMILAR_SCHEMA = {
  type: 'object',
  properties: {
    question: { type: 'string' },
    options: { type: 'array', items: { type: 'string' } },
    explain: { type: 'string' },
    answerIndex: { type: 'integer' }
  },
  required: ['question', 'options', 'explain', 'answerIndex']
};

function fixBalancedDollar(str) {
  const s = String(str || '').trim();
  if (!s) return '';
  const count = (s.match(/\$/g) || []).length;
  return count % 2 === 1 ? s.replace(/\$/g, '') : s;
}

function collectTutorKeys(env) {
  // CHỈ sử dụng 2 khóa dự phòng #2 và #3 dành riêng cho AI Tutor (không đụng Khóa #1 của Scanner!)
  const raw = [
    { key: String(env.GEMINI_API_KEY_2 || '').trim(), keySlot: 2 },
    { key: String(env.GEMINI_API_KEY_3 || '').trim(), keySlot: 3 }
  ].filter(k => k.key);

  const seen = new Set();
  const unique = raw.filter(k => {
    if (seen.has(k.key)) return false;
    seen.add(k.key);
    return true;
  });

  // Xoay nhẹ theo phút để chia đều tải giữa 2 khóa #2 và #3
  if (unique.length === 2 && Math.floor(Date.now() / 60000) % 2 === 1) {
    return [unique[1], unique[0]];
  }
  return unique;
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
      if (part?.type === 'text' && typeof part.text === 'string') collected += part.text;
    }
  }
  if (collected.trim()) return collected.trim();
  const outputs = Array.isArray(respJson?.outputs) ? respJson.outputs : [];
  for (const o of outputs) {
    if (o?.type === 'text' && typeof o.text === 'string') collected += o.text;
  }
  return collected.trim();
}

function parseJsonRobust(rawText) {
  const text = String(rawText || '').trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : text;
  try {
    return JSON.parse(candidate);
  } catch {}
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
  }
  throw new Error('Không phân tích được phản hồi JSON từ Gia sư AI.');
}

async function callTutorGemini({ keyObj, model, prompt, schema, timeoutMs = 26000 }) {
  const reqPayload = {
    model,
    store: false,
    input: [{ type: 'text', text: prompt }],
    generation_config: {
      thinking_level: 'low',
      temperature: 0.2
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema
    }
  };

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const resp = await fetch(GEMINI_INTERACTIONS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': keyObj.key
      },
      body: JSON.stringify(reqPayload),
      signal: ctrl.signal
    });
    const raw = await resp.text();
    let json = null;
    try { json = JSON.parse(raw); } catch {}
    if (!resp.ok) {
      const msg = json?.error?.message || raw.slice(0, 220) || `HTTP ${resp.status}`;
      return { ok: false, status: resp.status, error: msg };
    }
    const text = extractInteractionText(json);
    if (!text) return { ok: false, status: 502, error: 'AI trả về phản hồi rỗng.' };
    const parsed = parseJsonRobust(text);
    return { ok: true, data: parsed, model, keySlot: keyObj.keySlot };
  } catch (err) {
    return { ok: false, status: 0, error: err?.name === 'AbortError' ? 'Hết thời gian chờ AI (timeout).' : String(err?.message || err) };
  } finally {
    clearTimeout(timer);
  }
}

function buildExplainPrompt(body) {
  const subject = String(body.subject || 'THPT Lớp 12').trim();
  const qType = String(body.qType || 'mcq');
  const question = String(body.question || '').trim().slice(0, 1800);
  const options = Array.isArray(body.options) ? body.options.slice(0, 4) : [];
  const tfItems = Array.isArray(body.items) ? body.items.slice(0, 4) : [];
  const correctAnswer = String(body.correctAnswer || '').trim().slice(0, 300);
  const userAnswer = String(body.userAnswer || '').trim().slice(0, 300);
  const existingExplain = String(body.existingExplain || '').trim().slice(0, 800);

  let detailBlock = '';
  if (qType === 'mcq' && options.length) {
    detailBlock = 'Các phương án:\n' + options.map((o, i) => `${['A', 'B', 'C', 'D'][i]}. ${o}`).join('\n');
  } else if (qType === 'tf' && tfItems.length) {
    detailBlock = 'Các mệnh đề Đúng/Sai:\n' + tfItems.map((it, i) => `${['a', 'b', 'c', 'd'][i]}) ${it.text} [ĐA: ${it.answer === true ? 'Đúng' : it.answer === false ? 'Sai' : '?'}]`).join('\n');
  }

  return `Bạn là Gia sư AI chuyên luyện thi THPT Quốc gia Việt Nam (GDPT 2018), giải thích cực kỳ dễ hiểu, súc tích, thân thiện và chính xác 100%.

Môn học: ${subject}
Đề bài:
${question}
${detailBlock}
Đáp án đúng của hệ thống: ${correctAnswer || '(hãy tự giải chính xác)'}
Học sinh đã chọn: ${userAnswer || '(chưa chọn)'}
${existingExplain ? `Lời giải ngắn có sẵn: ${existingExplain}` : ''}

YÊU CẦU XUẤT JSON (tiếng Việt chuẩn, mọi công thức Toán/Lí/Hóa bọc gọn trong $...$ chuẩn KaTeX, tuyệt đối không thừa dấu $ lẻ):
1. "summary": 1-2 câu chốt bản chất kiến thức & kết luận đáp án rõ ràng.
2. "steps": Mảng 3-5 bước giải cực rõ ràng, ngắn gọn, có phép tính cụ thể từng bước để học sinh trung bình cũng hiểu ngay.
3. "whyWrong": Nếu học sinh chọn sai (khác đáp án đúng), phân tích ngắn gọn vì sao dễ chọn nhầm đáp án đó; nếu học sinh chọn đúng hoặc chưa chọn, nêu nhanh sai lầm phổ biến nhất của học sinh ở câu này.
4. "trapNote": 1 câu chỉ đích danh "bẫy đề thi" hay gặp ở dạng bài này.
5. "formulaTip": 1 công thức hoặc mẹo ghi nhớ nhanh (bọc công thức trong $...$).`;
}

function buildSimilarPrompt(body) {
  const subject = String(body.subject || 'THPT Lớp 12').trim();
  const question = String(body.question || '').trim().slice(0, 1500);
  const options = Array.isArray(body.options) ? body.options.slice(0, 4) : [];

  return `Bạn là giáo viên ra đề THPT Quốc gia Việt Nam (GDPT 2018).
Dựa trên câu hỏi gốc dưới đây (môn ${subject}), hãy tạo **ĐÚNG 1 CÂU HỎI TRẮC NGHIỆM 4 LỰA CHỌN (A/B/C/D) TƯƠNG TỰ** cùng dạng kiến thức nhưng **ĐỔI SỐ LIỆU / NGỮ CẢNH KHÁC** để học sinh tự kiểm tra xem đã hiểu thật chưa!

Câu hỏi gốc:
${question}
${options.length ? 'Các phương án gốc: ' + options.join(' | ') : ''}

QUY TẮC BẮT BUỘC:
- Viết "explain" (giải chi tiết, tính toán đầy đủ) TRƯỚC rồi mới chốt "answerIndex" (0=A, 1=B, 2=C, 3=D) khớp 100% với kết quả trong "explain"!
- 4 phương án trong "options" phải KHÔNG ghi tiền tố "A.", "B.", "C.", "D." và phải hợp lý, có tính nhiễu đúng chuẩn thi THPT (tuyệt đối không tạo đáp án vô lý).
- Bọc mọi công thức Toán/Lí/Hóa trong $...$ chuẩn KaTeX (cân bằng dấu $).`;
}

export async function handleAiTutor(request, env, jsonResp) {
  const body = await request.json().catch(() => ({}));
  const action = body.action === 'similar' ? 'similar' : 'explain';
  const question = String(body.question || '').trim();
  if (!question || question.length < 4) {
    return jsonResp(request, { ok: false, error: 'Thiếu nội dung câu hỏi để Gia sư AI phân tích.' }, 400);
  }

  const keys = collectTutorKeys(env);
  if (!keys.length) {
    return jsonResp(request, { ok: false, error: 'Chưa cấu hình Khóa API #2/#3 cho Gia sư AI trên Worker.' }, 503);
  }

  const prompt = action === 'similar' ? buildSimilarPrompt(body) : buildExplainPrompt(body);
  const schema = action === 'similar' ? SIMILAR_SCHEMA : EXPLAIN_SCHEMA;

  let lastErr = 'Gia sư AI tạm thời quá tải.';
  for (const model of TUTOR_MODELS) {
    for (const keyObj of keys) {
      const res = await callTutorGemini({ keyObj, model, prompt, schema });
      if (res.ok && res.data) {
        if (action === 'explain') {
          const d = res.data;
          return jsonResp(request, {
            ok: true,
            action: 'explain',
            model: res.model,
            keySlot: res.keySlot,
            result: {
              summary: fixBalancedDollar(d.summary),
              steps: (Array.isArray(d.steps) ? d.steps : []).map(fixBalancedDollar).filter(Boolean),
              whyWrong: fixBalancedDollar(d.whyWrong),
              trapNote: fixBalancedDollar(d.trapNote),
              formulaTip: fixBalancedDollar(d.formulaTip)
            }
          });
        } else {
          const d = res.data;
          const opts = (Array.isArray(d.options) ? d.options : [])
            .slice(0, 4)
            .map(o => fixBalancedDollar(String(o || '').replace(/^[A-Da-d]\s*[.):]\s*/, '').trim()));
          while (opts.length < 4) opts.push('Phương án khác');
          const ans = (Number.isInteger(d.answerIndex) && d.answerIndex >= 0 && d.answerIndex <= 3) ? d.answerIndex : 0;
          return jsonResp(request, {
            ok: true,
            action: 'similar',
            model: res.model,
            keySlot: res.keySlot,
            question: {
              qType: 'mcq',
              question: fixBalancedDollar(d.question),
              options: opts,
              answer: ans,
              explain: fixBalancedDollar(d.explain)
            }
          });
        }
      }
      lastErr = res.error || lastErr;
      // Nếu lỗi 429/quota hoặc 5xx thì xoay sang khóa #2/#3 hoặc model dự phòng ngay
    }
  }

  return jsonResp(request, { ok: false, error: `Gia sư AI (Khóa #2 & #3) tạm thời bận: ${lastErr}` }, 502);
}
