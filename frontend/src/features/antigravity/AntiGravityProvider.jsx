import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { COPY, PHYSICS, SPELL_WORDS, STORAGE_KEYS, TIMINGS } from "./config";
import Shockwave from "./effects/Shockwave";
import { playLiftOffSound, playSettleThudSound } from "./effects/sound";
import Sparkles from "./effects/Sparkles";
import { AntiGravityContext } from "./useAntiGravity";

function detectTouchDevice() {
  if (typeof window === "undefined") return false;
  return Boolean(
    window.matchMedia?.("(pointer: coarse)")?.matches || navigator.maxTouchPoints > 0
  );
}

function getWandFallbackOrigin() {
  if (typeof window === "undefined") return { x: 48, y: 600 };
  const btn = document.getElementById("antigravity-wand-btn");
  if (btn) {
    const r = btn.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  return { x: 48, y: window.innerHeight - 48 };
}

/**
 * Provides global Wingardium anti-gravity orchestration: spell typing activation,
 * lazy-loaded physics engine, drag-and-throw gestures, shockwave & sparkle layers,
 * discoverability hint, reduced-motion fallback, and accessibility announcements.
 */
export default function AntiGravityProvider({ reducedMotion = false, children }) {
  const [isActive, setIsActive] = useState(false);
  const [isSettling, setIsSettling] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(detectTouchDevice);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [toast, setToast] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [wave, setWave] = useState(null);
  const [announcement, setAnnouncement] = useState("");

  const engineRef = useRef(null);
  const engineLoaderRef = useRef(null);
  const sparklesRef = useRef(null);
  const latestCursorRef = useRef(null);
  const bufferRef = useRef("");
  const toastTimerRef = useRef(null);
  const waveTimerRef = useRef(null);
  const suppressClickRef = useRef(false);
  const soundEnabledRef = useRef(soundEnabled);
  const activeRef = useRef(isActive);

  soundEnabledRef.current = soundEnabled;
  activeRef.current = isActive;

  useEffect(() => {
    const checkTouch = () => setIsTouchDevice(detectTouchDevice());
    window.addEventListener("resize", checkTouch);
    return () => window.removeEventListener("resize", checkTouch);
  }, []);

  const showStatusToast = useCallback((message, tone = "gold") => {
    clearTimeout(toastTimerRef.current);
    setToast({ message, tone, id: Date.now() });
    toastTimerRef.current = setTimeout(() => setToast(null), TIMINGS.toastMs);
  }, []);

  const triggerShockwave = useCallback((origin, type) => {
    if (reducedMotion) return;
    clearTimeout(waveTimerRef.current);
    setWave({ x: origin.x, y: origin.y, type, id: Date.now() });
    waveTimerRef.current = setTimeout(
      () => setWave(null),
      type === "activate" ? TIMINGS.shockwaveMs : TIMINGS.settleDurationMs
    );
  }, [reducedMotion]);

  const markSpellUsed = useCallback(() => {
    setShowHint(false);
    try {
      localStorage.setItem(STORAGE_KEYS.usedHint, "1");
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const ensureEngine = useCallback(async () => {
    if (engineRef.current) return engineRef.current;
    if (!engineLoaderRef.current) {
      engineLoaderRef.current = import("./physics/engine.js").then(({ createAntiGravityEngine }) => {
        const instance = createAntiGravityEngine({
          isTouchDevice: detectTouchDevice(),
          onSpark: (x, y, kind) => sparklesRef.current?.spawnBurst(x, y, kind),
          onSettled: () => {
            setIsSettling(false);
          },
        });
        engineRef.current = instance;
        return instance;
      });
    }
    return engineLoaderRef.current;
  }, []);

  const activate = useCallback(
    async (customOrigin) => {
      if (activeRef.current) return;

      markSpellUsed();
      const origin = customOrigin || latestCursorRef.current || getWandFallbackOrigin();

      setIsSettling(false);
      setIsActive(true);
      document.documentElement.classList.add("antigravity-active");
      showStatusToast(COPY.activatedToast, "gold");

      if (reducedMotion) {
        document.documentElement.classList.add("antigravity-reduced-active");
        setAnnouncement(COPY.reducedActivatedAnnouncement);
        return;
      }

      setAnnouncement(COPY.activatedAnnouncement);
      triggerShockwave(origin, "activate");
      sparklesRef.current?.spawnBurst(origin.x, origin.y, "activate");

      if (soundEnabledRef.current) {
        playLiftOffSound();
      }

      const engine = await ensureEngine();
      // Guard in case user deactivated while dynamic import resolved
      if (activeRef.current) {
        engine.activate(origin);
      }
    },
    [ensureEngine, markSpellUsed, reducedMotion, showStatusToast, triggerShockwave]
  );

  const deactivate = useCallback(
    (customOrigin) => {
      if (!activeRef.current && !isSettling) return;

      const origin = customOrigin || latestCursorRef.current || getWandFallbackOrigin();
      setIsActive(false);
      document.documentElement.classList.remove("antigravity-active");
      document.documentElement.classList.remove("antigravity-reduced-active");
      showStatusToast(COPY.deactivatedToast, "midnight");
      setAnnouncement(COPY.deactivatedAnnouncement);

      if (reducedMotion) {
        setIsSettling(false);
        return;
      }

      triggerShockwave(origin, "deactivate");
      if (soundEnabledRef.current) {
        playSettleThudSound();
      }

      if (engineRef.current) {
        setIsSettling(true);
        engineRef.current.deactivate();
      }
    },
    [isSettling, reducedMotion, showStatusToast, triggerShockwave]
  );

  const toggle = useCallback(
    (origin) => {
      if (activeRef.current) {
        deactivate(origin);
      } else {
        activate(origin);
      }
    },
    [activate, deactivate]
  );

  const notifyFloatableMounted = useCallback(() => {
    if (activeRef.current && engineRef.current) {
      engineRef.current.refreshElements(latestCursorRef.current || getWandFallbackOrigin());
    }
  }, []);

  // Discoverability 20s one-time hint
  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEYS.usedHint) === "1") return undefined;
    } catch {
      // Proceed cleanly
    }

    const hintTimer = setTimeout(() => {
      try {
        if (localStorage.getItem(STORAGE_KEYS.usedHint) !== "1" && !activeRef.current) {
          setShowHint(true);
        }
      } catch {
        if (!activeRef.current) setShowHint(true);
      }
    }, TIMINGS.hintDelayMs);

    return () => clearTimeout(hintTimer);
  }, []);

  // Keyboard spell detection ("wingardium" to activate, "leviosa"/"gravitas"/Escape to settle)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && activeRef.current) {
        e.preventDefault();
        deactivate(getWandFallbackOrigin());
        return;
      }

      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable) {
        return;
      }

      if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
      const next = (bufferRef.current + e.key.toLowerCase()).slice(-20);
      bufferRef.current = next;

      if (!activeRef.current && SPELL_WORDS.activate.some((w) => next.endsWith(w))) {
        bufferRef.current = "";
        activate(latestCursorRef.current || getWandFallbackOrigin());
        return;
      }

      if (activeRef.current && SPELL_WORDS.deactivate.some((w) => next.endsWith(w))) {
        bufferRef.current = "";
        deactivate(latestCursorRef.current || getWandFallbackOrigin());
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activate, deactivate]);

  // Global pointer tracking, drag-and-throw threshold, and resize refresh while active
  useEffect(() => {
    let pendingDrag = null;
    let resizeTimer = null;

    const isInteractiveInput = (target) =>
      Boolean(target?.closest?.("input, textarea, select, [contenteditable='true']"));

    const onPointerDown = (e) => {
      latestCursorRef.current = { x: e.clientX, y: e.clientY };
      if (!activeRef.current || reducedMotion || e.button > 0) return;

      const floatEl = e.target?.closest?.("[data-floatable='true']");
      if (!floatEl || isInteractiveInput(e.target)) return;

      pendingDrag = {
        el: floatEl,
        startX: e.clientX,
        startY: e.clientY,
        pointerId: e.pointerId,
        downTime: performance.now(),
        started: false,
      };
    };

    const onPointerMove = (e) => {
      latestCursorRef.current = { x: e.clientX, y: e.clientY };

      if (!activeRef.current || reducedMotion) return;
      if (engineRef.current && !isTouchDevice) {
        engineRef.current.setPointer(e.clientX, e.clientY);
      }

      if (!pendingDrag || pendingDrag.pointerId !== e.pointerId) return;

      const dx = e.clientX - pendingDrag.startX;
      const dy = e.clientY - pendingDrag.startY;
      const dist = Math.hypot(dx, dy);

      if (!pendingDrag.started) {
        if (dist < PHYSICS.dragThresholdPx) return;
        pendingDrag.started = true;
        suppressClickRef.current = true;
        window.getSelection?.()?.removeAllRanges();
        engineRef.current?.startDrag(pendingDrag.el, e.clientX, e.clientY);
      }

      if (pendingDrag.started) {
        engineRef.current?.moveDrag(e.clientX, e.clientY);
      }
    };

    const onTouchMove = (e) => {
      if (pendingDrag?.started && e.cancelable) {
        e.preventDefault();
      }
    };

    const onPointerUp = (e) => {
      if (!pendingDrag || pendingDrag.pointerId !== e.pointerId) return;
      if (pendingDrag.started) {
        engineRef.current?.endDrag();
        setTimeout(() => {
          suppressClickRef.current = false;
        }, 60);
      }
      pendingDrag = null;
    };

    const onPointerLeaveWindow = () => {
      engineRef.current?.clearPointer();
    };

    const onClickCapture = (e) => {
      if (suppressClickRef.current) {
        suppressClickRef.current = false;
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const onResize = () => {
      if (!activeRef.current || !engineRef.current) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        engineRef.current?.refreshElements(latestCursorRef.current || getWandFallbackOrigin());
      }, 150);
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onPointerLeaveWindow);
    window.addEventListener("click", onClickCapture, true);
    window.addEventListener("resize", onResize);

    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      document.removeEventListener("mouseleave", onPointerLeaveWindow);
      window.removeEventListener("click", onClickCapture, true);
      window.removeEventListener("resize", onResize);
    };
  }, [isTouchDevice, reducedMotion]);

  // Clean up timers & DOM styles on unmount
  useEffect(
    () => () => {
      clearTimeout(toastTimerRef.current);
      clearTimeout(waveTimerRef.current);
      document.documentElement.classList.remove("antigravity-active");
      document.documentElement.classList.remove("antigravity-reduced-active");
      engineRef.current?.destroy();
    },
    []
  );

  // If reducedMotion flips to true while active, smoothly switch off active physics
  useEffect(() => {
    if (reducedMotion && engineRef.current) {
      engineRef.current.destroy();
      engineRef.current = null;
      setIsSettling(false);
    }
  }, [reducedMotion]);

  const contextValue = useMemo(
    () => ({
      isActive,
      isSettling,
      reducedMotion,
      isTouchDevice,
      soundEnabled,
      toast,
      showHint,
      announcement,
      activate,
      deactivate,
      toggle,
      toggleSound: () => setSoundEnabled((prev) => !prev),
      dismissHint: () => setShowHint(false),
      notifyFloatableMounted,
    }),
    [
      isActive,
      isSettling,
      reducedMotion,
      isTouchDevice,
      soundEnabled,
      toast,
      showHint,
      announcement,
      activate,
      deactivate,
      toggle,
      notifyFloatableMounted,
    ]
  );

  return (
    <AntiGravityContext.Provider value={contextValue}>
      {children}
      <Shockwave wave={wave} />
      <Sparkles
        ref={sparklesRef}
        active={isActive && !reducedMotion}
        isSettling={isSettling}
        reducedMotion={reducedMotion}
      />
    </AntiGravityContext.Provider>
  );
}
