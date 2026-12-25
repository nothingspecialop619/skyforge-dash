let ctx = null;
function ac() {
  if (typeof window === 'undefined') return null;
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
  if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

export function playSfx(kind, on = true, combo = 1) {
  if (!on) return;
  try {
    const c = ac(); if (!c) return;
    const now = c.currentTime;
    const o = c.createOscillator();
    const g = c.createGain();
    o.connect(g); g.connect(c.destination);
    if (kind === 'shard') {
      o.type = 'sine';
      const f = Math.min(1650, 740 + combo * 95);
      o.frequency.setValueAtTime(f, now);
      o.frequency.exponentialRampToValueAtTime(f * 1.25, now + 0.08);
      g.gain.setValueAtTime(0.055, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      o.start(now); o.stop(now + 0.11);
    } else if (kind === 'dash') {
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(220, now); o.frequency.exponentialRampToValueAtTime(860, now + 0.22);
      g.gain.setValueAtTime(0.075, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      o.start(now); o.stop(now + 0.26);
    } else if (kind === 'boss') {
      o.type = 'square';
      o.frequency.setValueAtTime(160, now); o.frequency.setValueAtTime(120, now + 0.15);
      g.gain.setValueAtTime(0.07, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      o.start(now); o.stop(now + 0.36);
    } else if (kind === 'shatter') {
      o.type = 'triangle';
      o.frequency.setValueAtTime(520, now); o.frequency.exponentialRampToValueAtTime(65, now + 0.32);
      g.gain.setValueAtTime(0.11, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      o.start(now); o.stop(now + 0.36);
    } else if (kind === 'crash') {
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(185, now); o.frequency.exponentialRampToValueAtTime(42, now + 0.34);
      g.gain.setValueAtTime(0.1, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
      o.start(now); o.stop(now + 0.37);
    }
  } catch {}
}
