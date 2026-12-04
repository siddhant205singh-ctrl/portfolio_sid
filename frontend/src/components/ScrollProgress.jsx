import { motion, useScroll, useSpring } from "framer-motion";

/**
 * Fixed top golden spell-progress indicator bar.
 */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="fixed top-0 right-0 left-0 z-[70] h-[3px] bg-gradient-to-r from-amber-200 via-amber-400 to-red-600"
    />
  );
}
