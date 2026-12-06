import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, ExternalLink, Github, RotateCw } from "lucide-react";
import { useMemo, useState } from "react";
import SectionHeading from "../components/SectionHeading";

const CATEGORIES = ["All", "AI / ML", "Full-Stack", "Real-Time"];

const TOME_COVERS = {
  "cyan-violet": "from-[#4a1215] via-[#2b0b0e] to-[#12070a]",
  "violet-emerald": "from-[#0f3829] via-[#09241b] to-[#06120e]",
  "cyan-blue": "from-[#12264a] via-[#0b1831] to-[#070d1b]",
  "indigo-cyan": "from-[#3b280b] via-[#241806] to-[#120c03]",
  "emerald-cyan": "from-[#113338] via-[#0a2126] to-[#061114]",
  "purple-pink": "from-[#3c1532] via-[#250c1f] to-[#120610]",
};

function SpellBookCard({ project, reducedMotion }) {
  const [flipped, setFlipped] = useState(false);
  const coverClass = TOME_COVERS[project.previewTheme] || TOME_COVERS["cyan-violet"];

  const flipDuration = reducedMotion ? 0.12 : 0.22;

  return (
    <div
      data-floatable="true"
      data-cursor-hover="true"
      className="perspective-1200 h-[450px] w-full"
      onMouseEnter={() => {
        if (!reducedMotion && window.innerWidth >= 1024) setFlipped(true);
      }}
      onMouseLeave={() => {
        if (!reducedMotion && window.innerWidth >= 1024) setFlipped(false);
      }}
    >
      {/* Two-phase flip ensures the open page rests flat at rotateY(0deg) with 100% reliable link clicks */}
      <AnimatePresence mode="wait" initial={false}>
        {!flipped ? (
          <motion.div
            key="front"
            initial={{ rotateY: reducedMotion ? 0 : -90, opacity: 0.75 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: reducedMotion ? 0 : 90, opacity: 0.75 }}
            transition={{ duration: flipDuration, ease: "easeInOut" }}
            onClick={() => setFlipped(true)}
            className={`relative flex h-full w-full cursor-pointer flex-col justify-between overflow-hidden rounded-r-3xl rounded-l-xl border-2 border-amber-500/45 bg-gradient-to-br ${coverClass} p-6 text-[#f8f1df] shadow-2xl`}
          >
            {/* Left Book Spine Ribbing */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-4 border-r border-amber-400/25 bg-black/35"
            />

            {/* Decorative Gold Corner Filigree */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-2xl border border-amber-400/25"
            />

            <div className="relative z-10 pl-3">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full border border-amber-400/40 bg-black/45 px-3 py-1 font-mono text-[11px] font-semibold text-amber-300">
                  {project.category}
                </span>
              </div>

              <div className="mt-8 flex justify-center">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-amber-400/45 bg-black/30 shadow-[0_0_30px_rgba(234,179,8,0.25)]">
                  <BookOpen className="h-9 w-9 text-amber-300" />
                </div>
              </div>

              <h3 className="mt-6 text-center font-display text-xl font-bold leading-snug text-amber-100">
                {project.title}
              </h3>
              {project.tagline && (
                <p className="mt-2 text-center text-xs leading-relaxed text-amber-200/80">
                  {project.tagline}
                </p>
              )}
            </div>

            <div className="relative z-10 flex items-center justify-between pl-3 pt-4">
              <span className="font-mono text-[11px] text-amber-300/85">
                {(project.techStack || []).slice(0, 3).join(" • ")}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setFlipped(true);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-400/15 px-3 py-1.5 font-mono text-xs font-semibold text-amber-200 transition hover:bg-amber-400/25"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>Open Tome</span>
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="back"
            initial={{ rotateY: reducedMotion ? 0 : 90, opacity: 0.75 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: reducedMotion ? 0 : -90, opacity: 0.75 }}
            transition={{ duration: flipDuration, ease: "easeInOut" }}
            className="glass-panel relative flex h-full w-full flex-col justify-between rounded-3xl border-2 border-amber-600/45 p-6 shadow-2xl dark:border-amber-400/35"
          >
            <div className="min-h-0 flex-1 overflow-y-auto pr-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-[#1f140a] dark:text-[#f8f1df]">
                  {project.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setFlipped(false)}
                  aria-label="Close tome cover"
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-amber-700/30 px-2 py-1 font-mono text-[10px] font-semibold text-[#4a341e] hover:border-amber-600 dark:border-amber-400/30 dark:text-amber-200"
                >
                  <RotateCw className="h-3 w-3" />
                  <span>Cover</span>
                </button>
              </div>

              <p className="mt-2.5 text-sm leading-relaxed text-[#4a341e] dark:text-[#d4c8ae]">
                {project.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {(project.techStack || []).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-amber-800/25 bg-amber-900/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#1f140a] dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-100"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative z-20 mt-4 flex shrink-0 items-center gap-3 border-t border-amber-800/20 pt-4 dark:border-amber-400/15">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-800/35 bg-amber-50/90 px-3.5 py-2.5 text-xs font-semibold text-[#1f140a] transition hover:border-amber-600 dark:border-amber-400/30 dark:bg-[#0b0916] dark:text-amber-100 dark:hover:border-amber-400"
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
                  className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-600 to-red-800 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-110"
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
 * Projects section styled as flippable Spell Books with category filters.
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
            subtitle="Hover or click Open Tome to flip each leather-bound spellbook and inspect its architecture."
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
            {filtered.map((project) => (
              <motion.article
                key={project.slug || project._id || project.title}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.35 }}
              >
                <SpellBookCard project={project} reducedMotion={reducedMotion} />
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
