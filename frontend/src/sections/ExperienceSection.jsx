import { motion, useScroll, useTransform } from "framer-motion";
import { Briefcase, GraduationCap, TrainFront } from "lucide-react";
import { useRef } from "react";
import SectionHeading from "../components/SectionHeading";

/**
 * Experience & Education timeline styled as a Hogwarts Express journey
 * with a scroll-animated steam locomotive riding down the railway track.
 */
export default function ExperienceSection({ experience, reducedMotion }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 75%"],
  });

  const trackScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const trainTop = useTransform(scrollYProgress, [0, 1], ["2%", "92%"]);

  return (
    <section id="experience" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="04 // Hogwarts Express"
          title="Journey Across Platforms & Milestones"
          subtitle="Scroll to ride the Hogwarts Express from academic foundations to full-stack deployments."
        />

        <div ref={containerRef} className="relative pl-12 sm:pl-16">
          {/* Railway Sleepers Track */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-4 w-2 rounded-full border-x border-amber-900/35 bg-[repeating-linear-gradient(to_bottom,transparent,transparent_10px,rgba(146,101,36,0.3)_10px,rgba(146,101,36,0.3)_14px)] sm:left-6"
          />

          {/* Illuminated Golden Rail Progress */}
          <motion.div
            aria-hidden="true"
            style={{
              scaleY: reducedMotion ? 1 : trackScaleY,
              transformOrigin: "top center",
            }}
            className="absolute top-2 bottom-2 left-[18px] w-1 rounded-full bg-gradient-to-b from-amber-300 via-amber-500 to-red-700 sm:left-[26px]"
          />

          {/* Moving Hogwarts Express Steam Locomotive */}
          {!reducedMotion && (
            <motion.div
              aria-hidden="true"
              style={{ top: trainTop }}
              className="absolute left-0 z-20 -translate-y-1/2 sm:left-2"
            >
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border-2 border-amber-400 bg-gradient-to-br from-[#7f1d1d] to-[#3f0c0c] text-amber-200 shadow-[0_0_24px_rgba(220,38,38,0.55)]">
                <TrainFront className="h-5 w-5" />
                <motion.span
                  animate={{ y: [-2, -14], opacity: [0.85, 0], scale: [0.6, 1.4] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: "easeOut" }}
                  className="absolute -top-2 h-3 w-3 rounded-full bg-amber-100/70 blur-[1px]"
                />
              </div>
            </motion.div>
          )}

          <div className="space-y-8">
            {experience.map((item, idx) => {
              const isExp = item.type === "experience";
              const Icon = isExp ? Briefcase : GraduationCap;

              return (
                <motion.div
                  key={`${item.title}-${idx}`}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  className="relative"
                >
                  {/* Station marker dot */}
                  <span className="absolute top-6 -left-10 flex h-6 w-6 items-center justify-center rounded-full border border-amber-400 bg-[#141124] text-amber-300 shadow-[0_0_12px_rgba(212,175,55,0.45)] sm:-left-12">
                    <Icon className="h-3 w-3" />
                  </span>

                  <div data-floatable="true" className="glass-panel rounded-3xl p-6 transition hover:border-amber-500/55">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full border border-amber-700/35 bg-amber-500/10 px-3 py-1 font-mono text-xs font-semibold text-[#7c3f06] dark:border-amber-400/30 dark:text-amber-300">
                        {item.period}
                      </span>
                      {item.location && (
                        <span className="font-mono text-xs font-medium text-[#7f1d1d] dark:text-amber-200/80">
                          Station: {item.location}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 font-display text-xl font-bold text-[#1f140a] dark:text-[#f8f1df]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-[#851d1d] dark:text-amber-400">
                      {item.organization}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#4a341e] dark:text-[#d4c8ae]">
                      {item.description}
                    </p>

                    {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {item.highlights.map((hl) => (
                          <li
                            key={hl}
                            className="rounded-xl border border-amber-800/20 bg-amber-900/5 px-3 py-1 text-xs font-medium text-[#1f140a] dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-100"
                          >
                            {hl}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
