// ==================== D4C GAME ARCADE CORE (8 PC GAMES + 8 MOBILE GAMES) ====================
window.D4CGame = (function () {
  const BEST_KEY = 'd4c_arcade_best_v1';
  const REGISTRY = {};
  const LOADED_SCRIPTS = {};
  let activePlatform = (typeof window !== 'undefined' && window.innerWidth <= 820) ? 'mobile' : 'pc';
  let activeGameId = null;
  let activeCleanup = null;

  const CATALOG = [
    // ---------- 8 PC GAMES ----------
    { id: 'pc-meteor',      platform: 'pc', num: 1,  file: 'pc-meteor.js',      icon: '☄️', name: 'Mưa Thiên Thạch Công Thức',  desc: 'Bắn laser phá thiên thạch mang câu hỏi/công thức trước khi rơi xuống thành phố! (Phím 1–4)', tags: ['Canvas 60fps', 'Phím 1–4', '4 môn'], color: '#1CB0F6' },
    { id: 'pc-typeracer',   platform: 'pc', num: 2,  file: 'pc-typeracer.js',   icon: '⌨️', name: 'Đua Gõ Siêu Tốc',           desc: 'Gõ chuẩn từ vựng Tiếng Anh 12 theo nghĩa Việt để tăng tốc vượt xe Trâu Xanh Bot! (Đo WPM)', tags: ['Bàn phím', 'Tiếng Anh 12', 'WPM'], color: '#58CC02' },
    { id: 'pc-tower',       platform: 'pc', num: 4,  file: 'pc-tower.js',       icon: '🏰', name: 'Thủ Thành Tri Thức',        desc: 'Trả lời đúng kiếm Vàng xây & nâng cấp 3 loại Tháp Toán/Lý/Hóa chặn 5 sóng quái vật!', tags: ['Tower Defense', 'Canvas', '4 môn'], color: '#FF9600' },
    { id: 'pc-millionaire', platform: 'pc', num: 5,  file: 'pc-millionaire.js', icon: '💰', name: 'Ai Là Triệu Phú THPT',      desc: '15 câu thang tiền thưởng, 3 mốc an toàn & đủ 4 quyền trợ giúp: 50:50, Hỏi Trâu Xanh, Đổi câu, Khán giả!', tags: ['15 câu', '4 trợ giúp', 'Tổng hợp'], color: '#FFC800' },
    { id: 'pc-boss',        platform: 'pc', num: 6,  file: 'pc-boss.js',        icon: '⚔️', name: 'Đấu Boss Chương (RPG)',     desc: 'Hạ gục 4 Trùm cuối: Tích Phân, Hạt Nhân, Polymer, Ngữ Pháp bằng combo chí mạng & kỹ năng!', tags: ['RPG', 'Kỹ năng', '4 Boss'], color: '#CE82FF' },
    { id: 'pc-minesweeper', platform: 'pc', num: 8,  file: 'pc-minesweeper.js', icon: '💣', name: 'Dò Mìn Lý Thuyết',          desc: 'Bàn cờ Dò Mìn 9×9 chuẩn flood-fill; bấm trúng bom được 1 cơ hội gỡ bom bằng câu Đúng/Sai 10s!', tags: ['Dò mìn 9×9', 'Đúng/Sai', 'Chiến thuật'], color: '#FF4B4B' },
    { id: 'pc-snake',       platform: 'pc', num: 9,  file: 'pc-snake.js',       icon: '🐍', name: 'Rắn Săn Đáp Án',            desc: 'Lái rắn bằng WASD / Mũi tên ăn đúng quả táo A/B/C/D tương ứng câu hỏi trên bảng!', tags: ['WASD / Mũi tên', 'Canvas', '4 môn'], color: '#10B981' },
    { id: 'pc-monopoly',    platform: 'pc', num: 10, file: 'pc-monopoly.js',    icon: '🗺️', name: 'Cờ Tỉ Phú Ôn Thi',          desc: 'Đổ xúc xắc quanh bàn cờ 20 ô trường/Sở GD, giải câu hỏi để mua đất & đấu 1v1 với Trâu Xanh Bot!', tags: ['Bàn cờ 6×6', 'Xúc xắc 3D', '5 môn'], color: '#6366F1' },

    // ---------- 6 MOBILE GAMES (#1, #2, #5, #6, #7, #8) ----------
    { id: 'mob-tinder',     platform: 'mobile', num: 1, file: 'mob-tinder.js',  icon: '👆', name: 'Quẹt Đúng / Sai Siêu Tốc', desc: 'Vuốt PHẢI = Đúng, vuốt TRÁI = Sai với hàng trăm nhận định lý thuyết & bẫy công thức!', tags: ['Vuốt 1 ngón', 'Đúng/Sai', 'Combo'], color: '#FF4B4B' },
    { id: 'mob-balloon',    platform: 'mobile', num: 2, file: 'mob-balloon.js', icon: '🎈', name: 'Bắn Bóng Đáp Án',          desc: '4 quả bóng bay mang 4 đáp án bay lên liên tục; chạm vỡ đúng bóng trước khi bay mất!', tags: ['Chạm nhanh', 'Canvas dọc', '4 môn'], color: '#1CB0F6' },
    { id: 'mob-runner',     platform: 'mobile', num: 5, file: 'mob-runner.js',  icon: '🏃', name: 'Chạy Đua Vượt Cổng',       desc: 'Vuốt trái/phải chuyển 3 làn đường đưa Trâu Xanh chui đúng cổng đáp án đang lao tới!', tags: ['3 làn dọc', 'Vuốt làn', 'Canvas'], color: '#58CC02' },
    { id: 'mob-bomb',       platform: 'mobile', num: 6, file: 'mob-bomb.js',    icon: '💣', name: 'Gỡ Bom 15 Giây',           desc: 'Chạm cắt đúng 1 trong 4 sợi dây màu (Đỏ/Xanh/Vàng/Tím) trước khi quả bom phát nổ!', tags: ['Cắt dây SVG', 'Hồi hộp', '4 môn'], color: '#EA580C' },
    { id: 'mob-tower',      platform: 'mobile', num: 7, file: 'mob-tower.js',   icon: '🗼', name: 'Xây Tháp Công Thức',       desc: 'Mỗi câu trả lời đúng thả thêm 1 tầng tháp vút lên vũ trụ — lập kỷ lục tầng cao nhất!', tags: ['Xây tháp', 'Canvas dọc', '4 môn'], color: '#A855F7' },
    { id: 'mob-slot',       platform: 'mobile', num: 8, file: 'mob-slot.js',    icon: '🎰', name: 'Máy Quay Xèng Ôn Tập',     desc: 'Quay 3 cuộn chọn Môn – Hệ số thưởng (x2/x3/x5/JACKPOT x8!) rồi giải câu hỏi ăn nổ hũ!', tags: ['Quay xèng', 'Nổ hũ 💎', '4 môn'], color: '#FFC800' }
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
    { sub: 'Tiếng Anh 12', title: 'Sắp xếp thành câu So sánh kép chuẩn (The more... the more)', items: ['The more', 'you practice', 'on D4C,', 'the higher', 'your score gets.'] },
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

  // ==================== UNIFIED DATA FEEDER ====================
  function getMcqPool(sub = 'all') {
    const mined = window.MINED_THEORY_BANK || {};
    const pools = {
      toan: [...(window.MATH_THEORY_BANK || []).flatMap(c => c.mcq || []), ...(mined.math?.mcq || [])].map(q => ({ ...q, _sub: 'Toán 12' })),
      'vat-li': [...(window.PHYSICS_THEORY_BANK || []).flatMap(c => c.mcq || []), ...(mined.physics?.mcq || [])].map(q => ({ ...q, _sub: 'Vật lí 12' })),
      hoa: [...(window.CHEM_THEORY_BANK || []).flatMap(c => c.mcq || []), ...(window.QUIZ_DATA || []), ...(window.QUIZ_B13_DATA || []), ...(mined.chemistry?.mcq || [])].map(q => ({ ...q, _sub: 'Hóa 12' })),
      anh: [...(window.ENGLISH_VOCAB_BANK || []).flatMap(u => u.mcq || []), ...(mined.english?.mcq || [])].map(q => ({ ...q, _sub: 'Tiếng Anh 12' }))
    };
    const raw = sub === 'all' ? [...pools.toan, ...pools['vat-li'], ...pools.hoa, ...pools.anh] : (pools[sub] || []);
    return raw.filter(q =>
      q && Array.isArray(q.options) && q.options.length === 4 &&
      typeof q.answer === 'number' && q.answer >= 0 && q.answer <= 3 &&
      !q.crops && !q.image && !q.passage && String(q.question || '').length <= 290
    );
  }

  function getTfStatements(sub = 'all') {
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
    const pools = {
      toan: [...extract((window.MATH_THEORY_BANK || []).flatMap(c => c.tf || []), 'Toán 12'), ...extract(mined.math?.tf, 'Toán 12')],
      'vat-li': [...extract((window.PHYSICS_THEORY_BANK || []).flatMap(c => c.tf || []), 'Vật lí 12'), ...extract(mined.physics?.tf, 'Vật lí 12')],
      hoa: [...extract((window.CHEM_THEORY_BANK || []).flatMap(c => c.tf || []), 'Hóa 12'), ...extract(window.QUIZ_TF_DATA, 'Hóa 12'), ...extract(window.QUIZ_B13_TF_DATA, 'Hóa 12')],
      anh: extract((window.ENGLISH_VOCAB_BANK || []).flatMap(u => u.tf || []), 'Tiếng Anh 12')
    };
    return sub === 'all' ? [...pools.toan, ...pools['vat-li'], ...pools.hoa, ...pools.anh] : (pools[sub] || []);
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
          <div class="hub-kicker">🎮 KHU TRÒ CHƠI HỌC THUẬT D4C</div>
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
      s.src = `js/games/${file}?v=28`;
      s.onload = () => { LOADED_SCRIPTS[file] = true; resolve(); };
      s.onerror = () => reject(new Error('Không tải được file game ' + file));
      document.head.appendChild(s);
    });
  }

  function register(id, impl) {
    REGISTRY[id] = impl;
  }

  async function launch(id) {
    const meta = CATALOG.find(g => g.id === id);
    if (!meta) return;
    if (window.DuoSound) window.DuoSound.pop();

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
          <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="D4CGame.exit()">← Thoát Game</button>
          <div class="as-title">${meta.icon} ${meta.name}</div>
          <div class="as-right" id="asTopRight"></div>
        </header>
        <div class="as-body" id="asBody"></div>`;

      const bodyEl = document.getElementById('asBody');
      const topRightEl = document.getElementById('asTopRight');
      activeCleanup = impl.mount(bodyEl, {
        meta,
        topRightEl,
        finish: (opts) => finishGame(id, meta, opts),
        replay: () => launch(id),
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
          <div class="cstat-box gold"><div class="cstat-lbl">THƯỞNG D4C</div><div class="cstat-val">+${earnedXp} XP • +${earnedGems} 💎</div></div>
        </div>
        <div class="blitz-res-actions">
          <button class="duo-btn duo-btn-green duo-btn-lg" onclick="D4CGame.launch('${id}')">🔄 Chơi lại</button>
          <button class="duo-btn duo-btn-ghost duo-btn-lg" onclick="D4CGame.exit()">🎮 Về Khu Game</button>
        </div>
      </div>`;
  }

  return {
    CATALOG,
    TYPING_WORDS,
    SORT_PUZZLES,
    shuffle,
    getMcqPool,
    getTfStatements,
    getPairsPool,
    renderHub,
    setPlatform,
    register,
    launch,
    exit
  };
})();
