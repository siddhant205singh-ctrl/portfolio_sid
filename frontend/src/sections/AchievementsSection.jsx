import { motion, useInView } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Award, Shield } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ACHIEVEMENTS, HOUSE_HOURGLASSES } from "../assets/fallbackData";
import SectionHeading from "../components/SectionHeading";

gsap.registerPlugin(ScrollTrigger);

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
 * Achievements section combining House-Point Hourglass counters and collectible badges.
 */
export default function AchievementsSection({ reducedMotion }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !trackRef.current) return undefined;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const track = trackRef.current;
      const getScrollAmount = () => -(track.scrollWidth - window.innerWidth + 160);
      if (getScrollAmount() >= 0) return undefined;

      const tween = gsap.to(track, {
        x: getScrollAmount,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 8%",
          end: () => `+=${Math.abs(getScrollAmount())}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      return () => tween.kill();
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section id="achievements" ref={sectionRef} className="relative overflow-hidden py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="05 // House Cup & Badges"
          title="House-Point Hourglasses & Honors"
          subtitle="Real engineering metrics filling the Great Hall hourglasses alongside collectible badges."
        />

        {/* House-Point Hourglasses */}
        <div className="mb-12 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
          {HOUSE_HOURGLASSES.map((house) => (
            <HourglassCounter key={house.house} house={house} reducedMotion={reducedMotion} />
          ))}
        </div>
      </div>

      {/* Collectible Badges Track */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:max-w-none lg:px-12">
        <div
          ref={trackRef}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:flex lg:w-max lg:flex-row lg:gap-7"
        >
          {ACHIEVEMENTS.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className={`glass-panel group relative flex flex-col justify-between overflow-hidden rounded-3xl border bg-gradient-to-br p-7 lg:w-[370px] lg:shrink-0 ${item.accent}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-wider text-[#7c3f06] dark:text-amber-300">
                    {item.badge}
                  </span>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-500/45 bg-amber-500/15 text-amber-700 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6 dark:text-amber-300">
                    <Shield className="h-5 w-5" />
                  </div>
                </div>

                <h3 className="mt-5 font-display text-2xl font-bold text-[#1f140a] dark:text-[#f8f1df]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#4a341e] dark:text-[#d4c8ae]">
                  {item.description}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-amber-800/20 pt-4 dark:border-amber-400/15">
                <span className="font-mono text-xs font-semibold uppercase tracking-wide text-[#851d1d] dark:text-amber-300">
                  {item.metric}
                </span>
                <Award className="h-4 w-4 text-amber-700 dark:text-amber-400" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
