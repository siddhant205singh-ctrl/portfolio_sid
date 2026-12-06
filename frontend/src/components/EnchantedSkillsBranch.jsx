import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { BRANCH_SKILLS } from "./enchantedBranchConfig";

const INITIAL_FIREFLIES = Array.from({ length: 14 }, (_, idx) => ({
  id: idx,
  baseX: ((idx * 7.3 + 4) % 94) + 3, // % across canopy width
  baseY: 14 + ((idx * 19) % 42), // px near branch & twigs
  size: 3 + (idx % 3) * 1.4,
  phase: idx * 0.85,
  color: idx % 3 === 0 ? "#fde68a" : idx % 3 === 1 ? "#fef08a" : "#a3e635",
}));

const DRIFTING_LEAVES = Array.from({ length: 5 }, (_, idx) => ({
  id: idx,
  top: 26 + idx * 36,
  duration: 18 + idx * 4,
  delay: idx * 3.1,
  scale: 0.8 + (idx % 3) * 0.2,
}));

const SIZE_CLASSES = {
  sm: "w-44 px-3.5 py-2.5",
  md: "w-48 px-4 py-3",
  lg: "w-52 px-4 py-3.5",
};

/**
 * Single hanging aged-parchment skill tag suspended by twine or gold thread.
 * Keyboard-focusable and interactive on hover/focus with a parchment usage note tooltip.
 */
function HangingParchmentTag({ skill, reducedMotion, isActive, onActivate, onDeactivate }) {
  const sizeCls = SIZE_CLASSES[skill.size] || SIZE_CLASSES.md;
  const isGoldThread = skill.threadTone === "gold";

  return (
    <div
      data-floatable="true"
      data-float-depth="0.9"
      className={`relative shrink-0 select-none ${isActive ? "z-30" : "z-10"}`}
    >
      <div
        style={{
          paddingTop: `${skill.cordLength}px`,
          transformOrigin: "top center",
          animation: reducedMotion
            ? undefined
            : `tagBreezeSway ${skill.swayDuration}s ease-in-out ${skill.swayDelay}s infinite`,
          "--tag-tilt": `${skill.tiltDeg}deg`,
          "--tag-sway": `${skill.swayDeg}deg`,
        }}
        className="enchanted-tag-sway relative transition-transform duration-300"
      >
      {/* Hanging Thread + Top Knot */}
      <div
        aria-hidden="true"
        style={{ height: `${skill.cordLength + 8}px` }}
        className="pointer-events-none absolute top-0 left-1/2 flex -translate-x-1/2 flex-col items-center"
      >
        {/* Knot wrapped on branch */}
        <span
          className={`h-2 w-3 rounded-full border ${
            isGoldThread
              ? "border-amber-300/80 bg-amber-500/90"
              : "border-amber-900/70 bg-[#8b6b43]"
          }`}
        />
        {/* Twine / Gold Thread */}
        <span
          className={`w-[2px] flex-1 ${
            isGoldThread
              ? "bg-gradient-to-b from-amber-300 via-yellow-500 to-amber-700 shadow-[0_0_6px_rgba(251,191,36,0.55)]"
              : "bg-gradient-to-b from-[#a88254] to-[#6f502f]"
          }`}
        />
      </div>

      {/* Interactive Aged Parchment Card */}
      <button
        type="button"
        onMouseEnter={onActivate}
        onMouseLeave={onDeactivate}
        onFocus={onActivate}
        onBlur={onDeactivate}
        onClick={onActivate}
        aria-label={`${skill.name} — ${skill.subtitle}. ${skill.note}`}
        className={`group relative block cursor-pointer text-left transition-all duration-300 focus:outline-none ${sizeCls} ${
          isActive ? "scale-[1.07] -translate-y-1" : "hover:scale-[1.04]"
        }`}
        style={{
          background:
            "radial-gradient(circle at 18% 22%, rgba(161, 98, 7, 0.16), transparent 46%), radial-gradient(circle at 86% 82%, rgba(120, 53, 15, 0.18), transparent 44%), linear-gradient(155deg, #f8eccb 0%, #edd5a4 58%, #dfbe84 100%)",
          clipPath:
            "polygon(2% 3%, 14% 0%, 34% 2%, 50% 0%, 68% 2%, 86% 0%, 98% 3%, 100% 18%, 98% 45%, 100% 72%, 97% 97%, 82% 100%, 61% 98%, 42% 100%, 19% 98%, 2% 99%, 0% 78%, 2% 48%, 0% 19%)",
          boxShadow: isActive
            ? "0 16px 32px rgba(0, 0, 0, 0.42), 0 0 24px rgba(251, 191, 36, 0.72), inset 0 0 18px rgba(146, 64, 14, 0.22)"
            : "0 10px 22px rgba(15, 10, 5, 0.34), inset 0 0 16px rgba(146, 64, 14, 0.18)",
        }}
      >
        {/* Top Wax Seal Dot + Brass Eyelet */}
        <span
          aria-hidden="true"
          style={{ backgroundColor: skill.waxColor }}
          className="absolute -top-1 left-1/2 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full border border-amber-200/70 shadow-md"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-amber-100/70" />
        </span>

        {/* Aged Parchment Border Highlight */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-1.5 border transition-colors ${
            isActive ? "border-amber-600/75" : "border-amber-900/20"
          }`}
        />

        <div className="relative pt-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-sm font-extrabold tracking-tight text-[#231307] sm:text-[15px]">
              {skill.name}
            </span>
            <span
              aria-hidden="true"
              className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-amber-900/25 bg-amber-950/10 text-[11px] font-bold text-[#6e3409]"
            >
              {skill.icon}
            </span>
          </div>
          <p className="mt-1 font-serif text-[11px] leading-snug font-medium italic text-[#5c3613]">
            &ldquo;{skill.subtitle}&rdquo;
          </p>
        </div>
      </button>

      {/* Parchment Usage Note Tooltip */}
      <AnimatePresence>
        {isActive && (
          <motion.div
            role="tooltip"
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-none absolute top-full left-1/2 z-40 mt-3 w-56 -translate-x-1/2 rounded-xl border border-amber-500/65 bg-[#1b120c]/95 px-3.5 py-2.5 text-center shadow-[0_12px_30px_rgba(0,0,0,0.48)] backdrop-blur-md"
          >
            <span
              aria-hidden="true"
              className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-t border-l border-amber-500/65 bg-[#1b120c]"
            />
            <p className="relative font-mono text-[11px] leading-relaxed text-amber-100">
              {skill.note}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * Enchanted gnarled tree branch spanning full width with still wood/twigs/leaves,
 * interactive glowing fireflies, drifting autumn embers, and seamlessly looping rows
 * of hanging aged-parchment skill tags that sway in the breeze.
 */
export default function EnchantedSkillsBranch({ reducedMotion }) {
  const stageRef = useRef(null);
  const branchUid = useId().replace(/:/g, "");

  const [paused, setPaused] = useState(false);
  const [activeKey, setActiveKey] = useState(null);
  const [cursorLocal, setCursorLocal] = useState(null);

  // Subtle firefly attraction offset toward cursor
  const [fireflyOffsets, setFireflyOffsets] = useState(() =>
    INITIAL_FIREFLIES.map(() => ({ x: 0, y: 0 }))
  );

  useEffect(() => {
    if (reducedMotion || !cursorLocal || !stageRef.current) {
      if (!cursorLocal) {
        setFireflyOffsets(INITIAL_FIREFLIES.map(() => ({ x: 0, y: 0 })));
      }
      return;
    }

    const rect = stageRef.current.getBoundingClientRect();
    setFireflyOffsets(
      INITIAL_FIREFLIES.map((f) => {
        const fx = (f.baseX / 100) * rect.width;
        const fy = f.baseY;
        const dx = cursorLocal.x - fx;
        const dy = cursorLocal.y - fy;
        const dist = Math.hypot(dx, dy);
        if (dist > 260 || dist < 1) return { x: 0, y: 0 };
        const pull = (1 - dist / 260) * 32;
        return { x: (dx / dist) * pull, y: (dy / dist) * pull };
      })
    );
  }, [cursorLocal, reducedMotion]);

  const duplicatedTags = [...BRANCH_SKILLS, ...BRANCH_SKILLS];

  return (
    <div
      ref={stageRef}
      onMouseMove={(e) => {
        if (reducedMotion || !stageRef.current) return;
        const rect = stageRef.current.getBoundingClientRect();
        setCursorLocal({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
      onMouseLeave={() => {
        setCursorLocal(null);
        setActiveKey(null);
        setPaused(false);
      }}
      className="relative mb-14 w-full overflow-hidden border-y border-amber-900/25 bg-gradient-to-b from-amber-950/15 via-[#19120b]/10 to-transparent pt-2 pb-32 dark:border-amber-400/20 dark:from-[#0f0b18]/90 dark:via-[#120e19]/65 dark:to-transparent"
    >
      {/* Subtle Inner Vignette Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_70%_at_50%_15%,rgba(251,191,36,0.08),transparent_70%)]"
      />

      {/* Still Gnarled Dark-Wood Tree Branch Spanning Full Width */}
      <div aria-hidden="true" className="pointer-events-none relative z-20 h-20 w-full sm:h-24">
        <svg
          viewBox="0 0 1440 110"
          preserveAspectRatio="none"
          className="h-full w-full overflow-visible drop-shadow-[0_10px_14px_rgba(0,0,0,0.45)]"
        >
          <defs>
            <linearGradient id={`bark-${branchUid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#6b4423" />
              <stop offset="28%" stopColor="#3c2312" />
              <stop offset="78%" stopColor="#211208" />
              <stop offset="100%" stopColor="#140a04" />
            </linearGradient>
            <linearGradient id={`rim-${branchUid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.25" />
              <stop offset="30%" stopColor="#fde68a" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.55" />
              <stop offset="80%" stopColor="#fde68a" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.25" />
            </linearGradient>
          </defs>

          {/* Main Gnarled Bough Body */}
          <path
            d="M-20,38 C130,22 240,56 390,40 C520,26 650,52 790,34 C940,18 1090,54 1260,36 C1340,28 1400,34 1460,40 L1460,58 C1385,52 1325,49 1255,56 C1085,74 935,39 788,55 C648,71 518,48 388,61 C238,76 125,44 -20,58 Z"
            fill={`url(#bark-${branchUid})`}
          />

          {/* Soft Gold Rim Highlight Along Top Edge */}
          <path
            d="M-20,38 C130,22 240,56 390,40 C520,26 650,52 790,34 C940,18 1090,54 1260,36 C1340,28 1400,34 1460,40"
            fill="none"
            stroke={`url(#rim-${branchUid})`}
            strokeWidth="2.5"
          />

          {/* Subtle Bark Grain Striations */}
          <path
            d="M40,44 C120,36 180,46 250,48 M330,48 C410,41 470,40 540,46 M680,45 C750,36 820,34 890,41 M1020,42 C1100,49 1160,51 1230,43"
            fill="none"
            stroke="#59351a"
            strokeOpacity="0.55"
            strokeWidth="1.6"
            strokeLinecap="round"
          />

          {/* Twisting Twigs Rising & Hanging From Bough */}
          <path
            d="M170,35 C195,18 220,10 250,12 M195,21 C208,18 218,22 228,20"
            fill="none"
            stroke="#3c2312"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M575,38 C600,15 628,8 655,14 M606,19 C618,25 630,26 640,23"
            fill="none"
            stroke="#351e0f"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <path
            d="M995,33 C1018,12 1046,8 1074,15 M1030,15 C1042,20 1052,20 1062,18"
            fill="none"
            stroke="#351e0f"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M415,58 C432,72 448,79 468,78 M1165,56 C1184,72 1205,76 1226,72"
            fill="none"
            stroke="#2b180b"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Original Organic Canopy Leaves */}
          <g fill="#2e4f2f" stroke="#d4af37" strokeOpacity="0.35" strokeWidth="0.9">
            <path d="M248,11 C258,2 272,6 268,18 C258,21 250,17 248,11 Z" />
            <path d="M225,21 C230,28 242,30 245,21 C238,17 230,17 225,21 Z" fill="#3f6237" />
            <path d="M652,13 C664,4 678,8 674,20 C663,23 655,19 652,13 Z" />
            <path d="M636,24 C644,32 656,31 657,22 C649,19 642,20 636,24 Z" fill="#85581f" />
            <path d="M1070,15 C1082,6 1094,10 1090,22 C1080,24 1072,21 1070,15 Z" />
            <path d="M466,78 C477,73 488,79 483,88 C474,89 468,85 466,78 Z" fill="#3f6237" />
            <path d="M1224,72 C1235,66 1246,72 1241,81 C1232,83 1226,79 1224,72 Z" fill="#7c4b1a" />
          </g>

          {/* Tangled Fairy-Light Thread Along the Bough */}
          <path
            d="M40,46 Q180,68 340,46 T640,48 T950,45 T1260,48 T1420,45"
            fill="none"
            stroke="#fde68a"
            strokeOpacity="0.38"
            strokeWidth="1.1"
          />
        </svg>

        {/* Interactive Fireflies & Tangled Fairy Lights */}
        {INITIAL_FIREFLIES.map((f, idx) => {
          const off = fireflyOffsets[idx] || { x: 0, y: 0 };
          return (
            <span
              key={f.id}
              style={{
                left: `${f.baseX}%`,
                top: `${f.baseY}px`,
                width: `${f.size}px`,
                height: `${f.size}px`,
                backgroundColor: f.color,
                boxShadow: `0 0 ${f.size * 3.5}px ${f.color}`,
                transform: `translate3d(${off.x.toFixed(1)}px, ${off.y.toFixed(1)}px, 0)`,
                animation: reducedMotion
                  ? undefined
                  : `fireflyTwinkle ${2.4 + (idx % 4) * 0.7}s ease-in-out ${f.phase}s infinite`,
              }}
              className="absolute rounded-full transition-transform duration-500 ease-out"
            />
          );
        })}
      </div>

      {/* Drifting Autumn Canopy Leaves & Embers */}
      {!reducedMotion &&
        DRIFTING_LEAVES.map((leaf) => (
          <span
            key={leaf.id}
            aria-hidden="true"
            style={{
              top: `${leaf.top}px`,
              animation: `canopyLeafDrift ${leaf.duration}s linear ${leaf.delay}s infinite`,
            }}
            className="pointer-events-none absolute right-0 z-10 opacity-50"
          >
            <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
              <path
                d="M1,6 C5,0 11,1 15,4 C11,9 5,9 1,6 Z"
                fill={leaf.id % 2 === 0 ? "#d97706" : "#4d7c0f"}
              />
            </svg>
          </span>
        ))}

      {/* Seamlessly Looping Right-to-Left Hanging Parchment Tags Track */}
      <div
        className={`enchanted-branch-track relative z-20 -mt-9 flex items-start gap-7 px-4 sm:-mt-11 sm:gap-9 ${
          paused ? "is-paused" : ""
        } ${reducedMotion ? "flex-wrap justify-center !w-full !animate-none gap-y-8" : ""}`}
      >
        {(reducedMotion ? BRANCH_SKILLS : duplicatedTags).map((skill, idx) => {
          const itemKey = `${skill.id}-${idx}`;
          return (
            <HangingParchmentTag
              key={itemKey}
              skill={skill}
              reducedMotion={reducedMotion}
              isActive={activeKey === itemKey}
              onActivate={() => {
                setActiveKey(itemKey);
                setPaused(true);
              }}
              onDeactivate={() => {
                setActiveKey((prev) => (prev === itemKey ? null : prev));
                setPaused(false);
              }}
            />
          );
        })}
      </div>

      {/* Soft Left & Right Edge Fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-30 w-16 bg-gradient-to-r from-[var(--bg-primary)] via-[var(--bg-primary)]/70 to-transparent sm:w-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-30 w-16 bg-gradient-to-l from-[var(--bg-primary)] via-[var(--bg-primary)]/70 to-transparent sm:w-28"
      />
    </div>
  );
}
