import { motion, useMotionValue, useSpring } from "framer-motion";
import { useRef } from "react";

/**
 * Reusable magnetic button / anchor that subtly pulls toward the pointer on hover.
 */
export default function MagneticButton({
  as = "button",
  href,
  onClick,
  download,
  target,
  rel,
  type = "button",
  disabled = false,
  className = "",
  children,
  ariaLabel,
}) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 18 });
  const springY = useSpring(y, { stiffness: 260, damping: 18 });

  const handleMouseMove = (e) => {
    if (!ref.current || window.innerWidth < 768) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * 0.25);
    y.set(dy * 0.25);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  const MotionTag = as === "a" ? motion.a : motion.button;

  return (
    <MotionTag
      ref={ref}
      href={as === "a" ? href : undefined}
      download={as === "a" ? download : undefined}
      target={as === "a" ? target : undefined}
      rel={as === "a" ? rel : undefined}
      type={as === "button" ? type : undefined}
      disabled={as === "button" ? disabled : undefined}
      onClick={onClick}
      aria-label={ariaLabel}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.97 }}
      className={className}
    >
      {children}
    </MotionTag>
  );
}
