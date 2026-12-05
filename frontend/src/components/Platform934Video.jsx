import { motion } from "framer-motion";
import { Volume2, VolumeX, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const FADE_OUT_MS = 520;

/**
 * Full-screen Hogwarts Express / Platform 9¾ video overlay triggered on demand when
 * either Platform 9¾ button is clicked. Plays to completion, fades out cleanly, and
 * resets so clicking the button again replays it from the beginning.
 */
export default function Platform934Video({ active, onClose }) {
  const videoRef = useRef(null);
  const closingRef = useRef(false);
  const timerRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const [exiting, setExiting] = useState(false);
  const [muted, setMuted] = useState(false);
  const [needsGestureForSound, setNeedsGestureForSound] = useState(false);
  const [progress, setProgress] = useState(0);

  const closeOverlay = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
    }
    setProgress(100);
    setExiting(true);
    timerRef.current = setTimeout(() => {
      onCloseRef.current?.();
    }, FADE_OUT_MS);
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    closingRef.current = false;
    setExiting(false);
    setProgress(0);

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const vid = videoRef.current;
    if (vid) {
      vid.currentTime = 0;
      vid.muted = false;
      setMuted(false);
      setNeedsGestureForSound(false);
      const playPromise = vid.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          vid.muted = true;
          setMuted(true);
          setNeedsGestureForSound(true);
          vid.play().catch(closeOverlay);
        });
      }
    }

    const onKeyDown = (e) => {
      if (e.key === "Escape") closeOverlay();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearTimeout(timerRef.current);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [active, closeOverlay]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = muted;
    }
  }, [muted]);

  useEffect(() => {
    if (!active || !needsGestureForSound) return undefined;

    const unlockSound = (e) => {
      if (e.target?.closest?.("[data-sound-toggle='true']")) return;
      if (videoRef.current) videoRef.current.muted = false;
      setMuted(false);
      setNeedsGestureForSound(false);
    };

    window.addEventListener("pointerdown", unlockSound, { once: true });
    return () => window.removeEventListener("pointerdown", unlockSound);
  }, [active, needsGestureForSound]);

  if (!active) return null;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Platform 9 3/4 Express Video"
      initial={{ opacity: 0 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: FADE_OUT_MS / 1000, ease: [0.25, 0.1, 0.25, 1] }}
      className="fixed inset-0 z-[115] overflow-hidden bg-black select-none"
    >
      <motion.video
        ref={videoRef}
        src="/platform-9-3-4.mp4"
        autoPlay
        muted={muted}
        playsInline
        preload="metadata"
        initial={{ scale: 1.03 }}
        animate={{ scale: exiting ? 1.06 : 1 }}
        transition={{ duration: FADE_OUT_MS / 1000, ease: "easeOut" }}
        onTimeUpdate={(e) => {
          const v = e.currentTarget;
          if (v.duration > 0) {
            setProgress(Math.min(100, (v.currentTime / v.duration) * 100));
          }
        }}
        onEnded={closeOverlay}
        onError={closeOverlay}
        className="h-full w-full object-cover"
      />

      {/* Bottom progress hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 h-[2px] bg-amber-950/50"
      >
        <div
          style={{ width: `${progress}%` }}
          className="h-full bg-gradient-to-r from-red-600 via-amber-400 to-yellow-200 transition-[width] duration-150"
        />
      </div>

      {/* Sound toggle */}
      <button
        type="button"
        data-sound-toggle="true"
        onClick={() => {
          const nextMuted = !muted;
          if (videoRef.current) videoRef.current.muted = nextMuted;
          setMuted(nextMuted);
          setNeedsGestureForSound(false);
        }}
        aria-label={muted ? "Unmute Platform 9 3/4 video" : "Mute Platform 9 3/4 video"}
        aria-pressed={!muted}
        className="absolute bottom-6 left-6 z-30 inline-flex cursor-pointer items-center gap-2 rounded-full border border-amber-400/35 bg-black/65 px-3.5 py-2 font-mono text-xs text-amber-200/90 backdrop-blur-md transition hover:border-amber-300"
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

      {/* Close button */}
      <button
        type="button"
        onClick={closeOverlay}
        aria-label="Close Platform 9 3/4 video"
        className="absolute top-6 right-6 z-30 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-amber-400/40 bg-black/65 px-3.5 py-2 font-mono text-xs font-medium tracking-wider text-amber-200 backdrop-blur-md transition hover:border-amber-300 hover:bg-black/85"
      >
        <X className="h-3.5 w-3.5" />
        <span>Close</span>
      </button>
    </motion.div>
  );
}
