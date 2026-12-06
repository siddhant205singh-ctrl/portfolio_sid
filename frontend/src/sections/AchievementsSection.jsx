import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { HOUSE_HOURGLASSES } from "../assets/fallbackData";
import SectionHeading from "../components/SectionHeading";

function HourglassCounter({ house, reducedMotion }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    if (reducedMotion) {
      setCount(house.points);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const duration = 1150;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(eased * house.points));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, house.points, reducedMotion]);

  return (
    <div
      ref={ref}
      data-floatable="true"
      className={`glass-panel flex flex-col items-center rounded-3xl border p-5 text-center shadow-lg ${house.borderColor} ${house.glowColor}`}
    >
      <span className="font-display text-sm font-bold tracking-wider uppercase text-[#1f140a] dark:text-[#f8f1df]">
        {house.house}
      </span>

      {/* Hourglass Chamber SVG + Animated Gem Pile */}
      <div className="relative my-4 flex h-36 w-20 flex-col items-center justify-between">
        {/* Top Wood/Gold Cap */}
        <div className="h-2 w-16 rounded-full bg-gradient-to-r from-amber-700 via-amber-400 to-amber-700" />

        {/* Upper Bulb */}
        <div className="relative h-14 w-14 overflow-hidden rounded-t-full rounded-b-[40%] border border-amber-500/40 bg-amber-950/10 dark:bg-black/35">
          <motion.div
            initial={{ height: "45%" }}
            whileInView={{ height: "18%" }}
            viewport={{ once: true }}
            transition={{ duration: reducedMotion ? 0 : 1.1, ease: "easeOut" }}
            className={`absolute inset-x-0 bottom-0 bg-gradient-to-t ${house.gemColor} opacity-55`}
          />
        </div>

        {/* Falling Gem Stream */}
        {!reducedMotion && (
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity }}
            className={`h-3 w-0.5 bg-gradient-to-b ${house.gemColor}`}
          />
        )}

        {/* Lower Bulb Filling With House Gems */}
        <div className="relative h-14 w-14 overflow-hidden rounded-t-[40%] rounded-b-full border border-amber-500/40 bg-amber-950/10 dark:bg-black/35">
          <motion.div
            initial={{ height: "8%" }}
            whileInView={{ height: `${house.fillPercent}%` }}
            viewport={{ once: true }}
            transition={{ duration: reducedMotion ? 0 : 1.2, ease: "easeOut" }}
            className={`absolute inset-x-0 bottom-0 bg-gradient-to-t ${house.gemColor}`}
          />
        </div>

        {/* Bottom Wood/Gold Base */}
        <div className="h-2 w-16 rounded-full bg-gradient-to-r from-amber-700 via-amber-400 to-amber-700" />
      </div>

      <div className="font-display text-2xl font-bold tabular-nums gradient-text">
        {count}
        {house.suffix}
      </div>
      <span className="mt-1 font-mono text-[11px] text-[#4a341e] dark:text-[#d4c8ae]">
        {house.label}
      </span>
    </div>
  );
}

/**
 * Achievements section combining House-Point Hourglass counters.
 */
export default function AchievementsSection({ reducedMotion }) {
  return (
    <section id="achievements" className="relative overflow-hidden py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="05 // House Cup & Badges"
          title="House-Point Hourglasses & Honors"
          subtitle="Real engineering metrics filling the Great Hall hourglasses alongside collectible badges."
        />

        {/* House-Point Hourglasses */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
          {HOUSE_HOURGLASSES.map((house) => (
            <HourglassCounter key={house.house} house={house} reducedMotion={reducedMotion} />
          ))}
        </div>
      </div>
    </section>
  );
}
