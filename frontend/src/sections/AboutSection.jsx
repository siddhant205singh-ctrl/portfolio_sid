import { motion, useInView } from "framer-motion";
import { BookOpen, Code2, ScrollText, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PROFILE } from "../assets/fallbackData";
import SectionHeading from "../components/SectionHeading";
import Floatable from "../features/antigravity/Floatable";

function AnimatedCounter({ value, suffix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    let frame;
    const start = performance.now();
    const duration = 1100;

    const update = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        frame = requestAnimationFrame(update);
      }
    };

    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

const ABOUT_PARAGRAPH =
  "I am Siddhant Singh, a second-year B.Tech CSIT student at KIET Group of Institutions, Ghaziabad. Like an alchemist turning raw parchment into enchanted artifacts, I transform ideas into production web apps—from predictive hospital queues and Hindi/Hinglish AI ledgers to real-time quick-commerce platforms—backed by Java DSA.";

/**
 * About section styled as a Hogwarts chronicle dossier with word-by-word reveal
 * and animated stat counters.
 */
export default function AboutSection({ reducedMotion }) {
  const words = ABOUT_PARAGRAPH.split(" ");

  return (
    <section id="about" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="01 // Wizard's Chronicle"
          title="Crafting Digital Magic With Engineering Rigor"
          subtitle="Blending full-stack MERN alchemy, applied AI workflows, and disciplined computer science fundamentals."
        />

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { clipPath: "inset(14% 0% 14% 0% round 24px)", opacity: 0.3 }
            }
            whileInView={{ clipPath: "inset(0% 0% 0% 0% round 24px)", opacity: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <Floatable className="glass-panel relative overflow-hidden rounded-3xl p-7 shadow-xl">
              <div
                aria-hidden="true"
                className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-gradient-to-br from-amber-500/25 to-red-700/25 blur-2xl"
              />
              <div className="relative space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-red-800 font-display text-2xl font-bold text-amber-50 shadow-lg">
                    {PROFILE.monogram}
                  </div>
                  <span className="rounded-full border border-emerald-600/35 bg-emerald-500/10 px-3 py-1 font-mono text-xs text-emerald-700 dark:border-emerald-400/30 dark:text-emerald-300">
                    Open to Quests &amp; Internships
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-2xl font-bold text-[#26190d] dark:text-[#f6eed9]">
                    {PROFILE.name}
                  </h3>
                  <p className="mt-1 text-sm text-[#5c442c] dark:text-[#c2b59b]">
                    {PROFILE.college}
                  </p>
                </div>

                <div className="space-y-2.5 rounded-2xl border border-amber-800/20 bg-amber-950/5 p-4 font-mono text-xs dark:border-amber-400/20 dark:bg-[#090812]/70">
                  <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>house.specialty = [&quot;MERN&quot;, &quot;Java DSA&quot;, &quot;AI/ML&quot;]</span>
                  </div>
                  <div className="flex items-center gap-2 text-red-800 dark:text-red-400">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>academy = &quot;KIET Ghaziabad (CSIT)&quot;</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                    <Code2 className="h-3.5 w-3.5" />
                    <span>wand.core = &quot;Real-Time + Applied LLMs&quot;</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#5c442c] dark:text-[#c2b59b]">
                    <ScrollText className="h-3.5 w-3.5" />
                    <span>realm = &quot;Ghaziabad, India&quot;</span>
                  </div>
                </div>
              </div>
            </Floatable>
          </motion.div>

          <div className="lg:col-span-7">
            <p className="text-lg leading-relaxed text-[#382716] sm:text-xl dark:text-[#ede2c8]">
              {words.map((word, idx) => (
                <motion.span
                  key={`${word}-${idx}`}
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0.15, y: 6 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.35,
                    delay: reducedMotion ? 0 : Math.min(idx * 0.022, 0.9),
                  }}
                  className="mr-1.5 inline-block"
                >
                  {word}
                </motion.span>
              ))}
            </p>

            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {PROFILE.stats.map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  data-floatable="true"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="glass-panel rounded-2xl p-4 text-center"
                >
                  <div className="font-display text-2xl font-bold gradient-text sm:text-3xl">
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="mt-1 text-xs font-medium text-[#5c442c] dark:text-[#c2b59b]">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
