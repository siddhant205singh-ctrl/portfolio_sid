import { AnimatePresence, motion } from "framer-motion";
import { FlaskConical, ShieldCheck, Sparkles, Wand2 } from "lucide-react";
import { useId, useState } from "react";
import { TECH_MARQUEE } from "../assets/fallbackData";
import SectionHeading from "../components/SectionHeading";

const DISCIPLINE_THEMES = {
  charms: {
    title: "Charms",
    subtitle: "Frontend Craft",
    icon: Sparkles,
    liquid: "#d97706",
    liquidTop: "#fde68a",
    badge: "border-amber-700/35 bg-amber-500/15 text-[#7c3f06] dark:border-amber-400/35 dark:text-amber-200",
    glow: "hover:border-amber-500/60 hover:shadow-[0_0_32px_rgba(217,119,6,0.2)]",
  },
  transfiguration: {
    title: "Transfiguration",
    subtitle: "Data & ML",
    icon: Wand2,
    liquid: "#2563eb",
    liquidTop: "#93c5fd",
    badge: "border-blue-700/35 bg-blue-500/10 text-blue-900 dark:border-blue-400/35 dark:text-blue-200",
    glow: "hover:border-blue-500/60 hover:shadow-[0_0_32px_rgba(37,99,235,0.2)]",
  },
  defence: {
    title: "Defence Against the Dark Arts",
    subtitle: "Security & Testing",
    icon: ShieldCheck,
    liquid: "#b91c1c",
    liquidTop: "#fca5a5",
    badge: "border-red-700/35 bg-red-500/10 text-red-900 dark:border-red-400/35 dark:text-red-200",
    glow: "hover:border-red-500/60 hover:shadow-[0_0_32px_rgba(185,28,28,0.2)]",
  },
  potions: {
    title: "Potions",
    subtitle: "Backend & Core CS",
    icon: FlaskConical,
    liquid: "#059669",
    liquidTop: "#6ee7b7",
    badge: "border-emerald-700/35 bg-emerald-500/10 text-emerald-900 dark:border-emerald-400/35 dark:text-emerald-200",
    glow: "hover:border-emerald-500/60 hover:shadow-[0_0_32px_rgba(5,150,105,0.2)]",
  },
};

function getDisciplineStyle(group) {
  const key = (group.accent || group.category || "").toLowerCase();
  if (key.includes("charm") || key.includes("cyan")) return DISCIPLINE_THEMES.charms;
  if (key.includes("transfig") || key.includes("violet")) return DISCIPLINE_THEMES.transfiguration;
  if (key.includes("defence") || key.includes("defense") || key.includes("blue")) {
    return DISCIPLINE_THEMES.defence;
  }
  return DISCIPLINE_THEMES.potions;
}

/**
 * Interactive SVG Potion Bottle that fills with animated liquid to the skill's proficiency level
 * on hover/focus/tap and displays an "Ingredients" tooltip of the tools used.
 */
function PotionBottle({ item, palette, index, reducedMotion }) {
  const [active, setActive] = useState(false);
  const clipId = useId();

  // Resting liquid at 26%, fills smoothly up to exact proficiency level on hover/tap
  const targetHeight = active ? item.level : 26;
  const liquidY = 92 - (targetHeight / 100) * 58;
  const ingredients =
    Array.isArray(item.ingredients) && item.ingredients.length > 0
      ? item.ingredients
      : [item.tag || "Core Tooling", "Production Ready"];

  return (
    <div
      className="relative flex flex-col items-center"
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
    >
      <button
        type="button"
        onClick={() => setActive((prev) => !prev)}
        onFocus={() => setActive(true)}
        onBlur={() => setActive(false)}
        aria-expanded={active}
        aria-label={`${item.name}: ${item.level}% proficiency. Ingredients: ${ingredients.join(", ")}`}
        className="group flex w-full flex-col items-center rounded-2xl border border-amber-800/20 bg-amber-900/5 p-3 text-center transition hover:border-amber-600/50 dark:border-amber-400/15 dark:bg-[#090812]/55 dark:hover:border-amber-400/50"
      >
        <div className="relative h-24 w-20">
          <svg viewBox="0 0 80 100" className="h-full w-full overflow-visible" aria-hidden="true">
            <defs>
              <clipPath id={clipId}>
                {index % 2 === 0 ? (
                  /* Round alchemy flask body */
                  <path d="M33 22 L47 22 L47 36 C61 42 66 56 66 68 C66 84 54 93 40 93 C26 93 14 84 14 68 C14 56 19 42 33 36 Z" />
                ) : (
                  /* Erlenmeyer potion flask body */
                  <path d="M33 22 L47 22 L47 38 L66 78 C68 85 63 93 55 93 L25 93 C17 93 12 85 14 78 L33 38 Z" />
                )}
              </clipPath>
            </defs>

            {/* Cork stopper */}
            <rect x="34" y="8" width="12" height="10" rx="2" fill="#9a6b3b" />
            <rect x="30" y="18" width="20" height="4" rx="2" fill="#d4af37" />

            {/* Animated filling liquid inside flask */}
            <g clipPath={`url(#${clipId})`}>
              <motion.rect
                x="10"
                width="60"
                height="75"
                fill={palette.liquid}
                fillOpacity="0.82"
                initial={false}
                animate={{ y: reducedMotion ? 92 - (item.level / 100) * 58 : liquidY }}
                transition={{ type: "spring", stiffness: 120, damping: 16 }}
              />
              <motion.ellipse
                cx="40"
                rx="26"
                ry="4"
                fill={palette.liquidTop}
                fillOpacity="0.85"
                initial={false}
                animate={{ cy: reducedMotion ? 92 - (item.level / 100) * 58 : liquidY }}
                transition={{ type: "spring", stiffness: 120, damping: 16 }}
              />
              {active && !reducedMotion && (
                <>
                  <motion.circle
                    cx="34"
                    r="2.2"
                    fill="#ffffff"
                    fillOpacity="0.7"
                    animate={{ cy: [85, liquidY + 4], opacity: [0.8, 0] }}
                    transition={{ duration: 1.1, repeat: Infinity }}
                  />
                  <motion.circle
                    cx="46"
                    r="1.8"
                    fill="#ffffff"
                    fillOpacity="0.7"
                    animate={{ cy: [88, liquidY + 6], opacity: [0.8, 0] }}
                    transition={{ duration: 1.4, delay: 0.3, repeat: Infinity }}
                  />
                </>
              )}
            </g>

            {/* Glass flask outline */}
            {index % 2 === 0 ? (
              <path
                d="M33 22 L47 22 L47 36 C61 42 66 56 66 68 C66 84 54 93 40 93 C26 93 14 84 14 68 C14 56 19 42 33 36 Z"
                fill="none"
                stroke="#d4af37"
                strokeWidth="2.2"
              />
            ) : (
              <path
                d="M33 22 L47 22 L47 38 L66 78 C68 85 63 93 55 93 L25 93 C17 93 12 85 14 78 L33 38 Z"
                fill="none"
                stroke="#d4af37"
                strokeWidth="2.2"
              />
            )}
          </svg>

          <span className="absolute right-0 bottom-0 rounded-full border border-amber-500/40 bg-[#090812]/85 px-1.5 py-0.5 font-mono text-[10px] font-bold text-amber-200">
            {item.level}%
          </span>
        </div>

        <span className="mt-2 font-display text-xs font-bold leading-tight text-[#1f140a] sm:text-sm dark:text-[#f8f1df]">
          {item.name}
        </span>
        <span className="mt-0.5 font-mono text-[10px] text-[#4a341e] dark:text-[#d4c8ae]">
          {active ? `${item.level}% Brewed` : "Hover / Tap Potion"}
        </span>
      </button>

      {/* Ingredients Tooltip */}
      <AnimatePresence>
        {active && (
          <motion.div
            role="tooltip"
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none absolute -top-2 z-30 w-52 -translate-y-full rounded-2xl border border-amber-500/50 bg-[#141124]/95 p-3 text-left text-xs text-[#f8f1df] shadow-xl"
          >
            <p className="font-mono text-[10px] font-semibold tracking-wider uppercase text-amber-300">
              Potion Ingredients
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              {ingredients.map((ing) => (
                <span
                  key={ing}
                  className="rounded-md bg-amber-400/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-100"
                >
                  {ing}
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Skills section grouped into Hogwarts spell disciplines (Charms, Transfiguration,
 * Defence Against the Dark Arts, Potions) with interactive liquid-filling potion bottles.
 */
export default function SkillsSection({ skills, reducedMotion }) {
  return (
    <section id="skills" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="02 // Spellbook & Potions"
          title="Arcane Disciplines & Brewed Skills"
          subtitle="Hover or tap any potion bottle to brew it to full mastery and inspect its tool ingredients."
        />
      </div>

      {/* Infinite Tech Runes Marquee */}
      <div className="relative mb-14 overflow-hidden border-y border-amber-800/20 bg-amber-900/5 py-4 dark:border-amber-400/20 dark:bg-[#121022]/50">
        <div className="animate-marquee flex items-center gap-4">
          {[...TECH_MARQUEE, ...TECH_MARQUEE].map((tech, idx) => (
            <span
              key={`${tech}-${idx}`}
              className="glass-panel inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs font-medium text-[#1f140a] dark:text-[#f8f1df]"
            >
              <span className="h-2 w-2 rounded-full bg-gradient-to-r from-amber-400 to-red-600" />
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Four Spell Discipline Cards */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-7 px-4 sm:px-6 lg:grid-cols-2">
        {skills.map((group, groupIdx) => {
          const style = getDisciplineStyle(group);
          const Icon = style.icon;

          return (
            <motion.div
              key={group.category}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: groupIdx * 0.08 }}
              className={`glass-panel rounded-3xl p-6 transition-all duration-300 ${style.glow}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-[11px] font-semibold ${style.badge}`}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{style.subtitle}</span>
                  </span>
                  <h3 className="mt-3 font-display text-xl font-bold text-[#1f140a] dark:text-[#f8f1df]">
                    {group.category}
                  </h3>
                  {group.description && (
                    <p className="mt-1 text-sm text-[#4a341e] dark:text-[#d4c8ae]">
                      {group.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {group.items.map((item, idx) => (
                  <PotionBottle
                    key={item.name}
                    item={item}
                    palette={style}
                    index={idx}
                    reducedMotion={reducedMotion}
                  />
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
