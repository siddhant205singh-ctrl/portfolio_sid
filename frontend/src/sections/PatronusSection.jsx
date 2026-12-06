import { motion } from "framer-motion";
import { Sparkles, Wand2 } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import MagneticButton from "../components/MagneticButton";
import SectionHeading from "../components/SectionHeading";
import Floatable from "../features/antigravity/Floatable";

const PatronusCanvas = lazy(() => import("./PatronusCanvas"));

const PATRONUS_FORMS = [
  {
    name: "Stag",
    trait: "Protector & Steadfast Architect — fearless in navigating complex systems.",
  },
  {
    name: "Phoenix",
    trait: "Resilient Innovator — rising stronger from every debugging trial.",
  },
  {
    name: "Snowy Owl",
    trait: "Observant Strategist — spotting clean abstractions across noisy codebases.",
  },
  {
    name: "Silver Wolf",
    trait: "Collaborative Pack Leader — thriving in agile builds and team sprints.",
  },
  {
    name: "River Otter",
    trait: "Curious Alchemist — blending playful creativity with algorithmic flow.",
  },
];

function computePatronusFromName(rawName) {
  const clean = rawName.trim().toLowerCase() || "siddhant";
  let hash = 0;
  for (let i = 0; i < clean.length; i += 1) {
    hash = (hash * 31 + clean.charCodeAt(i)) >>> 0;
  }
  return PATRONUS_FORMS[hash % PATRONUS_FORMS.length];
}

/**
 * Interactive Patronus Generator rendering a Three.js particle animal
 * deterministically mapped from the visitor's name.
 */
export default function PatronusSection({ reducedMotion }) {
  const [nameInput, setNameInput] = useState("Siddhant");
  const [castName, setCastName] = useState("Siddhant");
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const patronus = useMemo(() => computePatronusFromName(castName), [castName]);

  const handleCast = (e) => {
    e.preventDefault();
    setCastName(nameInput.trim() || "Wizard");
  };

  return (
    <section id="patronus" className="relative py-24 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="06 // Expecto Patronum"
          title="Summon Your 3D Patronus"
          subtitle="Enter your name to conjure a silver-mist Three.js particle guardian unique to you."
        />

        <div className="glass-panel grid grid-cols-1 items-center gap-8 rounded-3xl p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Floatable>
              <form onSubmit={handleCast} className="space-y-4">
                <label
                  htmlFor="patronus-name"
                  className="block font-display text-sm font-bold tracking-wide text-[#1f140a] dark:text-[#f8f1df]"
                >
                  Witch or Wizard Name
                </label>
                <input
                  id="patronus-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Enter your name..."
                  className="w-full rounded-xl border border-amber-800/30 bg-amber-50/85 px-4 py-3 text-sm text-[#1f140a] transition focus:border-sky-500 focus:outline-none dark:border-sky-400/30 dark:bg-[#090812]/80 dark:text-[#f8f1df]"
                />
                <MagneticButton
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-600 via-cyan-600 to-indigo-700 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-sky-600/25 transition hover:brightness-110"
                >
                  <Wand2 className="h-4 w-4" />
                  <span>Expecto Patronum</span>
                </MagneticButton>
              </form>
            </Floatable>

            <Floatable className="mt-6">
              <motion.div
                key={patronus.name}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-sky-500/30 bg-sky-500/10 p-4"
              >
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-sky-800 dark:text-sky-300">
                <span>Patronus Form for {castName}</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#1f140a] dark:text-sky-100">
                {patronus.name}
              </h3>
              <p className="mt-1 text-sm text-[#4a341e] dark:text-sky-200/85">
                {patronus.trait}
              </p>
              </motion.div>
            </Floatable>
          </div>

          <div className="relative h-[300px] w-full overflow-hidden rounded-3xl border border-sky-400/30 bg-[#050b18] sm:h-[360px] lg:col-span-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-radial from-sky-400/15 via-transparent to-transparent"
            />
            {!reducedMotion ? (
              <Suspense
                fallback={
                  <div className="flex h-full items-center justify-center font-mono text-xs text-sky-300">
                    Conjuring silver mist...
                  </div>
                }
              >
                <PatronusCanvas animal={patronus.name} isMobile={isMobile} />
              </Suspense>
            ) : (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center text-sky-200">
                <Sparkles className="mb-3 h-12 w-12 text-sky-300" />
                <p className="font-display text-2xl font-bold">{patronus.name} Patronus</p>
                <p className="mt-1 font-mono text-xs text-sky-300/80">
                  Static mode enabled for reduced motion
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
