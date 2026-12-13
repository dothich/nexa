// ==================== NEXA TURBO EXAM SCANNER ENGINE (GEMINI 4 HYDROGEN • PARALLEL 3-KEY) ====================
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
          unit: { type: 'string' },
          explain: { type: 'string' },
          pageIdx: { type: 'integer' },
          figBox: { type: 'array', items: { type: 'integer' } }
        },
        required: ['num', 'qType', 'question', 'options', 'items', 'answerIndex', 'shortAnswer', 'unit', 'explain', 'pageIdx', 'figBox']
      }
    }
  },
  required: ['title', 'subject', 'questions']
};

function buildPrompt({ solveAnswers, subjectHint, prevLastQuestion }) {
  const solveRule = solveAnswers
    ? `CHẾ ĐỘ GIẢI ĐÁP ÁN NHANH & CHÍNH XÁC:
- Nếu ảnh có sẵn đáp án/khoanh đúng thì ưu tiên đọc chuẩn đáp án đó.
- Nếu chưa có đáp án: giải chính xác từng câu, KHÔNG để null:
  * qType="mcq": điền answerIndex (0=A,1=B,2=C,3=D), unit="".
  * qType="tf": điền answer=true/false cho đủ 4 ý a,b,c,d, unit="".
  * qType="short":
    - BƯỚC 1: Xác định rõ ĐƠN VỊ đề bài yêu cầu (VD: "lít", "cm", "m/s", "kJ", "J", "g", "mol", "%", "°C", "triệu đồng"...). Ghi ngắn gọn đơn vị đó vào trường "unit" (nếu không có đơn vị thì unit=""). Nếu đề hỏi đại lượng có đơn vị mà câu dẫn chưa ghi rõ đơn vị kết quả, hãy ghi đơn vị chuẩn (SI hoặc đơn vị dùng trong đề) vào trường "unit" để học sinh biết cần đổi về đơn vị nào!
    - BƯỚC 2: Tính kết quả theo đúng đơn vị trong "unit", và điền VÀO "shortAnswer" CHỈ DUY NHẤT GIÁ TRỊ SỐ THUẦN TÚY (chỉ gồm dấu '-', chữ số và dấu phẩy ','; TUYỆT ĐỐI KHÔNG VIẾT KÈM ĐƠN VỊ). Ví dụ: tính ra 300 lít -> shortAnswer="300", unit="lít"; tính ra 12,5 m/s -> shortAnswer="12,5", unit="m/s".
- Trường "explain": VIẾT SIÊU SÚC TÍCH (tối đa 1–2 dòng, chỉ nêu công thức then chốt & phép tính ra đáp số) để tiết kiệm tối đa thời gian tạo đề.`
    : `CHẾ ĐỘ CHỈ TRÍCH XUẤT ĐỀ (SIÊU TỐC):
- Chỉ đọc chuẩn đề bài, công thức KaTeX và các lựa chọn.
- Với qType="short": vẫn xác định đơn vị đề bài yêu cầu ghi vào trường "unit" (VD: "lít", "cm", "" nếu không có).
- Nếu không có đáp án in sẵn: answerIndex=null (mcq), answer=null (tf), shortAnswer="", explain="".`;

  const contRule = prevLastQuestion
    ? `\nNGỮ CẢNH: Đợt trước kết thúc ở Câu ${prevLastQuestion}. Không lặp lại câu đã có; nếu đầu trang là phần nối tiếp thì ghép trọn vẹn.`
    : '';

  return `Bạn là chuyên gia số hóa đề thi THPT Việt Nam (GDPT 2018 & 2006) chính xác tuyệt đối. Đọc toàn bộ trang ảnh (pageIdx từ 0) và xuất JSON đúng schema.

3 DẠNG CÂU HỎI:
1. Trắc nghiệm A/B/C/D -> qType="mcq", options gồm đúng 4 chuỗi (bỏ tiền tố "A.", "B.", "C.", "D."), items=[], shortAnswer="", unit="".
2. Đúng/Sai a,b,c,d -> qType="tf", items gồm đúng 4 phần tử (bỏ tiền tố "a)", "b)", "c)", "d)"), options=[], answerIndex=null, shortAnswer="", unit="".
3. Trả lời ngắn -> qType="short", options=[], items=[], answerIndex=null, unit="đơn vị đề yêu cầu (hoặc rỗng)", shortAnswer="CHỈ GHI SỐ THUẦN TÚY, KHÔNG ĐƠN VỊ".

CÔNG THỨC & HÌNH VẼ:
- Bọc mọi công thức Toán/Lý/Hóa trong $...$ chuẩn KaTeX (VD: $\\frac{x+1}{x-2}$, $\\sqrt{x^2+1}$, $\\Delta U=A+Q$, $\\text{H}_2\\text{SO}_4$). Dùng \\Delta thay cho sigma nếu là độ biến thiên.
- Chỉ trả figBox=[y0,x0,y1,x1] (0..1000) khi câu thực sự có đồ thị/hình học/mạch điện/bảng biến thiên; không có thì figBox=[].
- Môn gợi ý: ${subjectHint || 'Tự nhận diện'}.${contRule}

${solveRule}`;
}

function fixBalancedDollar(str) {
  let s = String(str || '').trim();
  s = s
    .replace(/\t(ext|imes|an|o\b|heta|au|riangle|op)/g, '\\t$1')
    .replace(/\f(rac|orall)/g, '\\f$1')
    .replace(/\x08(eta|ar|egin|inom|ig|ot)/g, '\\b$1')
    .replace(/\r(ight|ho|angle|m\b|ef)/g, '\\r$1');
  s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$').replace(/\\\[([\s\S]*?)\\\]/g, '$$$1$$');
  const placeholder = '__ESCAPED_DOLLAR__';
  const temp = s.replace(/\\\$/g, placeholder);
  const count = (temp.match(/\$/g) || []).length;
  if (count % 2 === 1) s += '$';
  return s;
}

function stripOptPrefix(str) {
  return fixBalancedDollar(String(str || '').replace(/^\s*([A-Da-d])[\.\)\:\-]\s*/, '').trim());
}

// Tách chuẩn CHỈ PHẦN SỐ và đơn vị cho câu Trả lời ngắn (VD: "300 lít" -> num="300", unit="lít")
function cleanShortNumericAnswer(rawAns, rawUnit, questionText) {
  let unit = String(rawUnit || '').replace(/^\s*\(|\)\s*$/g, '').trim();
  let ans = String(rawAns || '').replace(/\$/g, '').trim();

  if (ans) {
    // Bỏ tiền tố kiểu "x =", "V =", "Đáp án:", "≈"
    ans = ans.replace(/^(?:đáp\s*(?:án|số)|kết\s*quả|[a-zA-Z]\s*=)\s*[:=≈]?\s*/i, '').trim();
    // Khớp số thực hoặc phân số ở đầu chuỗi + phần đơn vị phía sau (nếu AI lỡ viết kèm)
    const m = ans.match(/^([+-]?\d+(?:[.,]\d+)?(?:\s*\/\s*[+-]?\d+(?:[.,]\d+)?)?)(?:\s*(.*))$/);
    if (m) {
      let numPart = m[1].replace(/\s+/g, '');
      const tail = (m[2] || '').trim().replace(/^[\(\[]|[\)\]\.]+$/g, '').trim();
      if (!unit && tail && tail.length <= 24 && !/^\d/.test(tail)) {
        unit = tail;
      }
      // Chuẩn hóa bỏ số 0 thừa sau dấu thập phân (VD: 300,00 -> 300; 12,50 -> 12,5)
      if (!numPart.includes('/')) {
        const dot = numPart.replace(',', '.');
        if (/^[+-]?\d+\.\d+$/.test(dot)) {
          numPart = String(Number(dot)).replace('.', ',');
        }
      }
      ans = numPart;
    }
  }

  // Nếu chưa có unit thì thử nhận diện nhanh từ đề bài (VD: "theo đơn vị lít", "tính bằng cm", "(đơn vị: kJ)")
  if (!unit && questionText) {
    const uMatch = String(questionText).match(/(?:theo\s+đơn\s+vị|đơn\s+vị(?:\s+là|\s*[:])|tính\s+(?:theo|bằng)\s+(?:đơn\s+vị\s+)?)\s*([A-Za-zÀ-ỹ°%Ωµμ/\^\d²³\-\.]{1,18})/i);
    if (uMatch && uMatch[1]) {
      const cand = uMatch[1].replace(/[.,;:?!\)]+$/, '').trim();
      if (cand && !/^(nào|bao|nhiêu|sau|đây|trên)$/i.test(cand)) unit = cand;
    }
  }

  const accept = [];
  if (ans) {
    accept.push(ans);
    const dotForm = ans.replace(/,/g, '.').replace(/\s+/g, '');
    const commaForm = dotForm.replace(/\./g, ',');
    if (!accept.includes(dotForm)) accept.push(dotForm);
    if (!accept.includes(commaForm)) accept.push(commaForm);
    // Nếu là phân số đơn giản (VD 1/2), chấp nhận luôn số thập phân tương đương (0,5 / 0.5)
    const fm = dotForm.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
    if (fm && Number(fm[2]) !== 0) {
      const dec = Number((Number(fm[1]) / Number(fm[2])).toFixed(4));
      const decDot = String(dec);
      const decCom = decDot.replace('.', ',');
      if (!accept.includes(decDot)) accept.push(decDot);
      if (!accept.includes(decCom)) accept.push(decCom);
    }
  }
  return { answer: ans, unit: unit.slice(0, 28), accept };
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
      const cleaned = cleanShortNumericAnswer(q.shortAnswer, q.unit, qText);
      outQs.push({
        ...base,
        answer: cleaned.answer,
        unit: cleaned.unit,
        accept: cleaned.accept
      });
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
  const outputs = Array.isArray(respJson?.outputs) ? respJson.outputs : [];
  for (const o of outputs) {
    if (o?.type === 'text' && typeof o.text === 'string') collected += o.text;
  }
  return collected.trim();
}

export async function handleScanExam(request, env, jsonResp) {
  const t0 = Date.now();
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

  // Xoay điểm bắt đầu khóa API theo preferredKeySlot để 3 luồng song song chia đều ra 3 API key!
  const prefSlot = Number.isInteger(body.preferredKeySlot) ? Math.abs(body.preferredKeySlot) % apiKeys.length : 0;
  const rotatedKeys = apiKeys.map((_, idx) => ({
    key: apiKeys[(idx + prefSlot) % apiKeys.length],
    keySlot: ((idx + prefSlot) % apiKeys.length) + 1
  }));

  const solveAnswers = body.solveAnswers !== false;
  const speedMode = body.speedMode === 'deep' ? 'deep' : 'turbo';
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
  // Turbo: thinking_level='low' (có giải) / 'minimal' (không giải) -> nhanh gấp 10 lần, vẫn chuẩn xác!
  const thinkingLevel = !solveAnswers ? 'minimal' : (speedMode === 'deep' ? 'medium' : 'low');

  const callSingleModel = async (model, keyObj, timeoutMs) => {
    const tTry = Date.now();
    const reqPayload = {
      model,
      store: false,
      input: inputParts,
      generation_config: {
        thinking_level: thinkingLevel,
        temperature: 0.1
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: SCAN_SCHEMA
      }
    };
    let resp;
    try {
      resp = await fetch(GEMINI_INTERACTIONS_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': keyObj.key
        },
        body: JSON.stringify(reqPayload),
        signal: AbortSignal.timeout(timeoutMs)
      });
    } catch (fetchErr) {
      return { ok: false, status: 504, errText: String(fetchErr?.message || 'Timeout'), model, keySlot: keyObj.keySlot, ms: Date.now() - tTry };
    }
    if (!resp.ok) {
      const errText = await resp.text().catch(() => '');
      return { ok: false, status: resp.status, errText, model, keySlot: keyObj.keySlot, ms: Date.now() - tTry };
    }
    const data = await resp.json().catch(() => null);
    const outText = extractInteractionText(data);
    if (!outText) {
      return { ok: false, status: 502, errText: 'AI không trả về dữ liệu câu hỏi.', model, keySlot: keyObj.keySlot, ms: Date.now() - tTry };
    }
    try {
      const cleanJson = outText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
      const parsed = JSON.parse(cleanJson);
      return { ok: true, status: 200, parsed, model, keySlot: keyObj.keySlot, ms: Date.now() - tTry };
    } catch (e) {
      return { ok: false, status: 502, errText: 'JSON lỗi: ' + e.message, model, keySlot: keyObj.keySlot, ms: Date.now() - tTry };
    }
  };

  const attempts = [];
  const makeSuccessResp = (res) => {
    const normalized = normalizeScannedPayload(res.parsed, solveAnswers);
    return jsonResp(request, {
      ok: true,
      model: res.model,
      keySlot: res.keySlot,
      keyPoolSize: apiKeys.length,
      speedMode,
      elapsedMs: Date.now() - t0,
      attempts,
      solveAnswers,
      ...normalized
    });
  };

  // CHẾ ĐỘ SIÊU TỐC (SMART HEDGED RACE):
  // Ưu tiên Gemini 4 Hydrogen trước; nếu quá 8 giây Hydrogen chưa kịp trả về (server Google đang nghẽn)
  // -> phóng song song Gemini 3.5 Flash Lite trên khóa dự phòng, ai trả về chuẩn JSON trước lấy ngay!
  if (speedMode === 'turbo') {
    const primaryKey = rotatedKeys[0];
    const hedgeKey = rotatedKeys[1] || rotatedKeys[0];
    const primaryPromise = callSingleModel(MODEL_ID, primaryKey, 18000);

    const earlyWinner = await Promise.race([
      primaryPromise.then(r => ({ tag: 'primary', res: r })),
      new Promise(resolve => setTimeout(() => resolve({ tag: 'hedge_now' }), 5000))
    ]);

    if (earlyWinner.tag === 'primary') {
      attempts.push({ model: earlyWinner.res.model, keySlot: earlyWinner.res.keySlot, status: earlyWinner.res.status, ms: earlyWinner.res.ms });
      if (earlyWinner.res.ok) return makeSuccessResp(earlyWinner.res);
    } else {
      // Hydrogen quá 8s -> chạy đua song song cùng gemini-3.5-flash-lite để cắt đuôi trễ 2 phút xuống còn ~12s!
      const hedgePromise = callSingleModel(FALLBACK_1, hedgeKey, 20000);
      const raceResult = await new Promise(resolve => {
        let settled = false;
        let finishedCount = 0;
        const results = [];
        const onDone = (res) => {
          attempts.push({ model: res.model, keySlot: res.keySlot, status: res.status, ms: res.ms });
          results.push(res);
          finishedCount++;
          if (res.ok && !settled) {
            settled = true;
            resolve(res);
          } else if (finishedCount >= 2 && !settled) {
            settled = true;
            resolve(results[results.length - 1]);
          }
        };
        primaryPromise.then(onDone);
        hedgePromise.then(onDone);
      });
      if (raceResult && raceResult.ok) return makeSuccessResp(raceResult);
    }
  }

  // Fallback tuần tự nhanh (cho chế độ Deep hoặc khi lượt Hedged đầu gặp lỗi quota/mạng)
  const models = speedMode === 'turbo' ? [FALLBACK_1, FALLBACK_2, MODEL_ID] : [MODEL_ID, FALLBACK_1, FALLBACK_2];
  let lastStatus = 500;
  let lastErrText = '';
  const skippedModels = new Set();

  for (let mIdx = 0; mIdx < models.length; mIdx++) {
    const model = models[mIdx];
    if (skippedModels.has(model)) continue;
    for (let kIdx = 0; kIdx < rotatedKeys.length; kIdx++) {
      const res = await callSingleModel(model, rotatedKeys[kIdx], speedMode === 'deep' ? 45000 : 20000);
      attempts.push({ model: res.model, keySlot: res.keySlot, status: res.status, ms: res.ms });
      if (res.ok) return makeSuccessResp(res);

      lastStatus = res.status;
      lastErrText = res.errText || '';
      if (res.status === 400 || res.status === 404 || res.status === 503 || res.status === 504) {
        // Lỗi model hoặc server nghẽn -> chuyển thẳng sang model kế tiếp ngay lập tức!
        skippedModels.add(model);
        break;
      }
      if (![401, 403, 429, 500, 502].includes(res.status)) break;
    }
  }

  if (lastStatus === 401 || lastStatus === 403) {
    return jsonResp(request, { ok: false, code: 'BAD_API_KEY', error: 'Các khóa API Google đều bị từ chối hoặc chưa bật quyền Gemini API.' }, 401);
  }
  if (lastStatus === 429) {
    return jsonResp(request, { ok: false, code: 'RATE_LIMIT', error: `Cả ${apiKeys.length} khóa API miễn phí đang tạm chạm giới hạn tốc độ (429). Đợi 15–30 giây rồi bấm quét lại nhé!` }, 429);
  }
  return jsonResp(request, { ok: false, error: `Lỗi Google API (${lastStatus}): ${lastErrText.slice(0, 260)}` }, 502);
}
