// ==================== D4C GAME ARCADE CORE (8 PC GAMES + 8 MOBILE GAMES) ====================
window.D4CGame = (function () {
  const BEST_KEY = 'd4c_arcade_best_v1';
  const SUBS_KEY = 'd4c_arcade_subs_v1';
  const UNITS_KEY = 'd4c_arcade_units_v1';
  const REGISTRY = {};
  const LOADED_SCRIPTS = {};
  let activePlatform = (typeof window !== 'undefined' && window.innerWidth <= 820) ? 'mobile' : 'pc';
  let activeGameId = null;
  let activeCleanup = null;
  let activeSubjects = null; // null = all available; array = active selected subject IDs for running game
  let activeUnitGroups = null;

  const SUBJECT_DEFS = [
    { id: 'toan',   icon: '📐', name: 'Toán 12',           short: 'Toán', color: '#1CB0F6' },
    { id: 'vat-li', icon: '⚡', name: 'Vật lí 12',         short: 'Lý',   color: '#FF9600' },
    { id: 'hoa',    icon: '🧪', name: 'Hóa học 12',        short: 'Hóa',  color: '#10B981' },
    { id: 'anh',    icon: '🇬🇧', name: 'Tiếng Anh 12',      short: 'Anh',  color: '#CE82FF' },
    { id: 'dgnl',   icon: '🧠', name: 'Đánh giá năng lực', short: 'ĐGNL', color: '#6366F1' }
  ];

  const TYPING_GROUPS = [
    { id: 'u13',  icon: '🌱', name: 'Unit 1 – 3',  short: 'U1–3',  desc: 'Life Stories • Culture • Green Living', units: ['Unit 1', 'Unit 2', 'Unit 3'], color: '#10B981' },
    { id: 'u46',  icon: '🏙️', name: 'Unit 4 – 6',  short: 'U4–6',  desc: 'Urbanisation • Work • AI',              units: ['Unit 4', 'Unit 5', 'Unit 6'], color: '#1CB0F6' },
    { id: 'u710', icon: '🌍', name: 'Unit 7 – 10', short: 'U7–10', desc: 'Media • Wildlife • Lifelong Learning',  units: ['Unit 7', 'Unit 8', 'Unit 9', 'Unit 10'], color: '#CE82FF' }
  ];

  const CATALOG = [
    // ---------- 8 PC GAMES ----------
    { id: 'pc-meteor',      platform: 'pc', num: 1,  poolType: 'mcq',    file: 'pc-meteor.js',      icon: '☄️', name: 'Mưa Thiên Thạch Công Thức',  desc: 'Bắn laser phá thiên thạch mang câu hỏi/công thức trước khi rơi xuống thành phố! (Phím 1–4)', tags: ['Canvas 60fps', 'Phím 1–4', 'Chọn môn'], color: '#1CB0F6' },
    { id: 'pc-typeracer',   platform: 'pc', num: 2,  poolType: 'typing', file: 'pc-typeracer.js',   icon: '⌨️', name: 'Đua Gõ Siêu Tốc',           desc: 'Gõ chuẩn từ vựng Tiếng Anh 12 theo nghĩa Việt để tăng tốc vượt xe Trâu Chàm Bot! (Đo WPM)', tags: ['Bàn phím', 'Tiếng Anh 12', 'Chọn Unit'], color: '#10B981' },
    { id: 'pc-tower',       platform: 'pc', num: 4,  poolType: 'mcq',    file: 'pc-tower.js',       icon: '🏰', name: 'Thủ Thành Tri Thức',        desc: 'Trả lời đúng kiếm Vàng xây & nâng cấp 3 loại Tháp chặn 5 sóng quái vật!', tags: ['Tower Defense', 'Canvas', 'Chọn môn'], color: '#FF9600' },
    { id: 'pc-millionaire', platform: 'pc', num: 5,  poolType: 'mcq',    file: 'pc-millionaire.js', icon: '💰', name: 'Ai Là Triệu Phú THPT',      desc: '15 câu thang tiền thưởng, 3 mốc an toàn & đủ 4 quyền trợ giúp: 50:50, Hỏi Trâu Chàm, Đổi câu, Khán giả!', tags: ['15 câu', '4 trợ giúp', 'Chọn môn'], color: '#FFC800' },
    { id: 'pc-boss',        platform: 'pc', num: 6,  poolType: 'mcq',    file: 'pc-boss.js',        icon: '⚔️', name: 'Đấu Boss Chương (RPG)',     desc: 'Hạ gục Trùm cuối các môn bằng combo chí mạng & thanh Nộ đặc biệt!', tags: ['RPG', 'Kỹ năng', '5 Boss'], color: '#CE82FF' },
    { id: 'pc-minesweeper', platform: 'pc', num: 8,  poolType: 'tf',     file: 'pc-minesweeper.js', icon: '💣', name: 'Dò Mìn Lý Thuyết',          desc: 'Bàn cờ Dò Mìn 9×9 chuẩn flood-fill; bấm trúng bom được 1 cơ hội gỡ bom bằng câu Đúng/Sai 10s!', tags: ['Dò mìn 9×9', 'Đúng/Sai', 'Chọn môn'], color: '#FF4B4B' },
    { id: 'pc-snake',       platform: 'pc', num: 9,  poolType: 'mcq',    file: 'pc-snake.js',       icon: '🐍', name: 'Rắn Săn Đáp Án',            desc: 'Lái rắn bằng WASD / Mũi tên ăn đúng quả táo A/B/C/D tương ứng câu hỏi trên bảng!', tags: ['WASD / Mũi tên', 'Canvas', 'Chọn môn'], color: '#10B981' },
    { id: 'pc-monopoly',    platform: 'pc', num: 10, poolType: 'mcq',    file: 'pc-monopoly.js',    icon: '🗺️', name: 'Cờ Tỉ Phú Ôn Thi',          desc: 'Đổ xúc xắc quanh bàn cờ 20 ô trường/Sở GD, giải câu hỏi để mua đất & đấu 1v1 với Trâu Chàm Bot!', tags: ['Bàn cờ 6×6', 'Xúc xắc 3D', 'Chọn môn'], color: '#6366F1' },

    // ---------- 6 MOBILE GAMES (#1, #2, #5, #6, #7, #8) ----------
    { id: 'mob-tinder',     platform: 'mobile', num: 1, poolType: 'tf',  file: 'mob-tinder.js',  icon: '👆', name: 'Quẹt Đúng / Sai Siêu Tốc', desc: 'Vuốt PHẢI = Đúng, vuốt TRÁI = Sai với hàng trăm nhận định lý thuyết & bẫy công thức!', tags: ['Vuốt 1 ngón', 'Đúng/Sai', 'Chọn môn'], color: '#FF4B4B' },
    { id: 'mob-balloon',    platform: 'mobile', num: 2, poolType: 'mcq', file: 'mob-balloon.js', icon: '🎈', name: 'Bắn Bóng Đáp Án',          desc: '4 quả bóng bay mang 4 đáp án bay lên liên tục; chạm vỡ đúng bóng trước khi bay mất!', tags: ['Chạm nhanh', 'Canvas dọc', 'Chọn môn'], color: '#1CB0F6' },
    { id: 'mob-runner',     platform: 'mobile', num: 5, poolType: 'mcq', file: 'mob-runner.js',  icon: '🏃', name: 'Chạy Đua Vượt Cổng',       desc: 'Vuốt trái/phải chuyển 3 làn đường đưa Trâu Chàm chui đúng cổng đáp án đang lao tới!', tags: ['3 làn dọc', 'Vuốt làn', 'Chọn môn'], color: '#10B981' },
    { id: 'mob-bomb',       platform: 'mobile', num: 6, poolType: 'mcq', file: 'mob-bomb.js',    icon: '💣', name: 'Gỡ Bom 15 Giây',           desc: 'Chạm cắt đúng 1 trong 4 sợi dây màu (Đỏ/Xanh/Vàng/Tím) trước khi quả bom phát nổ!', tags: ['Cắt dây SVG', 'Hồi hộp', 'Chọn môn'], color: '#EA580C' },
    { id: 'mob-tower',      platform: 'mobile', num: 7, poolType: 'mcq', file: 'mob-tower.js',   icon: '🗼', name: 'Xây Tháp Công Thức',       desc: 'Mỗi câu trả lời đúng thả thêm 1 tầng tháp vút lên vũ trụ — lập kỷ lục tầng cao nhất!', tags: ['Xây tháp', 'Canvas dọc', 'Chọn môn'], color: '#A855F7' },
    { id: 'mob-slot',       platform: 'mobile', num: 8, poolType: 'mcq', file: 'mob-slot.js',    icon: '🎰', name: 'Máy Quay Xèng Ôn Tập',     desc: 'Quay 3 cuộn chọn Môn – Hệ số thưởng (x2/x3/x5/JACKPOT x8!) rồi giải câu hỏi ăn nổ hũ!', tags: ['Quay xèng', 'Nổ hũ 🪙', 'Chọn môn'], color: '#FFC800' }
  ];

  // Curated Grade 12 English Vocabulary for Type Racer & Memory
  const TYPING_WORDS = [
    { word: 'achievement', meaning: 'thành tựu, thành tích', unit: 'Unit 1' },
    { word: 'admire', meaning: 'ngưỡng mộ, khâm phục', unit: 'Unit 1' },
    { word: 'biography', meaning: 'tiểu sử cuộc đời', unit: 'Unit 1' },
    { word: 'dedicate', meaning: 'cống hiến, tận tụy', unit: 'Unit 1' },
    { word: 'diversity', meaning: 'sự đa dạng (văn hóa)', unit: 'Unit 2' },
    { word: 'festivity', meaning: 'không khí lễ hội', unit: 'Unit 2' },
    { word: 'identity', meaning: 'bản sắc, danh tính', unit: 'Unit 2' },
    { word: 'multicultural', meaning: 'đa văn hóa', unit: 'Unit 2' },
    { word: 'sustainable', meaning: 'bền vững (môi trường)', unit: 'Unit 3' },
    { word: 'compost', meaning: 'phân hữu cơ ủ từ rác', unit: 'Unit 3' },
    { word: 'decompose', meaning: 'phân hủy sinh học', unit: 'Unit 3' },
    { word: 'eco-friendly', meaning: 'thân thiện với môi trường', unit: 'Unit 3' },
    { word: 'landfill', meaning: 'bãi chôn lấp rác thải', unit: 'Unit 3' },
    { word: 'urbanisation', meaning: 'quá trình đô thị hóa', unit: 'Unit 4' },
    { word: 'infrastructure', meaning: 'cơ sở hạ tầng', unit: 'Unit 4' },
    { word: 'congestion', meaning: 'sự tắc nghẽn giao thông', unit: 'Unit 4' },
    { word: 'affordability', meaning: 'khả năng chi trả', unit: 'Unit 4' },
    { word: 'qualification', meaning: 'bằng cấp, trình độ chuyên môn', unit: 'Unit 5' },
    { word: 'apprentice', meaning: 'người học việc, thực tập', unit: 'Unit 5' },
    { word: 'enthusiastic', meaning: 'nhiệt huyết, hào hứng', unit: 'Unit 5' },
    { word: 'flexible', meaning: 'linh hoạt (thời gian/công việc)', unit: 'Unit 5' },
    { word: 'artificial', meaning: 'nhân tạo (trí tuệ nhân tạo)', unit: 'Unit 6' },
    { word: 'algorithm', meaning: 'thuật toán máy tính', unit: 'Unit 6' },
    { word: 'automation', meaning: 'sự tự động hóa', unit: 'Unit 6' },
    { word: 'interactive', meaning: 'có tính tương tác cao', unit: 'Unit 6' },
    { word: 'broadcast', meaning: 'phát sóng (truyền hình/radio)', unit: 'Unit 7' },
    { word: 'credible', meaning: 'đáng tin cậy (nguồn tin)', unit: 'Unit 7' },
    { word: 'misinformation', meaning: 'thông tin sai lệch', unit: 'Unit 7' },
    { word: 'conservation', meaning: 'sự bảo tồn (thiên nhiên)', unit: 'Unit 8' },
    { word: 'endangered', meaning: 'có nguy cơ tuyệt chủng', unit: 'Unit 8' },
    { word: 'biodiversity', meaning: 'đa dạng sinh học', unit: 'Unit 8' },
    { word: 'habitat', meaning: 'môi trường sống tự nhiên', unit: 'Unit 8' },
    { word: 'lifelong', meaning: 'suốt đời (học tập suốt đời)', unit: 'Unit 9' },
    { word: 'determination', meaning: 'sự quyết tâm, kiên trì', unit: 'Unit 9' },
    { word: 'curriculum', meaning: 'chương trình giảng dạy', unit: 'Unit 9' },
    { word: 'perseverance', meaning: 'lòng kiên trì bền bỉ', unit: 'Unit 10' }
  ];

  // Curated Grade 12 Tap-to-Sort sequences (Chemistry, Physics, English)
  const SORT_PUZZLES = [
    { sub: 'Hóa 12', title: 'Xếp kim loại theo chiều TÍNH KHỬ GIẢM DẦN (Dãy điện hóa)', items: ['K', 'Mg', 'Al', 'Zn', 'Fe', 'Cu', 'Ag'] },
    { sub: 'Hóa 12', title: 'Xếp ion kim loại theo chiều TÍNH OXI HÓA TĂNG DẦN', items: ['Na⁺', 'Al³⁺', 'Fe²⁺', 'H⁺', 'Cu²⁺', 'Ag⁺'] },
    { sub: 'Hóa 12', title: 'Xếp Carbohydrate theo số mắt xích tăng dần (Mono → Di → Poly)', items: ['Glucose', 'Saccharose', 'Tinh bột'] },
    { sub: 'Hóa 12', title: 'Xếp khối lượng phân tử α-Amino acid TĂNG DẦN', items: ['Gly (75)', 'Ala (89)', 'Val (117)', 'Lys (146)', 'Glu (147)'] },
    { sub: 'Hóa 12', title: 'Xếp các bước điều chế Xà phòng từ Chất béo', items: ['Đun chất béo + NaOH', 'Khuấy đều cho thủy phân', 'Thêm dd NaCl bão hòa', 'Lọc tách xà phòng nổi lên'] },
    { sub: 'Hóa 12', title: 'Xếp 5 mã kí hiệu tái chế nhựa từ số 1 đến số 5', items: ['1: PET', '2: HDPE', '3: PVC', '4: LDPE', '5: PP'] },
    { sub: 'Hóa 12', title: 'Xếp thứ tự nhận biết 4 dung dịch: Glucose, Saccharose, Tinh bột, Lòng trắng trứng', items: ['Dùng I₂ nhận Tinh bột', 'Dùng Cu(OH)₂/OH⁻ nhận Trứng (tím)', 'Đun nóng AgNO₃/NH₃ nhận Glucose', 'Còn lại là Saccharose'] },
    { sub: 'Vật lí 12', title: 'Xếp 4 trạng thái / quá trình chuyển thể khi ĐUN NÓNG nước đá từ -10°C đến 120°C', items: ['Đá tăng nhiệt đến 0°C', 'Nóng chảy ở 0°C', 'Nước lỏng tăng lên 100°C', 'Hóa hơi thành hơi nước'] },
    { sub: 'Vật lí 12', title: 'Xếp thang sóng điện từ theo BƯỚC SÓNG GIẢM DẦN (Tần số tăng dần)', items: ['Sóng vô tuyến', 'Tia hồng ngoại', 'Ánh sáng nhìn thấy', 'Tia tử ngoại', 'Tia X', 'Tia Gamma'] },
    { sub: 'Vật lí 12', title: 'Xếp khả năng đâm xuyên của 3 tia phóng xạ TĂNG DẦN', items: ['Tia Alpha (α)', 'Tia Beta (β)', 'Tia Gamma (γ)'] },
    { sub: 'Vật lí 12', title: 'Xếp các bước tính Năng lượng liên kết riêng hạt nhân', items: ['Tính độ hụt khối Δm', 'Tính E_lk = Δm·c²', 'Chia cho số khối A → E_lkr'] },
    { sub: 'Toán 12', title: 'Xếp 4 bước khảo sát & tìm cực trị hàm số y = f(x)', items: ['Tìm tập xác định D', "Tính đạo hàm f'(x)", "Giải f'(x) = 0", 'Lập bảng biến thiên kết luận'] },
    { sub: 'Toán 12', title: 'Xếp thứ tự tính Khoảng tứ phân vị ΔQ của mẫu ghép nhóm', items: ['Tính cỡ mẫu n', 'Tìm tứ phân vị Q₁', 'Tìm tứ phân vị Q₃', 'Tính ΔQ = Q₃ - Q₁'] },
    { sub: 'Tiếng Anh 12', title: 'Sắp xếp thành câu Đảo ngữ chuẩn (Not only... but also)', items: ['Not only', 'did she pass', 'the exam,', 'but she also', 'won a scholarship.'] },
    { sub: 'Tiếng Anh 12', title: 'Sắp xếp thành câu So sánh kép chuẩn (The more... the more)', items: ['The more', 'you practice', 'on NEXA,', 'the higher', 'your score gets.'] },
    { sub: 'Tiếng Anh 12', title: 'Sắp xếp thành câu Bị động chuẩn (Present Perfect Passive)', items: ['Many trees', 'have been', 'planted', 'to protect', 'the environment.'] },
    { sub: 'Tiếng Anh 12', title: 'Sắp xếp thành câu Rút gọn Mệnh đề quan hệ (V-ing)', items: ['The student', 'winning', 'the first prize', 'is from', 'my class.'] },
    { sub: 'Tiếng Anh 12', title: 'Sắp xếp thành câu Điều kiện loại 3 (Past Unreal)', items: ['Had I', 'studied harder,', 'I would have', 'entered my', 'dream university.'] }
  ];

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getBestMap() {
    try { return JSON.parse(localStorage.getItem(BEST_KEY) || '{}'); } catch { return {}; }
  }

  function saveBest(id, score) {
    const map = getBestMap();
    const prev = Number(map[id] || 0);
    const isNew = score > prev && score > 0;
    if (isNew) {
      map[id] = score;
      localStorage.setItem(BEST_KEY, JSON.stringify(map));
    }
    return { prev, isNew, best: Math.max(prev, score) };
  }

  // ==================== UNIFIED DATA FEEDER (MULTI-SUBJECT AWARE) ====================
  function buildMcqPools() {
    const mined = window.MINED_THEORY_BANK || {};
    const dgnlBankMcq = (window.DGNL_BANK || []).flatMap(c => c.mcq || []);
    const dgnlSubMcq = Object.values(window.DGNL_SUBJECTS_BANK || {}).flat();
    const dgnlLogicMcq = (window.DGNL_LOGIC_BANK || []).filter(q => q && !String(q.question || '').includes('<table'));
    return {
      toan: [...(window.MATH_THEORY_BANK || []).flatMap(c => c.mcq || []), ...(mined.math?.mcq || [])].map(q => ({ ...q, _sub: 'Toán 12', _subId: 'toan' })),
      'vat-li': [...(window.PHYSICS_THEORY_BANK || []).flatMap(c => c.mcq || []), ...(mined.physics?.mcq || [])].map(q => ({ ...q, _sub: 'Vật lí 12', _subId: 'vat-li' })),
      hoa: [...(window.CHEM_THEORY_BANK || []).flatMap(c => c.mcq || []), ...(window.QUIZ_DATA || []), ...(window.QUIZ_B13_DATA || []), ...(mined.chemistry?.mcq || [])].map(q => ({ ...q, _sub: 'Hóa 12', _subId: 'hoa' })),
      anh: [...(window.ENGLISH_VOCAB_BANK || []).flatMap(u => u.mcq || []), ...(mined.english?.mcq || [])].map(q => ({ ...q, _sub: 'Tiếng Anh 12', _subId: 'anh' })),
      dgnl: [...dgnlBankMcq, ...dgnlSubMcq, ...dgnlLogicMcq].map(q => ({ ...q, _sub: 'ĐGNL', _subId: 'dgnl' }))
    };
  }

  function getMcqPool(sub = 'all') {
    const pools = buildMcqPools();
    let raw = [];
    if (Array.isArray(sub)) {
      raw = sub.flatMap(k => pools[k] || []);
    } else if (sub === '_raw_all') {
      raw = Object.values(pools).flat();
    } else if (sub === 'all') {
      const keys = (Array.isArray(activeSubjects) && activeSubjects.length) ? activeSubjects : Object.keys(pools);
      raw = keys.flatMap(k => pools[k] || []);
    } else {
      raw = pools[sub] || [];
    }
    return raw.filter(q =>
      q && Array.isArray(q.options) && q.options.length === 4 &&
      typeof q.answer === 'number' && q.answer >= 0 && q.answer <= 3 &&
      !q.crops && !q.image && !q.passage && !String(q.question || '').includes('<table') &&
      String(q.question || '').length <= 290
    );
  }

  function buildTfPools() {
    const mined = window.MINED_THEORY_BANK || {};
    const extract = (arr, label) => {
      const out = [];
      for (const q of (arr || [])) {
        if (!q || !Array.isArray(q.items)) continue;
        for (const it of q.items) {
          if (it && it.text && typeof it.answer === 'boolean') {
            out.push({ text: it.text, answer: it.answer, context: q.question || '', subject: label });
          }
        }
      }
      return out;
    };
    return {
      toan: [...extract((window.MATH_THEORY_BANK || []).flatMap(c => c.tf || []), 'Toán 12'), ...extract(mined.math?.tf, 'Toán 12')],
      'vat-li': [...extract((window.PHYSICS_THEORY_BANK || []).flatMap(c => c.tf || []), 'Vật lí 12'), ...extract(mined.physics?.tf, 'Vật lí 12')],
      hoa: [...extract((window.CHEM_THEORY_BANK || []).flatMap(c => c.tf || []), 'Hóa 12'), ...extract(window.QUIZ_TF_DATA, 'Hóa 12'), ...extract(window.QUIZ_B13_TF_DATA, 'Hóa 12')],
      anh: extract((window.ENGLISH_VOCAB_BANK || []).flatMap(u => u.tf || []), 'Tiếng Anh 12'),
      dgnl: extract((window.DGNL_BANK || []).flatMap(c => c.tf || []), 'ĐGNL')
    };
  }

  function getTfStatements(sub = 'all') {
    const pools = buildTfPools();
    if (Array.isArray(sub)) return sub.flatMap(k => pools[k] || []);
    if (sub === '_raw_all') return Object.values(pools).flat();
    if (sub === 'all') {
      const keys = (Array.isArray(activeSubjects) && activeSubjects.length) ? activeSubjects : Object.keys(pools);
      return keys.flatMap(k => pools[k] || []);
    }
    return pools[sub] || [];
  }

  function getTypingWords(groupIds = null) {
    const keys = Array.isArray(groupIds) ? groupIds : (Array.isArray(activeUnitGroups) && activeUnitGroups.length ? activeUnitGroups : TYPING_GROUPS.map(g => g.id));
    const allowedUnits = new Set(TYPING_GROUPS.filter(g => keys.includes(g.id)).flatMap(g => g.units));
    const filtered = TYPING_WORDS.filter(w => allowedUnits.has(w.unit));
    return filtered.length ? filtered : TYPING_WORDS;
  }

  function loadSavedPicker(key, validIds) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || 'null');
      if (Array.isArray(raw)) {
        const clean = raw.filter(id => validIds.includes(id));
        if (clean.length) return clean;
      }
    } catch {}
    return validIds.slice();
  }

  function savePicker(key, list) {
    try { localStorage.setItem(key, JSON.stringify(list)); } catch {}
  }

  function getPairsPool(mode = 'all') {
    const out = [];
    const addForm = (arr, sub) => {
      for (const sec of (arr || [])) {
        for (const it of (sec.items || [])) {
          if (it.name && it.latex && it.latex.length <= 95) {
            out.push({ left: it.name.replace(/^\[Mở rộng\]\s*/, ''), right: `$${it.latex}$`, subject: sub, isMath: true });
          }
        }
      }
    };
    if (mode === 'all' || mode === 'formula') {
      addForm(window.MATH_FORMULAS, 'Toán 12');
      addForm(window.PHYSICS_FORMULAS, 'Vật lí 12');
      addForm(window.CHEM_FORMULAS, 'Hóa 12');
    }
    if (mode === 'all' || mode === 'vocab') {
      for (const w of TYPING_WORDS) {
        out.push({ left: w.word, right: w.meaning, subject: 'Tiếng Anh 12', isMath: false });
      }
    }
    return out;
  }

  // ==================== HUB RENDERING ====================
  function renderHub() {
    const wrap = document.getElementById('gamesHubWrap');
    if (!wrap) return;
    const bests = getBestMap();
    const list = CATALOG.filter(g => g.platform === activePlatform);
    const playedCount = CATALOG.filter(g => Number(bests[g.id] || 0) > 0).length;

    wrap.innerHTML = `
      <div class="hub-banner" style="background:linear-gradient(135deg,#7C3AED,#1CB0F6);margin-bottom:16px;">
        <div>
          <div class="hub-kicker">🎮 KHU TRÒ CHƠI HỌC THUẬT NEXA</div>
          <h1 class="hub-title">14 Game Ôn Thi Lớp 12 (8 PC + 6 Mobile)</h1>
          <p class="hub-desc">Tự động nhận diện PC / Điện thoại — vừa giải trí vừa thuộc công thức Toán • Lý • Hóa • Anh, tự cộng XP &amp; giữ chuỗi!</p>
        </div>
        <div class="hub-banner-right">
          <div class="hub-progress-box">
            <div class="hub-progress-row"><span>Đã chinh phục</span><strong>${playedCount} / ${CATALOG.length} game</strong></div>
            <div class="hub-progress-track"><div class="hub-progress-fill" style="width:${Math.round((playedCount / CATALOG.length) * 100)}%;"></div></div>
          </div>
          <button class="duo-btn duo-btn-white" onclick="DuoBlitz && DuoBlitz.openLauncher()">⚡ Đấu Trường 60s</button>
        </div>
      </div>

      <div class="arcade-platform-bar">
        <button class="arcade-plat-btn ${activePlatform === 'pc' ? 'active' : ''}" onclick="D4CGame.setPlatform('pc')">
          💻 Bản PC (8 game — Phím &amp; Chuột)
        </button>
        <button class="arcade-plat-btn ${activePlatform === 'mobile' ? 'active' : ''}" onclick="D4CGame.setPlatform('mobile')">
          📱 Bản Mobile (6 game — Vuốt &amp; Chạm)
        </button>
      </div>

      <div class="arcade-grid">
        ${list.map(g => {
          const best = Number(bests[g.id] || 0);
          return `
            <article class="arcade-card" style="--ac-col:${g.color};" onclick="D4CGame.launch('${g.id}')">
              <div class="ac-top">
                <div class="ac-ico">${g.icon}</div>
                <span class="ac-num">#${g.num} • ${g.platform === 'pc' ? 'PC' : 'MOBILE'}</span>
              </div>
              <h3 class="ac-title">${g.name}</h3>
              <p class="ac-desc">${g.desc}</p>
              <div class="ac-tags">
                ${g.tags.map(t => `<span class="ac-tag">${t}</span>`).join('')}
              </div>
              <div class="ac-foot">
                <span class="ac-best">${best > 0 ? `🏆 Kỷ lục: <b>${best}</b>` : '✨ Chưa chơi'}</span>
                <span class="ac-play">CHƠI NGAY →</span>
              </div>
            </article>`;
        }).join('')}
      </div>`;
  }

  function setPlatform(p) {
    activePlatform = p;
    if (window.DuoSound) window.DuoSound.pop();
    renderHub();
  }

  // ==================== STAGE & LAZY LOADER ====================
  function ensureStageDom() {
    let el = document.getElementById('duoGameStage');
    if (!el) {
      el = document.createElement('div');
      el.id = 'duoGameStage';
      el.className = 'arcade-stage-shell hidden';
      document.body.appendChild(el);
    }
    return el;
  }

  function loadGameScript(file) {
    if (LOADED_SCRIPTS[file]) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `js/games/${file}?v=35`;
      s.onload = () => { LOADED_SCRIPTS[file] = true; resolve(); };
      s.onerror = () => reject(new Error('Không tải được file game ' + file));
      document.head.appendChild(s);
    });
  }

  function register(id, impl) {
    REGISTRY[id] = impl;
  }

  function getPickerOptionsForGame(meta) {
    if (meta.poolType === 'typing') {
      return TYPING_GROUPS.map(g => ({
        ...g,
        count: TYPING_WORDS.filter(w => g.units.includes(w.unit)).length,
        unitLabel: 'từ'
      }));
    }
    return SUBJECT_DEFS.map(s => ({
      ...s,
      count: meta.poolType === 'tf' ? getTfStatements(s.id).length : getMcqPool(s.id).length,
      unitLabel: 'câu'
    })).filter(s => s.count > 0);
  }

  function formatSelectionSummary(meta, selectedIds) {
    const opts = getPickerOptionsForGame(meta);
    if (!selectedIds || !selectedIds.length || selectedIds.length >= opts.length) {
      return meta.poolType === 'typing' ? `Tất cả (${opts.length} nhóm Unit)` : `Tất cả (${opts.length} môn)`;
    }
    return opts.filter(o => selectedIds.includes(o.id)).map(o => o.short).join(' + ');
  }

  function showSubjectPicker(id) {
    const meta = CATALOG.find(g => g.id === id);
    if (!meta) return;
    cleanupActive();
    const stage = ensureStageDom();
    stage.classList.remove('hidden');

    const isTyping = meta.poolType === 'typing';
    const opts = getPickerOptionsForGame(meta);
    const validIds = opts.map(o => o.id);
    const storeKey = isTyping ? UNITS_KEY : SUBS_KEY;
    let picked = loadSavedPicker(storeKey, validIds);

    stage.innerHTML = `
      <header class="as-topbar">
        <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="D4CGame.exit()">← Khu Game</button>
        <div class="as-title">${meta.icon} ${meta.name}</div>
        <div class="as-right"><span class="blitz-pill">🎯 ${isTyping ? 'Chọn Unit' : 'Chọn Môn'}</span></div>
      </header>
      <div class="as-body" id="asBody"></div>`;

    const bodyEl = document.getElementById('asBody');

    function renderPicker() {
      const allSelected = picked.length === validIds.length;
      const totalItems = opts.filter(o => picked.includes(o.id)).reduce((s, o) => s + o.count, 0);
      const unitWord = isTyping ? 'từ vựng' : 'câu hỏi';
      const itemWord = isTyping ? 'nhóm Unit' : 'môn';
      const mascotHtml = window.DuoMascot ? window.DuoMascot.render('happy', 76, window.DuoState ? window.DuoState.get().equippedAcc : []) : '🐃';

      bodyEl.innerHTML = `
        <div class="arcade-sub-picker">
          <div class="asp-hero">
            <div class="asp-mascot">${mascotHtml}</div>
            <div class="asp-hero-txt">
              <span class="asp-kicker">${meta.icon} ${meta.name}</span>
              <h2>${isTyping ? 'Chọn các Unit Tiếng Anh muốn đua gõ!' : 'Chọn môn muốn ôn trước khi vào game!'}</h2>
              <p>Bấm vào từng thẻ để <b>chọn nhiều môn</b>, bấm nút <b>"Chỉ chọn"</b> để đánh đúng 1 môn, hoặc chọn <b>Tất cả</b>.</p>
            </div>
          </div>

          <div class="asp-toolbar">
            <div class="asp-quick-btns">
              <button class="duo-btn duo-btn-sm ${allSelected ? 'duo-btn-green' : 'duo-btn-ghost'}" id="aspBtnAll">
                🌟 Chọn tất cả (${validIds.length} ${itemWord})
              </button>
              <button class="duo-btn duo-btn-sm duo-btn-ghost" id="aspBtnClear">
                🧹 Bỏ chọn hết
              </button>
            </div>
            <div class="asp-summary-pill">
              Đã chọn: <b>${picked.length}/${validIds.length}</b> ${itemWord} • <b>${totalItems}</b> ${unitWord}
            </div>
          </div>

          <div class="asp-grid">
            ${opts.map(o => {
              const on = picked.includes(o.id);
              return `
                <div class="asp-card ${on ? 'selected' : ''}" style="--asp-col:${o.color};" data-asp-toggle="${o.id}" role="button" tabindex="0">
                  <div class="asp-card-top">
                    <span class="asp-ico">${o.icon}</span>
                    <div class="asp-top-right">
                      <button type="button" class="asp-only-btn" data-asp-only="${o.id}" title="Chỉ chơi riêng ${o.name}">Chỉ chọn</button>
                      <span class="asp-check">${on ? '✓' : ''}</span>
                    </div>
                  </div>
                  <div class="asp-name">${o.name}</div>
                  ${o.desc ? `<div class="asp-subdesc">${o.desc}</div>` : ''}
                  <div class="asp-count">${o.count} ${o.unitLabel} sẵn sàng</div>
                </div>`;
            }).join('')}
          </div>

          <div class="asp-foot">
            <button class="duo-btn duo-btn-green duo-btn-lg asp-start-btn" id="aspBtnStart" ${picked.length === 0 ? 'disabled' : ''}>
              ${picked.length === 0 ? '⚠️ Hãy chọn ít nhất 1 ' + itemWord : `🚀 BẮT ĐẦU CHƠI (${formatSelectionSummary(meta, picked)})`}
            </button>
          </div>
        </div>`;

      document.getElementById('aspBtnAll').addEventListener('click', () => {
        picked = validIds.slice();
        savePicker(storeKey, picked);
        if (window.DuoSound) window.DuoSound.pop();
        renderPicker();
      });
      document.getElementById('aspBtnClear').addEventListener('click', () => {
        picked = [];
        if (window.DuoSound) window.DuoSound.pop();
        renderPicker();
      });
      bodyEl.querySelectorAll('[data-asp-only]').forEach(btn => {
        btn.addEventListener('click', e => {
          e.stopPropagation();
          picked = [btn.dataset.aspOnly];
          savePicker(storeKey, picked);
          if (window.DuoSound) window.DuoSound.pop();
          renderPicker();
        });
      });
      bodyEl.querySelectorAll('[data-asp-toggle]').forEach(card => {
        const toggle = () => {
          const sid = card.dataset.aspToggle;
          if (picked.includes(sid)) picked = picked.filter(x => x !== sid);
          else picked = [...picked, sid];
          if (picked.length) savePicker(storeKey, picked);
          if (window.DuoSound) window.DuoSound.pop();
          renderPicker();
        };
        card.addEventListener('click', toggle);
        card.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
        });
      });
      document.getElementById('aspBtnStart').addEventListener('click', () => {
        if (!picked.length) return;
        savePicker(storeKey, picked);
        if (isTyping) activeUnitGroups = picked.slice();
        else activeSubjects = picked.slice();
        startGameNow(id);
      });
    }

    renderPicker();
  }

  async function startGameNow(id) {
    const meta = CATALOG.find(g => g.id === id);
    if (!meta) return;
    if (window.DuoSound) window.DuoSound.pop();

    const isTyping = meta.poolType === 'typing';
    const opts = getPickerOptionsForGame(meta);
    const validIds = opts.map(o => o.id);
    if (isTyping) {
      if (!activeUnitGroups || !activeUnitGroups.length) activeUnitGroups = loadSavedPicker(UNITS_KEY, validIds);
    } else {
      if (!activeSubjects || !activeSubjects.length) activeSubjects = loadSavedPicker(SUBS_KEY, validIds);
    }
    const chosenIds = isTyping ? activeUnitGroups.slice() : activeSubjects.slice();
    const summaryLabel = formatSelectionSummary(meta, chosenIds);

    const stage = ensureStageDom();
    stage.classList.remove('hidden');
    stage.innerHTML = `<div style="margin:auto;text-align:center;font-weight:900;font-size:16px;color:var(--text-strong);">⏳ Đang khởi động ${meta.icon} ${meta.name}...</div>`;

    try {
      if (!REGISTRY[id]) await loadGameScript(meta.file);
      const impl = REGISTRY[id];
      if (!impl || typeof impl.mount !== 'function') throw new Error('Game chưa sẵn sàng!');
      cleanupActive();
      activeGameId = id;
      stage.innerHTML = `
        <header class="as-topbar">
          <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
            <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="D4CGame.exit()">← Thoát</button>
            <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="D4CGame.launch('${id}', false)" title="Đổi môn học đang chơi">📚 ${summaryLabel}</button>
          </div>
          <div class="as-title">${meta.icon} ${meta.name}</div>
          <div class="as-right" id="asTopRight"></div>
        </header>
        <div class="as-body" id="asBody"></div>`;

      const bodyEl = document.getElementById('asBody');
      const topRightEl = document.getElementById('asTopRight');
      activeCleanup = impl.mount(bodyEl, {
        meta,
        topRightEl,
        selectedSubjects: chosenIds,
        subjectSummary: summaryLabel,
        finish: (opts) => finishGame(id, meta, opts),
        replay: () => startGameNow(id),
        changeSubjects: () => showSubjectPicker(id),
        exit: () => exit(),
        renderMath: (el) => { if (window.renderMathIn) window.renderMathIn(el); }
      });
    } catch (err) {
      stage.innerHTML = `
        <div style="margin:auto;text-align:center;padding:24px;">
          <div style="font-size:40px;margin-bottom:8px;">⚠️</div>
          <div style="font-weight:900;font-size:16px;margin-bottom:12px;">${err.message || 'Không tải được game!'}</div>
          <button class="duo-btn duo-btn-blue" onclick="D4CGame.exit()">Quay lại Khu Game</button>
        </div>`;
    }
  }

  function launch(id, skipPicker = false) {
    const meta = CATALOG.find(g => g.id === id);
    if (!meta) return;
    if (window.DuoSound) window.DuoSound.pop();
    if (skipPicker) startGameNow(id);
    else showSubjectPicker(id);
  }

  function cleanupActive() {
    if (typeof activeCleanup === 'function') {
      try { activeCleanup(); } catch {}
    }
    activeCleanup = null;
    activeGameId = null;
  }

  function exit() {
    cleanupActive();
    const stage = document.getElementById('duoGameStage');
    if (stage) {
      stage.classList.add('hidden');
      stage.innerHTML = '';
    }
    renderHub();
  }

  function finishGame(id, meta, { score = 0, subtitle = '', stats = [], won = true }) {
    cleanupActive();
    const { isNew, best } = saveBest(id, score);
    const earnedXp = Math.max(10, Math.min(120, Math.round(score / 6) + (won ? 20 : 10)));
    const earnedGems = won ? (score >= 150 ? 25 : 15) : 5;

    if (window.DuoState && (score > 0 || won)) {
      window.DuoState.addRewards({ xp: earnedXp, gems: earnedGems, correct: Math.max(1, Math.round(score / 15)), lessons: 1 });
      if (window.DuoWidget) window.DuoWidget.notifyStudiedToday();
      if (window.DuoCloud) window.DuoCloud.syncNow(300);
      if (window.updateAllHUD) window.updateAllHUD();
    }
    if (window.DuoSound) (won ? window.DuoSound.fanfare() : window.DuoSound.pop());
    if (won && window.launchConfetti) window.launchConfetti();

    const bodyEl = document.getElementById('asBody');
    if (!bodyEl) return;
    const mascotHtml = window.DuoMascot ? window.DuoMascot.render(won ? 'king' : 'encourage', 108, []) : '';
    bodyEl.innerHTML = `
      <div class="blitz-result" style="max-width:560px;margin:auto;">
        ${mascotHtml}
        ${isNew ? `<div class="blitz-new-rec">🏆 KỶ LỤC MỚI!</div>` : ''}
        <h1>${meta.icon} ${score} điểm</h1>
        <p>${subtitle || meta.name} • Kỷ lục cao nhất: <b>${best}</b></p>
        <div class="complete-stats" style="width:100%;margin:16px 0;">
          ${stats.map(st => `<div class="cstat-box ${st.color || 'blue'}"><div class="cstat-lbl">${st.label}</div><div class="cstat-val">${st.value}</div></div>`).join('')}
          <div class="cstat-box gold"><div class="cstat-lbl">THƯỞNG NEXA</div><div class="cstat-val">+${earnedXp} XP • +${earnedGems} 🪙</div></div>
        </div>
        <div class="blitz-res-actions">
          <button class="duo-btn duo-btn-green duo-btn-lg" onclick="D4CGame.launch('${id}', true)">🔄 Chơi lại</button>
          <button class="duo-btn duo-btn-blue duo-btn-lg" onclick="D4CGame.launch('${id}', false)">📚 Đổi môn</button>
          <button class="duo-btn duo-btn-ghost duo-btn-lg" onclick="D4CGame.exit()">🎮 Khu Game</button>
        </div>
      </div>`;
  }

  return {
    CATALOG,
    SUBJECT_DEFS,
    TYPING_WORDS,
    SORT_PUZZLES,
    shuffle,
    getMcqPool,
    getTfStatements,
    getTypingWords,
    getPairsPool,
    renderHub,
    setPlatform,
    register,
    launch,
    exit
  };
})();
