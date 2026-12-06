import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Github, RotateCw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import SectionHeading from "../components/SectionHeading";
import { getGrimoireMeta } from "./grimoireConfig";

const CATEGORIES = ["All", "AI / ML", "Full-Stack", "Real-Time"];

const SEAL_SPARKS = Array.from({ length: 18 }, (_, i) => {
  const angle = (Math.PI * 2 * i) / 18 + (i % 2 === 0 ? 0.14 : -0.12);
  const dist = 38 + (i % 4) * 18;
  return {
    id: i,
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
    size: i % 3 === 0 ? 6 : 4,
    color: i % 3 === 0 ? "#fde68a" : i % 2 === 0 ? "#f59e0b" : "#f87171",
    delay: (i % 4) * 0.02,
  };
});

/**
 * Original SVG gold filigree corner flourish placed in all 4 grimoire corners.
 */
function FiligreeCorner({ className = "" }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none h-7 w-7 text-amber-300/75 ${className}`}
    >
      <path
        d="M3 32 V10 C3 6 6 3 10 3 H32"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M8 22 V11 C8 9 9 8 11 8 H22"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="8" cy="8" r="2.1" fill="currentColor" />
      <path
        d="M12 3 C14 7 18 7 20 3 M3 12 C7 14 7 18 3 20"
        stroke="currentColor"
        strokeOpacity="0.6"
        strokeWidth="1.1"
      />
    </svg>
  );
}

/**
 * Interactive sculpted crimson/emerald/amber wax seal that glows on hover/focus
 * and visibly fractures with an ember crack + radial spark burst when clicked.
 */
function WaxSealButton({
  monogram,
  color,
  hovered,
  cracking,
  reducedMotion,
  onCrack,
  onFocusGlow,
  onBlurGlow,
}) {
  return (
    <button
      type="button"
      onClick={onCrack}
      onFocus={onFocusGlow}
      onBlur={onBlurGlow}
      aria-label="Break wax seal to open grimoire"
      className="group/seal relative flex flex-col items-center rounded-2xl p-1 focus:outline-none"
    >
      <div className="relative flex h-20 w-20 items-center justify-center">
        {/* Radial hover & crack aura */}
        <div
          aria-hidden="true"
          style={{ backgroundColor: color }}
          className={`pointer-events-none absolute -inset-3 rounded-full blur-xl transition-all duration-300 ${
            cracking
              ? "scale-125 opacity-95"
              : hovered
                ? "scale-110 opacity-75"
                : "scale-90 opacity-25"
          }`}
        />

        {/* Spark burst erupting when seal cracks */}
        <AnimatePresence>
          {cracking &&
            !reducedMotion &&
            SEAL_SPARKS.map((sp) => (
              <motion.span
                key={sp.id}
                aria-hidden="true"
                initial={{ x: 0, y: 0, scale: 1.2, opacity: 1 }}
                animate={{ x: sp.x, y: sp.y, scale: 0.1, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, delay: sp.delay, ease: "easeOut" }}
                style={{
                  width: `${sp.size}px`,
                  height: `${sp.size}px`,
                  backgroundColor: sp.color,
                  boxShadow: `0 0 8px ${sp.color}`,
                }}
                className="pointer-events-none absolute rounded-full"
              />
            ))}
        </AnimatePresence>

        {/* Left & Right Wax Halves splitting slightly on crack */}
        <motion.div
          animate={
            cracking
              ? {
                  scale: 1.12,
                  rotate: -5,
                  x: -3,
                  filter: "brightness(1.3)",
                }
              : hovered
                ? { scale: 1.07, rotate: 0, x: 0, filter: "brightness(1.12)" }
                : { scale: 1, rotate: 0, x: 0, filter: "brightness(1)" }
          }
          transition={{ duration: 0.24, ease: "easeOut" }}
          className="relative flex h-18 w-18 items-center justify-center"
        >
          <svg
            viewBox="0 0 80 80"
            className={`h-full w-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)] transition-all duration-300 ${
              hovered || cracking ? "drop-shadow-[0_0_18px_rgba(251,191,36,0.7)]" : ""
            }`}
            aria-hidden="true"
          >
            <defs>
              <radialGradient id={`wax-${monogram}-${color.replace("#", "")}`} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.42" />
                <stop offset="35%" stopColor={color} />
                <stop offset="100%" stopColor="#1c0809" />
              </radialGradient>
            </defs>

            {/* Organic scalloped wax blob perimeter */}
            <path
              d="M40 4 C49 4 56 8 63 11 C71 14 75 23 76 33 C77 42 74 52 70 60 C65 69 55 75 44 76 C34 77 24 73 16 67 C8 60 4 50 5 39 C6 28 10 19 17 13 C24 7 31 4 40 4 Z"
              fill={color}
              stroke="#fbbf24"
              strokeOpacity={hovered || cracking ? "0.85" : "0.45"}
              strokeWidth="1.6"
            />
            <path
              d="M40 4 C49 4 56 8 63 11 C71 14 75 23 76 33 C77 42 74 52 70 60 C65 69 55 75 44 76 C34 77 24 73 16 67 C8 60 4 50 5 39 C6 28 10 19 17 13 C24 7 31 4 40 4 Z"
              fill={`url(#wax-${monogram}-${color.replace("#", "")})`}
            />

            {/* Stamped brass-gold inner ring */}
            <circle
              cx="40"
              cy="40"
              r="22"
              fill="none"
              stroke="#fde68a"
              strokeOpacity={hovered || cracking ? "0.9" : "0.55"}
              strokeWidth="1.5"
              strokeDasharray="3 2"
            />

            {/* Fracture crack glowing ember line when clicked */}
            {cracking && (
              <path
                d="M28 12 L41 31 L34 45 L46 60 L41 72"
                fill="none"
                stroke="#fef08a"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </svg>

          <span
            className={`pointer-events-none absolute font-display text-xl font-extrabold tracking-wider transition-all duration-300 ${
              hovered || cracking ? "text-amber-100 drop-shadow-[0_0_8px_rgba(253,230,138,0.9)]" : "text-amber-200/90"
            }`}
          >
            {monogram}
          </span>
        </motion.div>
      </div>

      <span
        className={`mt-2 rounded-full border px-3 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase transition-all duration-300 ${
          hovered || cracking
            ? "border-amber-300/75 bg-amber-400/20 text-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.35)]"
            : "border-amber-400/30 bg-black/35 text-amber-200/80"
        }`}
      >
        {cracking ? "Breaking Seal..." : "Break Seal to Open"}
      </span>
    </button>
  );
}

/**
 * Enchanted Grimoire card: sealed aged-leather cover with gold filigree corners and
 * glowing wax seal; clicking cracks the seal with a spark burst and swings open in 3D.
 */
function GrimoireCard({ project, index, reducedMotion }) {
  const [isOpen, setIsOpen] = useState(false);
  const [cracking, setCracking] = useState(false);
  const [hovered, setHovered] = useState(false);
  const crackTimerRef = useRef(null);

  const meta = useMemo(() => getGrimoireMeta(project, index), [project, index]);
  const flipDuration = reducedMotion ? 0.14 : 0.34;

  useEffect(() => () => clearTimeout(crackTimerRef.current), []);

  const handleBreakSeal = (e) => {
    e?.stopPropagation?.();
    if (isOpen || cracking) return;

    setCracking(true);
    clearTimeout(crackTimerRef.current);
    crackTimerRef.current = setTimeout(
      () => {
        setIsOpen(true);
        setCracking(false);
      },
      reducedMotion ? 90 : 340
    );
  };

  const handleCloseTome = (e) => {
    e?.stopPropagation?.();
    clearTimeout(crackTimerRef.current);
    setCracking(false);
    setIsOpen(false);
  };

  return (
    <div
      data-floatable="true"
      data-cursor-hover="true"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="perspective-1200 h-[470px] w-full"
    >
      <AnimatePresence mode="wait" initial={false}>
        {!isOpen ? (
          <motion.div
            key="sealed-cover"
            initial={reducedMotion ? { opacity: 0.9 } : { rotateY: -78, opacity: 0.7 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { rotateY: 88, opacity: 0.65 }}
            transition={{ duration: flipDuration, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "left center" }}
            onClick={handleBreakSeal}
            className={`relative flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden rounded-r-3xl rounded-l-lg border-2 border-amber-500/55 bg-gradient-to-br ${meta.leather} p-6 text-[#f8f1df] shadow-[0_22px_45px_rgba(0,0,0,0.5)] transition-shadow duration-300 ${
              hovered ? "border-amber-300/80 shadow-[0_24px_55px_rgba(217,119,6,0.28)]" : ""
            }`}
          >
            {/* Subtle aged-leather patina grain overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-45"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 22% 18%, rgba(251, 191, 36, 0.14), transparent 45%), radial-gradient(circle at 82% 84%, rgba(0, 0, 0, 0.55), transparent 55%)",
              }}
            />

            {/* Sculpted Book Spine with Raised Binding Ribs */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 flex w-5 flex-col justify-evenly border-r border-amber-400/35 bg-gradient-to-r from-black/65 via-black/35 to-transparent py-10"
            >
              {[0, 1, 2, 3].map((rib) => (
                <span
                  key={rib}
                  className="mx-0.5 h-1.5 rounded-r-full bg-gradient-to-r from-amber-600/60 to-amber-300/35"
                />
              ))}
            </div>

            {/* Outer & Inner Double Border Frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-r-2xl rounded-l-md border border-amber-400/35"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-4 rounded-r-xl rounded-l-sm border border-amber-300/20"
            />

            {/* 4 Gold Filigree Corners */}
            <FiligreeCorner className="absolute top-3 left-6" />
            <FiligreeCorner className="absolute top-3 right-3 rotate-90" />
            <FiligreeCorner className="absolute right-3 bottom-3 rotate-180" />
            <FiligreeCorner className="absolute bottom-3 left-6 -rotate-90" />

            {/* Satin Wax-Seal Ribbon Band */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 bottom-[118px] h-px bg-gradient-to-r from-transparent via-amber-400/45 to-transparent"
            />

            {/* Top Metadata Bar */}
            <div className="relative z-10 flex items-center justify-between gap-2 pl-5 pt-1">
              <span className="rounded-full border border-amber-400/45 bg-black/45 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider uppercase text-amber-300">
                {project.category}
              </span>
              <span className="font-mono text-[10px] font-semibold tracking-widest uppercase text-amber-200/75">
                {meta.volume}
              </span>
            </div>

            {/* Prominent Project Name & Config-Driven Magical Spell Title */}
            <div className="relative z-10 my-auto px-3 pl-6 text-center">
              <h3 className="font-display text-2xl leading-tight font-extrabold tracking-tight text-amber-50 drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
                {project.title}
              </h3>

              <p className="mt-2 font-serif text-sm font-medium italic text-amber-200/90">
                &ldquo;{meta.spellTitle}&rdquo;
              </p>

              {project.tagline && (
                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-amber-100/70">
                  {project.tagline}
                </p>
              )}
            </div>

            {/* Interactive Wax Seal & Tech Footer */}
            <div className="relative z-10 flex flex-col items-center gap-3 pl-4 pb-1">
              <WaxSealButton
                monogram={meta.sealMonogram}
                color={meta.sealColor}
                hovered={hovered}
                cracking={cracking}
                reducedMotion={reducedMotion}
                onCrack={handleBreakSeal}
                onFocusGlow={() => setHovered(true)}
                onBlurGlow={() => setHovered(false)}
              />

              <span className="font-mono text-[10px] tracking-wide text-amber-300/75">
                {(project.techStack || []).slice(0, 3).join(" • ")}
              </span>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="opened-parchment"
            initial={reducedMotion ? { opacity: 0.9 } : { rotateY: 88, opacity: 0.7 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { rotateY: -78, opacity: 0.65 }}
            transition={{ duration: flipDuration, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: "left center",
              background:
                "radial-gradient(circle at 15% 15%, rgba(161, 98, 7, 0.14), transparent 48%), radial-gradient(circle at 85% 88%, rgba(120, 53, 15, 0.15), transparent 50%), linear-gradient(155deg, #fbf0d2 0%, #f1dab0 58%, #e5c68f 100%)",
            }}
            className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-r-3xl rounded-l-lg border-2 border-amber-700/55 p-6 text-[#1f140a] shadow-[0_22px_48px_rgba(0,0,0,0.42)]"
          >
            {/* Open Book Inner Spine Shadow & Double Border */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[#5a3515]/35 via-[#854d1e]/10 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 rounded-r-2xl rounded-l-md border border-amber-900/25"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3.5 rounded-r-xl rounded-l-sm border border-amber-800/15"
            />

            <div className="relative z-10 min-h-0 flex-1 overflow-y-auto pl-3 pr-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] font-bold tracking-wider uppercase text-[#7f1d1d]">
                    {meta.volume} · {project.category}
                  </span>
                  <h3 className="mt-0.5 font-display text-lg leading-snug font-extrabold text-[#1f140a]">
                    {project.title}
                  </h3>
                  <p className="font-serif text-xs font-medium italic text-[#6e3409]">
                    &ldquo;{meta.spellTitle}&rdquo;
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCloseTome}
                  aria-label="Seal grimoire cover"
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-amber-900/35 bg-amber-900/10 px-2.5 py-1 font-mono text-[10px] font-bold text-[#4a341e] transition hover:border-amber-800 hover:bg-amber-900/20"
                >
                  <RotateCw className="h-3 w-3" />
                  <span>Seal</span>
                </button>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#382411] sm:text-[13px]">
                {project.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {(project.techStack || []).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-amber-900/25 bg-amber-950/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#2d1a07]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative z-20 mt-4 flex shrink-0 items-center gap-3 border-t border-amber-900/20 pt-4 pl-3">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-900/35 bg-[#fff9eb]/85 px-3.5 py-2.5 text-xs font-bold text-[#1f140a] transition hover:border-amber-700 hover:bg-white"
                >
                  <Github className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#851d1d] via-red-800 to-amber-700 px-3.5 py-2.5 text-xs font-bold text-amber-50 shadow-md transition hover:brightness-110"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Live Portal</span>
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Projects section styled as sealed Enchanted Grimoire cards with category filters.
 */
export default function ProjectsSection({ projects, usingFallback, reducedMotion }) {
  const [activeCategory, setActiveCategory] = useState("All");

  const filtered = useMemo(() => {
    if (activeCategory === "All") return projects;
    return projects.filter((p) => p.category === activeCategory);
  }, [projects, activeCategory]);

  return (
    <section id="projects" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="03 // Enchanted Spellbooks"
            title="Grimoire of Shipped Projects"
            subtitle="Hover to awaken each wax seal, then click to crack it open and explore the full parchment tome."
          />

          {usingFallback && (
            <span className="mb-12 inline-flex self-start rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono text-xs text-amber-700 dark:text-amber-400 md:self-auto">
              Offline Fallback Scroll
            </span>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter spellbooks by category"
          className="mb-10 flex flex-wrap gap-2"
        >
          {CATEGORIES.map((category) => {
            const selected = activeCategory === category;
            return (
              <button
                key={category}
                data-floatable="true"
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveCategory(category)}
                className={`relative cursor-pointer rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                  selected
                    ? "text-white"
                    : "glass-panel text-[#4a341e] hover:text-[#1f140a] dark:text-[#d4c8ae] dark:hover:text-amber-100"
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="project-filter-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 -z-10 rounded-xl bg-gradient-to-r from-amber-600 to-red-800 shadow-md shadow-amber-600/25"
                  />
                )}
                {category}
              </button>
            );
          })}
        </div>

        <motion.div layout className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, idx) => (
              <motion.article
                key={project.slug || project._id || project.title}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.35 }}
              >
                <GrimoireCard project={project} index={idx} reducedMotion={reducedMotion} />
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
