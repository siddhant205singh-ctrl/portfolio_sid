import { useCallback, useEffect, useRef, useState } from "react";
import { VOICE_MESSAGES, isBareAccioPrefix, matchSpokenSpell } from "./voiceSpellConfig";

function getSpeechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function getPreferredSpeechLang() {
  if (typeof navigator === "undefined") return "en-US";
  const lang = navigator.language || "en-US";
  return lang.toLowerCase().startsWith("en") ? lang : "en-US";
}

/**
 * Hook wrapping the browser's Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`)
 * with continuous multi-spell listening, stale-session protection, interim transcript
 * display, smart "accio + target" prefix wait, and graceful error handling.
 */
export function useVoiceSpells({ onCastAction }) {
  const [supported] = useState(() => Boolean(getSpeechRecognitionCtor()));
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [matchedSpell, setMatchedSpell] = useState(null);
  const [errorState, setErrorState] = useState(null);

  const recognitionRef = useRef(null);
  const sessionIdRef = useRef(0);
  const manualStopRef = useRef(false);
  const clearTimerRef = useRef(null);
  const accioWaitTimerRef = useRef(null);
  const lastFiredRef = useRef({ key: "", time: 0 });
  const onCastActionRef = useRef(onCastAction);
  onCastActionRef.current = onCastAction;

  const detachRecognition = (rec) => {
    if (!rec) return;
    rec.onstart = null;
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;
  };

  const stopListening = useCallback(() => {
    manualStopRef.current = true;
    clearTimeout(accioWaitTimerRef.current);
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (rec) {
      detachRecognition(rec);
      try {
        rec.stop();
      } catch {
        // Already stopped
      }
    }
    setListening(false);
    setTranscript("");
  }, []);

  const dismissBubble = useCallback(() => {
    clearTimeout(clearTimerRef.current);
    clearTimeout(accioWaitTimerRef.current);
    setTranscript("");
    setMatchedSpell(null);
    setErrorState(null);
  }, []);

  const showError = useCallback((code) => {
    clearTimeout(clearTimerRef.current);
    const detail = VOICE_MESSAGES.errorDetails[code] || VOICE_MESSAGES.errorDetails.unknown;
    setErrorState({
      code,
      message: VOICE_MESSAGES.fallbackError,
      detail,
    });
    setMatchedSpell(null);
    clearTimerRef.current = setTimeout(() => {
      setErrorState(null);
      setTranscript("");
    }, 5500);
  }, []);

  const fireMatchedSpell = useCallback((spell, utteranceKey) => {
    const now = Date.now();
    if (
      lastFiredRef.current.key === `${spell.name}:${utteranceKey}` &&
      now - lastFiredRef.current.time < 1800
    ) {
      return;
    }
    lastFiredRef.current = { key: `${spell.name}:${utteranceKey}`, time: now };
    setMatchedSpell(spell.name);
    onCastActionRef.current?.(spell.action, spell);

    clearTimeout(clearTimerRef.current);
    clearTimerRef.current = setTimeout(() => {
      setMatchedSpell(null);
      setTranscript("");
    }, 2600);
  }, []);

  const startListening = useCallback(() => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      showError("unsupported");
      return;
    }

    clearTimeout(clearTimerRef.current);
    clearTimeout(accioWaitTimerRef.current);
    manualStopRef.current = false;
    setErrorState(null);
    setMatchedSpell(null);
    setTranscript("");

    // Cleanly detach any previous recognition instance so delayed abort/end callbacks cannot clobber the new session
    if (recognitionRef.current) {
      const oldRec = recognitionRef.current;
      recognitionRef.current = null;
      detachRecognition(oldRec);
      try {
        oldRec.abort();
      } catch {
        // Ignore abort failure
      }
    }

    sessionIdRef.current += 1;
    const mySessionId = sessionIdRef.current;

    const recognition = new Ctor();
    recognition.lang = getPreferredSpeechLang();
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 5;

    const handledIndices = new Set();

    recognition.onstart = () => {
      if (mySessionId !== sessionIdRef.current) return;
      setListening(true);
    };

    recognition.onresult = (event) => {
      if (mySessionId !== sessionIdRef.current) return;

      for (let idx = event.resultIndex; idx < event.results.length; idx += 1) {
        const result = event.results[idx];
        if (!result) continue;

        const primary = (result[0]?.transcript || "").trim();
        if (primary) {
          setTranscript(primary);
        }

        if (handledIndices.has(idx)) continue;

        let matched = null;
        let matchedText = primary;
        for (let altIdx = 0; altIdx < result.length; altIdx += 1) {
          const candidateText = result[altIdx]?.transcript || "";
          const candidate = matchSpokenSpell(candidateText);
          if (candidate) {
            matched = candidate;
            matchedText = candidateText;
            break;
          }
        }

        if (!matched) continue;

        clearTimeout(accioWaitTimerRef.current);

        // If interim ends on bare "accio", wait briefly in case the user is finishing "accio resume" / "accio projects"
        if (!result.isFinal && isBareAccioPrefix(matched, matchedText)) {
          accioWaitTimerRef.current = setTimeout(() => {
            if (mySessionId !== sessionIdRef.current || handledIndices.has(idx)) return;
            handledIndices.add(idx);
            fireMatchedSpell(matched, idx);
          }, 720);
          continue;
        }

        handledIndices.add(idx);
        fireMatchedSpell(matched, idx);
      }
    };

    recognition.onerror = (event) => {
      if (mySessionId !== sessionIdRef.current) return;
      const code = event?.error || "unknown";
      if (manualStopRef.current || code === "aborted") {
        setListening(false);
        return;
      }
      setListening(false);
      showError(code);
    };

    recognition.onend = () => {
      if (mySessionId !== sessionIdRef.current) return;
      recognitionRef.current = null;
      setListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      showError("unknown");
    }
  }, [fireMatchedSpell, showError]);

  const toggleListening = useCallback(() => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  }, [listening, startListening, stopListening]);

  useEffect(
    () => () => {
      clearTimeout(clearTimerRef.current);
      clearTimeout(accioWaitTimerRef.current);
      if (recognitionRef.current) {
        detachRecognition(recognitionRef.current);
        try {
          recognitionRef.current.abort();
        } catch {
          // Cleanup cleanly
        }
      }
    },
    []
  );

  return {
    supported,
    listening,
    transcript,
    matchedSpell,
    errorState,
    toggleListening,
    stopListening,
    dismissBubble,
  };
}
