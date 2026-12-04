import { motion } from "framer-motion";
import { useReducedMotion } from "../hooks/useReducedMotion";

/**
 * Platform 9¾ style brick-wall parting & steam transition between routes.
 * Falls back to an instant opacity fade when prefers-reduced-motion is enabled.
 */
export default function PageTransition({ children }) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div>{children}</div>;
  }

  return (
    <div className="relative">
      {/* Parting Platform 9¾ brick pillars on route mount */}
      <motion.div
        aria-hidden="true"
        initial={{ x: "0%" }}
        animate={{ x: "-105%" }}
        exit={{ x: "0%" }}
        transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
        className="pointer-events-none fixed inset-y-0 left-0 z-[80] flex w-1/2 items-center justify-end border-r-2 border-amber-500/40 bg-gradient-to-r from-[#2c100f] to-[#4a1815] pr-4"
      >
        <span className="font-display text-2xl font-bold tracking-widest text-amber-300/80">
          PLATFORM
        </span>
      </motion.div>

      <motion.div
        aria-hidden="true"
        initial={{ x: "0%" }}
        animate={{ x: "105%" }}
        exit={{ x: "0%" }}
        transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
        className="pointer-events-none fixed inset-y-0 right-0 z-[80] flex w-1/2 items-center justify-start border-l-2 border-amber-500/40 bg-gradient-to-l from-[#2c100f] to-[#4a1815] pl-4"
      >
        <span className="font-display text-2xl font-bold tracking-widest text-amber-300/80">
          9&#190;
        </span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -12 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </div>
  );
}
