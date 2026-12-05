import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownRight, Download, Sparkles } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { PROFILE } from "../assets/fallbackData";
import MagneticButton from "../components/MagneticButton";

const HeroCanvas = lazy(() => import("./HeroCanvas"));

const SNITCH_GREETING =
  "Welcome, curious wizard. Let me show you what I've been brewing !";

const EASTER_EGG_SPELLS = [
  { name: "lumos", label: "lumos" },
  { name: "nox", label: "nox" },
  { name: "accio", label: "accio" },
  { name: "wingardium", label: "wingardium" },
];

/**
 * Hero section featuring 3D Golden Snitch & Time-Turner scene, typewriter role ticker,
 * Accio-responsive Resume button, and discoverable typed spell hints.
 */
export default function HeroSection({
  reducedMotion,
  accioActive = false,
  cursorCoords = { x: 0, y: 0 },
  onCastSpell,
  snitchDocked = true,
  showSnitchGreeting = false,
}) {
  const [roleIndex, setRoleIndex] = useState(0);
  const [typedText, setTypedText] = useState(PROFILE.roleLines[0]);
  const [greetingText, setGreetingText] = useState("");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setTypedText(PROFILE.roleLines[0]);
      return undefined;
    }

    const currentRole = PROFILE.roleLines[roleIndex];
    let charIndex = 0;
    let deleting = false;
    let timer;

    const step = () => {
      if (!deleting) {
        charIndex += 1;
        setTypedText(currentRole.slice(0, charIndex));
        if (charIndex === currentRole.length) {
          deleting = true;
          timer = setTimeout(step, 1600);
          return;
        }
        timer = setTimeout(step, 52);
      } else {
        charIndex -= 1;
        setTypedText(currentRole.slice(0, charIndex));
        if (charIndex === 0) {
          setRoleIndex((prev) => (prev + 1) % PROFILE.roleLines.length);
          return;
        }
        timer = setTimeout(step, 28);
      }
    };

    timer = setTimeout(step, 120);
    return () => clearTimeout(timer);
  }, [roleIndex, reducedMotion]);

  useEffect(() => {
    if (!showSnitchGreeting) {
      setGreetingText("");
      return undefined;
    }
    if (reducedMotion) {
      setGreetingText(SNITCH_GREETING);
      return undefined;
    }
    let idx = 0;
    const interval = setInterval(() => {
      idx += 1;
      setGreetingText(SNITCH_GREETING.slice(0, idx));
      if (idx >= SNITCH_GREETING.length) clearInterval(interval);
    }, 28);
    return () => clearInterval(interval);
  }, [showSnitchGreeting, reducedMotion]);

  const scrollToProjects = () => {
    document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="hero"
      className="relative flex min-h-screen items-center overflow-hidden pt-28 pb-16 bg-grid-pattern"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-amber-500/15 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-1/4 bottom-0 h-96 w-96 rounded-full bg-red-700/15 blur-[140px]"
      />

      {/* Accio floating Resume summoning target when "accio" is cast */}
      {accioActive && !reducedMotion && (
        <motion.a
          href={PROFILE.resumeUrl}
          download="Siddhant_Singh_Resume.pdf"
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{
            x: Math.max(24, Math.min(window.innerWidth - 220, cursorCoords.x - 95)),
            y: Math.max(80, Math.min(window.innerHeight - 70, cursorCoords.y - 24)),
            scale: 1.06,
            opacity: 1,
          }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
          className="fixed top-0 left-0 z-[88] inline-flex items-center gap-2 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-500 to-red-700 px-5 py-3 text-sm font-bold text-white shadow-[0_0_35px_rgba(251,191,36,0.8)]"
        >
          <Sparkles className="h-4 w-4 animate-spin" />
          <span>Accio Resume!</span>
        </motion.a>
      )}

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-6">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="relative z-10 lg:col-span-6"
        >
          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight text-[#1f140a] sm:text-6xl lg:text-7xl dark:text-[#f8f1df]">
            Hi, I&apos;m{" "}
            <span className="gradient-text block sm:inline">
              {PROFILE.name}
            </span>
          </h1>

          <div className="mt-5 flex min-h-[2.25rem] items-center gap-2 font-mono text-base text-[#854608] sm:text-xl dark:text-amber-300">
            <span className="text-red-700 dark:text-red-400">&gt;</span>
            <span>{typedText}</span>
            <span className="inline-block h-5 w-0.5 animate-pulse bg-amber-500" aria-hidden="true" />
          </div>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4a341e] sm:text-lg dark:text-[#d4c8ae]">
            Conjuring fast, resilient full-stack MERN platforms, real-time Socket.IO experiences,
            and applied AI/ML artifacts—grounded in disciplined algorithmic mastery in Java DSA.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <MagneticButton
              onClick={scrollToProjects}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-600 via-amber-700 to-red-800 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-700/25 transition hover:brightness-110"
            >
              <span>Open Spellbooks</span>
              <ArrowDownRight className="h-4 w-4" />
            </MagneticButton>

            <MagneticButton
              as="a"
              href={PROFILE.resumeUrl}
              download="Siddhant_Singh_Resume.pdf"
              className={`glass-panel inline-flex items-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-semibold text-[#1f140a] transition hover:border-amber-600/70 dark:text-[#f8f1df] ${accioActive ? "ring-2 ring-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.5)]" : ""
                }`}
            >
              <Download className="h-4 w-4 text-amber-700 dark:text-amber-400" />
              <span>Download Resume</span>
            </MagneticButton>
          </div>

          {/* Interactive Typed Spell Easter Eggs Cue */}
          <div className="mt-7 flex flex-wrap items-center gap-2 text-xs text-[#4a341e] dark:text-[#d4c8ae]">
            <span className="font-mono uppercase tracking-wider text-[#7f1d1d] dark:text-amber-400">
              Cast by typing or clicking:
            </span>
            {EASTER_EGG_SPELLS.map((spell) => (
              <button
                key={spell.name}
                type="button"
                onClick={() => onCastSpell?.(spell.name)}
                className="rounded-lg border border-amber-800/25 bg-amber-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#4a341e] transition hover:border-amber-600 hover:bg-amber-500/20 dark:border-amber-400/25 dark:text-amber-200"
              >
                {spell.label}
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div
          id="hero-snitch-slot"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.15 }}
          className="relative h-[400px] w-full sm:h-[500px] lg:col-span-6 lg:h-[600px] xl:h-[640px]"
        >
          <AnimatePresence>
            {showSnitchGreeting && (
              <motion.div
                role="status"
                aria-live="polite"
                initial={{ opacity: 0, y: 14, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.94 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="pointer-events-none absolute top-3 left-1/2 z-20 w-[min(92%,390px)] -translate-x-1/2 sm:top-6 lg:top-8"
              >
                <div className="relative rounded-2xl border border-amber-600/45 bg-[#fff8e7]/92 px-4 py-3 text-center shadow-[0_12px_36px_rgba(180,83,9,0.22)] backdrop-blur-md dark:border-amber-400/50 dark:bg-[#141124]/92 dark:shadow-[0_0_38px_rgba(251,191,36,0.28)]">
                  <p className="font-display text-sm leading-snug font-semibold tracking-wide text-[#2d1a07] sm:text-base dark:text-amber-100">
                    <span
                      aria-hidden="true"
                      className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]"
                    />
                    {greetingText}
                    {greetingText.length < SNITCH_GREETING.length && (
                      <span
                        aria-hidden="true"
                        className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-amber-400 align-middle"
                      />
                    )}
                  </p>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b border-amber-600/45 bg-[#fff8e7]/92 dark:border-amber-400/50 dark:bg-[#141124]/92"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!reducedMotion ? (
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center rounded-3xl border border-amber-500/25 bg-amber-950/10">
                  <div className="h-28 w-28 animate-pulse rounded-full bg-gradient-to-tr from-amber-400/30 to-red-600/30 blur-md" />
                </div>
              }
            >
              <HeroCanvas isMobile={isMobile} snitchDocked={snitchDocked} />
            </Suspense>
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-3xl border border-amber-500/25 bg-gradient-to-br from-amber-500/10 to-red-700/15">
              <div className="flex h-36 w-36 items-center justify-center rounded-full border border-amber-400/50 bg-[#141124]/80 font-display text-4xl font-bold gradient-text">
                {PROFILE.monogram}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
