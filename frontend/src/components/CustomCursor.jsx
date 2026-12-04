import { useEffect, useRef, useState } from "react";

/**
 * Zero-lag wand cursor with a canvas-rendered golden sparkle trail and click spell bursts.
 * Uses direct DOM transform updates (no React re-renders or spring lag on mousemove)
 * and sleeps the animation loop automatically when idle.
 */
export default function CustomCursor({ reducedMotion }) {
  const [enabled, setEnabled] = useState(false);
  const wandRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") {
      setEnabled(false);
      return undefined;
    }

    const pointerFine = window.matchMedia("(pointer: fine) and (min-width: 768px)");
    const updateEnabled = () => setEnabled(pointerFine.matches);
    updateEnabled();
    pointerFine.addEventListener("change", updateEnabled);
    return () => pointerFine.removeEventListener("change", updateEnabled);
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) return undefined;

    const canvas = canvasRef.current;
    const wand = wandRef.current;
    if (!canvas || !wand) return undefined;

    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const particles = [];
    const casts = [];
    let animId = null;
    let lastFrameTime = performance.now();
    let lastSparkTime = 0;

    const renderLoop = (now) => {
      const dt = Math.min(40, Math.max(4, now - lastFrameTime));
      lastFrameTime = now;
      const dtFactor = dt / 16.67;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Draw & advance spell shockwaves / Lumos glows
      for (let i = casts.length - 1; i >= 0; i -= 1) {
        const c = casts[i];
        c.age += dt;
        const p = c.age / c.duration;
        if (p >= 1) {
          casts.splice(i, 1);
          continue;
        }
        const alpha = 1 - p;
        const radius = 12 + p * 68;

        ctx.save();
        if (c.type === "Lumos") {
          const grad = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, radius);
          grad.addColorStop(0, `rgba(254, 243, 199, ${0.8 * alpha})`);
          grad.addColorStop(0.5, `rgba(251, 191, 36, ${0.42 * alpha})`);
          grad.addColorStop(1, "rgba(251, 191, 36, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(c.x, c.y, radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = `rgba(239, 68, 68, ${0.95 * alpha})`;
          ctx.lineWidth = 2.5;
          ctx.shadowColor = "#ef4444";
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(c.x, c.y, radius, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Floating spell incantation label
        ctx.font = '700 12px "Cinzel", Georgia, serif';
        ctx.textAlign = "center";
        ctx.fillStyle =
          c.type === "Lumos"
            ? `rgba(253, 230, 138, ${alpha})`
            : `rgba(248, 113, 113, ${alpha})`;
        ctx.fillText(`${c.type}!`, c.x, c.y - 14 - p * 26);
        ctx.restore();
      }

      // Draw & advance sparkle trail + burst particles
      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const pt = particles[i];
        pt.x += pt.vx * dtFactor;
        pt.y += pt.vy * dtFactor;
        pt.age += dt;
        if (pt.age >= pt.life) {
          particles.splice(i, 1);
          continue;
        }
        const alpha = 1 - pt.age / pt.life;
        const size = pt.size * (0.4 + 0.6 * alpha);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (particles.length > 0 || casts.length > 0) {
        animId = requestAnimationFrame(renderLoop);
      } else {
        animId = null;
      }
    };

    const wakeLoop = () => {
      if (animId === null) {
        lastFrameTime = performance.now();
        animId = requestAnimationFrame(renderLoop);
      }
    };

    const handleMove = (e) => {
      const x = e.clientX;
      const y = e.clientY;

      // Instant 1:1 hardware-accelerated pointer alignment (tip at 6,6 inside 36x36 SVG)
      wand.style.opacity = "1";
      wand.style.transform = `translate3d(${x - 6}px, ${y - 6}px, 0)`;

      const isInteractive = Boolean(
        e.target?.closest("a, button, input, textarea, [data-cursor-hover='true']")
      );
      wand.dataset.hovered = isInteractive ? "true" : "false";

      const now = performance.now();
      if (now - lastSparkTime > 22) {
        lastSparkTime = now;
        if (particles.length < 48) {
          particles.push({
            x: x + (Math.random() - 0.5) * 6,
            y: y + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 0.6,
            vy: 0.35 + Math.random() * 0.45,
            size: 1.8 + Math.random() * 2.2,
            life: 360 + Math.random() * 140,
            age: 0,
            color: Math.random() > 0.3 ? "#fde68a" : "#fbbf24",
          });
          wakeLoop();
        }
      }
    };

    const handleMouseDown = (e) => {
      const x = e.clientX;
      const y = e.clientY;
      const type = Math.random() < 0.5 ? "Lumos" : "Expelliarmus";
      const color = type === "Lumos" ? "#fde68a" : "#f87171";

      casts.push({ x, y, type, age: 0, duration: 640 });

      for (let i = 0; i < 12; i += 1) {
        const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.25;
        const speed = 1.6 + Math.random() * 2.1;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 2,
          life: 440 + Math.random() * 180,
          age: 0,
          color,
        });
      }

      wakeLoop();
    };

    const handleLeave = () => {
      wand.style.opacity = "0";
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[95] overflow-hidden">
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" />

      <div
        ref={wandRef}
        data-hovered="false"
        style={{ opacity: 0, willChange: "transform" }}
        className="fixed top-0 left-0 transition-[filter] duration-150 [&[data-hovered='true']>svg]:scale-115 [&[data-hovered='true']>svg]:-rotate-12"
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          className="origin-[6px_6px] transition-transform duration-150 ease-out"
        >
          <circle cx="6" cy="6" r="4" fill="#fde68a" opacity="0.9" />
          <line
            x1="6"
            y1="6"
            x2="31"
            y2="31"
            stroke="#5c3618"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <line
            x1="6"
            y1="6"
            x2="13"
            y2="13"
            stroke="#eab308"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="2.2" fill="#d4af37" />
        </svg>
      </div>
    </div>
  );
}
