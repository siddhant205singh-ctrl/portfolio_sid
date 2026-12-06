/**
 * Subtle procedural Web Audio synthesizer for lift-off shimmer and landing thud.
 * Always optional and muted by default; only runs after explicit user gesture.
 */

let sharedCtx = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/**
 * Plays a gentle rising celestial shimmer chord when gravity is suspended.
 */
export function playLiftOffSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [392.0, 493.88, 587.33, 783.99];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.06, now + idx * 0.055 + 0.55);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.055);
      gain.gain.linearRampToValueAtTime(0.028, now + idx * 0.055 + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.72);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.75);
    });
  } catch {
    // Ignore Web Audio errors on restricted devices
  }
}

/**
 * Plays a quiet soft cushion thud and warm harmonic resolve when elements land.
 */
export function playSettleThudSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Soft low muffled thud
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.16);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.05, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);

    // Subtle descending sparkle note
    const chime = ctx.createOscillator();
    const chimeGain = ctx.createGain();
    chime.type = "sine";
    chime.frequency.setValueAtTime(523.25, now + 0.02);
    chime.frequency.exponentialRampToValueAtTime(392.0, now + 0.34);

    chimeGain.gain.setValueAtTime(0.0001, now + 0.02);
    chimeGain.gain.linearRampToValueAtTime(0.02, now + 0.06);
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    chime.connect(chimeGain);
    chimeGain.connect(ctx.destination);
    chime.start(now + 0.02);
    chime.stop(now + 0.4);
  } catch {
    // Ignore Web Audio errors on restricted devices
  }
}
