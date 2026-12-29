/* Efek suara lembut (Web Audio API) & animasi konfeti tanpa aset eksternal */
(function () {
  let audioCtx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(freq, startOffset, duration, type, volume) {
    const ctx = ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume || 0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  const Sound = {
    setEnabled(val) {
      enabled = Boolean(val);
    },
    isEnabled() {
      return enabled;
    },
    click() {
      playTone(540, 0, 0.06, "sine", 0.08);
    },
    correct() {
      playTone(523.25, 0, 0.12, "triangle", 0.14); // C5
      playTone(659.25, 0.08, 0.14, "triangle", 0.14); // E5
      playTone(783.99, 0.16, 0.22, "triangle", 0.15); // G5
    },
    wrong() {
      playTone(280, 0, 0.16, "sawtooth", 0.06);
      playTone(220, 0.12, 0.22, "sawtooth", 0.05);
    },
    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => playTone(n, i * 0.1, 0.26, "triangle", 0.15));
    },
    finish() {
      playTone(440, 0, 0.14, "triangle", 0.12);
      playTone(554.37, 0.1, 0.16, "triangle", 0.12);
      playTone(659.25, 0.2, 0.28, "triangle", 0.13);
    },
  };

  /* Konfeti ringkas */
  let animId = null;
  function fireConfetti(durationMs) {
    const canvas = document.getElementById("confetti-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const colors = ["#0d9488", "#fbbf24", "#fb7185", "#38bdf8", "#10b981", "#a78bfa"];
    const pieces = Array.from({ length: 95 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.35,
      w: 7 + Math.random() * 6,
      h: 5 + Math.random() * 6,
      vy: 2.8 + Math.random() * 3.8,
      vx: -1.8 + Math.random() * 3.6,
      rot: Math.random() * Math.PI * 2,
      vrot: -0.14 + Math.random() * 0.28,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    const endTime = performance.now() + (durationMs || 2600);
    if (animId) cancelAnimationFrame(animId);

    function step(now) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = 0;
      for (const p of pieces) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.y < canvas.height + 30) alive++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (now < endTime && alive > 0) {
        animId = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        animId = null;
      }
    }
    animId = requestAnimationFrame(step);
  }

  window.LaskarAudio = Sound;
  window.fireConfetti = fireConfetti;
})();
