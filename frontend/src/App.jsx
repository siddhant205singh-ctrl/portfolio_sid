import { AnimatePresence, motion } from "framer-motion";
import { Download, Sparkles, TrainFront } from "lucide-react";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { PROFILE } from "./assets/fallbackData";
import CustomCursor from "./components/CustomCursor";
import Footer from "./components/Footer";
import MaraudersMapOverlay from "./components/MaraudersMapOverlay";
import Navbar from "./components/Navbar";
import Platform934Video from "./components/Platform934Video";
import ScrollProgress from "./components/ScrollProgress";
import VideoIntro from "./components/VideoIntro";
import AntiGravityProvider from "./features/antigravity/AntiGravityProvider";
import { useAntiGravity } from "./features/antigravity/useAntiGravity";
import WandToggle from "./features/antigravity/WandToggle";
import { useVoiceSpells } from "./features/voiceSpells/useVoiceSpells";
import VoiceSpellControl from "./features/voiceSpells/VoiceSpellControl";
import { useAmbientAudio } from "./hooks/useAmbientAudio";
import { useLenis } from "./hooks/useLenis";
import { useReducedMotion } from "./hooks/useReducedMotion";
import { useSpellEasterEggs } from "./hooks/useSpellEasterEggs";
import { useTheme } from "./hooks/useTheme";
import HomePage from "./pages/HomePage";
import NotFoundPage from "./pages/NotFoundPage";

const SnitchFlightOverlay = lazy(() => import("./components/SnitchFlightOverlay"));

function AppContent({ reducedMotion }) {
  const { theme, setTheme, toggleTheme } = useTheme();
  const {
    activate: activateAntiGravity,
    deactivate: deactivateAntiGravity,
    toggle: toggleAntiGravity,
  } = useAntiGravity();
  const location = useLocation();
  const navigate = useNavigate();
  const [mapOpen, setMapOpen] = useState(false);
  const [incendioActive, setIncendioActive] = useState(false);
  const incendioTimerRef = useRef(null);

  const [showIntro, setShowIntro] = useState(true);
  const [showPlatformVideo, setShowPlatformVideo] = useState(false);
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

  const handleClosePlatformVideo = useCallback(() => {
    setShowPlatformVideo(false);
  }, []);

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
    accioTarget,
    cursorCoords,
    castSpellByName,
    showToast,
    dismissAccio,
  } = useSpellEasterEggs({ setTheme });

  useEffect(() => () => clearTimeout(incendioTimerRef.current), []);

  const navigateAndScrollTo = useCallback(
    (sectionId, afterScroll) => {
      const performScroll = () => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: "smooth" });
        if (afterScroll) {
          setTimeout(afterScroll, 450);
        }
      };

      if (location.pathname !== "/") {
        navigate("/");
        setTimeout(performScroll, 220);
      } else {
        performScroll();
      }
    },
    [location.pathname, navigate]
  );

  const handleCastSpell = useCallback(
    (name, origin) => {
      if (name === "wingardium") {
        toggleAntiGravity(origin);
        return;
      }
      castSpellByName(name);
    },
    [castSpellByName, toggleAntiGravity]
  );

  const handleVoiceAction = useCallback(
    (action) => {
      if (action === "activateAntigravity") {
        activateAntiGravity();
      } else if (action === "deactivateAntigravity") {
        deactivateAntiGravity();
      } else if (action === "lumos" || action === "nox" || action === "accio") {
        castSpellByName(action);
      } else if (action === "accioResume") {
        castSpellByName("accioResume");
      } else if (action === "accioProjects") {
        navigateAndScrollTo("projects");
        showToast("ACCIO PROJECTS!", "Redirecting to the Projects Spellbooks section.", "gold");
      } else if (action === "incendio") {
        clearTimeout(incendioTimerRef.current);
        setIncendioActive(true);
        incendioTimerRef.current = setTimeout(() => setIncendioActive(false), 1550);
        showToast("INCENDIO!", "Warm Phoenix embers ignited across the parchment.", "gold");
      } else if (action === "patronus") {
        navigateAndScrollTo("patronus");
        showToast("EXPECTO PATRONUM!", "Channeling your 3D silver mist guardian.", "gold");
      } else if (action === "alohomora") {
        navigateAndScrollTo("contact", () => {
          document.getElementById("contact-name")?.focus({ preventScroll: true });
        });
        showToast("ALOHOMORA!", "Unlocked the Owl Post contact parchment.", "gold");
      }
    },
    [
      activateAntiGravity,
      castSpellByName,
      deactivateAntiGravity,
      navigateAndScrollTo,
      showToast,
    ]
  );

  const voiceSpells = useVoiceSpells({ onCastAction: handleVoiceAction });

  useLenis(reducedMotion || showIntro || showPlatformVideo);

  return (
    <div className="parchment-grain relative min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] selection:bg-amber-500/30 selection:text-amber-200">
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

      {showPlatformVideo && (
        <Platform934Video
          active={showPlatformVideo}
          onClose={handleClosePlatformVideo}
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

      {/* Summoned Platform 9 3/4 or Resume button when "accio" / "accio resume" is cast */}
      <AnimatePresence>
        {accioActive && (
          <motion.div
            key={accioTarget}
            initial={{ scale: 0.45, opacity: 0, y: 24 }}
            animate={{
              x:
                cursorCoords.x > 0
                  ? Math.max(24, Math.min(window.innerWidth - 220, cursorCoords.x - 95))
                  : Math.max(24, window.innerWidth / 2 - 95),
              y:
                cursorCoords.y > 0
                  ? Math.max(80, Math.min(window.innerHeight - 70, cursorCoords.y - 24))
                  : Math.max(80, window.innerHeight * 0.42),
              scale: 1.06,
              opacity: 1,
            }}
            exit={{ scale: 0.7, opacity: 0 }}
            transition={
              reducedMotion
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 120, damping: 16 }
            }
            className="fixed top-0 left-0 z-[88]"
          >
            {accioTarget === "resume" ? (
              <a
                href={PROFILE.resumeUrl}
                download="Siddhant_Singh_Resume.pdf"
                onClick={dismissAccio}
                className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-600 via-amber-700 to-red-800 px-5 text-sm font-bold text-amber-50 shadow-[0_0_35px_rgba(251,191,36,0.75)] transition hover:brightness-110"
              >
                <Download className="h-4 w-4 text-amber-200" />
                <span>Download Resume</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => {
                  dismissAccio();
                  setShowPlatformVideo(true);
                }}
                className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-[#7f1d1d] via-red-800 to-amber-600 px-5 text-sm font-bold text-amber-50 shadow-[0_0_35px_rgba(220,38,38,0.65)] transition hover:brightness-110"
              >
                <TrainFront className="h-4 w-4 text-amber-200" />
                <span>Platform 9&#190;</span>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Typed / Voice Spell Easter Egg Toast */}
      <AnimatePresence>
        {activeToast && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed right-20 bottom-5 z-[86] flex max-w-xs items-center gap-3 rounded-2xl border border-amber-400/50 bg-[#141124]/95 px-4 py-3 text-amber-100 shadow-2xl sm:max-w-sm"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
            <div className="text-xs">
              <p className="font-display font-bold tracking-wider text-amber-300">
                {activeToast.spell}
              </p>
              <p className="mt-0.5 text-amber-100/90">{activeToast.message}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <WandToggle />
      <VoiceSpellControl
        supported={voiceSpells.supported}
        listening={voiceSpells.listening}
        transcript={voiceSpells.transcript}
        matchedSpell={voiceSpells.matchedSpell}
        errorState={voiceSpells.errorState}
        incendioActive={incendioActive}
        reducedMotion={reducedMotion}
        onToggle={voiceSpells.toggleListening}
        onDismiss={voiceSpells.dismissBubble}
      />

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <HomePage
                reducedMotion={reducedMotion}
                onCastSpell={handleCastSpell}
                snitchDocked={reducedMotion || snitchPhase === "landed"}
                showSnitchGreeting={showSnitchGreeting}
              />
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AnimatePresence>

      <Footer
        onReplayIntro={handleReplayIntro}
        onOpenPlatform934={() => setShowPlatformVideo(true)}
      />
    </div>
  );
}

export default function App() {
  const reducedMotion = useReducedMotion();
  return (
    <AntiGravityProvider reducedMotion={reducedMotion}>
      <AppContent reducedMotion={reducedMotion} />
    </AntiGravityProvider>
  );
}
