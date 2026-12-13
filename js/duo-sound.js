// ==================== NEXA WEB AUDIO SYNTHESIZER (0 EXTERNAL MP3) ====================
(function () {
  let ctx = null;
  function getCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function isMuted() {
    return localStorage.getItem('ont12_sound_muted') === '1';
  }

  function tone(freq, startOffset, duration, type = 'sine', gainVal = 0.14) {
    const c = getCtx();
    if (!c || isMuted()) return;
    const now = c.currentTime + startOffset;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  window.DuoSound = {
    isMuted,
    toggleMute() {
      const next = !isMuted();
      localStorage.setItem('ont12_sound_muted', next ? '1' : '0');
      if (!next) this.pop();
      return next;
    },
    pop() {
      tone(520, 0, 0.06, 'triangle', 0.09);
    },
    correct(combo = 1) {
      const boost = Math.min(combo - 1, 6) * 35;
      tone(587 + boost, 0, 0.12, 'triangle', 0.14);
      tone(880 + boost, 0.09, 0.22, 'sine', 0.16);
    },
    wrong() {
      tone(220, 0, 0.14, 'sawtooth', 0.08);
      tone(165, 0.11, 0.24, 'triangle', 0.12);
    },
    heartLost() {
      tone(330, 0, 0.12, 'triangle', 0.11);
      tone(247, 0.1, 0.16, 'triangle', 0.11);
      tone(185, 0.22, 0.26, 'sine', 0.12);
    },
    chest() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.075, 0.22, 'triangle', 0.14));
    },
    fanfare() {
      const notes = [
        [523.25, 0, 0.14],
        [659.25, 0.12, 0.14],
        [783.99, 0.24, 0.14],
        [1046.5, 0.36, 0.42]
      ];
      notes.forEach(([f, t, d]) => tone(f, t, d, 'triangle', 0.16));
    }
  };
})();
