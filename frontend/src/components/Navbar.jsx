import { AnimatePresence, motion } from "framer-motion";
import { Map, Menu, Moon, Sun, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { PROFILE } from "../assets/fallbackData";

const NAV_ITEMS = [
  { label: "Chronicle", id: "about" },
  { label: "Potions", id: "skills" },
  { label: "Spellbooks", id: "projects" },
  { label: "Express", id: "experience" },
  { label: "Patronus", id: "patronus" },
  { label: "Owl Post", id: "contact" },
];

/**
 * Enchanted glassmorphism navbar with Marauder's Map trigger, Lumos/Nox theme switch,
 * optional ambient celesta audio toggle, and staggered mobile drawer.
 */
export default function Navbar({
  theme,
  toggleTheme,
  audioPlaying,
  toggleAudio,
  onOpenMap,
}) {
  const [hidden, setHidden] = useState(false);
  const [activeId, setActiveId] = useState("hero");
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY > 120 && currentY > lastY + 8) {
        setHidden(true);
      } else if (currentY < lastY - 8 || currentY < 80) {
        setHidden(false);
      }
      lastY = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (location.pathname !== "/") return undefined;

    const sectionIds = ["hero", ...NAV_ITEMS.map((item) => item.id)];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [location.pathname]);

  const scrollToSection = (id) => {
    setMobileOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 160);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: hidden && !mobileOpen ? -100 : 0, opacity: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="fixed top-4 right-0 left-0 z-50 mx-auto max-w-6xl px-4"
      >
        <nav
          aria-label="Primary navigation"
          className="glass-panel flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 shadow-lg shadow-amber-950/10 sm:px-4 dark:shadow-amber-950/25"
        >
          <Link
            to="/"
            onClick={() => scrollToSection("hero")}
            className="flex shrink-0 items-center gap-2 font-display text-base font-bold tracking-wide sm:text-lg"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-red-800 text-sm font-bold text-amber-50 shadow-md shadow-amber-500/25">
              {PROFILE.monogram}
            </span>
            <span className="hidden text-[#1f140a] lg:inline dark:text-[#f8f1df]">
              {PROFILE.shortName}
              <span className="text-amber-700 dark:text-amber-400">.dev</span>
            </span>
          </Link>

          {/* Desktop links */}
          <ul className="hidden items-center gap-0.5 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id && location.pathname === "/";
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`relative rounded-xl px-2.5 py-2 text-xs font-medium transition-colors lg:px-3 lg:text-sm ${
                      isActive
                        ? "text-[#1f140a] dark:text-amber-200"
                        : "text-[#4a341e] hover:text-[#1f140a] dark:text-[#d4c8ae] dark:hover:text-amber-100"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 -z-10 rounded-xl bg-amber-500/15 ring-1 ring-amber-700/40 dark:bg-amber-400/15 dark:ring-amber-400/40"
                      />
                    )}
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Marauder's Map reveal button */}
            <button
              type="button"
              onClick={onOpenMap}
              title="I solemnly swear that I am up to no good"
              aria-label="Open Marauder's Map navigation"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-amber-700/40 bg-gradient-to-r from-amber-500/15 to-red-700/15 px-2.5 text-xs font-semibold text-[#7f1d1d] transition hover:border-amber-600 sm:px-3 dark:border-amber-400/35 dark:text-amber-200 dark:hover:border-amber-300"
            >
              <Map className="h-3.5 w-3.5 shrink-0" />
              <span className="font-display">Solemnly Swear</span>
            </button>

            {/* Optional Ambient Audio Mute/Unmute (Off by default) */}
            <button
              type="button"
              onClick={toggleAudio}
              title={audioPlaying ? "Mute ambient chimes" : "Play ambient Hogwarts chimes"}
              aria-label={audioPlaying ? "Mute ambient chimes" : "Play ambient chimes"}
              aria-pressed={audioPlaying}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-700/30 bg-amber-50/70 text-[#4a341e] transition hover:border-amber-600 dark:border-amber-400/30 dark:bg-[#161229]/80 dark:text-amber-200"
            >
              {audioPlaying ? <Volume2 className="h-4 w-4 text-amber-600 dark:text-amber-300" /> : <VolumeX className="h-4 w-4" />}
            </button>

            {/* Lumos / Nox theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              title={theme === "dark" ? "Cast Lumos (Parchment Mode)" : "Cast Nox (Midnight Mode)"}
              aria-label={`Cast ${theme === "dark" ? "Lumos for light parchment" : "Nox for dark midnight"} theme`}
              className="flex h-9 items-center gap-1.5 rounded-xl border border-amber-700/30 bg-amber-50/70 px-2.5 text-xs font-semibold text-amber-900 transition hover:border-amber-600 dark:border-amber-400/30 dark:bg-[#161229]/80 dark:text-amber-200 dark:hover:border-amber-300"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-300" />
                  <span className="hidden font-mono xl:inline">Lumos</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-amber-900" />
                  <span className="hidden font-mono xl:inline">Nox</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-700/30 bg-amber-50/70 text-[#1f140a] md:hidden dark:border-amber-400/30 dark:bg-[#161229]/80 dark:text-amber-100"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 flex flex-col justify-center bg-[#f4ebd4]/95 px-8 backdrop-blur-xl md:hidden dark:bg-[#090812]/95"
          >
            <ul className="space-y-4">
              {NAV_ITEMS.map((item, idx) => (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: -24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ delay: idx * 0.06, duration: 0.3 }}
                >
                  <button
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="flex w-full items-center justify-between border-b border-amber-800/20 pb-3 text-left font-display text-3xl font-bold text-[#1f140a] dark:border-amber-400/20 dark:text-[#f8f1df]"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-sm text-amber-800 dark:text-amber-400">
                      0{idx + 1}
                    </span>
                  </button>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
