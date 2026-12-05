import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { PROFILE } from "../assets/fallbackData";

// Pause right at the climax of the wand swirl (7.05s) so the city at 8s never appears
// during the slow fade-out reveal.
const REVEAL_AT_SECONDS = 7.05;
const SLOW_FADE_MS = 2200;
const SKIP_FADE_MS = 450;

/**
 * Clean full-screen video intro playing `/intro-phoenix.mp4` through the card ignition,
 * Phoenix rise, and wand swirl, then pausing on the peak swirl and slowly fading out
 * to reveal the live portfolio website.
 */
export default function VideoIntro({ active, reducedMotion, onRevealStart, onComplete }) {
  const videoRef = useRef(null);
  const completedRef = useRef(false);
  const finishTimerRef = useRef(null);

  const [muted, setMuted] = useState(false);
  const [needsGestureForSound, setNeedsGestureForSound] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [exitDurationSec, setExitDurationSec] = useState(SLOW_FADE_MS / 1000);
  const [progress, setProgress] = useState(0);

  const finishIntro = useCallback(
    (immediate = false) => {
      if (completedRef.current) {
        // Allow Skip click to speed up an in-progress slow fade
        if (immediate) {
          clearTimeout(finishTimerRef.current);
          setExitDurationSec(SKIP_FADE_MS / 1000);
          finishTimerRef.current = setTimeout(() => onComplete?.(), SKIP_FADE_MS);
        }
        return;
      }

      completedRef.current = true;
      // Freeze video on the swirling Phoenix frame so it never advances into the 8s city scene
      if (videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
      }

      const fadeMs = reducedMotion ? 250 : immediate ? SKIP_FADE_MS : SLOW_FADE_MS;
      setExitDurationSec(fadeMs / 1000);
      setProgress(100);
      setExiting(true);
      onRevealStart?.({ immediate });

      finishTimerRef.current = setTimeout(() => {
        onComplete?.();
      }, fadeMs);
    },
    [onComplete, onRevealStart, reducedMotion]
  );

  useEffect(() => {
    if (!active) return undefined;
    completedRef.current = false;
    setExiting(false);
    setExitDurationSec(SLOW_FADE_MS / 1000);
    setProgress(0);

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    if (reducedMotion) {
      const timer = setTimeout(() => finishIntro(true), 900);
      return () => {
        clearTimeout(timer);
        clearTimeout(finishTimerRef.current);
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
      };
    }

    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = 0;
      vid.muted = false;
      setMuted(false);
      setNeedsGestureForSound(false);
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Browser blocked unmuted autoplay on initial load: play muted and unlock audio on first gesture
          vid.muted = true;
          setMuted(true);
          setNeedsGestureForSound(true);
          vid.play().catch(() => finishIntro(true));
        });
      }
    }

    let rafId;
    const watchFrame = () => {
      const v = videoRef.current;
      if (v && !completedRef.current) {
        const target =
          v.duration && v.duration < REVEAL_AT_SECONDS
            ? Math.max(1, v.duration - 0.5)
            : REVEAL_AT_SECONDS;

        setProgress(Math.min(100, (v.currentTime / target) * 100));

        if (v.currentTime >= target) {
          finishIntro(false);
          return;
        }
      }
      if (!completedRef.current) {
        rafId = requestAnimationFrame(watchFrame);
      }
    };
    rafId = requestAnimationFrame(watchFrame);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(finishTimerRef.current);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [active, reducedMotion, finishIntro]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted;
    }
  }, [muted]);

  // If browser blocked unmuted autoplay, automatically unmute on first user click/tap/keypress
  useEffect(() => {
    if (!active || !needsGestureForSound) return undefined;

    const unlockSound = (e) => {
      if (e.target?.closest?.("[data-sound-toggle='true']")) return;
      if (videoRef.current) {
        videoRef.current.muted = false;
      }
      setMuted(false);
      setNeedsGestureForSound(false);
    };

    window.addEventListener("pointerdown", unlockSound, { once: true });
    window.addEventListener("keydown", unlockSound, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlockSound);
      window.removeEventListener("keydown", unlockSound);
    };
  }, [active, needsGestureForSound]);

  if (!active) return null;

  if (reducedMotion) {
    return (
      <AnimatePresence>
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Portfolio Introduction"
          initial={{ opacity: 1 }}
          animate={{ opacity: exiting ? 0 : 1 }}
          transition={{ duration: 0.45 }}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-[#06040d] text-amber-200"
        >
          <span className="sr-only" aria-live="polite">
            Loading portfolio
          </span>
          <div className="text-center">
            <p className="font-display text-2xl font-bold tracking-[0.18em] uppercase text-amber-200">
              {PROFILE.name}
            </p>
            <p className="mt-2 font-mono text-xs text-amber-300/80">Entering Portfolio...</p>
          </div>
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Video Introduction"
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: exitDurationSec, ease: [0.25, 0.1, 0.25, 1] }}
      className="fixed inset-0 z-[110] flex items-center justify-center overflow-hidden bg-[#05040a] select-none"
    >
      <span className="sr-only" aria-live="polite">
        Loading portfolio
      </span>

      {/* Subtle sharpening filter for crisp playback */}
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <filter id="uhd-sharpen">
            <feConvolveMatrix
              order="3"
              kernelMatrix="0 -0.35 0 -0.35 2.4 -0.35 0 -0.35 0"
              preserveAlpha="true"
            />
          </filter>
        </defs>
      </svg>

      {/* Ambient warm glow behind the stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[75vh] w-[75vw] rounded-full bg-radial from-amber-600/20 via-red-900/10 to-transparent blur-[90px]"
      />

      {/* Video stage gently zooming and dissolving over exitDurationSec */}
      <motion.div
        animate={{
          scale: exiting ? 1.12 : 1,
          filter: exiting ? "brightness(1.25) blur(4px)" : "brightness(1) blur(0px)",
        }}
        transition={{ duration: exitDurationSec, ease: [0.25, 0.1, 0.25, 1] }}
        style={{
          WebkitMaskImage:
            "radial-gradient(ellipse 88% 86% at 50% 50%, black 66%, transparent 100%)",
          maskImage:
            "radial-gradient(ellipse 88% 86% at 50% 50%, black 66%, transparent 100%)",
        }}
        className="relative flex aspect-video w-[96vw] max-w-[1080px] items-center justify-center overflow-hidden rounded-3xl"
      >
        <video
          ref={videoRef}
          src="/intro-phoenix.mp4"
          autoPlay
          muted={muted}
          playsInline
          preload="auto"
          onEnded={() => finishIntro(false)}
          onError={() => finishIntro(true)}
          style={{
            filter: "url(#uhd-sharpen) contrast(1.08) saturate(1.14) brightness(1.03)",
            transform: "scale(1.03)",
          }}
          className="h-full w-full object-cover"
        />
      </motion.div>

      {/* Slow golden-cyan starlight veil lifting as the real website appears */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={
          exiting
            ? { opacity: [0, 0.65, 0], scale: [0.7, 1.35, 1.7] }
            : { opacity: 0, scale: 0.7 }
        }
        transition={{ duration: exitDurationSec, ease: "easeInOut" }}
        className="pointer-events-none fixed inset-0 z-20 bg-radial from-amber-200/75 via-cyan-300/25 to-transparent"
      />

      {/* Bottom progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-[2px] bg-amber-950/50"
      >
        <div
          style={{ width: `${progress}%` }}
          className="h-full bg-gradient-to-r from-amber-500 via-yellow-300 to-cyan-400 transition-[width] duration-100"
        />
      </div>

      {/* Sound toggle */}
      <button
        type="button"
        data-sound-toggle="true"
        onClick={() => {
          const nextMuted = !muted;
          if (videoRef.current) {
            videoRef.current.muted = nextMuted;
            if (!nextMuted && videoRef.current.paused && !completedRef.current) {
              videoRef.current.play().catch(() => {});
            }
          }
          setMuted(nextMuted);
          setNeedsGestureForSound(false);
        }}
        aria-label={muted ? "Unmute intro video" : "Mute intro video"}
        aria-pressed={!muted}
        className="absolute bottom-6 left-6 z-30 inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-400/35 bg-black/60 px-3.5 py-2 font-mono text-xs text-amber-200/90 backdrop-blur-md transition hover:border-amber-300"
      >
        {muted ? (
          <VolumeX className="h-3.5 w-3.5" />
        ) : (
          <Volume2 className="h-3.5 w-3.5 text-amber-300" />
        )}
        <span className="hidden sm:inline">
          {needsGestureForSound ? "Tap for Sound" : muted ? "Sound Off" : "Sound On"}
        </span>
      </button>

      {/* Skip intro button */}
      <button
        type="button"
        onClick={() => finishIntro(true)}
        className="absolute right-6 bottom-6 z-30 cursor-pointer rounded-full border border-amber-400/40 bg-black/65 px-4 py-2 font-mono text-xs font-medium tracking-wider text-amber-200 backdrop-blur-md transition hover:border-amber-300 hover:bg-black/85"
      >
        Skip intro &rarr;
      </button>
    </motion.div>
  );
}
