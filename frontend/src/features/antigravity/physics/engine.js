import { FLOAT, PHYSICS, TIMINGS } from "../config";

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededUnit(seed, offset = 0) {
  const x = Math.sin(seed * 0.001 + offset * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function lerpRange([min, max], t) {
  return min + (max - min) * t;
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function easeOutSoftBounce(t) {
  if (t >= 1) return 1;
  const c1 = 1.05;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

/**
 * Lightweight 60fps 2D spring-inertia physics & weightless hover engine for Anti-Gravity mode.
 * Lazy-loaded dynamically on first activation. Uses GPU transforms only (zero layout thrashing
 * inside animation frames) and preserves original inline styles for 0-shift restoration.
 */
export function createAntiGravityEngine({ isTouchDevice = false, onSpark, onSettled } = {}) {
  const bodies = new Map();
  let rafId = null;
  let running = false;
  let mode = "idle"; // "idle" | "active" | "settling"
  let activeStartMs = 0;
  let settleStartMs = 0;
  let lastFrameMs = 0;

  const pointer = {
    x: -9999,
    y: -9999,
    active: false,
  };

  let activeDrag = null; // { body, prevX, prevY, prevTime, lastSparkMs }
  const collisionCooldowns = new Map();

  const maxBodies = isTouchDevice ? PHYSICS.touchMaxBodies : PHYSICS.maxActiveBodies;

  const measureRestBox = (el, existingBody) => {
    const rect = el.getBoundingClientRect();
    const curX = existingBody ? existingBody.x : 0;
    const curY = existingBody ? existingBody.y : 0;
    return {
      restDocLeft: rect.left + window.scrollX - curX,
      restDocTop: rect.top + window.scrollY - curY,
      width: rect.width,
      height: rect.height,
    };
  };

  const registerElement = (el, idx, origin = { x: window.innerWidth / 2, y: window.innerHeight / 2 }) => {
    if (!el || !el.isConnected) return null;
    if (bodies.has(el)) {
      const existing = bodies.get(el);
      const box = measureRestBox(el, existing);
      Object.assign(existing, box);
      return existing;
    }

    const box = measureRestBox(el, null);
    if (box.width === 0 || box.height === 0) return null;

    const isNested = Boolean(el.parentElement?.closest("[data-floatable]"));
    const customDepth = Number.parseFloat(el.dataset.floatDepth);
    const seedKey = `${el.tagName}-${idx}-${Math.round(box.restDocTop)}-${el.textContent?.slice(0, 18) || ""}`;
    const seed = hashString(seedKey);

    const depthFactor = Number.isFinite(customDepth)
      ? clamp(customDepth, 0.35, 1.4)
      : 0.55 + seededUnit(seed, 1) * 0.65;

    const ampScale = isNested ? FLOAT.nestedScale : 1;
    const liftHeight =
      (FLOAT.minLift + seededUnit(seed, 2) * (FLOAT.maxLift - FLOAT.minLift)) * ampScale;

    const screenCx = box.restDocLeft + box.width / 2 - window.scrollX;
    const screenCy = box.restDocTop + box.height / 2 - window.scrollY;
    const dist = Math.hypot(screenCx - origin.x, screenCy - origin.y);
    const liftDelayMs = Math.min(TIMINGS.staggerMaxMs, dist * TIMINGS.staggerPerPxMs);

    const body = {
      el,
      seed,
      isNested,
      ...box,
      origTransform: el.style.transform,
      origBoxShadow: el.style.boxShadow,
      origWillChange: el.style.willChange,
      origZIndex: el.style.zIndex,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      vRot: 0,
      liftHeight,
      liftDelayMs,
      bobAmp: lerpRange(FLOAT.bobAmpRange, seededUnit(seed, 3)) * ampScale,
      driftAmp: lerpRange(FLOAT.driftAmpRange, seededUnit(seed, 4)) * ampScale,
      baseRot: lerpRange(FLOAT.rotRangeDeg, seededUnit(seed, 5)) * ampScale,
      freq: lerpRange(FLOAT.freqRange, seededUnit(seed, 6)),
      phase: seededUnit(seed, 7) * Math.PI * 2,
      depthFactor,
      isDragging: false,
      inViewport: true,
      settleFromX: 0,
      settleFromY: 0,
      settleFromRot: 0,
      landSparked: false,
    };

    el.style.willChange = "transform, box-shadow";
    bodies.set(el, body);
    return body;
  };

  const restoreOriginalStyles = (body) => {
    const { el } = body;
    if (!el || !el.isConnected) return;
    el.style.transform = body.origTransform || "";
    el.style.boxShadow = body.origBoxShadow || "";
    el.style.willChange = body.origWillChange || "";
    el.style.zIndex = body.origZIndex || "";
    delete el.dataset.antigravityDragging;
  };

  const applyBodyVisuals = (body, elevateFactor = 1) => {
    const { el } = body;
    el.style.transform = `translate3d(${body.x.toFixed(2)}px, ${body.y.toFixed(2)}px, 0) rotate(${body.rot.toFixed(2)}deg)`;
    if (elevateFactor > 0.02) {
      const liftRatio = clamp(Math.abs(body.y) / FLOAT.maxLift, 0.25, 1.35) * elevateFactor;
      const blur = Math.round(14 + FLOAT.shadowBlurMax * liftRatio);
      const offsetY = Math.round(10 + 18 * liftRatio);
      const alpha = (FLOAT.shadowSpreadOpacity * (1.1 - 0.35 * liftRatio) * elevateFactor).toFixed(3);
      el.style.boxShadow = `0 ${offsetY}px ${blur}px rgba(10, 6, 20, ${alpha}), 0 0 ${Math.round(18 * elevateFactor)}px rgba(251, 191, 36, ${(0.18 * elevateFactor).toFixed(3)})`;
    } else {
      el.style.boxShadow = body.origBoxShadow || "";
    }
  };

  const refreshAllRestBoxes = (origin) => {
    const nodes = Array.from(document.querySelectorAll("[data-floatable='true']"));
    nodes.forEach((el, idx) => {
      registerElement(el, idx, origin);
    });
    for (const [el, body] of bodies.entries()) {
      if (!el.isConnected) {
        bodies.delete(el);
      } else {
        const box = measureRestBox(el, body);
        Object.assign(body, box);
      }
    }
  };

  const setPointer = (x, y) => {
    pointer.x = x;
    pointer.y = y;
    pointer.active = true;
  };

  const clearPointer = () => {
    pointer.active = false;
  };

  const startDrag = (el, clientX, clientY) => {
    const body = bodies.get(el);
    if (!body || mode !== "active") return false;
    body.isDragging = true;
    body.vx = 0;
    body.vy = 0;
    body.el.style.zIndex = "45";
    body.el.dataset.antigravityDragging = "true";
    activeDrag = {
      body,
      prevX: clientX,
      prevY: clientY,
      prevTime: performance.now(),
      lastSparkMs: 0,
    };
    return true;
  };

  const moveDrag = (clientX, clientY) => {
    if (!activeDrag || !activeDrag.body.isDragging) return;
    const { body } = activeDrag;
    const now = performance.now();
    const dx = clientX - activeDrag.prevX;
    const dy = clientY - activeDrag.prevY;
    const dtMs = Math.max(8, now - activeDrag.prevTime);

    body.x += dx;
    body.y += dy;

    const instVx = clamp((dx / dtMs) * 16 * PHYSICS.throwMultiplier, -PHYSICS.maxThrowSpeed, PHYSICS.maxThrowSpeed);
    const instVy = clamp((dy / dtMs) * 16 * PHYSICS.throwMultiplier, -PHYSICS.maxThrowSpeed, PHYSICS.maxThrowSpeed);

    body.vx = body.vx * 0.45 + instVx * 0.55;
    body.vy = body.vy * 0.45 + instVy * 0.55;
    body.rot = clamp(body.rot * 0.7 + body.vx * 0.55, -16, 16);

    activeDrag.prevX = clientX;
    activeDrag.prevY = clientY;
    activeDrag.prevTime = now;

    if (now - activeDrag.lastSparkMs > 42 && (Math.abs(dx) > 1.5 || Math.abs(dy) > 1.5)) {
      activeDrag.lastSparkMs = now;
      onSpark?.(clientX, clientY, "drag");
    }
  };

  const endDrag = () => {
    if (!activeDrag) return;
    const { body } = activeDrag;
    body.isDragging = false;
    body.el.style.zIndex = body.origZIndex || "";
    delete body.el.dataset.antigravityDragging;
    activeDrag = null;
  };

  const step = (now) => {
    if (!running) return;
    rafId = requestAnimationFrame(step);

    if (document.hidden) {
      lastFrameMs = now;
      return;
    }

    const dtRatio = clamp((now - (lastFrameMs || now)) / 16.6667, 0.4, 2.2);
    lastFrameMs = now;

    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const winW = window.innerWidth;
    const winH = window.innerHeight;
    const margin = PHYSICS.viewportMarginPx;

    if (mode === "settling") {
      const progress = clamp((now - settleStartMs) / TIMINGS.settleDurationMs, 0, 1);
      const eased = easeOutSoftBounce(progress);
      const inv = 1 - eased;

      for (const [el, body] of bodies.entries()) {
        if (!el.isConnected) {
          bodies.delete(el);
          continue;
        }
        body.x = body.settleFromX * inv;
        body.y = body.settleFromY * inv;
        body.rot = body.settleFromRot * inv;
        applyBodyVisuals(body, 1 - progress);

        if (!body.landSparked && progress >= 0.88) {
          body.landSparked = true;
          const screenTop = body.restDocTop - scrollY;
          if (screenTop > -margin && screenTop < winH + margin) {
            onSpark?.(
              body.restDocLeft - scrollX + body.width / 2,
              screenTop + body.height * 0.85,
              "land"
            );
          }
        }
      }

      if (progress >= 1) {
        for (const body of bodies.values()) {
          body.x = 0;
          body.y = 0;
          body.rot = 0;
          restoreOriginalStyles(body);
        }
        bodies.clear();
        running = false;
        mode = "idle";
        onSettled?.();
      }
      return;
    }

    // Active floating & physics mode
    const elapsedMs = now - activeStartMs;
    const tSec = elapsedMs * 0.001;

    const normMouseX = pointer.active ? (pointer.x / Math.max(winW, 1) - 0.5) * 2 : 0;
    const normMouseY = pointer.active ? (pointer.y / Math.max(winH, 1) - 0.5) * 2 : 0;

    // Viewport cull cleanly using cached doc positions (zero DOM reads inside frame loop!)
    const candidates = [];
    for (const [el, body] of bodies.entries()) {
      if (!el.isConnected) {
        bodies.delete(el);
        continue;
      }
      const screenY = body.restDocTop + body.y - scrollY;
      const inView = screenY + body.height >= -margin && screenY <= winH + margin;
      body.inViewport = inView;
      if (inView || body.isDragging) {
        const distCenter = Math.abs(screenY + body.height / 2 - winH / 2);
        candidates.push({ body, priority: body.isDragging ? -1 : distCenter });
      }
    }

    candidates.sort((a, b) => a.priority - b.priority);
    const activeBodies = candidates.slice(0, maxBodies).map((c) => c.body);

    for (const body of activeBodies) {
      if (elapsedMs < body.liftDelayMs) continue;

      const liftProgress = clamp((elapsedMs - body.liftDelayMs) / 520, 0, 1);
      const liftEase = 1 - Math.pow(1 - liftProgress, 3);

      const bobY = Math.sin(tSec * body.freq + body.phase) * body.bobAmp;
      const driftX = Math.cos(tSec * body.freq * 0.65 + body.phase * 1.3) * body.driftAmp;
      const rotWave = Math.sin(tSec * body.freq * 0.72 + body.phase) * body.baseRot;

      const parallaxX = normMouseX * FLOAT.parallaxStrength * body.depthFactor;
      const parallaxY = normMouseY * FLOAT.parallaxStrength * 0.65 * body.depthFactor;

      const eqX = (driftX + parallaxX) * liftEase;
      const eqY = (-body.liftHeight + bobY + parallaxY) * liftEase;
      const eqRot = rotWave * liftEase;

      if (!body.isDragging) {
        // Spring return toward floating equilibrium
        body.vx += (eqX - body.x) * PHYSICS.springStiffness * dtRatio;
        body.vy += (eqY - body.y) * PHYSICS.springStiffness * dtRatio;

        // Cursor repulsion force field (desktop only)
        if (!isTouchDevice && pointer.active && !body.isNested) {
          const cx = body.restDocLeft + body.x - scrollX + body.width / 2;
          const cy = body.restDocTop + body.y - scrollY + body.height / 2;
          const dx = cx - pointer.x;
          const dy = cy - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < PHYSICS.cursorRadius) {
            const strength = (1 - dist / PHYSICS.cursorRadius) * PHYSICS.cursorForce * dtRatio;
            body.vx += (dx / dist) * strength;
            body.vy += (dy / dist) * strength;
          }
        }

        const damp = Math.pow(PHYSICS.damping, dtRatio);
        body.vx *= damp;
        body.vy *= damp;
        body.x += body.vx * dtRatio;
        body.y += body.vy * dtRatio;
        body.rot += (eqRot - body.rot) * PHYSICS.rotationSpring * dtRatio;

        // Soft viewport-edge bounce keeping thrown elements cleanly visible
        const screenLeft = body.restDocLeft + body.x - scrollX;
        const screenTop = body.restDocTop + body.y - scrollY;
        const pad = 14;

        if (screenLeft < pad) {
          body.x += pad - screenLeft;
          body.vx = Math.abs(body.vx) * PHYSICS.bounceRestitution;
        } else if (screenLeft + body.width > winW - pad) {
          body.x -= screenLeft + body.width - (winW - pad);
          body.vx = -Math.abs(body.vx) * PHYSICS.bounceRestitution;
        }

        if (screenTop < pad) {
          body.y += pad - screenTop;
          body.vy = Math.abs(body.vy) * PHYSICS.bounceRestitution;
        } else if (screenTop + body.height > winH - pad) {
          body.y -= screenTop + body.height - (winH - pad);
          body.vy = -Math.abs(body.vy) * PHYSICS.bounceRestitution;
        }
      }
    }

    // Pairwise soft repulsion collisions among visible top-level / sibling bodies
    for (let i = 0; i < activeBodies.length; i += 1) {
      const a = activeBodies[i];
      if (a.isNested) continue;
      const aCx = a.restDocLeft + a.x - scrollX + a.width / 2;
      const aCy = a.restDocTop + a.y - scrollY + a.height / 2;

      for (let j = i + 1; j < activeBodies.length; j += 1) {
        const b = activeBodies[j];
        if (b.isNested) continue;
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;

        const bCx = b.restDocLeft + b.x - scrollX + b.width / 2;
        const bCy = b.restDocTop + b.y - scrollY + b.height / 2;

        const dx = bCx - aCx;
        const dy = bCy - aCy;
        const minW = (a.width + b.width) * 0.46 + PHYSICS.repulsionRadiusPad;
        const minH = (a.height + b.height) * 0.46 + PHYSICS.repulsionRadiusPad;

        if (Math.abs(dx) < minW && Math.abs(dy) < minH) {
          const overlapX = minW - Math.abs(dx);
          const overlapY = minH - Math.abs(dy);
          const signX = dx >= 0 ? 1 : -1;
          const signY = dy >= 0 ? 1 : -1;

          const push = PHYSICS.repulsionStrength * dtRatio;
          if (overlapX < overlapY) {
            const fx = signX * Math.min(overlapX * 0.08, 2.4) * push;
            if (!a.isDragging) a.vx -= fx;
            if (!b.isDragging) b.vx += fx;
          } else {
            const fy = signY * Math.min(overlapY * 0.08, 2.4) * push;
            if (!a.isDragging) a.vy -= fy;
            if (!b.isDragging) b.vy += fy;
          }

          const pairKey = `${Math.min(a.seed, b.seed)}-${Math.max(a.seed, b.seed)}`;
          const lastSpark = collisionCooldowns.get(pairKey) || 0;
          if (now - lastSpark > TIMINGS.collisionSparkCooldownMs && (a.isDragging || b.isDragging || Math.hypot(a.vx, a.vy) > 1.4 || Math.hypot(b.vx, b.vy) > 1.4)) {
            collisionCooldowns.set(pairKey, now);
            onSpark?.((aCx + bCx) / 2, (aCy + bCy) / 2, "collision");
          }
        }
      }
    }

    // Flush GPU transforms & elevated shadows
    for (const body of activeBodies) {
      if (elapsedMs < body.liftDelayMs) continue;
      applyBodyVisuals(body, 1);
    }
  };

  return {
    activate(origin) {
      bodies.clear();
      collisionCooldowns.clear();
      const nodes = Array.from(document.querySelectorAll("[data-floatable='true']"));
      nodes.forEach((el, idx) => registerElement(el, idx, origin));

      mode = "active";
      activeStartMs = performance.now();
      lastFrameMs = activeStartMs;

      if (!running) {
        running = true;
        rafId = requestAnimationFrame(step);
      }
    },

    deactivate() {
      endDrag();
      if (bodies.size === 0) {
        mode = "idle";
        running = false;
        onSettled?.();
        return;
      }

      for (const body of bodies.values()) {
        body.settleFromX = body.x;
        body.settleFromY = body.y;
        body.settleFromRot = body.rot;
        body.vx = 0;
        body.vy = 0;
        body.landSparked = false;
      }

      mode = "settling";
      settleStartMs = performance.now();
      lastFrameMs = settleStartMs;
      if (!running) {
        running = true;
        rafId = requestAnimationFrame(step);
      }
    },

    refreshElements(origin) {
      if (mode !== "active") return;
      refreshAllRestBoxes(origin);
    },

    setPointer,
    clearPointer,
    startDrag,
    moveDrag,
    endDrag,

    destroy() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      for (const body of bodies.values()) {
        restoreOriginalStyles(body);
      }
      bodies.clear();
    },
  };
}
