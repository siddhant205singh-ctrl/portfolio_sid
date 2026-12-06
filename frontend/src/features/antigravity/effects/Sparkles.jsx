import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { COLORS } from "../config";

/**
 * Ambient atmospheric star-dust motes, original drifting feathers, and imperative burst
 * sparkles (activation wave, drag trails, collision sparks, and landing puffs).
 */
const Sparkles = forwardRef(function Sparkles({ active, isSettling, reducedMotion }, ref) {
  const canvasRef = useRef(null);
  const burstsRef = useRef([]);
  const ambientRef = useRef([]);
  const feathersRef = useRef([]);
  const activeRef = useRef(active);
  const settlingRef = useRef(isSettling);

  activeRef.current = active;
  settlingRef.current = isSettling;

  useImperativeHandle(ref, () => ({
    spawnBurst(x, y, kind = "spark") {
      if (reducedMotion || typeof window === "undefined") return;

      const counts = {
        activate: 36,
        drag: 3,
        collision: 8,
        land: 7,
        spark: 10,
      };
      const count = counts[kind] ?? 8;

      for (let i = 0; i < count; i += 1) {
        if (burstsRef.current.length > 260) break;
        const angle =
          kind === "drag"
            ? Math.random() * Math.PI * 2
            : (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed =
          kind === "activate"
            ? 2.2 + Math.random() * 5.2
            : kind === "land"
              ? 0.9 + Math.random() * 2.1
              : 0.7 + Math.random() * 2.4;

        burstsRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (kind === "land" ? 0.6 : 0),
          life: 1,
          decay: kind === "activate" ? 0.018 : kind === "drag" ? 0.045 : 0.032,
          size: kind === "activate" ? 2.2 + Math.random() * 2.8 : 1.5 + Math.random() * 2.2,
          color: i % 3 === 0 ? COLORS.violet : i % 2 === 0 ? COLORS.gold : COLORS.shimmer,
        });
      }
    },
  }));

  useEffect(() => {
    if (reducedMotion) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
    };
    resize();
    window.addEventListener("resize", resize);

    const seedAmbient = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ambientRef.current = Array.from({ length: 42 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vy: -0.18 - Math.random() * 0.42,
        vx: (Math.random() - 0.5) * 0.25,
        phase: Math.random() * Math.PI * 2,
        size: 1.0 + Math.random() * 2.1,
        alpha: 0.28 + Math.random() * 0.5,
      }));

      feathersRef.current = Array.from({ length: 7 }, (_, idx) => ({
        x: (w / 7) * idx + Math.random() * 80,
        y: Math.random() * h,
        vy: -0.25 - Math.random() * 0.28,
        swayFreq: 0.8 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        rot: (Math.random() - 0.5) * 0.6,
        scale: 0.65 + Math.random() * 0.45,
      }));
    };
    seedAmbient();

    const drawFeather = (f, alpha) => {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      ctx.scale(f.scale, f.scale);
      ctx.globalAlpha = alpha;

      // Original stylized quill feather silhouette
      ctx.beginPath();
      ctx.moveTo(-14, 4);
      ctx.quadraticCurveTo(-2, -10, 15, -6);
      ctx.quadraticCurveTo(4, 7, -14, 4);
      ctx.closePath();
      const grad = ctx.createLinearGradient(-14, 4, 15, -6);
      grad.addColorStop(0, "rgba(254, 243, 199, 0.75)");
      grad.addColorStop(0.6, "rgba(251, 191, 36, 0.5)");
      grad.addColorStop(1, "rgba(168, 85, 247, 0.4)");
      ctx.fillStyle = grad;
      ctx.fill();

      // Feather spine quill
      ctx.beginPath();
      ctx.moveTo(-17, 6);
      ctx.quadraticCurveTo(0, -1, 14, -5.5);
      ctx.strokeStyle = "rgba(253, 230, 138, 0.75)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    };

    let rafId = null;
    let ambientOpacity = 0;

    const frame = (now) => {
      const targetAmbient = activeRef.current ? 1 : 0;
      ambientOpacity += (targetAmbient - ambientOpacity) * 0.06;

      if (!activeRef.current && !settlingRef.current && burstsRef.current.length === 0 && ambientOpacity < 0.01) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        rafId = requestAnimationFrame(frame);
        return;
      }

      if (document.hidden) {
        rafId = requestAnimationFrame(frame);
        return;
      }

      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Ambient drifting star-dust motes & feathers while active
      if (ambientOpacity > 0.02) {
        const tSec = now * 0.001;
        for (const mote of ambientRef.current) {
          mote.y += mote.vy;
          mote.x += mote.vx + Math.sin(tSec * 0.9 + mote.phase) * 0.22;
          if (mote.y < -12) mote.y = h + 12;
          if (mote.x < -12) mote.x = w + 12;
          if (mote.x > w + 12) mote.x = -12;

          const twinkle = 0.55 + 0.45 * Math.sin(tSec * 2.8 + mote.phase);
          ctx.beginPath();
          ctx.arc(mote.x, mote.y, mote.size, 0, Math.PI * 2);
          ctx.fillStyle = COLORS.dust;
          ctx.globalAlpha = mote.alpha * twinkle * ambientOpacity;
          ctx.fill();
        }

        for (const f of feathersRef.current) {
          f.y += f.vy;
          f.x += Math.sin(tSec * f.swayFreq + f.phase) * 0.45;
          f.rot = Math.sin(tSec * 0.9 + f.phase) * 0.35;
          if (f.y < -30) {
            f.y = h + 30;
            f.x = Math.random() * w;
          }
          drawFeather(f, 0.55 * ambientOpacity);
        }
      }

      // Active sparkle bursts (activation, drag trail, collision, settle puffs)
      const nextBursts = [];
      for (const p of burstsRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= p.decay;
        if (p.life <= 0) continue;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fill();
        nextBursts.push(p);
      }
      burstsRef.current = nextBursts;
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <>
      {/* Subtle atmospheric star-dust shimmer & lifted brightness overlay while active */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[83] transition-opacity duration-700 ${
          active ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "radial-gradient(circle at 50% 35%, rgba(251, 191, 36, 0.08), rgba(168, 85, 247, 0.06) 55%, transparent 85%)",
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[84]"
      />
    </>
  );
});

export default Sparkles;
