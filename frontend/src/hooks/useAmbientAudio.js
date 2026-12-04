import { useCallback, useEffect, useRef, useState } from "react";

// E minor / celesta-inspired royalty-free harmonic chime frequencies (Hz)
const CELESTA_NOTES = [329.63, 392.0, 493.88, 466.16, 440.0, 659.25, 587.33, 493.88];

/**
 * Generates optional, royalty-free ambient celesta chimes via the Web Audio API.
 * Strictly off (muted) by default until the visitor clicks the sound toggle.
 */
export function useAmbientAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const ctxRef = useRef(null);
  const intervalRef = useRef(null);
  const stepRef = useRef(0);

  const stopAudio = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (ctxRef.current) {
      ctxRef.current.close().catch(() => {});
      ctxRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const playChimeNote = useCallback((ctx, freq, gainLevel = 0.045, duration = 2.4) => {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const subOsc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    subOsc.type = "triangle";
    subOsc.frequency.setValueAtTime(freq * 2, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1800, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    subOsc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    subOsc.start(now);
    osc.stop(now + duration + 0.05);
    subOsc.stop(now + duration + 0.05);
  }, []);

  const toggleAudio = useCallback(() => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    ctxRef.current = ctx;
    stepRef.current = 0;

    const tick = () => {
      if (!ctxRef.current) return;
      const note = CELESTA_NOTES[stepRef.current % CELESTA_NOTES.length];
      playChimeNote(ctxRef.current, note, 0.04, 2.3);
      if (stepRef.current % 4 === 0) {
        playChimeNote(ctxRef.current, 164.81, 0.022, 3.6); // soft E3 drone
      }
      stepRef.current += 1;
    };

    tick();
    intervalRef.current = setInterval(tick, 950);
    setIsPlaying(true);
  }, [isPlaying, playChimeNote, stopAudio]);

  useEffect(() => () => stopAudio(), [stopAudio]);

  return { isPlaying, toggleAudio };
}
