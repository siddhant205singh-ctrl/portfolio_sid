import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import CustomCursor from "./components/CustomCursor";
import Footer from "./components/Footer";
import MaraudersMapOverlay from "./components/MaraudersMapOverlay";
import Navbar from "./components/Navbar";
import ScrollProgress from "./components/ScrollProgress";
import VideoIntro from "./components/VideoIntro";
import { useAmbientAudio } from "./hooks/useAmbientAudio";
import { useLenis } from "./hooks/useLenis";
import { useReducedMotion } from "./hooks/useReducedMotion";
import { useSpellEasterEggs } from "./hooks/useSpellEasterEggs";
import { useTheme } from "./hooks/useTheme";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";

const SnitchFlightOverlay = lazy(() => import("./components/SnitchFlightOverlay"));

export default function App() {
  const { theme, setTheme, toggleTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const location = useLocation();
  const [mapOpen, setMapOpen] = useState(false);

  const [showIntro, setShowIntro] = useState(true);
  const [snitchPhase, setSnitchPhase] = useState("waiting");
  const [flightFast, setFlightFast] = useState(false);
  const [showSnitchGreeting, setShowSnitchGreeting] = useState(false);
  const hasGreetedRef = useRef(false);

  const triggerGreetingOnce = useCallback(() => {
    if (hasGreetedRef.current) return;
    hasGreetedRef.current = true;
    setShowSnitchGreeting(true);
  }, []);

  useEffect(() => {
    if (!showSnitchGreeting) return undefined;
    const timer = setTimeout(() => {
      setShowSnitchGreeting(false);
    }, 6200);
    return () => clearTimeout(timer);
  }, [showSnitchGreeting]);

  const handleRevealStart = useCallback(
    ({ immediate } = {}) => {
      if (reducedMotion) {
        setSnitchPhase("landed");
        triggerGreetingOnce();
        return;
      }
      setFlightFast(Boolean(immediate));
      setSnitchPhase("flying");
    },
    [reducedMotion, triggerGreetingOnce]
  );

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    setTimeout(() => {
      document.getElementById("main-content")?.focus({ preventScroll: true });
    }, 60);
  }, []);

  const handleSnitchLanded = useCallback(() => {
    setSnitchPhase("landed");
    triggerGreetingOnce();
  }, [triggerGreetingOnce]);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setFlightFast(false);
    setSnitchPhase("waiting");
    setShowIntro(true);
  }, []);

  const { isPlaying: audioPlaying, toggleAudio } = useAmbientAudio();
  const {
    activeToast,
    accioActive,
    wingardiumActive,
    cursorCoords,
    castSpellByName,
    dismissLeviosa,
  } = useSpellEasterEggs({ setTheme, reducedMotion });

  useLenis(reducedMotion || showIntro);

  return (
    <div
      className={`parchment-grain relative min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] selection:bg-amber-500/30 selection:text-amber-200 ${
        wingardiumActive ? "wingardium-active" : ""
      }`}
    >
      {/* Subtle Vignette Edges */}
      <div
        aria-hidden="true"
        className="vignette-overlay pointer-events-none fixed inset-0 z-30"
      />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-xl focus:bg-amber-400 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
      >
        Skip to content
      </a>

      {showIntro && (
        <VideoIntro
          active={showIntro}
          reducedMotion={reducedMotion}
          onRevealStart={handleRevealStart}
          onComplete={handleIntroComplete}
        />
      )}

      {!reducedMotion && snitchPhase !== "landed" && (
        <Suspense fallback={null}>
          <SnitchFlightOverlay
            phase={snitchPhase}
            fast={flightFast}
            onLanded={handleSnitchLanded}
          />
        </Suspense>
      )}

      <CustomCursor reducedMotion={reducedMotion} />
      <ScrollProgress />
      <Navbar
        theme={theme}
        toggleTheme={toggleTheme}
        audioPlaying={audioPlaying}
        toggleAudio={toggleAudio}
        onOpenMap={() => setMapOpen(true)}
      />

      <MaraudersMapOverlay
        open={mapOpen}
        onClose={() => setMapOpen(false)}
        reducedMotion={reducedMotion}
      />

      {/* Typed Spell Easter Egg Toast & Levitation Dismiss Bar */}
      <AnimatePresence>
        {(activeToast || wingardiumActive) && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed right-4 bottom-5 z-[86] flex max-w-sm items-center gap-3 rounded-2xl border border-amber-400/50 bg-[#141124]/95 px-4 py-3 text-amber-100 shadow-2xl"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
            <div className="text-xs">
              <p className="font-display font-bold tracking-wider text-amber-300">
                {activeToast?.spell || "WINGARDIUM LEVIOSA!"}
              </p>
              <p className="mt-0.5 text-amber-100/90">
                {activeToast?.message || "Elements are floating gently."}
              </p>
            </div>
            {wingardiumActive && (
              <button
                type="button"
                onClick={dismissLeviosa}
                aria-label="Finite Incantatem - stop levitation"
                className="ml-1 rounded-lg border border-amber-400/30 p-1 text-amber-300 hover:bg-amber-400/20"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <HomePage
                reducedMotion={reducedMotion}
                accioActive={accioActive}
                cursorCoords={cursorCoords}
                onCastSpell={castSpellByName}
                snitchDocked={reducedMotion || snitchPhase === "landed"}
                showSnitchGreeting={showSnitchGreeting}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>

      <Footer onReplayIntro={handleReplayIntro} />
    </div>
  );
}
