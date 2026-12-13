// ==================== NEXA PURE-THEORY & FORMULA METRO ROADMAPS (5 SUBJECTS — 1,730+ QUESTIONS) ====================
// 100% Lý thuyết + Hỏi Công thức (Trắc nghiệm 4 lựa chọn & Đúng/Sai) — KHÔNG giải đề tính toán dài!
window.DuoPaths = (function () {
  function tagMcq(arr, pref) {
    return (arr || []).map((q, i) => ({ ...q, qType: 'mcq', uid: `${pref}_${q.id || i}` }));
  }
  function tagTf(arr, pref) {
    return (arr || []).map((q, i) => ({ ...q, qType: 'tf', uid: `${pref}_${q.id || i}` }));
  }
  function chunkNodes(list, prefix, labelBase, chunkSize = 18, maxChunks = 6, icons = ['star', 'book', 'bolt']) {
    const out = [];
    const totalChunks = Math.min(maxChunks, Math.ceil((list || []).length / chunkSize));
    for (let i = 0; i < totalChunks; i++) {
      const slice = list.slice(i * chunkSize, (i + 1) * chunkSize);
      if (!slice.length) continue;
      out.push({
        id: `${prefix}_c${i + 1}`,
        kind: 'lesson',
        icon: icons[i % icons.length],
        label: totalChunks > 1 ? `${labelBase} — Bài ${i + 1} (${slice.length} câu)` : `${labelBase} (${slice.length} câu)`,
        xp: 30 + (i * 5),
        loader: async () => tagMcq(slice, `${prefix}_c${i + 1}`)
      });
      if (i === 1) {
        out.push({ id: `${prefix}_chest`, kind: 'chest', icon: 'chest', label: 'Rương Xu Tri Thức (+45 🪙)', gems: 45 });
      }
    }
    return out;
  }

  function buildMathUnits() {
    const curated = window.MATH_THEORY_BANK || [];
    const mined = (window.MINED_THEORY_BANK && window.MINED_THEORY_BANK.math) || { mcq: [], tf: [] };
    const colors = [
      { bg: '#4F46E5', shade: '#3730A3' },
      { bg: '#8B5CF6', shade: '#6D28D9' },
      { bg: '#10B981', shade: '#047857' },
      { bg: '#F59E0B', shade: '#B45309' }
    ];

    return curated.map((ch, ci) => {
      const col = colors[ci % colors.length];
      const chMinedMcq = mined.mcq.filter(q => q.chapter === ch.id);
      const chFormulaMcq = chMinedMcq.filter(q => String(q.id || '').startsWith('mf_'));
      const chTheoryMcq = [...ch.mcq, ...chMinedMcq.filter(q => !String(q.id || '').startsWith('mf_'))];
      const chMinedTf = mined.tf.filter(q => q.chapter === ch.id);

      const nodes = [];
      if (chFormulaMcq.length) {
        nodes.push({
          id: `toan_${ch.id}_form`, kind: 'lesson', icon: 'star',
          label: `Hỏi nhanh Công thức ${ch.kicker} (${chFormulaMcq.length} câu)`, xp: 30,
          loader: async () => tagMcq(chFormulaMcq, `mf_${ch.id}`)
        });
      }
      nodes.push(...chunkNodes(chTheoryMcq, `toan_${ch.id}_th`, `Lý thuyết ${ch.kicker}`, 18, 5, ['book', 'bolt', 'star']));
      if (!nodes.some(n => n.kind === 'chest')) {
        nodes.push({ id: `toan_${ch.id}_chest`, kind: 'chest', icon: 'chest', label: 'Rương Công Thức (+40 🪙)', gems: 40 });
      }
      const tfPool = [...(ch.tf || []), ...chMinedTf.slice(0, 6)];
      if (tfPool.length) {
        nodes.push({
          id: `toan_${ch.id}_tf`, kind: 'trophy', icon: 'trophy',
          label: `Đúng / Sai Lý thuyết ${ch.kicker} (${tfPool.length} câu)`, xp: 55,
          loader: async () => tagTf(tfPool, `mtf_${ch.id}`)
        });
      }

      return {
        id: `toan_u${ci + 1}`, unitNum: ci + 1,
        title: `${ch.kicker}: ${ch.title}`,
        desc: `${ch.desc} (${chFormulaMcq.length + chTheoryMcq.length} TN + ${tfPool.length} Đ/S)`,
        color: col.bg, shade: col.shade,
        mascotMood: ci % 2 === 0 ? 'idle' : 'encourage',
        nodes
      };
    });
  }

  function buildPhysicsUnits() {
    const bank = window.PHYSICS_THEORY_BANK || [];
    const mined = (window.MINED_THEORY_BANK && window.MINED_THEORY_BANK.physics) || { mcq: [], tf: [] };
    const chIds = ['p_c1', 'p_c2', 'p_c3', 'p_c4'];
    const colors = [
      { bg: '#4F46E5', shade: '#3730A3' },
      { bg: '#0EA5E9', shade: '#0369A1' },
      { bg: '#8B5CF6', shade: '#6D28D9' },
      { bg: '#F59E0B', shade: '#B45309' }
    ];

    const units = bank.map((ch, ci) => {
      const col = colors[ci % colors.length];
      const cid = chIds[ci] || `p_c${ci + 1}`;
      const extraAll = mined.mcq.filter(q => q.chapter === cid);
      const extraFormula = extraAll.filter(q => String(q.id || '').startsWith('pf_'));
      const combinedMcq = [...ch.mcq, ...extraAll.filter(q => !String(q.id || '').startsWith('pf_'))];
      const extraTf = mined.tf.filter(q => q.chapter === cid);
      const combinedTf = [...(ch.tf || []), ...extraTf];

      const nodes = [];
      if (extraFormula.length) {
        nodes.push({
          id: `vl_u${ci + 1}_form`, kind: 'lesson', icon: 'star',
          label: `Hỏi nhanh Công thức ${ch.kicker} (${extraFormula.length} câu)`, xp: 30,
          loader: async () => tagMcq(extraFormula, `pf_${cid}`)
        });
      }
      nodes.push(...chunkNodes(combinedMcq, `vl_u${ci + 1}_th`, `Lý thuyết ${ch.kicker}`, 20, 6, ['book', 'bolt', 'star']));
      if (!nodes.some(n => n.kind === 'chest')) {
        nodes.push({ id: `vl_u${ci + 1}_chest`, kind: 'chest', icon: 'chest', label: 'Rương Lý Thuyết (+45 🪙)', gems: 45 });
      }
      if (combinedTf.length) {
        nodes.push({
          id: `vl_u${ci + 1}_tf`, kind: 'trophy', icon: 'trophy',
          label: `Đúng / Sai Lý thuyết ${ch.kicker} (${combinedTf.length} câu)`, xp: 55,
          loader: async () => tagTf(combinedTf, `ptf_${cid}`)
        });
      }

      return {
        id: `vl_u${ci + 1}`, unitNum: ci + 1,
        title: `${ch.kicker}: ${ch.title}`,
        desc: `${ch.desc} (${extraFormula.length + combinedMcq.length} TN + ${combinedTf.length} Đ/S)`,
        color: col.bg, shade: col.shade,
        mascotMood: ci % 2 === 0 ? 'idle' : 'encourage',
        nodes
      };
    });

    // Unit 5: Tổng ôn Công thức & Bẫy Lý thuyết 4 chương
    const allPf = mined.mcq.filter(q => String(q.id || '').startsWith('pf_'));
    if (allPf.length) {
      units.push({
        id: 'vl_u5', unitNum: 5,
        title: 'Chặng 5: Tổng Ôn Công Thức Toàn Bộ Vật Lí 12',
        desc: `Ôn tập nhanh ${allPf.length} công thức trọng tâm và câu Đúng/Sai tổng hợp cả 4 chương.`,
        color: '#FF4B4B', shade: '#EA2B2B', mascotMood: 'happy',
        nodes: [
          ...chunkNodes(allPf, 'vl_u5_allf', 'Tổng ôn Công thức Vật lí 12', 17, 3, ['star', 'bolt']),
          {
            id: 'vl_u5_trophy', kind: 'trophy', icon: 'trophy',
            label: 'Đấu trường Đúng/Sai Tổng hợp 4 Chương (12 câu)', xp: 65,
            loader: async () => tagTf(bank.flatMap(c => (c.tf || []).slice(0, 3)), 'ptf_all')
          }
        ]
      });
    }
    return units;
  }

  function buildChemUnits() {
    const b12m = window.QUIZ_DATA || [];
    const b12t = window.QUIZ_TF_DATA || [];
    const b13m = window.QUIZ_B13_DATA || [];
    const b13t = window.QUIZ_B13_TF_DATA || [];
    const ct = window.CHEM_THEORY_BANK || [];
    const mined = (window.MINED_THEORY_BANK && window.MINED_THEORY_BANK.chemistry) || { mcq: [], tf: [] };

    const c1Pool = [...(ct[0]?.mcq || []), ...mined.mcq.filter(q => q.chapter === 'c_c1')];
    const c2Pool = [...(ct[1]?.mcq || []), ...mined.mcq.filter(q => q.chapter === 'c_c2')];
    const c3Pool = [...(ct[2]?.mcq || []), ...mined.mcq.filter(q => q.chapter === 'c_c3')];
    const c56Pool = [...(ct[3]?.mcq || []), ...(ct[4]?.mcq || []), ...mined.mcq.filter(q => q.chapter === 'c_c5')];

    return [
      {
        id: 'hh_u1', unitNum: 1, title: 'Chặng 1: Ester – Lipid & Carbohydrate',
        desc: `Tổng hợp ${c1Pool.length + c2Pool.length} câu TN lý thuyết & công thức + Đúng/Sai Chương 1 & 2.`,
        color: '#10B981', shade: '#047857', mascotMood: 'idle',
        nodes: [
          ...chunkNodes(c1Pool, 'hh_c1', 'Ester – Lipid & Xà phòng', 18, 4, ['star', 'book', 'bolt']),
          ...chunkNodes(c2Pool, 'hh_c2', 'Carbohydrate', 18, 3, ['book', 'bolt']),
          ...(ct[0]?.tf && ct[1]?.tf ? [{ id: 'hh_ct_tf12', kind: 'trophy', icon: 'trophy', label: 'Đúng / Sai: Ester – Lipid & Carbohydrate', xp: 55, loader: async () => tagTf([...ct[0].tf, ...ct[1].tf], 'ctf12') }] : [])
        ]
      },
      {
        id: 'hh_u2', unitNum: 2, title: 'Chặng 2: Amine – Amino Acid – Peptide & Protein',
        desc: `Tổng hợp ${c3Pool.length} câu TN lý thuyết + Đúng/Sai Chương 3 Hóa học 12.`,
        color: '#1CB0F6', shade: '#1899D6', mascotMood: 'encourage',
        nodes: [
          ...chunkNodes(c3Pool, 'hh_c3', 'Amine – Amino Acid – Protein', 18, 3, ['star', 'book', 'bolt']),
          { id: 'hh_u2_chest', kind: 'chest', icon: 'chest', label: 'Rương Hữu Cơ (+45 🪙)', gems: 45 },
          ...(ct[2]?.tf ? [{ id: 'hh_ct_tf3', kind: 'trophy', icon: 'trophy', label: 'Đúng / Sai: Amine – Amino Acid – Protein', xp: 50, loader: async () => tagTf(ct[2].tf, 'ctf3') }] : [])
        ]
      },
      {
        id: 'hh_u3', unitNum: 3, title: 'Chặng 3: Đại Cương Về Polymer (Bài 12 SGK)',
        desc: 'Trọn bộ 80 câu trắc nghiệm lý thuyết + 18 câu Đúng/Sai chuyên sâu về Polymer.',
        color: '#CE82FF', shade: '#A560E8', mascotMood: 'idle',
        nodes: [
          ...chunkNodes(b12m, 'hh_p12', 'Polymer Bài 12', 20, 4, ['star', 'book', 'bolt']),
          { id: 'hh_p12_tf', kind: 'trophy', icon: 'trophy', label: 'Đúng / Sai Lý thuyết Bài 12 (8 câu)', xp: 55, loader: async () => tagTf(b12t.slice(0, 8), 'b12t') }
        ]
      },
      {
        id: 'hh_u4', unitNum: 4, title: 'Chặng 4: Vật Liệu Polymer (Bài 13 SGK)',
        desc: 'Chất dẻo, composite, tơ, cao su, keo dán tổng hợp (100 câu TN + 28 câu Đ/S).',
        color: '#FF9600', shade: '#E07B00', mascotMood: 'encourage',
        nodes: [
          ...chunkNodes(b13m, 'hh_p13', 'Vật liệu Polymer Bài 13', 20, 5, ['star', 'book', 'bolt']),
          { id: 'hh_p13_tf', kind: 'trophy', icon: 'trophy', label: 'Đúng / Sai Lý thuyết Bài 13 (8 câu)', xp: 55, loader: async () => tagTf(b13t.slice(0, 8), 'b13t') }
        ]
      },
      {
        id: 'hh_u5', unitNum: 5, title: 'Chặng 5: Pin Điện – Điện Phân & Đại Cương Kim Loại',
        desc: `Tổng hợp ${c56Pool.length} câu TN lý thuyết & công thức + Đúng/Sai Chương 5 & 6.`,
        color: '#FF4B4B', shade: '#EA2B2B', mascotMood: 'happy',
        nodes: [
          ...chunkNodes(c56Pool, 'hh_c56', 'Pin Điện, Điện Phân & Kim Loại', 20, 5, ['star', 'book', 'bolt']),
          ...(ct[3]?.tf && ct[4]?.tf ? [{ id: 'hh_ct_tf56', kind: 'trophy', icon: 'trophy', label: 'Đúng / Sai: Pin Điện, Điện Phân & Ăn Mòn', xp: 55, loader: async () => tagTf([...ct[3].tf, ...ct[4].tf], 'ctf56') }] : [])
        ]
      }
    ];
  }

  function buildEnglishUnits() {
    const vb = window.ENGLISH_VOCAB_BANK || [];
    const mined = (window.MINED_THEORY_BANK && window.MINED_THEORY_BANK.english) || { mcq: [], tf: [] };
    const cols = [
      { bg: '#4F46E5', shade: '#3730A3' },
      { bg: '#8B5CF6', shade: '#6D28D9' },
      { bg: '#10B981', shade: '#047857' },
      { bg: '#F43F5E', shade: '#BE123C' }
    ];
    return vb.map((u, i) => {
      const extra = mined.mcq.filter(q => q.chapter === u.id);
      const pool = [...(u.mcq || []), ...extra];
      const nodes = [
        ...chunkNodes(pool, `en_${u.id}`, `Từ vựng & Ngữ pháp ${u.kicker}`, 18, 5, ['star', 'book', 'bolt'])
      ];
      if (!nodes.some(n => n.kind === 'chest')) {
        nodes.push({ id: `${u.id}_chest`, kind: 'chest', icon: 'chest', label: 'Rương English (+40 🪙)', gems: 40 });
      }
      if (u.tf && u.tf.length) {
        nodes.push({
          id: `${u.id}_tf`, kind: 'trophy', icon: 'trophy',
          label: `Đúng / Sai Quy tắc Ngữ pháp (${u.tf.length * 4} ý)`, xp: 50,
          loader: async () => tagTf(u.tf, `evtf_${u.id}`)
        });
      }
      return {
        id: `en_u${i + 1}`, unitNum: i + 1,
        title: `${u.kicker}: ${u.title}`,
        desc: `${u.desc} (${pool.length} câu TN + Đúng/Sai)`,
        color: cols[i % cols.length].bg, shade: cols[i % cols.length].shade,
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
      mascotMood: i === 0 ? 'idle' : i === 1 ? 'encourage' : 'happy',
      nodes: [
        { id: `${u.id}_n1`, kind: 'lesson', icon: 'star', label: `Lý thuyết & Tư duy ${u.kicker} (${u.mcq.length} câu TN)`, xp: 35, loader: async () => tagMcq(u.mcq, `dg_${u.id}`) },
        { id: `${u.id}_chest`, kind: 'chest', icon: 'chest', label: 'Rương ĐGNL (+45 🪙)', gems: 45 },
        ...(u.tf && u.tf.length ? [{ id: `${u.id}_tf`, kind: 'trophy', icon: 'trophy', label: `Đúng / Sai Quy luật Logic (${u.tf.length} câu)`, xp: 50, loader: async () => tagTf(u.tf, `dgtf_${u.id}`) }] : [])
      ]
    }));
  }

  return {
    getUnits(subKey) {
      if (subKey === 'vat-li') return buildPhysicsUnits();
      if (subKey === 'hoa') return buildChemUnits();
      if (subKey === 'anh') return buildEnglishUnits();
      if (subKey === 'dgnl') return buildDgnlUnits();
      return buildMathUnits();
    },

    getTheoryCount(subKey) {
      const m = window.MINED_THEORY_BANK || {};
      const cnt = a => (a || []).reduce((s, c) => s + (c.mcq?.length || 0) + (c.tf?.length || 0), 0);
      if (subKey === 'toan') return cnt(window.MATH_THEORY_BANK) + (m.math?.mcq?.length || 0) + (m.math?.tf?.length || 0);
      if (subKey === 'vat-li') return cnt(window.PHYSICS_THEORY_BANK) + (m.physics?.mcq?.length || 0) + (m.physics?.tf?.length || 0);
      if (subKey === 'hoa') return cnt(window.CHEM_THEORY_BANK) + (m.chemistry?.mcq?.length || 0) + (window.QUIZ_DATA?.length || 0) + (window.QUIZ_TF_DATA?.length || 0) + (window.QUIZ_B13_DATA?.length || 0) + (window.QUIZ_B13_TF_DATA?.length || 0);
      if (subKey === 'anh') return cnt(window.ENGLISH_VOCAB_BANK) + (m.english?.mcq?.length || 0);
      if (subKey === 'dgnl') return cnt(window.DGNL_BANK);
      return 0;
    },

    getHeartPracticeQuestions(subKey) {
      const pickN = (arr, n) => {
        const c = [...arr];
        for (let i = c.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [c[i], c[j]] = [c[j], c[i]];
        }
        return c.slice(0, n);
      };
      if (subKey === 'toan') {
        const m = [...(window.MATH_THEORY_BANK || []).flatMap(c => c.mcq), ...((window.MINED_THEORY_BANK?.math?.mcq) || [])];
        return pickN(m, 6).map((q, i) => ({ ...q, qType: 'mcq', uid: 'hpm_' + (q.id || i) }));
      }
      if (subKey === 'hoa') {
        const ct = [...(window.CHEM_THEORY_BANK || []).flatMap(ch => ch.mcq), ...((window.MINED_THEORY_BANK?.chemistry?.mcq) || [])];
        const pool = [...ct, ...(window.QUIZ_DATA || []), ...(window.QUIZ_B13_DATA || [])];
        return pickN(pool, 6).map((q, i) => ({ ...q, qType: 'mcq', uid: 'hph_' + (q.id || i) }));
      }
      if (subKey === 'anh') {
        const vb = [...(window.ENGLISH_VOCAB_BANK || []).flatMap(u => u.mcq), ...((window.MINED_THEORY_BANK?.english?.mcq) || [])];
        if (vb.length) return pickN(vb, 6).map((q, i) => ({ ...q, qType: 'mcq', uid: 'hpa_' + (q.id || i) }));
      }
      if (subKey === 'dgnl') {
        const dg = (window.DGNL_BANK || []).flatMap(u => u.mcq);
        if (dg.length) return pickN(dg, 6).map((q, i) => ({ ...q, qType: 'mcq', uid: 'hpd_' + (q.id || i) }));
      }
      const pt = [...(window.PHYSICS_THEORY_BANK || []).flatMap(ch => ch.mcq), ...((window.MINED_THEORY_BANK?.physics?.mcq) || [])];
      return pickN(pt, 6).map((q, i) => ({ ...q, qType: 'mcq', uid: 'hpp_' + (q.id || i) }));
    }
  };
})();
