import { motion } from "framer-motion";
import { ArrowUp, Flame, Github, Linkedin, Mail, TrainFront } from "lucide-react";
import { Link } from "react-router-dom";
import { PROFILE } from "../assets/fallbackData";
import MagneticButton from "./MagneticButton";

/**
 * Harry Potter inspired footer with Mischief Managed tagline, Platform 9¾ portal link,
 * Cast it again intro replay button, and Ascendio back-to-top button.
 */
export default function Footer({ onReplayIntro }) {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative overflow-hidden border-t border-amber-800/25 bg-[#ebe0c3]/80 pt-16 pb-10 dark:border-amber-400/20 dark:bg-[#06050d]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.22em] uppercase text-[#7c3f06] dark:text-amber-400">
              Mischief Managed &bull; Ready to Build
            </p>
            <motion.h2
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl gradient-text"
            >
              {PROFILE.name.toUpperCase()}
            </motion.h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {onReplayIntro && (
              <button
                type="button"
                onClick={onReplayIntro}
                className="inline-flex h-12 items-center gap-2 rounded-2xl border border-amber-700/40 bg-amber-500/15 px-4 text-xs font-semibold text-[#7c3f06] transition hover:border-amber-600 dark:border-amber-400/35 dark:text-amber-300"
              >
                <Flame className="h-4 w-4 text-orange-500" />
                <span>Cast it again</span>
              </button>
            )}

            <Link
              to="/platform-9-3-4"
              className="inline-flex h-12 items-center gap-2 rounded-2xl border border-red-800/35 bg-red-900/10 px-4 text-xs font-semibold text-[#7f1d1d] transition hover:border-red-700 dark:border-red-400/30 dark:text-red-300"
            >
              <TrainFront className="h-4 w-4" />
              <span>Platform 9&#190;</span>
            </Link>

            <MagneticButton
              onClick={scrollToTop}
              ariaLabel="Ascendio back to top"
              className="inline-flex h-12 items-center gap-2 rounded-2xl border border-amber-700/35 bg-[#fbf4e2] px-5 text-sm font-semibold text-[#1f140a] shadow-sm transition hover:border-amber-600 hover:text-amber-800 dark:border-amber-400/30 dark:bg-[#141124] dark:text-amber-100 dark:hover:border-amber-300"
            >
              <span>Ascendio (Top)</span>
              <ArrowUp className="h-4 w-4" />
            </MagneticButton>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-amber-800/20 pt-6 text-sm text-[#4a341e] sm:flex-row sm:items-center dark:border-amber-400/15 dark:text-[#d4c8ae]">
          <p>
            &copy; {new Date().getFullYear()} {PROFILE.name}. Crafted with React, Three.js, GSAP &amp; Express.
          </p>
          <div className="flex items-center gap-4">
            <a
              href={PROFILE.links.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="transition hover:text-amber-700 dark:hover:text-amber-300"
            >
              <Github className="h-4 w-4" />
            </a>
            <a
              href={PROFILE.links.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="transition hover:text-amber-700 dark:hover:text-amber-300"
            >
              <Linkedin className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              aria-label="Email"
              className="transition hover:text-amber-700 dark:hover:text-amber-300"
            >
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
