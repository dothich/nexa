// ==================== NEXA GAMIFICATION STATE ENGINE ====================
(function () {
  const KEY = 'ont12_duo_v1';
  const HEART_MAX = 5;
  const HEART_REGEN_MS = 30 * 60 * 1000; // 30 phút hồi 1 tim

  const LEAGUES = [
    { id: 0, name: 'Giải Đồng',       color: '#CD7F32', bg: '#FFF3E0', minXp: 0 },
    { id: 1, name: 'Giải Bạc',        color: '#64748B', bg: '#F1F5F9', minXp: 150 },
    { id: 2, name: 'Giải Vàng',       color: '#E5A400', bg: '#FEF9C3', minXp: 350 },
    { id: 3, name: 'Giải Lam Ngọc',   color: '#1CB0F6', bg: '#E0F2FE', minXp: 650 },
    { id: 4, name: 'Giải Hồng Ngọc',  color: '#EF4444', bg: '#FEE2E2', minXp: 1050 },
    { id: 5, name: 'Giải Lục Bảo',    color: '#10B981', bg: '#D1FAE5', minXp: 1550 },
    { id: 6, name: 'Giải Thạch Anh',  color: '#A855F7', bg: '#F3E8FF', minXp: 2150 },
    { id: 7, name: 'Giải Ngọc Trai',  color: '#EC4899', bg: '#FCE7F3', minXp: 2850 },
    { id: 8, name: 'Giải Hắc Diện',   color: '#334155', bg: '#E2E8F0', minXp: 3700 },
    { id: 9, name: 'Giải Kim Cương',  color: '#06B6D4', bg: '#CFFAFE', minXp: 4800 }
  ];

  const SHOP_ITEMS = [
    {
      id: 'streak-freeze', type: 'consumable', name: 'Đóng Băng Streak',
      desc: 'Tự động bảo vệ chuỗi ngày học liên tiếp nếu lỡ nghỉ 1 ngày (tối đa giữ 2 cái).',
      price: 200, icon: '🧊', badge: 'Bảo vệ'
    },
    {
      id: 'xp-boost', type: 'consumable', name: 'Nhân Đôi XP (15 phút)',
      desc: 'Nhân đôi toàn bộ XP kiếm được trong 15 phút tới để leo Giải đấu siêu tốc!',
      price: 150, icon: '⚡', badge: 'Tăng tốc'
    },
    {
      id: 'acc_grad-cap', type: 'accessory', accId: 'grad-cap', name: 'Mũ Cử Nhân Đỗ Đại Học',
      desc: 'Trang bị mũ cử nhân danh giá cho Mascot Trâu Chàm NEXA.',
      price: 300, icon: '🎓', badge: 'Phụ kiện'
    },
    {
      id: 'acc_sunglasses', type: 'accessory', accId: 'sunglasses', name: 'Kính Râm Siêu Ngầu',
      desc: 'Phong cách tự tin bước vào phòng thi THPT Quốc gia.',
      price: 350, icon: '🕶️', badge: 'Phụ kiện'
    },
    {
      id: 'acc_scarf', type: 'accessory', accId: 'scarf', name: 'Khăn Choàng Thủ Khoa',
      desc: 'Chiếc khăn đỏ sọc vàng rực rỡ dành cho chiến binh 9+.',
      price: 400, icon: '🧣', badge: 'Phụ kiện'
    },
    {
      id: 'acc_crown', type: 'accessory', accId: 'crown', name: 'Vương Miện Kim Cương',
      desc: 'Biểu tượng bá chủ bảng xếp hạng 4 môn Toán • Lý • Hóa • Anh.',
      price: 600, icon: '👑', badge: 'Huyền thoại'
    }
  ];

  const BOT_NAMES = [
    'Minh Anh (2k8)', 'Gia Huy • HN', 'Khánh Linh', 'Tuấn Kiệt • HCM',
    'Bảo Ngọc 12A1', 'Đức Mạnh', 'Thảo Vy • ĐN', 'Hoàng Nam',
    'Phương Thảo', 'Quang Minh', 'Ngọc Hân • HP', 'Trung Hiếu',
    'Yến Nhi 12C', 'Anh Khoa', 'Thanh Trúc'
  ];

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function weekStr() {
    const d = new Date();
    const jan1 = new Date(d.getFullYear(), 0, 1);
    const wk = Math.ceil((((d - jan1) / 86400000) + jan1.getDay() + 1) / 7);
    return `${d.getFullYear()}-W${wk}`;
  }

  function defaultState() {
    return {
      xp: 0,
      weeklyXp: 0,
      weekKey: weekStr(),
      gems: 500,
      hearts: HEART_MAX,
      lastHeartTs: Date.now(),
      streakFreeze: 1,
      boostUntil: 0,
      completedNodes: {},   // nodeId -> { count, bestXp, at }
      nodeMastery: {},      // nodeId -> { attempts, totalQ, rightQ, bestAcc, lastAcc, score, updatedAt }
      legendaryNodes: {},   // nodeId -> { at }
      claimedChests: {},    // chestId -> true
      mistakes: [],         // [{ uid, qType, question, options, answer, items, accept, explain, subject, lessonTitle, box, failCount, nextReviewAt, addedAt }]
      mistakesFixed: 0,
      dailyGoal: 50,        // 50 | 100 | 200
      lastStreakCeleb: '',  // 'YYYY-MM-DD'
      ownedAcc: [],
      equippedAcc: [],
      daily: {
        date: todayStr(),
        xp: 0,
        correct: 0,
        lessons: 0,
        claimed: {}         // q1, q2, q3 -> true
      },
      weekLog: {},          // 'YYYY-MM-DD' -> xp
      displayName: 'HenryTheNormie'
    };
  }

  function load() {
    let s;
    try {
      s = JSON.parse(localStorage.getItem(KEY) || 'null');
    } catch { s = null; }
    if (!s || typeof s !== 'object') s = defaultState();
    const def = defaultState();
    s = { ...def, ...s, daily: { ...def.daily, ...(s.daily || {}) } };

    // Reset daily quests if new day
    const td = todayStr();
    if (s.daily.date !== td) {
      s.daily = { date: td, xp: 0, correct: 0, lessons: 0, claimed: {} };
    }
    // Reset weekly XP if new week
    const wk = weekStr();
    if (s.weekKey !== wk) {
      s.weekKey = wk;
      s.weeklyXp = 0;
    }
    // Regen hearts over time
    if (s.hearts < HEART_MAX) {
      const now = Date.now();
      const elapsed = Math.max(0, now - (s.lastHeartTs || now));
      const gained = Math.floor(elapsed / HEART_REGEN_MS);
      if (gained > 0) {
        s.hearts = Math.min(HEART_MAX, s.hearts + gained);
        s.lastHeartTs = s.hearts >= HEART_MAX ? now : (s.lastHeartTs + gained * HEART_REGEN_MS);
      }
    }
    save(s);
    return s;
  }

  function save(s) {
    localStorage.setItem(KEY, JSON.stringify(s));
  }

  function getLeagueInfo(totalXp) {
    let cur = LEAGUES[0];
    for (const lg of LEAGUES) {
      if (totalXp >= lg.minXp) cur = lg;
    }
    const next = LEAGUES[cur.id + 1] || null;
    return { cur, next };
  }

  window.DuoState = {
    HEART_MAX,
    LEAGUES,
    SHOP_ITEMS,
    get: load,
    save,

    isBoostActive() {
      const s = load();
      return (s.boostUntil || 0) > Date.now();
    },

    getBoostRemainingMin() {
      const s = load();
      const ms = (s.boostUntil || 0) - Date.now();
      return ms > 0 ? Math.ceil(ms / 60000) : 0;
    },

    getHeartRegenText() {
      const s = load();
      if (s.hearts >= HEART_MAX) return 'Đầy tim';
      const rem = HEART_REGEN_MS - ((Date.now() - (s.lastHeartTs || Date.now())) % HEART_REGEN_MS);
      const min = Math.floor(rem / 60000);
      const sec = Math.floor((rem % 60000) / 1000);
      return `Hồi +1 sau ${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    },

    loseHeart() {
      const s = load();
      if (s.hearts === HEART_MAX) s.lastHeartTs = Date.now();
      s.hearts = Math.max(0, s.hearts - 1);
      save(s);
      return s.hearts;
    },

    gainHeart(n = 1) {
      const s = load();
      s.hearts = Math.min(HEART_MAX, s.hearts + n);
      if (s.hearts >= HEART_MAX) s.lastHeartTs = Date.now();
      save(s);
      return s.hearts;
    },

    addRewards({ xp = 0, gems = 0, correct = 0, lessons = 0, nodeId = null, isLegendary = false }) {
      const s = load();
      const mult = (s.boostUntil || 0) > Date.now() ? 2 : 1;
      const finalXp = Math.round(xp * mult);
      s.xp += finalXp;
      s.weeklyXp += finalXp;
      s.gems += gems;
      s.daily.xp += finalXp;
      s.daily.correct += correct;
      s.daily.lessons += lessons;
      const td = todayStr();
      s.weekLog[td] = (s.weekLog[td] || 0) + finalXp;
      if (nodeId) {
        const prev = s.completedNodes[nodeId] || { count: 0, bestXp: 0 };
        s.completedNodes[nodeId] = {
          count: prev.count + 1,
          bestXp: Math.max(prev.bestXp || 0, finalXp),
          at: Date.now()
        };
        if (isLegendary) {
          if (!s.legendaryNodes) s.legendaryNodes = {};
          s.legendaryNodes[nodeId] = { at: Date.now() };
        }
      }
      const shouldCelebrateStreak = s.lastStreakCeleb !== td;
      if (shouldCelebrateStreak) s.lastStreakCeleb = td;
      save(s);
      return { finalXp, mult, gems, shouldCelebrateStreak, state: s };
    },

    recordNodeMastery(nodeId, rightCount, totalCount) {
      if (!nodeId || !totalCount) return null;
      const s = load();
      if (!s.nodeMastery || typeof s.nodeMastery !== 'object') s.nodeMastery = {};
      const acc = Math.max(0, Math.min(100, Math.round((rightCount / totalCount) * 100)));
      const prev = s.nodeMastery[nodeId] || { attempts: 0, totalQ: 0, rightQ: 0, bestAcc: 0, lastAcc: 0, score: 0 };
      const bestAcc = Math.max(prev.bestAcc || 0, acc);
      const score = prev.attempts === 0 ? acc : (acc === 100 ? 100 : Math.round(acc * 0.65 + bestAcc * 0.35));
      s.nodeMastery[nodeId] = {
        attempts: (prev.attempts || 0) + 1,
        totalQ: (prev.totalQ || 0) + totalCount,
        rightQ: (prev.rightQ || 0) + rightCount,
        bestAcc,
        lastAcc: acc,
        score,
        updatedAt: Date.now()
      };
      save(s);
      return s.nodeMastery[nodeId];
    },

    getNodeMastery(nodeId) {
      const s = load();
      const m = s.nodeMastery && s.nodeMastery[nodeId];
      if (!m) {
        if (s.completedNodes && s.completedNodes[nodeId]) {
          return { score: 80, attempts: s.completedNodes[nodeId].count || 1, lastAcc: 80, bestAcc: 80, status: 'mid' };
        }
        return { score: 0, attempts: 0, lastAcc: 0, bestAcc: 0, status: 'new' };
      }
      const status = m.score >= 85 ? 'mastered' : m.score >= 60 ? 'mid' : 'weak';
      return { ...m, status };
    },

    recordMistake(q, subject = 'Lớp 12', lessonTitle = '') {
      if (!q || !q.question || (q.crops && q.crops.length)) return; // Chỉ lưu câu text/KaTeX để ôn độc lập được mọi lúc
      const s = load();
      if (!Array.isArray(s.mistakes)) s.mistakes = [];
      const uid = q.uid || ('m_' + q.question.slice(0, 32));
      const existsIdx = s.mistakes.findIndex(x => x.uid === uid);
      const prevFail = existsIdx >= 0 ? (s.mistakes[existsIdx].failCount || 1) : 0;
      const item = {
        uid,
        qType: q.qType || 'mcq',
        question: q.question,
        options: q.options || null,
        answer: q.answer,
        items: q.items || null,
        accept: q.accept || null,
        unit: q.unit || '',
        explain: q.explain || '',
        subject: subject || q.subject || 'Lớp 12',
        lessonTitle: q.lessonTitle || lessonTitle || '',
        box: 0,
        failCount: prevFail + 1,
        nextReviewAt: Date.now(),
        addedAt: Date.now()
      };
      if (existsIdx >= 0) s.mistakes[existsIdx] = item;
      else s.mistakes.unshift(item);
      s.mistakes = s.mistakes.slice(0, 120);
      save(s);
    },

    reviewMistakeResult(uid, isCorrect) {
      const s = load();
      if (!Array.isArray(s.mistakes)) return { graduated: false, nextBox: 0 };
      const idx = s.mistakes.findIndex(x => x.uid === uid);
      if (idx < 0) return { graduated: false, nextBox: 0 };
      const item = s.mistakes[idx];
      const DAY_MS = 24 * 60 * 60 * 1000;
      if (isCorrect) {
        const nextBox = (item.box || 0) + 1;
        // Chu kỳ nhớ: Box 0 (ngay) -> Box 1 (+1 ngày) -> Box 2 (+3 ngày) -> Box 3 (+7 ngày) -> Tốt nghiệp!
        if (nextBox >= 3) {
          s.mistakes.splice(idx, 1);
          s.mistakesFixed = (s.mistakesFixed || 0) + 1;
          save(s);
          return { graduated: true, nextBox };
        }
        const intervals = { 1: 1 * DAY_MS, 2: 3 * DAY_MS };
        item.box = nextBox;
        item.nextReviewAt = Date.now() + (intervals[nextBox] || 1 * DAY_MS);
        item.lastReviewedAt = Date.now();
        save(s);
        const days = nextBox === 1 ? 1 : 3;
        return { graduated: false, nextBox, box: nextBox, intervalDays: days, nextDays: days };
      } else {
        item.box = 0;
        item.failCount = (item.failCount || 1) + 1;
        item.nextReviewAt = Date.now();
        item.lastReviewedAt = Date.now();
        save(s);
        return { graduated: false, nextBox: 0, box: 0, intervalDays: 0, nextDays: 0 };
      }
    },

    resolveMistake(uid) {
      return this.reviewMistakeResult(uid, true);
    },

    getMistakes() {
      const s = load();
      return Array.isArray(s.mistakes) ? s.mistakes : [];
    },

    getDueMistakes(subjectFilter = 'all', includeUpcoming = false) {
      const now = Date.now();
      const all = this.getMistakes();
      const bySub = subjectFilter && subjectFilter !== 'all'
        ? all.filter(m => (m.subject || '').toLowerCase().includes(subjectFilter.toLowerCase()))
        : all;
      const filtered = includeUpcoming ? bySub : bySub.filter(m => (m.nextReviewAt || 0) <= now);
      return filtered.sort((a, b) => (a.box || 0) - (b.box || 0) || (a.nextReviewAt || 0) - (b.nextReviewAt || 0));
    },

    getSrsStats() {
      const now = Date.now();
      const all = this.getMistakes();
      const stats = { total: all.length, dueNow: 0, box0: 0, box1: 0, box2: 0, upcoming: 0, bySubject: {} };
      for (const m of all) {
        const b = m.box || 0;
        const isDue = (m.nextReviewAt || 0) <= now;
        if (isDue) stats.dueNow++;
        else stats.upcoming++;
        if (b === 0) stats.box0++;
        else if (b === 1) stats.box1++;
        else stats.box2++;
        const sub = m.subject || 'Khác';
        stats.bySubject[sub] = (stats.bySubject[sub] || 0) + 1;
      }
      stats.due = stats.dueNow;
      return stats;
    },

    setDailyGoal(xpTarget) {
      const s = load();
      s.dailyGoal = [50, 100, 200].includes(xpTarget) ? xpTarget : 50;
      save(s);
      return s.dailyGoal;
    },

    getAchievements(streakDays = 1, examsDone = 0) {
      const s = load();
      const nodesDone = Object.keys(s.completedNodes || {}).length;
      const legDone = Object.keys(s.legendaryNodes || {}).length;
      const accCount = (s.ownedAcc || []).length;
      return [
        { id: 'a_streak', title: 'Ngọn lửa bền bỉ', desc: 'Giữ chuỗi ngày học liên tiếp', icon: '🔥', cur: streakDays, target: 7, color: '#FF9600' },
        { id: 'a_xp', title: 'Thợ săn XP', desc: 'Tích lũy tổng điểm kinh nghiệm', icon: '⚡', cur: s.xp, target: 1000, color: '#FFC800' },
        { id: 'a_nodes', title: 'Chinh phục lộ trình', desc: 'Hoàn thành các trạm luyện NEXA', icon: '🧭', cur: nodesDone, target: 10, color: '#4F46E5' },
        { id: 'a_leg', title: 'Bậc thầy Đỉnh Cao', desc: 'Vượt thử thách Đỉnh Cao NEXA', icon: '👑', cur: legDone, target: 3, color: '#8B5CF6' },
        { id: 'a_exams', title: 'Chiến binh Phòng thi', desc: 'Hoàn thành đề thi chuẩn Bộ GD&ĐT', icon: '📝', cur: examsDone, target: 10, color: '#0EA5E9' },
        { id: 'a_mistake', title: 'Diệt sạch lỗi sai', desc: 'Sửa đúng các câu trong Kho Câu Sai', icon: '🛡️', cur: s.mistakesFixed || 0, target: 10, color: '#F43F5E' },
        { id: 'a_wardrobe', title: 'Trâu Chàm Sành Điệu', desc: 'Sở hữu phụ kiện Mascot trong Cửa hàng', icon: '🎓', cur: accCount, target: 2, color: '#F59E0B' }
      ];
    },

    claimChest(chestId, gemReward = 40) {
      const s = load();
      if (s.claimedChests[chestId]) return false;
      s.claimedChests[chestId] = true;
      s.gems += gemReward;
      save(s);
      return true;
    },

    getDailyQuests() {
      const s = load();
      const goal = s.dailyGoal || 50;
      return [
        { id: 'q1', title: `Đạt mục tiêu ${goal} XP hôm nay`, cur: s.daily.xp, target: goal, reward: goal >= 200 ? 60 : goal >= 100 ? 40 : 25, icon: '⚡', claimed: !!s.daily.claimed.q1 },
        { id: 'q2', title: 'Trả lời đúng 15 câu hỏi', cur: s.daily.correct, target: 15, reward: 30, icon: '🎯', claimed: !!s.daily.claimed.q2 },
        { id: 'q3', title: 'Hoàn thành 2 bài học hoặc đề thi', cur: s.daily.lessons, target: 2, reward: 40, icon: '🏆', claimed: !!s.daily.claimed.q3 }
      ];
    },

    claimQuest(qid) {
      const s = load();
      const q = this.getDailyQuests().find(x => x.id === qid);
      if (!q || q.claimed || q.cur < q.target) return 0;
      s.daily.claimed[qid] = true;
      s.gems += q.reward;
      save(s);
      return q.reward;
    },

    buyItem(itemId) {
      const s = load();
      const item = SHOP_ITEMS.find(x => x.id === itemId);
      if (!item) return { ok: false, msg: 'Vật phẩm không tồn tại.' };
      if (item.type === 'accessory' && s.ownedAcc.includes(item.accId)) {
        // Toggle equip
        if (s.equippedAcc.includes(item.accId)) {
          s.equippedAcc = s.equippedAcc.filter(a => a !== item.accId);
        } else {
          s.equippedAcc.push(item.accId);
        }
        save(s);
        return { ok: true, msg: 'Đã cập nhật phụ kiện cho Mascot!' };
      }
      if (item.id === 'heart-refill' && s.hearts >= HEART_MAX) {
        return { ok: false, msg: 'Tim của bạn đang đầy 5/5 rồi!' };
      }
      if (item.id === 'streak-freeze' && s.streakFreeze >= 2) {
        return { ok: false, msg: 'Bạn đã giữ tối đa 2 Đóng băng Streak!' };
      }
      if (s.gems < item.price) {
        return { ok: false, msg: `Cần ${item.price} Xu Tri Thức 🪙 (bạn đang có ${s.gems}). Hãy hoàn thành trạm luyện hoặc mở rương nhé!` };
      }
      s.gems -= item.price;
      if (item.id === 'heart-refill') {
        s.hearts = HEART_MAX;
        s.lastHeartTs = Date.now();
      } else if (item.id === 'streak-freeze') {
        s.streakFreeze += 1;
      } else if (item.id === 'xp-boost') {
        s.boostUntil = Math.max(Date.now(), s.boostUntil || 0) + 15 * 60 * 1000;
      } else if (item.type === 'accessory') {
        s.ownedAcc.push(item.accId);
        if (!s.equippedAcc.includes(item.accId)) s.equippedAcc.push(item.accId);
      }
      save(s);
      return { ok: true, msg: `Đã sở hữu "${item.name}" thành công!` };
    },

    getLeagueBoard() {
      const s = load();
      const { cur, next } = getLeagueInfo(s.xp);
      // Deterministic weekly bot scores seeded by weekKey + day-of-week progression
      const dayOfWeek = ((new Date().getDay() + 6) % 7) + 1; // 1..7
      const scale = 1 + cur.id * 0.35;
      const rows = BOT_NAMES.map((name, i) => {
        const seed = (i * 73 + cur.id * 31 + s.weekKey.charCodeAt(s.weekKey.length - 1) * 17) % 100;
        const botXp = Math.round((35 + seed * 2.4) * (dayOfWeek / 4.2) * scale);
        return { name, xp: botXp, isUser: false, avatar: name[0] };
      });
      rows.push({ name: `${s.displayName || 'Bạn'} (Bạn)`, xp: s.weeklyXp, isUser: true, avatar: '🐃' });
      rows.sort((a, b) => b.xp - a.xp);
      const userRank = rows.findIndex(r => r.isUser) + 1;
      return { league: cur, nextLeague: next, rows, userRank };
    },

    exportSyncCode() {
      const bundle = {
        duo: load(),
        history: JSON.parse(localStorage.getItem('ont12_history') || '[]'),
        done: JSON.parse(localStorage.getItem('ont12_done') || '{}'),
        bookmarks: JSON.parse(localStorage.getItem('ont12_bookmarks') || '{}'),
        streak: JSON.parse(localStorage.getItem('ont12_streak') || '{"days":1,"last":""}')
      };
      return btoa(unescape(encodeURIComponent(JSON.stringify(bundle))));
    },

    importSyncCode(code) {
      try {
        const parsed = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
        if (!parsed || !parsed.duo) return false;
        save(parsed.duo);
        if (parsed.history) localStorage.setItem('ont12_history', JSON.stringify(parsed.history));
        if (parsed.done) localStorage.setItem('ont12_done', JSON.stringify(parsed.done));
        if (parsed.bookmarks) localStorage.setItem('ont12_bookmarks', JSON.stringify(parsed.bookmarks));
        if (parsed.streak) localStorage.setItem('ont12_streak', JSON.stringify(parsed.streak));
        return true;
      } catch {
        return false;
      }
    }
  };
})();
