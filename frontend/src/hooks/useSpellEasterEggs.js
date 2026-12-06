import { useCallback, useEffect, useRef, useState } from "react";

const SPELL_WORDS = ["lumos", "nox", "accio"];

/**
 * Listens for typed Harry Potter spell easter eggs ("lumos", "nox", "accio")
 * while ignoring inputs/textareas. Also exposes programmatic casting for click/mobile triggers.
 */
export function useSpellEasterEggs({ setTheme }) {
  const [activeToast, setActiveToast] = useState(null);
  const [accioActive, setAccioActive] = useState(false);
  const [accioTarget, setAccioTarget] = useState("platform");
  const [cursorCoords, setCursorCoords] = useState({ x: 0, y: 0 });

  const bufferRef = useRef("");
  const latestCoordsRef = useRef({ x: 0, y: 0 });
  const accioActiveRef = useRef(false);
  const toastTimerRef = useRef(null);
  const accioTimerRef = useRef(null);

  accioActiveRef.current = accioActive;

  useEffect(() => {
    const trackMouse = (e) => {
      const coords = { x: e.clientX, y: e.clientY };
      latestCoordsRef.current = coords;
      if (accioActiveRef.current) {
        setCursorCoords(coords);
      }
    };
    window.addEventListener("mousemove", trackMouse, { passive: true });
    window.addEventListener("pointerdown", trackMouse, { passive: true });
    return () => {
      window.removeEventListener("mousemove", trackMouse);
      window.removeEventListener("pointerdown", trackMouse);
    };
  }, []);

  const showToast = useCallback((spell, message, tone = "gold") => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setActiveToast({ spell, message, tone, id: Date.now() });
    toastTimerRef.current = setTimeout(() => setActiveToast(null), 3200);
  }, []);

  const castSpellByName = useCallback(
    (spell) => {
      const normalized = spell.toLowerCase();
      if (normalized === "lumos") {
        setTheme("light");
        showToast("LUMOS!", "Parchment illuminated — Light mode activated.", "gold");
      } else if (normalized === "nox") {
        setTheme("dark");
        showToast("NOX!", "Candlelight dimmed — Midnight Hogwarts activated.", "midnight");
      } else if (normalized === "accio" || normalized === "accioresume") {
        if (accioTimerRef.current) clearTimeout(accioTimerRef.current);
        setCursorCoords(latestCoordsRef.current);
        const isResume = normalized === "accioresume";
        setAccioTarget(isResume ? "resume" : "platform");
        setAccioActive(true);
        showToast(
          isResume ? "ACCIO RESUME!" : "ACCIO PLATFORM 9¾!",
          isResume
            ? "Summoning the Resume Scroll toward your wand."
            : "Summoning the Platform 9¾ portal button toward your wand.",
          "gold"
        );
        accioTimerRef.current = setTimeout(() => setAccioActive(false), 5200);
      }
    },
    [setTheme, showToast]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select" || e.target?.isContentEditable) {
        return;
      }
      if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;

      const nextBuffer = (bufferRef.current + e.key.toLowerCase()).slice(-18);
      bufferRef.current = nextBuffer;

      const matched = SPELL_WORDS.find((word) => nextBuffer.endsWith(word));
      if (matched) {
        bufferRef.current = "";
        castSpellByName(matched);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [castSpellByName]);

  useEffect(
    () => () => {
      clearTimeout(toastTimerRef.current);
      clearTimeout(accioTimerRef.current);
    },
    []
  );

  return {
    activeToast,
    accioActive,
    accioTarget,
    cursorCoords,
    castSpellByName,
    showToast,
    dismissAccio: () => {
      clearTimeout(accioTimerRef.current);
      setAccioActive(false);
    },
  };
}
