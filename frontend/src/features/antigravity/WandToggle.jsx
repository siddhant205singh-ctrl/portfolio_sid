import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { COPY } from "./config";
import { useAntiGravity } from "./useAntiGravity";

/**
 * Original minimal geometric wand icon SVG (no copyrighted logos or external assets).
 */
function OriginalWandIcon({ active }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path
        d="M4 20 L16 8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M15.5 8.5 L18.5 5.5"
        stroke={active ? "#f5d0fe" : "#fde68a"}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="19" cy="5" r="1.6" fill={active ? "#d8b4fe" : "#fbbf24"} />
      <path
        d="M12 3.5 L12.5 5 M20.5 11.5 L19 11 M16 2.5 L16.2 3.8 M21 8 L19.8 8.2"
        stroke={active ? "#e9d5ff" : "#fde68a"}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Bottom-left floating Wand button with tooltip, violet-gold active aura,
 * permanent "Settle everything" escape button, optional lift/thud sound toggle,
 * 20s discoverability hint, status toast, and aria-live announcements.
 */
export default function WandToggle() {
  const {
    isActive,
    soundEnabled,
    toast,
    showHint,
    announcement,
    toggle,
    deactivate,
    toggleSound,
    dismissHint,
  } = useAntiGravity();

  const handleToggleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggle({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };

  const handleSettleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    deactivate({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
  };

  return (
    <>
      {/* Screen reader status announcer */}
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>

      {/* Mode activation / deactivation toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none fixed bottom-20 left-5 z-[89] flex items-center gap-2.5 rounded-2xl border border-amber-400/55 bg-[#141124]/92 px-4 py-2.5 text-xs font-semibold text-amber-100 shadow-[0_8px_30px_rgba(168,85,247,0.3)] backdrop-blur-md"
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                toast.tone === "gold"
                  ? "animate-pulse bg-amber-300 shadow-[0_0_8px_#fbbf24]"
                  : "bg-violet-300"
              }`}
            />
            <span className="font-display tracking-wide">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-left controls dock */}
      <div className="fixed bottom-5 left-5 z-[89] flex flex-col items-start gap-2.5">
        {/* One-time 20s discoverability hint */}
        <AnimatePresence>
          {showHint && !isActive && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-2 rounded-full border border-amber-400/45 bg-[#141124]/90 px-3.5 py-1.5 font-mono text-[11px] text-amber-200 shadow-lg backdrop-blur-md"
            >
              <span>{COPY.hintText}</span>
              <button
                type="button"
                onClick={dismissHint}
                aria-label="Dismiss spell hint"
                className="rounded-full p-0.5 text-amber-300/80 transition hover:bg-amber-400/20 hover:text-amber-100"
              >
                <X className="h-3 w-3" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="antigravity-wand-btn"
            type="button"
            onClick={handleToggleClick}
            title={COPY.wandTooltip}
            aria-pressed={isActive}
            aria-label={`${COPY.wandTooltip} — toggle anti-gravity mode`}
            className={`relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border transition-all duration-300 ${
              isActive
                ? "border-violet-300/80 bg-gradient-to-br from-violet-700/90 via-[#2a1746] to-amber-600/85 text-amber-100 shadow-[0_0_28px_rgba(168,85,247,0.6),0_0_16px_rgba(251,191,36,0.45)] ring-2 ring-amber-300/60"
                : "border-amber-700/40 bg-[#fbf4e2]/92 text-[#7c3f06] shadow-lg backdrop-blur-md hover:border-amber-500 hover:shadow-[0_0_22px_rgba(251,191,36,0.35)] dark:border-amber-400/35 dark:bg-[#141124]/90 dark:text-amber-200 dark:hover:border-amber-300"
            }`}
          >
            <OriginalWandIcon active={isActive} />
          </button>

          <AnimatePresence>
            {isActive && (
              <motion.div
                initial={{ opacity: 0, x: -10, scale: 0.94 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -8, scale: 0.94 }}
                transition={{ duration: 0.22 }}
                className="flex items-center gap-2"
              >
                <button
                  id="antigravity-settle-btn"
                  type="button"
                  onClick={handleSettleClick}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-2xl border border-amber-300/70 bg-gradient-to-r from-[#1f1235]/95 to-[#2d1a0b]/95 px-4 font-display text-xs font-bold tracking-wide text-amber-100 shadow-[0_0_24px_rgba(251,191,36,0.35)] backdrop-blur-md transition hover:border-amber-200 hover:brightness-110"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-amber-300" />
                  <span>{COPY.settleLabel}</span>
                </button>

                <button
                  id="antigravity-sound-btn"
                  type="button"
                  onClick={toggleSound}
                  aria-pressed={soundEnabled}
                  aria-label={soundEnabled ? "Mute levitation sounds" : "Enable levitation sounds"}
                  title={soundEnabled ? "Levitation sound: On" : "Levitation sound: Off"}
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl border border-amber-400/35 bg-[#141124]/90 text-amber-200 shadow-lg backdrop-blur-md transition hover:border-amber-300"
                >
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-amber-300" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-amber-200/70" />
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
