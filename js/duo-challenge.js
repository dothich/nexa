// ==================== ÔNTHILỚP12 — THÁCH ĐẤU BẠN BÈ QUA LINK ZALO / MESSENGER ====================
window.DuoChallenge = (function () {
  let activeIncoming = null; // Challenge currently accepted by the user

  function toB64Url(obj) {
    const json = JSON.stringify(obj);
    const b64 = btoa(unescape(encodeURIComponent(json)));
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromB64Url(str) {
    let b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    return JSON.parse(decodeURIComponent(escape(atob(b64))));
  }

  function fmtSec(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m > 0 ? `${m}p ${String(r).padStart(2, '0')}s` : `${r} giây`;
  }

  function buildUrl(payload) {
    const base = window.location.origin + window.location.pathname;
    return `${base}?ch=${toB64Url(payload)}`;
  }

  function copyChallengeLink(payload) {
    const url = buildUrl(payload);
    const metric = payload.metric === 'acc' ? `${payload.val}% chính xác` : `${payload.val}/10 điểm`;
    const shareMsg = `⚔️ ${payload.from} thách bạn vượt qua ${metric} (${fmtSec(payload.sec)}) ở bài "${payload.t}" trên NEXA!\n👉 Nhận kèo ngay: ${url}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareMsg).then(() => {
        if (window.showToast) window.showToast('⚔️ Đã sao chép Link Thách đấu! Dán ngay vào Zalo / Messenger nhé!');
      }).catch(() => prompt('Sao chép tin nhắn thách đấu gửi Zalo/Messenger:', shareMsg));
    } else {
      prompt('Sao chép tin nhắn thách đấu gửi Zalo/Messenger:', shareMsg);
    }
    return url;
  }

  function parseFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('ch');
    if (!raw) return null;
    try {
      const data = fromB64Url(raw);
      if (!data || !data.k || !data.from) return null;
      return data;
    } catch {
      return null;
    }
  }

  function showIncomingCard(ch) {
    const body = document.getElementById('challengeModalBody');
    if (!body) return;
    const metric = ch.metric === 'acc' ? `${ch.val}%` : `${ch.val}/10`;
    const metricLbl = ch.metric === 'acc' ? 'Độ chính xác' : 'Điểm số';
    const mascotHtml = window.DuoMascot ? window.DuoMascot.render('jump', 96, []) : '🐃';
    body.innerHTML = `
      <div style="text-align:center;">
        <div style="display:inline-block;padding:5px 14px;border-radius:999px;background:var(--duo-orange-soft);color:var(--duo-orange-dark);font-size:12px;font-weight:900;letter-spacing:.05em;margin-bottom:8px;">⚔️ LỜI THÁCH ĐẤU TỪ BẠN BÈ</div>
        <div style="display:flex;justify-content:center;margin:4px 0 8px;">${mascotHtml}</div>
        <h2 style="font-size:22px;font-weight:900;color:var(--text-strong);line-height:1.3;">${ch.from} thách bạn đánh bại!</h2>
        <p style="font-size:13.5px;color:var(--text-muted);font-weight:700;margin:6px 0 14px;">${ch.t}</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px;">
          <div style="padding:12px;border-radius:14px;background:var(--duo-blue-soft);border:2px solid var(--duo-blue);">
            <div style="font-size:11px;font-weight:900;color:var(--duo-blue-dark);text-transform:uppercase;">${metricLbl} cần vượt</div>
            <div style="font-size:24px;font-weight:900;color:var(--duo-blue-dark);margin-top:2px;">${metric}</div>
          </div>
          <div style="padding:12px;border-radius:14px;background:var(--duo-gold-soft);border:2px solid var(--duo-gold);">
            <div style="font-size:11px;font-weight:900;color:var(--duo-gold-dark);text-transform:uppercase;">Thời gian hoàn thành</div>
            <div style="font-size:20px;font-weight:900;color:var(--duo-gold-dark);margin-top:4px;">⏱️ ${fmtSec(ch.sec)}</div>
          </div>
        </div>
        <div style="display:grid;gap:8px;">
          <button class="duo-btn duo-btn-green duo-btn-lg" id="btnAcceptChallenge" style="width:100%;">⚔️ NHẬN KÈO NGAY!</button>
          <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="closeModal('challengeModal')">Để sau</button>
        </div>
      </div>`;

    document.getElementById('btnAcceptChallenge').addEventListener('click', () => {
      activeIncoming = ch;
      if (window.closeModal) window.closeModal('challengeModal');
      if (window.DuoSound) window.DuoSound.pop();
      // Remove ?ch= from URL bar cleanly
      try { window.history.replaceState({}, '', window.location.pathname); } catch {}
      launchChallengeTarget(ch);
    });
    if (window.openModal) window.openModal('challengeModal');
  }

  function launchChallengeTarget(ch) {
    if (ch.k === 'path' && window.launchPathNode) {
      window.launchPathNode(ch.sub, ch.u, ch.n, false);
    } else if (ch.k === 'exam' && window.openInteractiveExam) {
      window.openInteractiveExam(ch.sub, ch.id);
    } else if (ch.k === 'dgnl_fixed' && window.startDgnlFixedExam) {
      window.startDgnlFixedExam(ch.id);
    } else if (ch.k === 'dgnl_sub' && window.startDgnlSubjectDrill) {
      window.startDgnlSubjectDrill(ch.sub, ch.s, ch.e, ch.m || 'duo');
    }
  }

  function checkAndShowComparison(myResult) {
    if (!activeIncoming) return false;
    const ch = activeIncoming;
    activeIncoming = null;

    const myVal = parseFloat(myResult.val) || 0;
    const theirVal = parseFloat(ch.val) || 0;
    const mySec = Math.round(myResult.sec || 0);
    const theirSec = Math.round(ch.sec || 0);

    let outcome = 'draw';
    if (myVal > theirVal || (myVal === theirVal && mySec < theirSec)) outcome = 'win';
    else if (myVal < theirVal || (myVal === theirVal && mySec > theirSec)) outcome = 'lose';

    const myName = (window.DuoCloud && window.DuoCloud.isLoggedIn() ? window.DuoCloud.getUser().displayName : (window.DuoState ? window.DuoState.get().displayName : 'Bạn')) || 'Bạn';
    const metricFmt = v => ch.metric === 'acc' ? `${v}%` : `${v}/10`;
    const headline = outcome === 'win' ? '🏆 BẠN ĐÃ CHIẾN THẮNG!' : outcome === 'draw' ? '🤝 HÒA NHAU CỰC CĂNG!' : '🔥 SUÝT THẮNG RỒI — PHỤC THÙ NGAY!';
    const badgeColor = outcome === 'win' ? 'var(--duo-green)' : outcome === 'draw' ? 'var(--duo-blue)' : 'var(--duo-orange)';
    const mascotMood = outcome === 'win' ? 'jump' : outcome === 'draw' ? 'happy' : 'encourage';
    const mascotHtml = window.DuoMascot ? window.DuoMascot.render(mascotMood, 92, window.DuoState ? window.DuoState.get().equippedAcc : []) : '🐃';

    const rematchPayload = { ...ch, from: myName, val: myResult.val, sec: mySec };

    const body = document.getElementById('challengeModalBody');
    if (!body) return false;
    body.innerHTML = `
      <div style="text-align:center;">
        <div style="display:flex;justify-content:center;margin-bottom:6px;">${mascotHtml}</div>
        <h2 style="font-size:23px;font-weight:900;color:${badgeColor};">${headline}</h2>
        <p style="font-size:13px;color:var(--text-muted);font-weight:700;margin:4px 0 14px;">${ch.t}</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px;">
          <div style="padding:14px 10px;border-radius:16px;background:${outcome === 'win' ? 'var(--duo-green-soft)' : 'var(--surface-soft)'};border:2px solid ${outcome === 'win' ? 'var(--duo-green)' : 'var(--border)'};">
            <div style="font-size:12px;font-weight:900;color:var(--text-muted);">BẠN (${myName})</div>
            <div style="font-size:24px;font-weight:900;color:var(--text-strong);margin:4px 0;">${metricFmt(myResult.val)}</div>
            <div style="font-size:12px;font-weight:800;color:var(--text-muted);">⏱️ ${fmtSec(mySec)}</div>
          </div>
          <div style="padding:14px 10px;border-radius:16px;background:${outcome === 'lose' ? 'var(--duo-orange-soft)' : 'var(--surface-soft)'};border:2px solid ${outcome === 'lose' ? 'var(--duo-orange)' : 'var(--border)'};">
            <div style="font-size:12px;font-weight:900;color:var(--text-muted);">ĐỐI THỦ (${ch.from})</div>
            <div style="font-size:24px;font-weight:900;color:var(--text-strong);margin:4px 0;">${metricFmt(ch.val)}</div>
            <div style="font-size:12px;font-weight:800;color:var(--text-muted);">⏱️ ${fmtSec(theirSec)}</div>
          </div>
        </div>
        <div style="display:grid;gap:8px;">
          <button class="duo-btn duo-btn-gold" id="btnBounceChallenge" style="width:100%;">⚔️ Gửi kèo Thách lại cho ${ch.from}!</button>
          <button class="duo-btn duo-btn-ghost duo-btn-sm" onclick="closeModal('challengeModal')">Đóng</button>
        </div>
      </div>`;

    document.getElementById('btnBounceChallenge').addEventListener('click', () => {
      copyChallengeLink(rematchPayload);
    });
    if (outcome === 'win' && window.launchConfetti) window.launchConfetti();
    if (window.openModal) window.openModal('challengeModal');
    return true;
  }

  return {
    copyChallengeLink,
    parseFromUrl,
    showIncomingCard,
    checkAndShowComparison,
    hasActive: () => !!activeIncoming,
    fmtSec
  };
})();
