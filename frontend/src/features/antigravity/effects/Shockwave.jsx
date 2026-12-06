import { AnimatePresence, motion } from "framer-motion";
import { COLORS, TIMINGS } from "../config";

/**
 * Renders the 1.2s expanding golden-violet shockwave + soft bloom pulse on activation,
 * and a gentle contracting reverse ripple on deactivation.
 */
export default function Shockwave({ wave }) {
  return (
    <AnimatePresence>
      {wave && (
        <div
          key={wave.id}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[85] overflow-hidden"
        >
          {wave.type === "activate" ? (
            <>
              {/* Soft radial bloom flash */}
              <motion.div
                initial={{ opacity: 0, scale: 0.1 }}
                animate={{ opacity: [0, 0.42, 0], scale: [0.1, 1.35, 2.2] }}
                exit={{ opacity: 0 }}
                transition={{ duration: TIMINGS.shockwaveMs / 1000, ease: [0.18, 0.85, 0.3, 1] }}
                style={{
                  left: wave.x,
                  top: wave.y,
                  background: `radial-gradient(circle, ${COLORS.shimmer}66 0%, ${COLORS.violet}33 42%, transparent 72%)`,
                }}
                className="absolute h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
              />

              {/* Crisp expanding golden shockwave ring */}
              <motion.div
                initial={{ opacity: 0.95, scale: 0.02 }}
                animate={{ opacity: [0.95, 0.65, 0], scale: [0.02, 1.6, 2.6] }}
                exit={{ opacity: 0 }}
                transition={{ duration: TIMINGS.shockwaveMs / 1000, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  left: wave.x,
                  top: wave.y,
                  borderColor: COLORS.gold,
                  boxShadow: `0 0 36px ${COLORS.gold}88, inset 0 0 28px ${COLORS.violet}66`,
                }}
                className="absolute h-[95vmax] w-[95vmax] -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
              />
            </>
          ) : (
            /* Gentle contracting reverse ripple when settling */
            <motion.div
              initial={{ opacity: 0.55, scale: 1.9 }}
              animate={{ opacity: [0.55, 0.7, 0], scale: [1.9, 0.45, 0.04] }}
              exit={{ opacity: 0 }}
              transition={{ duration: TIMINGS.settleDurationMs / 1000, ease: "easeInOut" }}
              style={{
                left: wave.x,
                top: wave.y,
                borderColor: COLORS.shimmer,
                boxShadow: `0 0 28px ${COLORS.gold}66`,
              }}
              className="absolute h-[85vmax] w-[85vmax] -translate-x-1/2 -translate-y-1/2 rounded-full border"
            />
          )}
        </div>
      )}
    </AnimatePresence>
  );
}
