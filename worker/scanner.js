// ==================== NEXA PRECISION EXAM SCANNER & WEB-VERIFIED ENGINE (GEMINI 4 + FREE WEB GROUNDING) ====================
const GEMINI_INTERACTIONS_URL = 'https://generativelanguage.googleapis.com/v1/interactions';
const MODEL_PRIMARY = 'gemini-4-hydrogen';
const MODEL_FALLBACK = 'gemini-3.5-flash-lite';
const MODEL_FALLBACK_2 = 'gemini-3.1-flash-lite';

// QUAN TRỌNG: Đặt "explain" TRƯỚC "answerIndex", "shortAnswer", "items" để AI BẮT BUỘC giải xong rồi mới chốt đáp án!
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
          explain: { type: 'string' },
          answerIndex: { type: ['integer', 'null'] },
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
          unit: { type: 'string' },
          shortAnswer: { type: 'string' },
          pageIdx: { type: 'integer' },
          figBox: { type: 'array', items: { type: 'integer' } }
        },
        required: ['num', 'qType', 'question', 'options', 'explain', 'answerIndex', 'items', 'unit', 'shortAnswer', 'pageIdx', 'figBox']
      }
    }
  },
  required: ['title', 'subject', 'questions']
};

const VERIFY_SCHEMA = {
  type: 'object',
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          uid: { type: 'string' },
          num: { type: 'integer' },
          partLabel: { type: 'string' },
          qType: { type: 'string', enum: ['mcq', 'tf', 'short'] },
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          explain: { type: 'string' },
          answerIndex: { type: ['integer', 'null'] },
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
          unit: { type: 'string' },
          shortAnswer: { type: 'string' },
          fixed: { type: 'boolean' },
          usedWebSource: { type: 'boolean' },
          verifyNote: { type: 'string' }
        },
        required: ['uid', 'num', 'qType', 'question', 'options', 'explain', 'answerIndex', 'items', 'unit', 'shortAnswer', 'fixed', 'usedWebSource', 'verifyNote']
      }
    }
  },
  required: ['questions']
};

// ==================== MIỄN PHÍ 100%: TRA CỨU ĐỀ GỐC TRÊN MẠNG (DUCKDUCKGO + BING) TỪ CLOUDFLARE WORKER ====================
function stripHtmlEntities(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function buildSearchQueriesForQuestion(q, subject) {
  let cleanQ = String(q.question || '')
    .replace(/\$/g, '')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\(?:frac|sqrt|Delta|rho|alpha|beta|pi|cdot|times|approx|Rightarrow|rightarrow)/g, ' ')
    .replace(/[{}()[\]^_\\]/g, ' ')
    .replace(/quả bóng chuyển động/gi, 'quả bóng chuyền')
    .replace(/tới khí/gi, 'tới khi')
    .replace(/(\d)\s*\/\b/g, '$1 lít')
    .replace(/\s+/g, ' ')
    .trim();

  const words = cleanQ.split(' ').filter(Boolean);
  // Query 1: ~14 từ cốt lõi đầu tiên (tránh đoạn cuối hay bị cắt cụt hoặc sai OCR)
  const core1 = words.slice(0, 14).join(' ');
  const subTag = subject && subject !== 'Tổng hợp' ? subject.replace(/\s*12\b/, '') : '';
  const q1 = `${core1} ${subTag}`.trim();

  // Query 2 (dự phòng cực sắc): 10 từ đầu + giá trị số trong 2 phương án đầu (để bắt chính xác bài trắc nghiệm trên VietJack/Loigiaihay/Hoc247)
  const optHints = Array.isArray(q.options)
    ? q.options.slice(0, 3).map(o => String(o || '').replace(/\$/g, '').replace(/\\text\{([^}]*)\}/g, '$1').replace(/[^\wÀ-ỹ0-9,.\s]/g, ' ').trim()).filter(Boolean).join(' ')
    : '';
  const q2 = `${words.slice(0, 10).join(' ')} ${optHints.slice(0, 36)}`.trim();

  return q2 && q2 !== q1 ? [q1, q2] : [q1];
}

async function searchDuckDuckGoLite(query) {
  try {
    const url = `https://lite.duckduckgo.com/lite/?q=${encodeURIComponent(query)}`;
    const resp = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'vi-VN,vi;q=0.9'
      },
      redirect: 'manual',
      signal: AbortSignal.timeout(4000)
    });
    if (resp.status !== 200) return [];
    const html = await resp.text();
    const snippets = [...html.matchAll(/class=['"]result-snippet['"][^>]*>([\s\S]*?)<\/td>/g)].map(m => stripHtmlEntities(m[1]));
    const titles = [...html.matchAll(/class=['"]result-link['"][^>]*>([\s\S]*?)<\/a>/g)].map(m => stripHtmlEntities(m[1]));
    const out = [];
    for (let i = 0; i < Math.min(3, snippets.length); i++) {
      if (snippets[i] && snippets[i].length > 25) {
        out.push({ title: (titles[i] || 'Web').slice(0, 120), snippet: snippets[i].slice(0, 440), engine: 'ddg-lite' });
      }
    }
    return out;
  } catch {
    return [];
  }
}

async function searchBingHtml(query) {
  try {
    const url = `https://www.bing.com/search?q=${encodeURIComponent(query)}&setlang=vi`;
    const resp = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'vi-VN,vi;q=0.9'
      },
      redirect: 'manual',
      signal: AbortSignal.timeout(4000)
    });
    if (resp.status !== 200) return [];
    const html = await resp.text();
    const blocks = [...html.matchAll(/<li class="b_algo"[^>]*>([\s\S]*?)<\/li>/g)];
    const out = [];
    for (const blk of blocks.slice(0, 3)) {
      const t = blk[1].match(/<h2[^>]*>([\s\S]*?)<\/h2>/);
      const p = blk[1].match(/<p[^>]*>([\s\S]*?)<\/p>/);
      const title = t ? stripHtmlEntities(t[1]) : '';
      const snippet = p ? stripHtmlEntities(p[1]) : '';
      if (snippet && snippet.length > 25) {
        out.push({ title: title.slice(0, 120), snippet: snippet.slice(0, 440), engine: 'bing' });
      }
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchWebRefsForBatch(questions, subject) {
  const resultsMap = new Map();
  const executedQueries = [];

  // An toàn tuyệt đối với Cloudflare Workers Free Plan (<= 8 subrequests cho web search, redirect:'manual' chống redirect loop!)
  const prioritized = [...questions].sort((a, b) => {
    const sa = (a.suspect ? 10 : 0) + (/\d/.test(a.question || '') ? 3 : 0);
    const sb = (b.suspect ? 10 : 0) + (/\d/.test(b.question || '') ? 3 : 0);
    return sb - sa;
  }).slice(0, 4);

  await Promise.all(prioritized.map(async (q) => {
    const qList = buildSearchQueriesForQuestion(q, subject);
    const query = qList[0];
    if (!query || query.length < 15) return;
    executedQueries.push(query);
    let hits = await searchBingHtml(query);
    if (!hits.length) {
      hits = await searchDuckDuckGoLite(query);
    }
    if (hits.length) {
      resultsMap.set(String(q.uid), hits.slice(0, 3));
    }
  }));

  return { resultsMap, executedQueries };
}

function buildPrompt({ solveAnswers, subjectHint, prevLastQuestion }) {
  const solveRule = solveAnswers
    ? `CHẾ ĐỘ GIẢI ĐÁP ÁN CHÍNH XÁC TUYỆT ĐỐI (BẮT BUỘC VIẾT "explain" TRƯỚC RỒI MỚI CHỐT ĐÁP ÁN):
- Nếu ảnh có sẵn đáp án/khoanh đúng rõ ràng thì đối chiếu kiểm chứng rồi dùng đáp án đúng đó.
- QUY TRÌNH GIẢI MỖI CÂU:
  1. Đọc kỹ TỪNG TỪ KHÓA quan trọng trong đề (đặc biệt: "nén" vs "dãn nở", "thể tích sau" vs "độ thay đổi thể tích", "áp suất sau" vs "độ tăng/giảm áp suất", "ban đầu KHÔNG có khí" vs "ban đầu CÓ khí ở áp suất khí quyển", "KHÔNG đúng" vs "ĐÚNG").
  2. Viết đầy đủ phép tính ngắn gọn, rõ số liệu và kết quả cuối cùng vào "explain" (TUYỆT ĐỐI KHÔNG viết kiểu lười "tương tự câu trên", "tùy tính toán", "xấp xỉ theo đề").
  3. Đối chiếu kết quả vừa tính trong "explain" với 4 phương án A(0), B(1), C(2), D(3) rồi MỚI điền đúng chỉ số "answerIndex". Nếu kết quả khớp B thì answerIndex PHẢI là 1 — TUYỆT ĐỐI KHÔNG để lời giải ra một đằng mà answerIndex chọn một nẻo!
- Quy tắc từng dạng:
  * qType="mcq": điền answerIndex (0=A, 1=B, 2=C, 3=D), unit="".
  * qType="tf": điền answer=true/false cho đủ 4 ý a,b,c,d, unit="".
  * qType="short":
    - BƯỚC 1: Xác định rõ ĐƠN VỊ đề bài yêu cầu (VD: "lít", "cm", "m/s", "kJ", "J", "g", "mol", "%", "°C"...). Ghi vào trường "unit" (nếu không có đơn vị thì unit="").
    - BƯỚC 2: Tính kết quả theo đúng đơn vị trong "unit", và điền VÀO "shortAnswer" CHỈ DUY NHẤT GIÁ TRỊ SỐ THUẦN TÚY (dấu '-', chữ số, dấu phẩy ','; KHÔNG kèm đơn vị). VD: 300 lít -> shortAnswer="300", unit="lít".`
    : `CHẾ ĐỘ CHỈ TRÍCH XUẤT ĐỀ CHUẨN XÁC:
- Đọc nguyên văn 100% đề bài, công thức KaTeX và các lựa chọn.
- Với qType="short": vẫn xác định đơn vị đề bài yêu cầu ghi vào trường "unit".
- Nếu không có đáp án in sẵn: answerIndex=null (mcq), answer=null (tf), shortAnswer="", explain="".`;

  const contRule = prevLastQuestion
    ? `\nNGỮ CẢNH: Đợt trước kết thúc ở Câu ${prevLastQuestion}. Đọc tiếp từ Câu ${prevLastQuestion + 1} trở đi; KHÔNG bỏ sót câu nào ở đầu hoặc cuối trang.`
    : '';

  return `Bạn là chuyên gia số hóa đề thi THPT Việt Nam (GDPT 2018 & 2006) chính xác 100%. Hãy đọc KỸ TỪNG DÒNG, TỪNG CON SỐ trên toàn bộ các trang ảnh (pageIdx từ 0) và xuất JSON đúng schema.

NGUYÊN TẮC SỐ 1 — TUYỆT ĐỐI KHÔNG LÀM MẤT ĐỀ HAY BỎ SÓT SỐ LIỆU:
- Phải chép NGUYÊN VĂN 100% nội dung câu hỏi và 4 phương án, KHÔNG tóm tắt, KHÔNG bỏ sót bất kỳ chữ cái, chữ số, dấu phẩy, đơn vị hay câu hỏi ở cuối câu (VD: không được mất "giảm đi 2 lít", "tăng lên 1,2 lần", "số lần bơm là"...).
- Đọc kỹ chữ tiếng Việt và ký hiệu đơn vị: phân biệt rõ chữ "l" (lít) với dấu "/", "quả bóng chuyền" với "quả bóng chuyển động", "thể tích" với "áp suất".
- Đọc ĐẦY ĐỦ từ câu đầu tiên đến câu cuối cùng trên trang, KHÔNG bỏ sót câu đầu trang (Câu 1, Câu 2...) hay cuối trang!

3 DẠNG CÂU HỎI:
1. Trắc nghiệm A/B/C/D -> qType="mcq", options gồm đúng 4 chuỗi (bỏ tiền tố "A.", "B.", "C.", "D."), items=[], shortAnswer="", unit="".
   * Nếu 4 phương án trên giấy là 4 hình vẽ/đồ thị không có chữ đi kèm: TUYỆT ĐỐI KHÔNG để options là chuỗi rỗng ""; hãy điền ["Hình A (xem hình trên)", "Hình B (xem hình trên)", "Hình C (xem hình trên)", "Hình D (xem hình trên)"] VÀ BẮT BUỘC trả figBox bao trọn cả 4 hình A, B, C, D!
2. Đúng/Sai a,b,c,d -> qType="tf", items gồm đúng 4 phần tử (bỏ tiền tố "a)", "b)", "c)", "d)"), options=[], answerIndex=null, shortAnswer="", unit="".
3. Trả lời ngắn -> qType="short", options=[], items=[], answerIndex=null, unit="đơn vị đề yêu cầu (hoặc rỗng)", shortAnswer="CHỈ GHI SỐ THUẦN TÚY".

CÔNG THỨC & HÌNH VẼ:
- Bọc mọi công thức Toán/Lý/Hóa trong $...$ chuẩn KaTeX (VD: $\\frac{x+1}{x-2}$, $\\sqrt{x^2+1}$, $\\Delta U=A+Q$, $2,0 \\times 10^5\\text{ Pa}$). Dùng \\approx thay cho \\thickapprox, dùng \\Delta thay cho sigma nếu là độ biến thiên.
- BẮT BUỘC trả figBox=[y0,x0,y1,x1] (tọa độ 0..1000) khi câu hỏi có chứa hình vẽ, đồ thị, mạch điện, bảng biến thiên hoặc nhắc tới "Hình nào", "Hình bên", "đồ thị sau", "như hình vẽ"! Không có hình thì figBox=[].
- Môn gợi ý: ${subjectHint || 'Tự nhận diện'}.${contRule}

${solveRule}`;
}

function buildVerifyPrompt({ subject, title, solveAnswers, questions, webRefsMap }) {
  const payload = questions.map(q => ({
    uid: String(q.uid),
    num: Number(q.num) || 1,
    partLabel: q.partLabel || '',
    qType: q.qType || 'mcq',
    question: q.question || '',
    options: q.qType === 'mcq' ? (q.options || []) : [],
    items: q.qType === 'tf' ? (q.items || []) : [],
    unit: q.qType === 'short' ? (q.unit || '') : '',
    shortAnswer: q.qType === 'short' ? String(q.answer || '') : '',
    currentAnswerIndex: q.qType === 'mcq' ? q.answer : null,
    currentExplain: q.explain || '',
    suspectReason: q.suspectReason || '',
    webReferences: webRefsMap.get(String(q.uid)) || []
  }));

  return `Bạn là CHUYÊN GIA KIỂM ĐỊNH & CHUẨN XÁC ĐỀ THI THPT VIỆT NAM (cấp độ cao nhất).
Đề thi: "${title || 'Đề thi THPT'}" — Môn: ${subject || 'Tổng hợp'}.

NHIỆM VỤ CỦA BẠN (CHẾ ĐỘ 🎯 CHUẨN XÁC ĐỀ — ĐỐI CHIẾU NGUỒN MẠNG & GIẢI NGƯỢC 2 LỚP):
Bạn nhận được ${payload.length} câu hỏi vừa OCR từ ảnh/file KÈM KẾT QUẢ TÌM KIẾM ĐỀ GỐC TRÊN MẠNG ("webReferences") cho từng câu!

QUY TẮC VÀNG BẮT BUỘC TUÂN THỦ 100%:
1. **KHÔI PHỤC NGUYÊN VĂN ĐỀ GỐC KHI BỊ MẤT CHỮ / LỖI OCR**:
   - Kiểm tra xem "question" có bị mất chữ, mất số liệu, sai OCR ("bóng chuyển động" -> "bóng chuyền", "10 /" -> "10 l", "tới khí" -> "tới khi"), cụt câu hỏi cuối, hay hỏi nhầm đại lượng so với đơn vị của 4 phương án (VD: hỏi "Áp suất ban đầu" nhưng 4 phương án đều là lít "l" -> thực chất hỏi "Thể tích ban đầu") không!
   - Đối chiếu với "webReferences" (nếu tìm thấy đề gốc trùng khớp trên VietJack / Loigiaihay / SBT / Hoc247...): **khôi phục ĐẦY ĐỦ 100% chữ & số liệu bị mất từ đề gốc** và đặt usedWebSource = true!
   - Nếu "webReferences" không có nhưng dựa vào 4 phương án + quy luật bài toán chuẩn có thể suy ngược chính xác dữ kiện bị thiếu (hoặc sửa lỗi hỏi nhầm đại lượng/lỗi đơn vị OCR), hãy sửa chuẩn xác và ghi rõ trong verifyNote.
   - **CẤM TỰ Ý SỬA PHƯƠNG ÁN ĐANG ĐÚNG**: KHÔNG ĐƯỢC thay đổi 4 phương án A, B, C, D gốc của đề trừ khi phương án đó có lỗi OCR rõ ràng (như "10 /" -> "10 l") hoặc bị thiếu/trống hoàn toàn! Giữ nguyên 4 phương án của đề thi!

2. **GIẢI ĐỘC LẬP TỪ ĐẦU — VIẾT "explain" TRƯỚC RỒI MỚI CHỐT "answerIndex"**:
   - ${solveAnswers ? 'BẮT BUỘC tự lập phương trình và giải lại ĐỘC LẬP từng câu từ đầu, KHÔNG tin mù quáng vào "currentAnswerIndex" hay "currentExplain"!' : 'Chỉ chuẩn hóa đề bài, giữ nguyên không điền đáp án nếu chưa có.'}
   - Chú ý đặc biệt các bẫy hay giải sai:
     * **Nén đẳng nhiệt**: $V_2 = V_1 - \\Delta V$, $p_2 = p_1 + \\Delta p$.
     * **Dãn nở đẳng nhiệt**: $V_2 = V_1 + \\Delta V$, $p_2 = p_1 - \\Delta p$.
     * **Hỏi "thể tích đã thay đổi"** là tìm $|V_1 - V_2|$ (KHÔNG phải $V_2$!); tương tự **"áp suất đã thay đổi"** là tìm $|p_2 - p_1|$ (KHÔNG phải $p_2$!).
     * **Bơm bóng**:
       - Nếu đề nói *"ban đầu trong bóng KHÔNG có không khí"*: $p_2 V = n p_0 V_b$.
       - Nếu đề nói *"ban đầu trong bóng CÓ không khí ở áp suất khí quyển $p_0$"*: $p_2 V = p_0 V + n p_0 V_b$.
   - Sau khi tính ra kết quả rõ ràng trong "explain", hãy đối chiếu CHÍNH XÁC kết quả đó với \`options[0]\` (A), \`options[1]\` (B), \`options[2]\` (C), \`options[3]\` (D) rồi ghi đúng chỉ số \`0/1/2/3\` vào \`answerIndex\`.
   - Với câu Trả lời ngắn (\`qType="short"\`): xác định đơn vị vào \`unit\`, và \`shortAnswer\` CHỈ ghi giá trị số thuần túy.

3. **BẮT BUỘC TRẢ ĐỦ ĐÚNG ${payload.length} CÂU**:
   - Giữ NGUYÊN \`uid\` và \`num\` của từng câu theo đúng thứ tự đầu vào.
   - Nếu câu đã được sửa chữ/khôi phục số liệu đề HOẶC sửa lại đáp án khác \`currentAnswerIndex\`: đặt \`fixed: true\` và ghi ngắn gọn vào \`verifyNote\` (VD: "Đã tra SBT Vật Lí 12 khôi phục dữ kiện thiếu 'giảm đi 2 lít' và chốt đáp án B").
   - Nếu câu vốn chuẩn xác không cần sửa: đặt \`fixed: false\`, \`verifyNote: "Đã kiểm chứng chuẩn xác"\`.

CHỈ trả về JSON đúng schema \`{"questions": [...]}\`. Dùng \`\\approx\` thay cho \`\\thickapprox\`, bọc công thức trong \`$...$\`.

DANH SÁCH ${payload.length} CÂU CẦN CHUẨN XÁC:
${JSON.stringify(payload)}`;
}

function fixBalancedDollar(str) {
  let s = String(str || '').trim();
  s = s
    .replace(/\t(hickapprox|herefore|ilde|riangle|ext|imes|an|o\b|heta|au|op|frac|iny)/g, '\\t$1')
    .replace(/\f(rac|orall|lat)/g, '\\f$1')
    .replace(/\x08(eta|ar|egin|inom|ig|ot|ullet|oxed)/g, '\\b$1')
    .replace(/\r(ight|ho|angle|m\b|ef|eq)/g, '\\r$1');
  s = s.replace(/\\thickapprox/g, '\\approx');
  s = s.replace(/\\\(([\s\S]*?)\\\)/g, '$$$1$$').replace(/\\\[([\s\S]*?)\\\]/g, '$$$1$$');
  // Nếu chuỗi ngắn chứa lệnh LaTeX (\text, \frac, \sqrt...) mà quên bọc $...$ hoàn toàn -> bọc vào $...$
  if (!s.includes('$') && /\\(?:text|frac|sqrt|times|cdot|approx|Delta|rho|pi)\b/.test(s) && s.length <= 45) {
    s = `$${s}$`;
  }
  const placeholder = '__ESCAPED_DOLLAR__';
  const temp = s.replace(/\\\$/g, placeholder);
  const count = (temp.match(/\$/g) || []).length;
  if (count % 2 === 1) s += '$';
  return s;
}

function stripOptPrefix(str) {
  return fixBalancedDollar(String(str || '').replace(/^\s*([A-Da-d])[\.\)\:\-]\s*/, '').trim());
}

function cleanShortNumericAnswer(rawAns, rawUnit, questionText) {
  let unit = String(rawUnit || '').replace(/^\s*\(|\)\s*$/g, '').trim();
  let ans = String(rawAns || '').replace(/\$/g, '').trim();

  if (ans) {
    ans = ans.replace(/^(?:đáp\s*(?:án|số)|kết\s*quả|[a-zA-Z]\s*=)\s*[:=≈]?\s*/i, '').trim();
    const m = ans.match(/^([+-]?\d+(?:[.,]\d+)?(?:\s*\/\s*[+-]?\d+(?:[.,]\d+)?)?)(?:\s*(.*))$/);
    if (m) {
      let numPart = m[1].replace(/\s+/g, '');
      const tail = (m[2] || '').trim().replace(/^[\(\[]|[\)\]\.]+$/g, '').trim();
      if (!unit && tail && tail.length <= 24 && !/^\d/.test(tail)) {
        unit = tail;
      }
      if (!numPart.includes('/')) {
        const dot = numPart.replace(',', '.');
        if (/^[+-]?\d+\.\d+$/.test(dot)) {
          numPart = String(Number(dot)).replace('.', ',');
        }
      }
      ans = numPart;
    }
  }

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

function parseOptionPureNumber(optText) {
  const s = String(optText || '')
    .replace(/\$/g, '')
    .replace(/\\text\{[^}]*\}/g, ' ')
    .replace(/\\cdot|\\times/g, ' * ')
    .trim();
  if (/10\s*\^/.test(s)) return null;
  const nums = s.match(/-?\d+(?:[.,]\d+)?/g);
  if (!nums || nums.length !== 1) return null;
  const val = Number(nums[0].replace(',', '.'));
  return Number.isFinite(val) ? val : null;
}

function auditAndReconcileQuestion(q, solveAnswers) {
  const issues = [];

  if (q.qType === 'mcq') {
    const opts = Array.isArray(q.options) ? q.options : [];
    const emptyCount = opts.filter(o => !o || o === '(Thiếu phương án)').length;
    if (emptyCount === 4 || (emptyCount >= 2 && (q.figBox?.length === 4 || q.image))) {
      q.options = ['Hình A (xem hình trên)', 'Hình B (xem hình trên)', 'Hình C (xem hình trên)', 'Hình D (xem hình trên)'];
    } else if (emptyCount > 0) {
      issues.push('Thiếu phương án lựa chọn');
    }

    if (/(?:hình\s*(?:nào|bên|dưới|trên|vẽ|\d)|đồ\s*thị\s*(?:nào|sau|bên))/i.test(q.question || '') && !(q.figBox?.length === 4 || q.image)) {
      issues.push('Câu hỏi có hình vẽ/đồ thị nhưng chưa cắt được ảnh');
    }

    const qLow = (q.question || '').toLowerCase();
    const optJoined = opts.join(' ').toLowerCase();
    if (/áp suất ban đầu|áp suất của khối khí/.test(qLow) && !/thể tích/.test(qLow.slice(-55))) {
      const litOpts = opts.filter(o => /\d\s*(?:\\text\{)?\s*(?:l|lít|m\^3)\b/i.test(o)).length;
      const atmOpts = opts.filter(o => /atm|pa|mmhg|bar|torr/i.test(o)).length;
      if (litOpts >= 3 && atmOpts === 0) issues.push('Câu hỏi hỏi áp suất nhưng đáp án lại có đơn vị thể tích');
    }
    if (/thể tích ban đầu|thể tích của khối khí/.test(qLow.slice(-55))) {
      const atmOpts = opts.filter(o => /atm|pa|mmhg|bar|torr/i.test(o)).length;
      const litOpts = opts.filter(o => /\d\s*(?:\\text\{)?\s*(?:l|lít|cm\^3|m\^3)\b/i.test(o)).length;
      if (atmOpts >= 3 && litOpts === 0) issues.push('Câu hỏi hỏi thể tích nhưng đáp án lại có đơn vị áp suất');
    }
    if (/khi thể tích của khối khí là áp suất|thể tích của nó thay đổi\.\s*Thể tích|quả bóng chuyển động/i.test(qLow)) {
      issues.push('Nghi ngờ mất chữ / thiếu số liệu đề bài');
    }
    if (/\d\s*\\text\{\s*\/\s*\}/.test(optJoined)) {
      issues.push('Lỗi OCR đơn vị "/" thay vì "l"');
    }

    // Tự động đối chiếu lời giải (explain) với answerIndex
    if (solveAnswers && q.explain && typeof q.answer === 'number') {
      const exp = q.explain;
      if (/tùy tính toán|tương tự câu|xấp xỉ theo đề|chọn đáp án gần nhất|theo điều kiện đề/i.test(exp)) {
        issues.push('Lời giải chưa chắc chắn — nên chạy Chuẩn xác đề');
      }

      const explicitLetter = exp.match(/(?:chọn|đáp\s*án(?:\s*đúng)?(?:\s*là)?)\s*(?:phương\s*án\s*)?([A-D])\b/i);
      if (explicitLetter) {
        const idx = 'ABCD'.indexOf(explicitLetter[1].toUpperCase());
        if (idx >= 0 && idx !== q.answer) {
          q.answer = idx;
          q.autoReconciled = true;
        }
      } else {
        const optNums = q.options.map(parseOptionPureNumber);
        const validNums = optNums.filter(v => v !== null);
        if (validNums.length >= 3) {
          const cleanExp = exp.replace(/\\text\{[^}]*\}/g, ' ').replace(/\$/g, ' ');
          const eqMatches = [...cleanExp.matchAll(/(?:=|≈|\\approx|là)\s*(-?\d+(?:[.,]\d+)?)/gi)];
          if (eqMatches.length) {
            const lastNum = Number(eqMatches[eqMatches.length - 1][1].replace(',', '.'));
            if (Number.isFinite(lastNum)) {
              const matchedIdxs = optNums
                .map((v, i) => (v !== null && Math.abs(v - lastNum) < 1e-4 ? i : -1))
                .filter(i => i >= 0);
              if (matchedIdxs.length === 1 && matchedIdxs[0] !== q.answer) {
                const curVal = optNums[q.answer];
                if (curVal === null || Math.abs(curVal - lastNum) > 1e-4) {
                  q.answer = matchedIdxs[0];
                  q.autoReconciled = true;
                }
              }
            }
          }
        }
      }
    }
  }

  if (issues.length) {
    q.suspect = true;
    q.suspectReason = issues.join('; ');
  } else {
    delete q.suspect;
    delete q.suspectReason;
  }
  return q;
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
      if (y1 - y0 >= 30 && x1 - x0 >= 30) figBox = [y0, x0, y1, x1];
    }

    const base = {
      uid: String(q.uid || `scan_${num}_${i}`),
      num,
      partLabel: String(q.partLabel || '').trim(),
      qType,
      question: qText,
      explain: solveAnswers ? fixBalancedDollar(q.explain || '') : '',
      pageIdx,
      figBox
    };

    let built;
    if (qType === 'mcq') {
      const opts = (Array.isArray(q.options) ? q.options : []).slice(0, 4).map(stripOptPrefix);
      while (opts.length < 4) opts.push('(Thiếu phương án)');
      let ans = (typeof q.answerIndex === 'number' && q.answerIndex >= 0 && q.answerIndex <= 3) ? q.answerIndex : null;
      if (!solveAnswers && ans === null) ans = null;
      built = { ...base, options: opts, answer: ans };
    } else if (qType === 'tf') {
      const rawItems = Array.isArray(q.items) ? q.items.slice(0, 4) : [];
      const items = rawItems
        .map(it => ({
          text: stripOptPrefix(it?.text || ''),
          answer: typeof it?.answer === 'boolean' ? it.answer : null
        }))
        .filter(it => it.text && it.text !== '(Thiếu mệnh đề)');
      if (!items.length) continue;
      built = { ...base, items };
    } else {
      const cleaned = cleanShortNumericAnswer(q.shortAnswer, q.unit, qText);
      built = {
        ...base,
        answer: cleaned.answer,
        unit: cleaned.unit,
        accept: cleaned.accept
      };
    }

    outQs.push(auditAndReconcileQuestion(built, solveAnswers));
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
  throw new Error('Không phân tích được JSON từ phản hồi AI');
}

function collectRotatedKeys(body, env) {
  const keyCandidates = [
    String(body.customApiKey || '').trim(),
    String(env.GEMINI_API_KEY || '').trim(),
    String(env.GEMINI_API_KEY_2 || '').trim(),
    String(env.GEMINI_API_KEY_3 || '').trim()
  ].filter(Boolean);
  const apiKeys = [...new Set(keyCandidates)];
  const prefSlot = Number.isInteger(body.preferredKeySlot) && apiKeys.length
    ? Math.abs(body.preferredKeySlot) % apiKeys.length
    : 0;
  const rotatedKeys = apiKeys.map((_, idx) => ({
    key: apiKeys[(idx + prefSlot) % apiKeys.length],
    keySlot: ((idx + prefSlot) % apiKeys.length) + 1
  }));
  return { apiKeys, rotatedKeys };
}

async function invokeGeminiInteraction({ model, keyObj, inputParts, thinkingLevel, schema, timeoutMs }) {
  const tTry = Date.now();
  const reqPayload = {
    model,
    store: false,
    input: inputParts,
    generation_config: {
      thinking_level: thinkingLevel,
      temperature: 0.08
    }
  };
  if (schema) {
    reqPayload.response_format = {
      type: 'text',
      mime_type: 'application/json',
      schema
    };
  }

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
    return { ok: false, status: 502, errText: 'AI không trả về dữ liệu.', model, keySlot: keyObj.keySlot, ms: Date.now() - tTry };
  }

  try {
    const parsed = parseJsonRobust(outText);
    return { ok: true, status: 200, parsed, model, keySlot: keyObj.keySlot, ms: Date.now() - tTry };
  } catch (e) {
    return { ok: false, status: 502, errText: 'JSON lỗi: ' + e.message, model, keySlot: keyObj.keySlot, ms: Date.now() - tTry };
  }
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

  const { apiKeys, rotatedKeys } = collectRotatedKeys(body, env);
  if (!apiKeys.length) {
    return jsonResp(request, {
      ok: false,
      code: 'NO_API_KEY',
      error: 'Chưa cấu hình khóa API Google (Gemini 4 Hydrogen). Hãy dán khóa miễn phí lấy tại aistudio.google.com/apikey vào ô Khóa API!'
    }, 400);
  }

  const solveAnswers = body.solveAnswers !== false;
  const rawMode = String(body.speedMode || 'standard');
  const speedMode = rawMode === 'deep' ? 'deep' : rawMode === 'verified' ? 'verified' : 'standard';
  const subjectHint = String(body.subjectHint || 'Tự nhận diện').slice(0, 40);
  const prevLastQuestion = Number.isInteger(body.prevLastQuestion) ? body.prevLastQuestion : 0;

  const inputParts = [];
  for (const img of images) {
    const mime = String(img?.mimeType || 'image/jpeg');
    const data = String(img?.data || '').replace(/^data:[^;]+;base64,/, '').trim();
    if (!data) continue;
    // BẮT BUỘC resolution='high' để đọc cực nét chữ nhỏ, chỉ số dưới, dấu phẩy & đơn vị!
    inputParts.push({ type: 'image', mime_type: mime, data, resolution: 'high' });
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

  // TUYỆT ĐỐI KHÔNG cho flash-lite chạy đua giật lượt Gemini 4!
  // Fallback dùng thinking='medium' (không dùng 'low') để đảm bảo độ chính xác cao khi Hydrogen quá tải 503.
  const primaryThinking = !solveAnswers ? 'minimal' : (speedMode === 'standard' ? 'low' : 'medium');
  const modelPlan = [
    { model: MODEL_PRIMARY, thinking: primaryThinking, timeout: speedMode === 'standard' ? 32000 : 40000, maxRetryOn504: 0 },
    { model: MODEL_FALLBACK, thinking: solveAnswers ? 'medium' : 'low', timeout: 28000, maxRetryOn504: 1 },
    { model: MODEL_FALLBACK_2, thinking: solveAnswers ? 'medium' : 'low', timeout: 25000, maxRetryOn504: 0 }
  ];

  const attempts = [];
  let lastStatus = 500;
  let lastErrText = '';

  for (const step of modelPlan) {
    for (let kIdx = 0; kIdx < rotatedKeys.length; kIdx++) {
      const res = await invokeGeminiInteraction({
        model: step.model,
        keyObj: rotatedKeys[kIdx],
        inputParts,
        thinkingLevel: step.thinking,
        schema: SCAN_SCHEMA,
        timeoutMs: step.timeout
      });
      attempts.push({ model: res.model, keySlot: res.keySlot, status: res.status, ms: res.ms });
      if (res.ok) {
        const normalized = normalizeScannedPayload(res.parsed, solveAnswers);
        if (normalized.questions.length > 0) {
          const suspectCount = normalized.questions.filter(q => q.suspect).length;
          const reconciledCount = normalized.questions.filter(q => q.autoReconciled).length;
          return jsonResp(request, {
            ok: true,
            model: res.model,
            keySlot: res.keySlot,
            keyPoolSize: apiKeys.length,
            speedMode,
            elapsedMs: Date.now() - t0,
            suspectCount,
            reconciledCount,
            attempts,
            solveAnswers,
            ...normalized
          });
        }
        lastStatus = 502;
        lastErrText = 'Model trả về 0 câu hỏi.';
        break;
      }

      lastStatus = res.status;
      lastErrText = res.errText || '';
      if (res.status === 400 || res.status === 404) break;
      if (res.status === 504 && kIdx >= (step.maxRetryOn504 ?? 0)) break;
      if (res.status === 503 && kIdx >= 1) break;
      if (![401, 403, 429, 500, 502, 503, 504].includes(res.status)) break;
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

// ==================== ENDPOINT MỚI: 🎯 CHUẨN XÁC ĐỀ (TRA CỨU WEB MIỄN PHÍ + KIỂM ĐỊNH 2 LỚP) ====================
export async function handleVerifyExam(request, env, jsonResp) {
  const t0 = Date.now();
  const body = await request.json().catch(() => ({}));
  const rawQuestions = Array.isArray(body.questions) ? body.questions.slice(0, 12) : [];
  if (!rawQuestions.length) {
    return jsonResp(request, { ok: false, error: 'Không có câu hỏi nào để kiểm định chuẩn xác!' }, 400);
  }

  const { apiKeys, rotatedKeys } = collectRotatedKeys(body, env);
  if (!apiKeys.length) {
    return jsonResp(request, { ok: false, code: 'NO_API_KEY', error: 'Chưa cấu hình khóa API Google.' }, 400);
  }

  const subject = String(body.subject || 'Tổng hợp').slice(0, 48);
  const title = String(body.title || 'Đề thi NEXA').slice(0, 140);
  const solveAnswers = body.solveAnswers !== false;
  const useWebSearch = body.useWebSearch !== false;

  // BƯỚC 1: Tra cứu đề gốc trên mạng MIỄN PHÍ từ Worker (DuckDuckGo + Bing) cho toàn lô song song!
  const tWeb = Date.now();
  let webRefsMap = new Map();
  let executedQueries = [];
  if (useWebSearch) {
    const webRes = await fetchWebRefsForBatch(rawQuestions, subject);
    webRefsMap = webRes.resultsMap;
    executedQueries = webRes.executedQueries;
  }
  const webMs = Date.now() - tWeb;

  // BƯỚC 2: Gửi đề gốc OCR + kết quả tìm kiếm mạng cho Gemini (thinking_level='medium') đối chiếu, vá chữ mất & giải độc lập!
  const promptText = buildVerifyPrompt({ subject, title, solveAnswers, questions: rawQuestions, webRefsMap });
  const inputParts = [{ type: 'text', text: promptText }];

  const modelPlan = [
    { model: MODEL_PRIMARY, thinking: 'medium', timeout: 52000, maxRetryOn504: 0 },
    { model: MODEL_FALLBACK, thinking: 'medium', timeout: 30000, maxRetryOn504: 1 },
    { model: MODEL_FALLBACK_2, thinking: 'medium', timeout: 25000, maxRetryOn504: 0 }
  ];

  const attempts = [];
  let lastStatus = 500;
  let lastErrText = '';

  for (const step of modelPlan) {
    for (let kIdx = 0; kIdx < rotatedKeys.length; kIdx++) {
      const res = await invokeGeminiInteraction({
        model: step.model,
        keyObj: rotatedKeys[kIdx],
        inputParts,
        thinkingLevel: step.thinking,
        schema: VERIFY_SCHEMA,
        timeoutMs: step.timeout
      });
      attempts.push({ model: res.model, keySlot: res.keySlot, status: res.status, ms: res.ms });

      if (res.ok && Array.isArray(res.parsed?.questions) && res.parsed.questions.length > 0) {
        const origByUid = new Map(rawQuestions.map(q => [String(q.uid), q]));
        const origByNum = new Map(rawQuestions.map(q => [Number(q.num), q]));
        const verifiedOut = [];
        let fixedCount = 0;
        let webUsedCount = 0;

        for (let i = 0; i < res.parsed.questions.length; i++) {
          const vq = res.parsed.questions[i] || {};
          const orig = origByUid.get(String(vq.uid)) || origByNum.get(Number(vq.num)) || rawQuestions[i] || {};
          const norm = normalizeScannedPayload({ title, subject, questions: [vq] }, solveAnswers).questions[0];
          if (!norm) {
            if (orig && orig.question) verifiedOut.push(orig);
            continue;
          }
          const isFixed = !!vq.fixed
            || norm.question !== orig.question
            || (norm.qType === 'mcq' && norm.answer !== orig.answer);
          if (isFixed) fixedCount++;
          const usedWeb = !!vq.usedWebSource && webRefsMap.has(String(orig.uid));
          if (usedWeb) webUsedCount++;

          verifiedOut.push({
            ...orig,
            ...norm,
            uid: orig.uid || norm.uid,
            num: orig.num || norm.num,
            pageIdx: orig.pageIdx ?? norm.pageIdx,
            figBox: (Array.isArray(orig.figBox) && orig.figBox.length === 4) ? orig.figBox : norm.figBox,
            image: orig.image || undefined,
            verified: true,
            fixed: isFixed,
            usedWebSource: usedWeb,
            verifyNote: String(vq.verifyNote || (isFixed ? 'Đã chuẩn xác đề & đáp án' : 'Đã kiểm chứng chuẩn xác')).slice(0, 220)
          });
        }

        const seenUids = new Set(verifiedOut.map(q => String(q.uid)));
        for (const orig of rawQuestions) {
          if (!seenUids.has(String(orig.uid))) {
            verifiedOut.push({ ...orig, verified: false });
          }
        }

        return jsonResp(request, {
          ok: true,
          model: res.model,
          keySlot: res.keySlot,
          elapsedMs: Date.now() - t0,
          webSearchMs: webMs,
          webMatchedQuestions: webRefsMap.size,
          webUsedCount,
          fixedCount,
          verifiedCount: verifiedOut.filter(q => q.verified).length,
          searchQueries: executedQueries.slice(0, 6),
          attempts,
          questions: verifiedOut
        });
      }

      lastStatus = res.status;
      lastErrText = res.errText || (res.ok ? 'Model trả về 0 câu kiểm định' : '');
      if (res.status === 400 || res.status === 404) break;
      if (res.status === 504 && kIdx >= (step.maxRetryOn504 ?? 0)) break;
      if (res.status === 503 && kIdx >= 1) break;
      if (![401, 403, 429, 500, 502, 503, 504].includes(res.status)) break;
    }
  }

  return jsonResp(request, {
    ok: false,
    error: `Không thể kiểm định chuẩn xác đề (${lastStatus}): ${lastErrText.slice(0, 240)}`
  }, lastStatus === 429 ? 429 : 502);
}
