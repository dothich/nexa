// ==================== NEXA LESSON-BY-LESSON METRO ROADMAPS (GDPT 2018 • 5 SUBJECTS) ====================
// Chia lộ trình theo TỪNG BÀI HỌC SGK CỤ THỂ (kèm Tóm tắt 60 giây & API cho Bộ tạo đề theo bài)
window.DuoPaths = (function () {
  function tagMcq(arr, pref, lessonMeta = {}) {
    return (arr || []).map((q, i) => ({
      ...q,
      qType: 'mcq',
      uid: `${pref}_${q.id || i}`,
      lessonId: lessonMeta.id || pref,
      lessonTitle: lessonMeta.title || ''
    }));
  }
  function tagTf(arr, pref, lessonMeta = {}) {
    return (arr || []).map((q, i) => ({
      ...q,
      qType: 'tf',
      uid: `${pref}_${q.id || i}`,
      lessonId: lessonMeta.id || pref,
      lessonTitle: lessonMeta.title || ''
    }));
  }

  // Phân loại mảng câu hỏi vào các "xô" Bài học theo danh sách luật regex (không làm rơi câu nào!)
  function bucketByLessons(questions, defs) {
    const buckets = defs.map(d => ({ ...d, list: [] }));
    const fallbackIdx = Math.max(0, defs.findIndex(d => d.fallback));
    for (const q of (questions || [])) {
      const hay = `${q.question || ''} ${(q.options || []).join(' ')} ${q.explain || ''}`;
      let placed = false;
      for (let i = 0; i < defs.length; i++) {
        if (defs[i].re && defs[i].re.test(hay)) {
          buckets[i].list.push(q);
          placed = true;
          break;
        }
      }
      if (!placed) buckets[fallbackIdx].list.push(q);
    }
    return buckets;
  }

  function makeLessonNodes(buckets, subjectKey, unitPrefix, maxPerLesson = 24) {
    const out = [];
    const icons = ['book', 'star', 'bolt'];
    let iconCursor = 0;
    for (const b of buckets) {
      if (!b.list.length) continue;
      // Nếu tổng câu <= maxPerLesson + 5 thì giữ nguyên 1 bài duy nhất, tránh tạo "Phần 2 (3 câu)" lắt nhắt!
      const chunks = b.list.length <= maxPerLesson + 5 ? 1 : Math.ceil(b.list.length / maxPerLesson);
      const perChunk = Math.ceil(b.list.length / chunks);
      for (let ci = 0; ci < chunks; ci++) {
        const slice = b.list.slice(ci * perChunk, (ci + 1) * perChunk);
        if (!slice.length) continue;
        const id = chunks > 1 ? `${unitPrefix}_${b.key}_p${ci + 1}` : `${unitPrefix}_${b.key}`;
        const label = chunks > 1
          ? `${b.title} — Phần ${ci + 1} (${slice.length} câu)`
          : `${b.title} (${slice.length} câu)`;
        out.push({
          id,
          kind: 'lesson',
          icon: icons[iconCursor++ % icons.length],
          label,
          shortTitle: b.title,
          guideId: b.guideId || '',
          subjectKey,
          qCount: slice.length,
          qType: 'mcq',
          xp: 30 + Math.min(20, Math.floor(slice.length / 4) * 5),
          loader: async () => tagMcq(slice, id, { id, title: b.title })
        });
      }
    }
    return out;
  }

  function buildMathUnits() {
    const curated = window.MATH_THEORY_BANK || [];
    const mined = (window.MINED_THEORY_BANK && window.MINED_THEORY_BANK.math) || { mcq: [], tf: [] };

    const chapterConfigs = [
      {
        chIdx: 0, cid: 'm_c1', color: '#4F46E5', shade: '#3730A3',
        title: 'Chương 1: Ứng dụng đạo hàm & Khảo sát hàm số',
        desc: 'Chia rõ từng bài: Đơn điệu & Cực trị • GTLN–GTNN • Tiệm cận • Đồ thị hàm số.',
        lessons: [
          { key: 'b3', title: 'Bài 3: Đường tiệm cận (Đứng, Ngang, Xiên)', guideId: 'toan_c1_b3', re: /tiệm cận|tcn|tcđ|tcx|\\lim/i },
          { key: 'b2', title: 'Bài 2: Giá trị lớn nhất & nhỏ nhất (GTLN–GTNN)', guideId: 'toan_c1_b2', re: /lớn nhất|nhỏ nhất|gtln|gtnn|\\max|\\min|đoạn\s*\[/i },
          { key: 'b4', title: 'Bài 4: Khảo sát & Nhận dạng đồ thị hàm số', guideId: 'toan_c1_b4', re: /đồ thị|bảng biến thiên|tâm đối xứng|điểm uốn|giao điểm|bậc 3|phân thức bậc|cắt trục/i },
          { key: 'b1', title: 'Bài 1: Tính đơn điệu & Cực trị của hàm số', guideId: 'toan_c1_b1', fallback: true, re: /đồng biến|nghịch biến|đơn điệu|cực đại|cực tiểu|cực trị|đạo hàm/i }
        ],
        order: ['b1', 'b2', 'b3', 'b4']
      },
      {
        chIdx: 1, cid: 'm_c2', color: '#8B5CF6', shade: '#6D28D9',
        title: 'Chương 2: Vectơ & Hệ trục tọa độ Oxyz',
        desc: 'Tách riêng từng bài: Vectơ không gian • Hệ tọa độ Oxyz • Biểu thức tọa độ.',
        lessons: [
          { key: 'b1', title: 'Bài 1: Vectơ & Các phép toán trong không gian', guideId: 'toan_c2_b1', re: /hình hộp|tứ diện|lập phương|trọng tâm|trung điểm|quy tắc|chóp/i },
          { key: 'b3', title: 'Bài 3: Biểu thức tọa độ, Độ dài & Tích vô hướng', guideId: 'toan_c2_b3', re: /tích vô hướng|tích có hướng|độ dài|góc giữa|vuông góc|cùng phương|\\cos|khoảng cách/i },
          { key: 'b2', title: 'Bài 2: Hệ trục tọa độ Oxyz & Hình chiếu', guideId: 'toan_c2_b2', fallback: true, re: /oxyz|tọa độ|hình chiếu|đối xứng|vectơ đơn vị|mặt phẳng|đường thẳng|mặt cầu/i }
        ],
        order: ['b1', 'b2', 'b3']
      },
      {
        chIdx: 2, cid: 'm_c3', color: '#10B981', shade: '#047857',
        title: 'Chương 3: Nguyên hàm, Tích phân & Ứng dụng',
        desc: 'Tách riêng từng bài: Nguyên hàm • Tích phân • Ứng dụng Diện tích & Thể tích.',
        lessons: [
          { key: 'b3', title: 'Bài 3: Ứng dụng hình học (Diện tích & Thể tích)', guideId: 'toan_c3_b3', re: /diện tích|thể tích|tròn xoay|hình phẳng|thiết diện|quay quanh/i },
          { key: 'b2', title: 'Bài 2: Tích phân & Tính chất đổi cận', guideId: 'toan_c3_b2', re: /tích phân|\\int_[\{\d\-a]|đổi cận|newton/i },
          { key: 'b1', title: 'Bài 1: Nguyên hàm & Bảng nguyên hàm cơ bản', guideId: 'toan_c3_b1', fallback: true, re: /nguyên hàm|họ nguyên hàm|\\int\s/i }
        ],
        order: ['b1', 'b2', 'b3']
      },
      {
        chIdx: 3, cid: 'm_c4', color: '#F59E0B', shade: '#B45309',
        title: 'Chương 4: Thống kê & Xác suất có điều kiện',
        desc: 'Tách riêng: Mẫu số liệu ghép nhóm • Xác suất có điều kiện & Công thức Bayes.',
        lessons: [
          { key: 'b2', title: 'Bài 2: Xác suất có điều kiện & Công thức Bayes', guideId: 'toan_c4_b2', re: /xác suất|bayes|biến cố|độc lập|toàn phần|p\(/i },
          { key: 'b1', title: 'Bài 1: Mẫu số liệu ghép nhóm (Phương sai, Độ lệch chuẩn)', guideId: 'toan_c4_b1', fallback: true, re: /tứ phân vị|phương sai|độ lệch chuẩn|khoảng biến thiên|ghép nhóm|trung vị|trung bình/i }
        ],
        order: ['b1', 'b2']
      }
    ];

    return chapterConfigs.map((cfg, ci) => {
      const ch = curated[cfg.chIdx] || { mcq: [], tf: [] };
      const chMinedMcq = mined.mcq.filter(q => q.chapter === cfg.cid);
      const allMcq = [...(ch.mcq || []), ...chMinedMcq];
      const tfPool = [...(ch.tf || []), ...mined.tf.filter(q => q.chapter === cfg.cid).slice(0, 6)];

      const rawBuckets = bucketByLessons(allMcq, cfg.lessons);
      const orderedBuckets = cfg.order.map(k => rawBuckets.find(b => b.key === k)).filter(Boolean);
      const nodes = makeLessonNodes(orderedBuckets, 'toan', `toan_${cfg.cid}`, 22);

      if (nodes.length >= 2) {
        nodes.splice(Math.min(2, nodes.length), 0, {
          id: `toan_${cfg.cid}_chest`, kind: 'chest', icon: 'chest',
          label: 'Rương Xu Tri Thức (+40 Xu)', gems: 40
        });
      }
      if (tfPool.length) {
        nodes.push({
          id: `toan_${cfg.cid}_tf`, kind: 'trophy', icon: 'trophy',
          label: `Tổng ôn Đúng / Sai Chương ${ci + 1} (${tfPool.length} câu)`,
          shortTitle: `Đúng / Sai Chương ${ci + 1}`,
          subjectKey: 'toan', qCount: tfPool.length, qType: 'tf', xp: 55,
          loader: async () => tagTf(tfPool, `mtf_${cfg.cid}`, { id: `toan_${cfg.cid}_tf`, title: `Đúng/Sai Toán Chương ${ci + 1}` })
        });
      }

      return {
        id: `toan_u${ci + 1}`, unitNum: ci + 1,
        title: cfg.title,
        desc: `${cfg.desc} (${allMcq.length} TN + ${tfPool.length} Đ/S)`,
        color: cfg.color, shade: cfg.shade,
        mascotMood: ci % 2 === 0 ? 'idle' : 'encourage',
        nodes
      };
    });
  }

  function buildPhysicsUnits() {
    const bank = window.PHYSICS_THEORY_BANK || [];
    const mined = (window.MINED_THEORY_BANK && window.MINED_THEORY_BANK.physics) || { mcq: [], tf: [] };

    const chapterConfigs = [
      {
        chIdx: 0, cid: 'p_c1', color: '#4F46E5', shade: '#3730A3',
        title: 'Chương 1: Vật lí nhiệt',
        desc: '6 bài chuẩn SGK: Cấu trúc chất • Nội năng & ĐL I • Thang nhiệt độ • Nhiệt dung • Nóng chảy • Hóa hơi.',
        lessons: [
          { key: 'b6', title: 'Bài 6: Nhiệt hóa hơi riêng', guideId: 'vl_c1_b6', re: /hóa hơi|bay hơi|sự sôi|nhiệt hóa hơi/i },
          { key: 'b5', title: 'Bài 5: Nhiệt nóng chảy riêng', guideId: 'vl_c1_b5', re: /nóng chảy|đông đặc|\\lambda\s*m|nhiệt nóng chảy/i },
          { key: 'b4', title: 'Bài 4: Nhiệt dung riêng & Cân bằng nhiệt', guideId: 'vl_c1_b4', re: /nhiệt dung riêng|cân bằng nhiệt|mc\\Delta|m\\cdot c|j\/\(kg/i },
          { key: 'b3', title: 'Bài 3: Thang nhiệt độ (Celsius & Kelvin)', guideId: 'vl_c1_b3', re: /kelvin|celsius|nhiệt kế|thang nhiệt độ|273|độ không tuyệt đối|điểm ba/i },
          { key: 'b2', title: 'Bài 2: Nội năng & Định luật I Nhiệt động lực học', guideId: 'vl_c1_b2', re: /nội năng|định luật i|nhiệt động lực học|\\Delta U|truyền nhiệt|thực hiện công|nhận công|sinh công/i },
          { key: 'b1', title: 'Bài 1: Cấu trúc của chất & Sự chuyển thể', guideId: 'vl_c1_b1', fallback: true, re: /chất rắn|kết tinh|vô định hình|chuyển thể|thăng hoa|ngưng tụ|cấu tạo chất|phân tử/i }
        ],
        order: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6']
      },
      {
        chIdx: 1, cid: 'p_c2', color: '#0EA5E9', shade: '#0369A1',
        title: 'Chương 2: Khí lí tưởng',
        desc: '5 bài chuẩn SGK: Mô hình ĐHPT • ĐL Boyle • ĐL Charles • PT Trạng thái • Áp suất & Động năng.',
        lessons: [
          { key: 'b5', title: 'Bài 5: Áp suất khí & Động năng phân tử', guideId: 'vl_c2_b5', re: /động năng|boltzmann|căn quân phương|v_\{?rms|mật độ phân tử|\\frac\{3\}\{2\}|p\s*=\s*\\frac\{1\}\{3\}/i },
          { key: 'b2', title: 'Bài 2: Định luật Boyle (Quá trình đẳng nhiệt)', guideId: 'vl_c2_b2', re: /boyle|đẳng nhiệt|hypebol|p_1v_1\s*=\s*p_2v_2|bơm bóng|tỉ lệ nghịch với thể tích/i },
          { key: 'b3', title: 'Bài 3: Định luật Charles (Đẳng áp & Đẳng tích)', guideId: 'vl_c2_b3', re: /charles|đẳng áp|đẳng tích|tỉ lệ thuận với nhiệt độ|v_1\/t_1|p_1\/t_1/i },
          { key: 'b4', title: 'Bài 4: Phương trình trạng thái khí lí tưởng', guideId: 'vl_c2_b4', re: /trạng thái|clapeyron|pv\s*=\s*nrt|p_1v_1\/t_1|thông số trạng thái/i },
          { key: 'b1', title: 'Bài 1: Mô hình động học phân tử chất khí', guideId: 'vl_c2_b1', fallback: true, re: /brown|avogadro|mol|mô hình động học|va chạm|chất khí/i }
        ],
        order: ['b1', 'b2', 'b3', 'b4', 'b5']
      },
      {
        chIdx: 2, cid: 'p_c3', color: '#8B5CF6', shade: '#6D28D9',
        title: 'Chương 3: Từ trường & Cảm ứng điện từ',
        desc: '5 bài chuẩn SGK: Từ trường • Lực từ • Cảm ứng điện từ • Dòng xoay chiều • Sóng điện từ.',
        lessons: [
          { key: 'b5', title: 'Bài 5: Điện từ trường & Sóng điện từ', guideId: 'vl_c3_b5', re: /sóng điện từ|điện từ trường|sóng ngang|chân không|vô tuyến|tốc độ ánh sáng/i },
          { key: 'b4', title: 'Bài 4: Dòng điện xoay chiều & Máy biến áp', guideId: 'vl_c3_b4', re: /xoay chiều|máy biến áp|hiệu dụng|máy phát điện|tần số|50\s*hz|cực đại/i },
          { key: 'b3', title: 'Bài 3: Từ thông & Cảm ứng điện từ (Lenz – Faraday)', guideId: 'vl_c3_b3', re: /từ thông|cảm ứng điện từ|lenz|faraday|suất điện động|weber|\\Phi/i },
          { key: 'b2', title: 'Bài 2: Lực từ tác dụng lên dây dẫn mang dòng điện', guideId: 'vl_c3_b2', re: /lực từ|bàn tay trái|bil|f\s*=\s*b/i },
          { key: 'b1', title: 'Bài 1: Từ trường & Cảm ứng từ', guideId: 'vl_c3_b1', fallback: true, re: /từ trường|đường sức từ|nam châm|cảm ứng từ|tesla|nắm bàn tay phải/i }
        ],
        order: ['b1', 'b2', 'b3', 'b4', 'b5']
      },
      {
        chIdx: 3, cid: 'p_c4', color: '#F59E0B', shade: '#B45309',
        title: 'Chương 4: Vật lí hạt nhân',
        desc: '3 bài chuẩn SGK: Cấu trúc hạt nhân & Độ hụt khối • Phản ứng hạt nhân • Phóng xạ.',
        lessons: [
          { key: 'b3', title: 'Bài 3: Hiện tượng Phóng xạ & Chu kì bán rã', guideId: 'vl_c4_b3', re: /phóng xạ|chu kì bán rã|tia \\alpha|tia \\beta|tia \\gamma|độ phóng xạ|phân rã|becquerel/i },
          { key: 'b2', title: 'Bài 2: Năng lượng liên kết & Phản ứng hạt nhân', guideId: 'vl_c4_b2', re: /liên kết|phân hạch|nhiệt hạch|phản ứng hạt nhân|tỏa năng lượng|thu năng lượng|bền vững/i },
          { key: 'b1', title: 'Bài 1: Cấu trúc hạt nhân & Độ hụt khối', guideId: 'vl_c4_b1', fallback: true, re: /proton|neutron|nucleon|đồng vị|độ hụt khối|số khối|bán kính hạt nhân|amu/i }
        ],
        order: ['b1', 'b2', 'b3']
      }
    ];

    return chapterConfigs.map((cfg, ci) => {
      const ch = bank[cfg.chIdx] || { mcq: [], tf: [] };
      const extraMcq = mined.mcq.filter(q => q.chapter === cfg.cid);
      const allMcq = [...(ch.mcq || []), ...extraMcq];
      const allTf = [...(ch.tf || []), ...mined.tf.filter(q => q.chapter === cfg.cid)];

      const rawBuckets = bucketByLessons(allMcq, cfg.lessons);
      const orderedBuckets = cfg.order.map(k => rawBuckets.find(b => b.key === k)).filter(Boolean);
      const nodes = makeLessonNodes(orderedBuckets, 'vat-li', `vl_${cfg.cid}`, 24);

      if (nodes.length >= 2) {
        nodes.splice(Math.min(3, nodes.length), 0, {
          id: `vl_${cfg.cid}_chest`, kind: 'chest', icon: 'chest',
          label: 'Rương Lý Thuyết (+45 Xu)', gems: 45
        });
      }
      if (allTf.length) {
        nodes.push({
          id: `vl_${cfg.cid}_tf`, kind: 'trophy', icon: 'trophy',
          label: `Tổng ôn Đúng / Sai Chương ${ci + 1} (${allTf.length} câu)`,
          shortTitle: `Đúng / Sai Chương ${ci + 1}`,
          subjectKey: 'vat-li', qCount: allTf.length, qType: 'tf', xp: 55,
          loader: async () => tagTf(allTf, `ptf_${cfg.cid}`, { id: `vl_${cfg.cid}_tf`, title: `Đúng/Sai Vật lí Chương ${ci + 1}` })
        });
      }

      return {
        id: `vl_u${ci + 1}`, unitNum: ci + 1,
        title: cfg.title,
        desc: `${cfg.desc} (${allMcq.length} TN + ${allTf.length} Đ/S)`,
        color: cfg.color, shade: cfg.shade,
        mascotMood: ci % 2 === 0 ? 'idle' : 'encourage',
        nodes
      };
    });
  }

  function buildChemUnits() {
    const b12m = window.QUIZ_DATA || [];
    const b12t = window.QUIZ_TF_DATA || [];
    const b13m = window.QUIZ_B13_DATA || [];
    const b13t = window.QUIZ_B13_TF_DATA || [];
    const ct = window.CHEM_THEORY_BANK || [];
    const mined = (window.MINED_THEORY_BANK && window.MINED_THEORY_BANK.chemistry) || { mcq: [], tf: [] };

    const c1All = [...(ct[0]?.mcq || []), ...mined.mcq.filter(q => q.chapter === 'c_c1')];
    const c2All = [...(ct[1]?.mcq || []), ...mined.mcq.filter(q => q.chapter === 'c_c2')];
    const c3All = [...(ct[2]?.mcq || []), ...mined.mcq.filter(q => q.chapter === 'c_c3')];
    const c5All = [...(ct[3]?.mcq || []), ...mined.mcq.filter(q => q.chapter === 'c_c5')];
    const c6All = [...(ct[4]?.mcq || []), ...mined.mcq.filter(q => q.chapter === 'c_c6')];

    const c1Buckets = bucketByLessons(c1All, [
      { key: 'b2', title: 'Bài 2: Xà phòng & Chất giặt rửa', guideId: 'hh_c1_b2', re: /xà phòng|giặt rửa|nước cứng|ưa nước|kị nước/i },
      { key: 'b1', title: 'Bài 1: Ester – Lipid', guideId: 'hh_c1_b1', fallback: true, re: /ester|chất béo|lipid|triglyceride|glycerol/i }
    ]);
    const c2Buckets = bucketByLessons(c2All, [
      { key: 'b4', title: 'Bài 4: Saccharose, Tinh bột & Cellulose', guideId: 'hh_c2_b2', re: /saccharose|saccarozơ|maltose|tinh bột|cellulose|xenlulozơ|amylose|i_2|iod/i },
      { key: 'b3', title: 'Bài 3: Glucose & Fructose (Monosaccharide)', guideId: 'hh_c2_b1', fallback: true, re: /glucose|glucozơ|fructose|fructozơ|monosaccharide|tráng bạc/i }
    ]);
    const c3Buckets = bucketByLessons(c3All, [
      { key: 'b5', title: 'Bài 5: Amine', guideId: 'hh_c3_b1', re: /\bamine\b|amin\b|aniline|anilin|methylamine|bậc của amine/i },
      { key: 'b6', title: 'Bài 6: Amino acid, Peptide & Protein', guideId: 'hh_c3_b2', fallback: true, re: /amino acid|peptide|peptit|protein|biuret|glycine|lysine|glutamic|lưỡng tính/i }
    ]);
    const c5Buckets = bucketByLessons(c5All, [
      { key: 'b15', title: 'Bài 15: Điện phân (Nóng chảy & Dung dịch)', guideId: 'hh_c5_b2', re: /điện phân|faraday|nóng chảy|màng ngăn/i },
      { key: 'b14', title: 'Bài 14: Thế điện cực chuẩn & Pin điện hóa', guideId: 'hh_c5_b1', fallback: true, re: /pin|thế điện cực|galvani|sức điện động|anode|cathode|alpha/i }
    ]);
    const c6Buckets = bucketByLessons(c6All, [
      { key: 'b17', title: 'Bài 17: Ăn mòn & Bảo vệ kim loại', guideId: 'hh_c6_b2', re: /ăn mòn|bảo vệ|vỏ tàu|điện hóa|gỉ/i },
      { key: 'b16', title: 'Bài 16: Đại cương Kim loại & Tách kim loại', guideId: 'hh_c6_b1', fallback: true, re: /kim loại|ánh kim|dẫn điện|nhiệt luyện|thủy luyện|hợp kim|electron tự do/i }
    ]);

    // Tách Bài 12 & Bài 13 Polymer theo chủ đề con thay vì cắt thô
    const p12Buckets = bucketByLessons(b12m, [
      { key: 'p12_a', title: 'Bài 12A: Khái niệm, Cấu trúc mạch & Tính chất Polymer', guideId: 'hh_c4_b12', re: /mạch|phân nhánh|không gian|mắt xích|monomer|tính dẻo|đàn hồi|nhiệt độ nóng chảy|định nghĩa/i },
      { key: 'p12_b', title: 'Bài 12B: Phản ứng Trùng hợp & Trùng ngưng', guideId: 'hh_c4_b12', fallback: true, re: /trùng hợp|trùng ngưng|điều chế|tổng hợp|phản ứng/i }
    ]);
    const p13Buckets = bucketByLessons(b13m, [
      { key: 'p13_a', title: 'Bài 13A: Chất dẻo & Vật liệu Composite', guideId: 'hh_c4_b13', re: /chất dẻo|composite|pe\b|pvc|pp\b|ps\b|pmma|thủy tinh hữu cơ|bakelite|vi nhựa/i },
      { key: 'p13_b', title: 'Bài 13B: Tơ, Cao su & Keo dán tổng hợp', guideId: 'hh_c4_b13', fallback: true, re: /tơ|cao su|keo dán|nylon|visco|capron|nitron|lưu hóa|isoprene|buna/i }
    ]);

    const units = [
      {
        id: 'hh_u1', unitNum: 1, color: '#10B981', shade: '#047857', mascotMood: 'idle',
        title: 'Chương 1: Ester – Lipid & Xà phòng',
        desc: `Tách riêng Bài 1 (Ester – Lipid) & Bài 2 (Xà phòng – Chất giặt rửa) (${c1All.length} TN).`,
        nodes: [
          ...makeLessonNodes([c1Buckets[1], c1Buckets[0]], 'hoa', 'hh_c1', 20),
          ...(ct[0]?.tf?.length ? [{ id: 'hh_c1_tf', kind: 'trophy', icon: 'trophy', label: `Đúng / Sai Chương 1 (${ct[0].tf.length} câu)`, shortTitle: 'Đ/S Ester – Lipid', subjectKey: 'hoa', qCount: ct[0].tf.length, qType: 'tf', xp: 50, loader: async () => tagTf(ct[0].tf, 'ctf1', { id: 'hh_c1_tf', title: 'Đúng/Sai Ester – Lipid' }) }] : [])
        ]
      },
      {
        id: 'hh_u2', unitNum: 2, color: '#0EA5E9', shade: '#0369A1', mascotMood: 'encourage',
        title: 'Chương 2: Carbohydrate',
        desc: `Tách riêng Bài 3 (Glucose – Fructose) & Bài 4 (Saccharose – Tinh bột – Cellulose) (${c2All.length} TN).`,
        nodes: [
          ...makeLessonNodes([c2Buckets[1], c2Buckets[0]], 'hoa', 'hh_c2', 20),
          ...(ct[1]?.tf?.length ? [{ id: 'hh_c2_tf', kind: 'trophy', icon: 'trophy', label: `Đúng / Sai Chương 2 (${ct[1].tf.length} câu)`, shortTitle: 'Đ/S Carbohydrate', subjectKey: 'hoa', qCount: ct[1].tf.length, qType: 'tf', xp: 50, loader: async () => tagTf(ct[1].tf, 'ctf2', { id: 'hh_c2_tf', title: 'Đúng/Sai Carbohydrate' }) }] : [])
        ]
      },
      {
        id: 'hh_u3', unitNum: 3, color: '#6366F1', shade: '#4338CA', mascotMood: 'idle',
        title: 'Chương 3: Hợp chất chứa Nitrogen',
        desc: `Tách riêng Bài 5 (Amine) & Bài 6 (Amino acid – Peptide – Protein) (${c3All.length} TN).`,
        nodes: [
          ...makeLessonNodes([c3Buckets[0], c3Buckets[1]], 'hoa', 'hh_c3', 20),
          { id: 'hh_c3_chest', kind: 'chest', icon: 'chest', label: 'Rương Hữu Cơ (+45 Xu)', gems: 45 },
          ...(ct[2]?.tf?.length ? [{ id: 'hh_c3_tf', kind: 'trophy', icon: 'trophy', label: `Đúng / Sai Chương 3 (${ct[2].tf.length} câu)`, shortTitle: 'Đ/S Nitrogen', subjectKey: 'hoa', qCount: ct[2].tf.length, qType: 'tf', xp: 50, loader: async () => tagTf(ct[2].tf, 'ctf3', { id: 'hh_c3_tf', title: 'Đúng/Sai Hợp chất Nitrogen' }) }] : [])
        ]
      },
      {
        id: 'hh_u4', unitNum: 4, color: '#8B5CF6', shade: '#6D28D9', mascotMood: 'encourage',
        title: 'Chương 4: Polymer (Bài 12 & Bài 13 SGK)',
        desc: `Tách rõ Bài 12 (Đại cương Polymer: ${b12m.length} TN + ${b12t.length} Đ/S) & Bài 13 (Vật liệu Polymer: ${b13m.length} TN + ${b13t.length} Đ/S).`,
        nodes: [
          ...makeLessonNodes(p12Buckets, 'hoa', 'hh_c4', 25),
          { id: 'hh_p12_tf', kind: 'trophy', icon: 'trophy', label: 'Đúng / Sai Bài 12: Đại cương Polymer (8 câu)', shortTitle: 'Đ/S Bài 12 Polymer', guideId: 'hh_c4_b12', subjectKey: 'hoa', qCount: Math.min(8, b12t.length), qType: 'tf', xp: 55, loader: async () => tagTf(b12t.slice(0, 8), 'b12t', { id: 'hh_p12_tf', title: 'Đ/S Bài 12 Polymer' }) },
          ...makeLessonNodes(p13Buckets, 'hoa', 'hh_c4', 25),
          { id: 'hh_p13_tf', kind: 'trophy', icon: 'trophy', label: 'Đúng / Sai Bài 13: Vật liệu Polymer (8 câu)', shortTitle: 'Đ/S Bài 13 Polymer', guideId: 'hh_c4_b13', subjectKey: 'hoa', qCount: Math.min(8, b13t.length), qType: 'tf', xp: 55, loader: async () => tagTf(b13t.slice(0, 8), 'b13t', { id: 'hh_p13_tf', title: 'Đ/S Bài 13 Vật liệu Polymer' }) }
        ]
      },
      {
        id: 'hh_u5', unitNum: 5, color: '#F59E0B', shade: '#B45309', mascotMood: 'idle',
        title: 'Chương 5: Pin điện & Điện phân',
        desc: `Tách riêng Bài 14 (Thế điện cực & Pin điện hóa) & Bài 15 (Điện phân) (${c5All.length} TN).`,
        nodes: [
          ...makeLessonNodes([c5Buckets[1], c5Buckets[0]], 'hoa', 'hh_c5', 20),
          ...(ct[3]?.tf?.length ? [{ id: 'hh_c5_tf', kind: 'trophy', icon: 'trophy', label: `Đúng / Sai Chương 5 (${ct[3].tf.length} câu)`, shortTitle: 'Đ/S Pin & Điện phân', subjectKey: 'hoa', qCount: ct[3].tf.length, qType: 'tf', xp: 50, loader: async () => tagTf(ct[3].tf, 'ctf5', { id: 'hh_c5_tf', title: 'Đ/S Pin & Điện phân' }) }] : [])
        ]
      },
      {
        id: 'hh_u6', unitNum: 6, color: '#E11D48', shade: '#9F1239', mascotMood: 'happy',
        title: 'Chương 6: Đại cương Kim loại & Ăn mòn',
        desc: `Tách riêng Bài 16 (Đại cương & Tách kim loại) & Bài 17 (Ăn mòn & Bảo vệ) (${c6All.length} TN).`,
        nodes: [
          ...makeLessonNodes([c6Buckets[1], c6Buckets[0]], 'hoa', 'hh_c6', 20),
          ...(ct[4]?.tf?.length ? [{ id: 'hh_c6_tf', kind: 'trophy', icon: 'trophy', label: `Đúng / Sai Chương 6 (${ct[4].tf.length} câu)`, shortTitle: 'Đ/S Đại cương Kim loại', subjectKey: 'hoa', qCount: ct[4].tf.length, qType: 'tf', xp: 50, loader: async () => tagTf(ct[4].tf, 'ctf6', { id: 'hh_c6_tf', title: 'Đ/S Đại cương Kim loại' }) }] : [])
        ]
      }
    ];
    return units;
  }

  function buildEnglishUnits() {
    const vb = window.ENGLISH_VOCAB_BANK || [];
    const mined = (window.MINED_THEORY_BANK && window.MINED_THEORY_BANK.english) || { mcq: [], tf: [] };

    const unitConfigs = [
      { idx: 0, uid: 'en_v1', color: '#4F46E5', shade: '#3730A3', guideId: 'en_u1',
        title: 'Chặng 1: Unit 1–3 (Life Stories • Multicultural • Green Living)',
        lessons: [
          { key: 'u1', title: 'Unit 1: Life Stories We Admire (Từ vựng & Quá khứ)', guideId: 'en_u1', re: /steve jobs|admire|biography|account|past|was|were|while|hero|innovat/i },
          { key: 'u3', title: 'Unit 3: Green Living (Môi trường & Phrasal Verbs)', guideId: 'en_u1', re: /green|eco|carbon|waste|recycle|compost|landfill|plastic|environment|decompose/i },
          { key: 'u2', title: 'Unit 2: A Multicultural World (Đa văn hóa & Mạo từ)', guideId: 'en_u1', fallback: true, re: /cultur|festiv|tradit|custom|article|\bthe\b|\ba\b|\ban\b|global/i }
        ],
        order: ['u1', 'u2', 'u3']
      },
      { idx: 1, uid: 'en_v2', color: '#8B5CF6', shade: '#6D28D9', guideId: 'en_u2',
        title: 'Chặng 2: Unit 4–6 (Urbanisation • Work • AI)',
        lessons: [
          { key: 'u4', title: 'Unit 4: Urbanisation (Đô thị hóa & So sánh kép)', guideId: 'en_u2', re: /urban|city|traffic|crowded|the more|housing|resident|slum|suburb/i },
          { key: 'u6', title: 'Unit 6: Artificial Intelligence (AI & Thể sai khiến)', guideId: 'en_u2', re: /ai\b|artificial|robot|chatbot|automat|virtual|have .* done|get .* done|algorith/i },
          { key: 'u5', title: 'Unit 5: The World of Work (Nghề nghiệp & Liên từ)', guideId: 'en_u2', fallback: true, re: /work|job|career|vacancy|shift|salary|employ|recruit|overtime/i }
        ],
        order: ['u4', 'u5', 'u6']
      },
      { idx: 2, uid: 'en_v3', color: '#10B981', shade: '#047857', guideId: 'en_u3',
        title: 'Chặng 3: Unit 7–10 (Mass Media • Wildlife • Lifelong Learning)',
        lessons: [
          { key: 'u7', title: 'Unit 7–8: Mass Media & Wildlife Conservation', guideId: 'en_u3', re: /media|news|fake|documentary|rhino|wildlife|endangered|poach|habitat|species/i },
          { key: 'u9', title: 'Unit 9–10: Career Paths & Lifelong Learning', guideId: 'en_u3', fallback: true, re: /learn|lifelong|skill|course|adult|career|boost|study|knowledge/i }
        ],
        order: ['u7', 'u9']
      },
      { idx: 3, uid: 'en_v4', color: '#E11D48', shade: '#9F1239', guideId: 'en_g1',
        title: 'Chặng 4: Ngữ pháp Trọng tâm THPT Quốc Gia',
        lessons: [
          { key: 'g1', title: 'Chuyên đề 1: Thì động từ, Hòa hợp S–V & Câu bị động', guideId: 'en_g1', re: /bị động|passive|thì|tense|since|for|number of|hòa hợp|chia động từ/i },
          { key: 'g2', title: 'Chuyên đề 2: Mệnh đề quan hệ, Đảo ngữ & Từ loại', guideId: 'en_g2', fallback: true, re: /mệnh đề quan hệ|rút gọn|đảo ngữ|inversion|hardly|no sooner|từ loại|word form|điều kiện/i }
        ],
        order: ['g1', 'g2']
      }
    ];

    return unitConfigs.map((cfg, i) => {
      const u = vb[cfg.idx] || { mcq: [], tf: [], desc: '' };
      const extra = mined.mcq.filter(q => q.chapter === cfg.uid);
      const pool = [...(u.mcq || []), ...extra];
      const rawBuckets = bucketByLessons(pool, cfg.lessons);
      const ordered = cfg.order.map(k => rawBuckets.find(b => b.key === k)).filter(Boolean);
      const nodes = makeLessonNodes(ordered, 'anh', `en_${cfg.uid}`, 18);

      if (nodes.length >= 2) {
        nodes.push({ id: `${cfg.uid}_chest`, kind: 'chest', icon: 'chest', label: 'Rương English (+40 Xu)', gems: 40 });
      }
      if (u.tf && u.tf.length) {
        nodes.push({
          id: `${cfg.uid}_tf`, kind: 'trophy', icon: 'trophy',
          label: `Đúng / Sai Quy tắc Ngữ pháp (${u.tf.length * 4} ý)`,
          shortTitle: `Đ/S Ngữ pháp Chặng ${i + 1}`,
          guideId: cfg.guideId, subjectKey: 'anh', qCount: u.tf.length, qType: 'tf', xp: 50,
          loader: async () => tagTf(u.tf, `evtf_${cfg.uid}`, { id: `${cfg.uid}_tf`, title: `Đ/S Tiếng Anh Chặng ${i + 1}` })
        });
      }
      return {
        id: `en_u${i + 1}`, unitNum: i + 1,
        title: cfg.title,
        desc: `${u.desc || 'Tách rõ từng bài học & chuyên đề ngữ pháp.'} (${pool.length} câu TN + Đ/S)`,
        color: cfg.color, shade: cfg.shade,
        mascotMood: i % 2 === 0 ? 'idle' : 'happy',
        nodes
      };
    });
  }

  function buildDgnlUnits() {
    const bank = window.DGNL_BANK || [];
    const cols = [
      { bg: '#6366F1', shade: '#4338CA' },
      { bg: '#EC4899', shade: '#BE185D' },
      { bg: '#10B981', shade: '#047857' }
    ];
    return bank.map((u, i) => ({
      id: u.id, unitNum: i + 1,
      title: u.title, desc: u.desc,
      color: cols[i % cols.length].bg, shade: cols[i % cols.length].shade,
      mascotMood: i % 2 === 0 ? 'idle' : 'happy',
      nodes: [
        {
          id: `${u.id}_l1`, kind: 'lesson', icon: 'star',
          label: `Phần 1: Khởi động ${u.kicker} (${Math.min(10, (u.mcq || []).length)} câu)`,
          shortTitle: `Khởi động ${u.kicker}`, subjectKey: 'dgnl', qCount: Math.min(10, (u.mcq || []).length), qType: 'mcq', xp: 35,
          loader: async () => tagMcq((u.mcq || []).slice(0, 10), `${u.id}_1`)
        },
        {
          id: `${u.id}_chest`, kind: 'chest', icon: 'chest',
          label: 'Rương Tư Duy (+50 Xu)', gems: 50
        },
        {
          id: `${u.id}_l2`, kind: 'trophy', icon: 'trophy',
          label: `Phần 2: Vượt Chặng ${u.kicker} (${Math.max(1, (u.mcq || []).length - 10)} câu)`,
          shortTitle: `Vượt chặng ${u.kicker}`, subjectKey: 'dgnl', qCount: Math.max(1, (u.mcq || []).length - 10), qType: 'mcq', xp: 55,
          loader: async () => tagMcq((u.mcq || []).slice(10), `${u.id}_2`)
        }
      ]
    }));
  }

  function getUnits(subjectKey) {
    if (subjectKey === 'toan') return buildMathUnits();
    if (subjectKey === 'vat-li') return buildPhysicsUnits();
    if (subjectKey === 'hoa') return buildChemUnits();
    if (subjectKey === 'anh') return buildEnglishUnits();
    if (subjectKey === 'dgnl') return buildDgnlUnits();
    return buildMathUnits();
  }

  // Trả về danh mục phẳng tất cả các Bài học cho Bộ tạo đề tùy chỉnh (Custom Exam Builder) & Heatmap thành thạo
  function getLessonCatalog(subjectKey) {
    const units = getUnits(subjectKey);
    const out = [];
    for (const u of units) {
      for (const n of (u.nodes || [])) {
        if (n.kind === 'chest' || !n.loader) continue;
        out.push({
          id: n.id,
          unitId: u.id,
          unitNum: u.unitNum,
          unitTitle: u.title,
          label: n.label,
          shortTitle: n.shortTitle || n.label,
          guideId: n.guideId || '',
          qType: n.qType || (n.kind === 'trophy' ? 'tf' : 'mcq'),
          qCount: n.qCount || 0,
          loader: n.loader
        });
      }
    }
    return out;
  }

  function getTheoryCount(subjectKey) {
    if (subjectKey === 'toan') {
      const m = (window.MINED_THEORY_BANK?.math?.mcq?.length || 0) + (window.MINED_THEORY_BANK?.math?.tf?.length || 0);
      const b = (window.MATH_THEORY_BANK || []).reduce((s, c) => s + (c.mcq?.length || 0) + (c.tf?.length || 0), 0);
      return m + b;
    }
    if (subjectKey === 'vat-li') {
      const m = (window.MINED_THEORY_BANK?.physics?.mcq?.length || 0) + (window.MINED_THEORY_BANK?.physics?.tf?.length || 0);
      const b = (window.PHYSICS_THEORY_BANK || []).reduce((s, c) => s + (c.mcq?.length || 0) + (c.tf?.length || 0), 0);
      return m + b;
    }
    if (subjectKey === 'hoa') {
      const b12 = (window.QUIZ_DATA?.length || 0) + (window.QUIZ_TF_DATA?.length || 0);
      const b13 = (window.QUIZ_B13_DATA?.length || 0) + (window.QUIZ_B13_TF_DATA?.length || 0);
      const ct = (window.CHEM_THEORY_BANK || []).reduce((s, c) => s + (c.mcq?.length || 0) + (c.tf?.length || 0), 0);
      const m = (window.MINED_THEORY_BANK?.chemistry?.mcq?.length || 0);
      return b12 + b13 + ct + m;
    }
    if (subjectKey === 'anh') {
      const vb = (window.ENGLISH_VOCAB_BANK || []).reduce((s, c) => s + (c.mcq?.length || 0) + (c.tf?.length || 0), 0);
      const m = (window.MINED_THEORY_BANK?.english?.mcq?.length || 0);
      return vb + m;
    }
    if (subjectKey === 'dgnl') {
      return (window.DGNL_BANK || []).reduce((s, c) => s + (c.mcq?.length || 0), 0);
    }
    return 0;
  }

  return {
    getUnits,
    getLessonCatalog,
    getTheoryCount
  };
})();
