/**
 * Central configuration for Wingardium anti-gravity mode.
 * All tweakable physics, visual, audio, timing, and copy values live here.
 */

export const SPELL_WORDS = {
  activate: ["wingardium"],
  deactivate: ["leviosa", "gravitas"],
};

export const FLOAT = {
  minLift: 20,
  maxLift: 60,
  bobAmpRange: [6, 15],
  driftAmpRange: [4, 13],
  rotRangeDeg: [-6, 6],
  freqRange: [0.55, 1.3],
  shadowBlurMax: 34,
  shadowSpreadOpacity: 0.24,
  parallaxStrength: 18,
  nestedScale: 0.45,
};

export const PHYSICS = {
  maxActiveBodies: 40,
  touchMaxBodies: 16,
  damping: 0.935,
  springStiffness: 0.048,
  rotationSpring: 0.12,
  throwMultiplier: 1.15,
  dragThresholdPx: 7,
  maxThrowSpeed: 38,
  bounceRestitution: 0.55,
  repulsionRadiusPad: 16,
  repulsionStrength: 0.62,
  cursorRadius: 210,
  cursorForce: 1.4,
  viewportMarginPx: 140,
};

export const TIMINGS = {
  shockwaveMs: 1200,
  staggerMaxMs: 650,
  staggerPerPxMs: 0.42,
  settleDurationMs: 780,
  hintDelayMs: 20000,
  toastMs: 3200,
  collisionSparkCooldownMs: 260,
};

export const COLORS = {
  gold: "#fbbf24",
  violet: "#a855f7",
  shimmer: "#fde68a",
  spark: "#f59e0b",
  dust: "#fef3c7",
  glowBorder: "rgba(251, 191, 36, 0.55)",
};

export const STORAGE_KEYS = {
  usedHint: "portfolio_wingardium_used",
};

export const COPY = {
  activatedToast: "Gravity suspended",
  deactivatedToast: "Gravity restored",
  hintText: "Try typing: wingardium",
  settleLabel: "Settle everything",
  wandTooltip: "Wingardium Leviosa",
  reducedActivatedAnnouncement: "Anti-gravity highlight mode enabled.",
  activatedAnnouncement: "Gravity suspended. Portfolio elements are floating weightlessly.",
  deactivatedAnnouncement: "Gravity restored. Elements returned to their original positions.",
};
