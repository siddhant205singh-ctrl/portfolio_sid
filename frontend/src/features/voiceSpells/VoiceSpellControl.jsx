import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Flame, Mic, MicOff, X } from "lucide-react";
import { VOICE_MESSAGES } from "./voiceSpellConfig";

/**
 * Floating bottom-right Voice Spell microphone button, live aged-parchment transcript
 * bubble ("Heard: lumos..."), graceful fallback error banner, and Incendio ember flash.
 */
export default function VoiceSpellControl({
  supported,
  listening,
  transcript,
  matchedSpell,
  errorState,
  incendioActive,
  reducedMotion,
  onToggle,
  onDismiss,
}) {
  const showBubble = listening || Boolean(transcript) || Boolean(matchedSpell) || Boolean(errorState);

  return (
    <>
      {/* Incendio Phoenix Flame Wave Flash */}
      <AnimatePresence>
        {incendioActive && !reducedMotion && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: [0, 0.72, 0.25, 0], scale: [0.7, 1.15, 1.35] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="pointer-events-none fixed inset-0 z-[85] bg-[radial-gradient(circle_at_50%_65%,rgba(251,146,60,0.45),rgba(220,38,38,0.28)_42%,transparent_75%)]"
          />
        )}
      </AnimatePresence>

      {/* Screen reader live announcement for spoken recognition */}
      <div role="status" aria-live="polite" className="sr-only">
        {matchedSpell
          ? `Spell recognized: ${matchedSpell}`
          : errorState
            ? errorState.message
            : listening
              ? VOICE_MESSAGES.listeningPrompt
              : ""}
      </div>

      {/* Bottom-right Voice Spell Dock */}
      <div className="fixed right-5 bottom-5 z-[89] flex flex-col items-end gap-2.5">
        {/* Parchment Live-Transcript / Error Bubble */}
        <AnimatePresence>
          {showBubble && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.94 }}
              transition={{ duration: 0.2 }}
              className="relative max-w-[300px] rounded-2xl border border-amber-700/50 bg-[#f6e8c7]/95 px-4 py-3 text-left text-[#231307] shadow-[0_12px_32px_rgba(0,0,0,0.35)] backdrop-blur-md"
              style={{
                background:
                  "radial-gradient(circle at 20% 20%, rgba(161, 98, 7, 0.14), transparent 55%), linear-gradient(155deg, #f9edd0 0%, #ecd4a1 100%)",
              }}
            >
              <button
                type="button"
                onClick={onDismiss}
                aria-label="Close voice transcript"
                className="absolute top-2 right-2 cursor-pointer rounded-full p-1 text-[#6e3409]/70 transition hover:bg-amber-900/10 hover:text-[#231307]"
              >
                <X className="h-3 w-3" />
              </button>

              {errorState ? (
                <div className="pr-5">
                  <div className="flex items-center gap-1.5 font-display text-xs font-bold text-[#991b1b]">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>{errorState.message}</span>
                  </div>
                  <p className="mt-1 font-mono text-[10px] leading-relaxed text-[#5c3613]">
                    {errorState.detail}
                  </p>
                </div>
              ) : (
                <div className="pr-5">
                  <div className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-wider uppercase text-[#7c3f06]">
                    {matchedSpell ? (
                      <>
                        <Flame className="h-3 w-3 text-[#b91c1c]" />
                        <span>Spell Cast: {matchedSpell}</span>
                      </>
                    ) : (
                      <>
                        <span className="h-2 w-2 animate-ping rounded-full bg-red-600" />
                        <span>Listening</span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 font-serif text-sm font-semibold italic text-[#231307]">
                    {transcript
                      ? `${VOICE_MESSAGES.heardPrefix} "${transcript}${listening && !matchedSpell ? "..." : ""}"`
                      : VOICE_MESSAGES.listeningPrompt}
                  </p>
                  {listening && !transcript && !matchedSpell && (
                    <p className="mt-1.5 font-mono text-[10px] leading-relaxed text-[#6e3409]/85">
                      {VOICE_MESSAGES.quickHints}
                    </p>
                  )}
                </div>
              )}

              {/* Bottom-right Speech Pointer */}
              <span
                aria-hidden="true"
                className="absolute right-5 -bottom-1.5 h-3 w-3 rotate-45 border-r border-b border-amber-700/50 bg-[#ecd4a1]"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Microphone Trigger Button */}
        <button
          id="voice-spell-btn"
          type="button"
          onClick={onToggle}
          aria-pressed={listening}
          title={
            !supported
              ? "Voice spells unsupported in this browser — type spells or click buttons"
              : listening
                ? "Listening for spell (click to stop)"
                : "Cast spell by voice"
          }
          aria-label={listening ? "Stop voice spell recognition" : "Cast spell by voice"}
          className={`relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-2xl border transition-all duration-300 ${
            listening
              ? "border-red-400/85 bg-gradient-to-br from-[#7f1d1d] via-red-800 to-amber-600 text-amber-100 shadow-[0_0_28px_rgba(220,38,38,0.65)] ring-2 ring-amber-300/65"
              : "border-amber-700/40 bg-[#fbf4e2]/92 text-[#7c3f06] shadow-lg backdrop-blur-md hover:border-amber-500 hover:shadow-[0_0_22px_rgba(251,191,36,0.35)] dark:border-amber-400/35 dark:bg-[#141124]/90 dark:text-amber-200 dark:hover:border-amber-300"
          }`}
        >
          {supported ? (
            <Mic className={`h-5 w-5 ${listening ? "animate-pulse" : ""}`} />
          ) : (
            <MicOff className="h-5 w-5 opacity-75" />
          )}
        </button>
      </div>
    </>
  );
}
