// ==================== NEXA CUSTOM EXAM BUILDER (TẠO ĐỀ KIỂM TRA THEO ĐÚNG CÁC BÀI ĐÃ CHỌN) ====================
window.NexaBuilder = (function () {
  const SUBJECTS = [
    { key: 'toan', name: 'Toán học 12', type: 'math-moet' },
    { key: 'vat-li', name: 'Vật lí 12', type: 'physics-moet' },
    { key: 'hoa', name: 'Hóa học 12', type: 'chemistry-moet' },
    { key: 'anh', name: 'Tiếng Anh 12', type: 'english-moet' }
  ];

  let activeSub = 'vat-li';
  let selectedIds = new Set();
  let mcqTarget = 12;
  let tfTarget = 2;
  let timeLimit = 15;
  let startMode = 'exam'; // 'exam' | 'practice'
  let building = false;

  function ic(name, sz = 15) {
    return window.nxIcon ? window.nxIcon(name, sz) : '';
  }

  function ensureModal() {
    let m = document.getElementById('nexaBuilderModal');
    if (m) return m;
    m = document.createElement('div');
    m.id = 'nexaBuilderModal';
    m.className = 'modal-backdrop hidden';
    m.innerHTML = `
      <div class="modal-box" style="max-width:760px;max-height:90vh;">
        <div class="modal-head">
          <h3 style="font-size:16px;font-weight:800;display:flex;align-items:center;gap:8px;">
            ${ic('sliders', 17)} Tạo Đề Kiểm Tra Theo Bài Học
          </h3>
          <button class="duo-btn duo-btn-sm duo-btn-ghost" onclick="NexaBuilder.close()">Đóng</button>
        </div>
        <div class="modal-body" id="nexaBuilderBody" style="overflow-y:auto;"></div>
      </div>`;
    m.addEventListener('click', e => { if (e.target === m && !building) close(); });
    document.body.appendChild(m);
    return m;
  }

  function open(subKey) {
    if (subKey && SUBJECTS.some(s => s.key === subKey)) activeSub = subKey;
    // Mặc định chọn sẵn 2 bài đầu của môn nếu chưa chọn gì
    const catalog = window.DuoPaths?.getLessonCatalog ? DuoPaths.getLessonCatalog(activeSub) : [];
    const validIds = new Set(catalog.map(c => c.id));
    selectedIds = new Set([...selectedIds].filter(id => validIds.has(id)));
    if (!selectedIds.size) {
      catalog.slice(0, 2).forEach(c => selectedIds.add(c.id));
    }
    ensureModal().classList.remove('hidden');
    render();
  }

  function close() {
    if (building) return;
    document.getElementById('nexaBuilderModal')?.classList.add('hidden');
  }

  function setSubject(subKey) {
    activeSub = subKey;
    selectedIds.clear();
    const catalog = window.DuoPaths?.getLessonCatalog ? DuoPaths.getLessonCatalog(activeSub) : [];
    catalog.slice(0, 2).forEach(c => selectedIds.add(c.id));
    render();
  }

  function toggleLesson(id) {
    if (selectedIds.has(id)) selectedIds.delete(id);
    else selectedIds.add(id);
    render();
  }

  function toggleUnit(unitId) {
    const catalog = window.DuoPaths?.getLessonCatalog ? DuoPaths.getLessonCatalog(activeSub) : [];
    const unitItems = catalog.filter(c => c.unitId === unitId);
    const allSel = unitItems.every(c => selectedIds.has(c.id));
    unitItems.forEach(c => {
      if (allSel) selectedIds.delete(c.id);
      else selectedIds.add(c.id);
    });
    render();
  }

  function selectAll() {
    const catalog = window.DuoPaths?.getLessonCatalog ? DuoPaths.getLessonCatalog(activeSub) : [];
    catalog.forEach(c => selectedIds.add(c.id));
    render();
  }

  function clearAll() {
    selectedIds.clear();
    render();
  }

  function selectWeakLessons() {
    const catalog = window.DuoPaths?.getLessonCatalog ? DuoPaths.getLessonCatalog(activeSub) : [];
    selectedIds.clear();
    let count = 0;
    for (const c of catalog) {
      const m = window.DuoState?.getNodeMastery ? DuoState.getNodeMastery(c.id) : { status: 'new', score: 0 };
      if (m.status === 'weak' || (m.status === 'mid' && m.score < 75)) {
        selectedIds.add(c.id);
        count++;
      }
    }
    if (!count) {
      // Nếu chưa có bài yếu đã học -> chọn 3 bài chưa học đầu tiên
      catalog.filter(c => {
        const m = window.DuoState?.getNodeMastery ? DuoState.getNodeMastery(c.id) : { status: 'new' };
        return m.status === 'new';
      }).slice(0, 3).forEach(c => selectedIds.add(c.id));
      if (window.showToast) window.showToast('Chưa có bài dưới 75% — đã chọn sẵn 3 bài chưa học tiếp theo!');
    }
    render();
  }

  function setConfig(field, val) {
    if (field === 'mcq') mcqTarget = Number(val);
    else if (field === 'tf') tfTarget = Number(val);
    else if (field === 'time') timeLimit = Number(val);
    else if (field === 'mode') startMode = val;
    render();
  }

  function shuffleArr(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  async function buildExamObject() {
    const catalog = window.DuoPaths?.getLessonCatalog ? DuoPaths.getLessonCatalog(activeSub) : [];
    const chosen = catalog.filter(c => selectedIds.has(c.id));
    if (!chosen.length) throw new Error('Hãy tick chọn ít nhất 1 bài học trước khi tạo đề!');

    const loadedSets = await Promise.all(chosen.map(c => c.loader()));
    const mcqBuckets = [];
    const tfPool = [];
    const seenKeys = new Set();

    loadedSets.forEach((qs, idx) => {
      const mcqs = [];
      for (const q of (qs || [])) {
        const key = `${q.qType}:${(q.question || '').slice(0, 70)}`;
        if (seenKeys.has(key)) continue;
        seenKeys.add(key);
        if (q.qType === 'tf') tfPool.push({ ...q, uid: `cb_tf_${idx}_${tfPool.length}` });
        else mcqs.push({ ...q, uid: `cb_m_${idx}_${mcqs.length}` });
      }
      if (mcqs.length) mcqBuckets.push(shuffleArr(mcqs));
    });

    // Bốc xen kẽ (round-robin) đều giữa các bài học đã chọn để đề cân bằng kiến thức!
    const pickedMcq = [];
    let round = 0;
    while (pickedMcq.length < mcqTarget) {
      let addedInRound = false;
      for (const b of mcqBuckets) {
        if (round < b.length && pickedMcq.length < mcqTarget) {
          pickedMcq.push(b[round]);
          addedInRound = true;
        }
      }
      if (!addedInRound) break;
      round++;
    }

    const pickedTf = shuffleArr(tfPool).slice(0, tfTarget);
    const questions = [...pickedMcq, ...pickedTf].map((q, i) => ({
      ...q,
      num: i + 1,
      partLabel: q.qType === 'tf' ? 'Phần II: Đúng / Sai' : 'Phần I: Trắc nghiệm'
    }));

    if (!questions.length) {
      throw new Error('Các bài vừa chọn chưa có câu hỏi phù hợp với cấu trúc bạn chọn — hãy chọn thêm bài hoặc chỉnh số câu!');
    }

    const subMeta = SUBJECTS.find(s => s.key === activeSub) || SUBJECTS[0];
    const shortNames = chosen.slice(0, 2).map(c => c.shortTitle.replace(/^Bài \d+[A-B]?:\s*/i, '')).join(' + ');
    const moreTxt = chosen.length > 2 ? ` (+${chosen.length - 2} bài)` : '';

    return {
      id: `custom_${activeSub}_${Date.now()}`,
      title: `Đề KT ${timeLimit}p • ${shortNames}${moreTxt}`,
      subject: subMeta.name,
      type: subMeta.type,
      curriculum: '2018',
      timeLimit,
      solveAnswers: true,
      customMode: startMode,
      createdAt: Date.now(),
      questions
    };
  }

  async function launch(actionMode = false) {
    if (building) return;
    building = true;
    render();
    try {
      const examObj = await buildExamObject();
      building = false;
      close();
      if (actionMode === true || actionMode === 'print') {
        if (window.NexaPrint?.openPrintModal) NexaPrint.openPrintModal(examObj);
        return;
      }
      if (actionMode === 'room') {
        if (window.NexaRoom?.createWithExam) NexaRoom.createWithExam(examObj);
        return;
      }
      if (window.launchInteractiveQuiz) {
        window.launchInteractiveQuiz(examObj);
        // Áp dụng chế độ Phòng thi hay Luyện tập theo lựa chọn người dùng
        if (startMode === 'practice') {
          const btn = document.querySelector('#modeSwitch button[data-mode="practice"]');
          if (btn) btn.click();
        }
      }
    } catch (err) {
      building = false;
      if (window.showToast) window.showToast(err.message || 'Không tạo được đề kiểm tra!');
      render();
    }
  }

  function render() {
    const body = document.getElementById('nexaBuilderBody');
    if (!body) return;
    const units = window.DuoPaths?.getUnits ? DuoPaths.getUnits(activeSub) : [];
    const catalog = window.DuoPaths?.getLessonCatalog ? DuoPaths.getLessonCatalog(activeSub) : [];
    const selItems = catalog.filter(c => selectedIds.has(c.id));
    const availMcq = selItems.filter(c => c.qType !== 'tf').reduce((s, c) => s + (c.qCount || 0), 0);
    const availTf = selItems.filter(c => c.qType === 'tf').reduce((s, c) => s + (c.qCount || 0), 0);

    body.innerHTML = `
      <div style="display:grid;gap:14px;">
        <!-- Chọn môn học -->
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${SUBJECTS.map(s => `
            <button type="button" class="duo-btn duo-btn-sm ${s.key === activeSub ? 'duo-btn-green' : 'duo-btn-ghost'}" onclick="NexaBuilder.setSubject('${s.key}')">
              ${s.name}
            </button>`).join('')}
        </div>

        <!-- Thanh chọn nhanh -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:10px 12px;border-radius:8px;background:var(--surface-soft);border:1px solid var(--border);">
          <div style="font-size:12.5px;font-weight:700;color:var(--text-strong);">
            Đã chọn <b>${selItems.length}</b> bài (${availMcq} câu TN • ${availTf} câu Đ/S có sẵn)
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="duo-btn duo-btn-sm duo-btn-ghost" onclick="NexaBuilder.selectWeakLessons()">${ic('target', 13)} Chọn bài yếu</button>
            <button type="button" class="duo-btn duo-btn-sm duo-btn-ghost" onclick="NexaBuilder.selectAll()">Chọn hết</button>
            <button type="button" class="duo-btn duo-btn-sm duo-btn-ghost" onclick="NexaBuilder.clearAll()">Bỏ chọn</button>
          </div>
        </div>

        <!-- Danh sách bài học theo từng Chương -->
        <div style="max-height:270px;overflow-y:auto;display:grid;gap:10px;padding-right:4px;">
          ${units.map(u => {
            const lessonNodes = (u.nodes || []).filter(n => n.kind !== 'chest' && n.loader);
            if (!lessonNodes.length) return '';
            const allChecked = lessonNodes.every(n => selectedIds.has(n.id));
            return `
              <div style="border:1px solid var(--border);border-radius:8px;padding:10px 12px;background:var(--surface);">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
                  <div style="font-size:13px;font-weight:800;color:var(--text-strong);">${u.title}</div>
                  <button type="button" class="duo-btn duo-btn-sm duo-btn-ghost" style="padding:3px 8px;font-size:11.5px;" onclick="NexaBuilder.toggleUnit('${u.id}')">
                    ${allChecked ? 'Bỏ cả chương' : 'Chọn cả chương'}
                  </button>
                </div>
                <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:6px;">
                  ${lessonNodes.map(n => {
                    const checked = selectedIds.has(n.id);
                    const m = window.DuoState?.getNodeMastery ? DuoState.getNodeMastery(n.id) : { status: 'new', score: 0 };
                    const mBadge = m.status === 'new' ? '' : `<span class="nx-m-pill ${m.status}">${m.score}%</span>`;
                    return `
                      <label class="nx-builder-item ${checked ? 'active' : ''}" onclick="NexaBuilder.toggleLesson('${n.id}')">
                        <span class="nx-builder-chk">${checked ? ic('check', 13) : ''}</span>
                        <span style="min-width:0;flex:1;font-size:12.5px;font-weight:600;color:var(--text-strong);line-height:1.35;">${n.label}</span>
                        ${mBadge}
                      </label>`;
                  }).join('')}
                </div>
              </div>`;
          }).join('')}
        </div>

        <!-- Cấu hình số câu & thời gian -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:10px;padding:12px;border-radius:8px;background:var(--surface-soft);border:1px solid var(--border);">
          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:var(--text-muted);margin-bottom:4px;">Số câu Trắc nghiệm</label>
            <select class="filter-select" style="width:100%;" onchange="NexaBuilder.setConfig('mcq', this.value)">
              ${[5, 10, 12, 15, 20, 30, 40].map(v => `<option value="${v}" ${mcqTarget === v ? 'selected' : ''}>${v} câu TN</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:var(--text-muted);margin-bottom:4px;">Số câu Đúng / Sai</label>
            <select class="filter-select" style="width:100%;" onchange="NexaBuilder.setConfig('tf', this.value)">
              ${[0, 1, 2, 4].map(v => `<option value="${v}" ${tfTarget === v ? 'selected' : ''}>${v === 0 ? 'Không lấy Đ/S' : `${v} câu Đ/S`}</option>`).join('')}
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:var(--text-muted);margin-bottom:4px;">Thời gian làm bài</label>
            <select class="filter-select" style="width:100%;" onchange="NexaBuilder.setConfig('time', this.value)">
              <option value="15" ${timeLimit === 15 ? 'selected' : ''}>15 phút (KT 15p)</option>
              <option value="30" ${timeLimit === 30 ? 'selected' : ''}>30 phút</option>
              <option value="45" ${timeLimit === 45 ? 'selected' : ''}>45 phút (KT 1 tiết)</option>
              <option value="50" ${timeLimit === 50 ? 'selected' : ''}>50 phút (Chuẩn Bộ)</option>
            </select>
          </div>
          <div>
            <label style="display:block;font-size:11.5px;font-weight:700;color:var(--text-muted);margin-bottom:4px;">Chế độ vào phòng</label>
            <select class="filter-select" style="width:100%;" onchange="NexaBuilder.setConfig('mode', this.value)">
              <option value="exam" ${startMode === 'exam' ? 'selected' : ''}>Phòng thi tính giờ</option>
              <option value="practice" ${startMode === 'practice' ? 'selected' : ''}>Luyện tập (Xem ĐA ngay)</option>
            </select>
          </div>
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="duo-btn duo-btn-green duo-btn-lg" style="flex:1;" onclick="NexaBuilder.launch(false)" ${!selItems.length || building ? 'disabled' : ''}>
            ${ic('rocket', 16)} ${building ? 'Đang bốc đề...' : 'Vào Phòng Thi Ngay'}
          </button>
          <button type="button" class="duo-btn duo-btn-blue duo-btn-lg" onclick="NexaBuilder.launch('room')" ${!selItems.length || building ? 'disabled' : ''}>
            ${ic('swords', 16)} Mở Phòng Thi Nhóm
          </button>
          <button type="button" class="duo-btn duo-btn-ghost duo-btn-lg" onclick="NexaBuilder.launch('print')" ${!selItems.length || building ? 'disabled' : ''}>
            ${ic('file-text', 16)} Xuất PDF
          </button>
        </div>
      </div>`;
  }

  return {
    open,
    close,
    setSubject,
    toggleLesson,
    toggleUnit,
    selectAll,
    clearAll,
    selectWeakLessons,
    setConfig,
    launch
  };
})();
