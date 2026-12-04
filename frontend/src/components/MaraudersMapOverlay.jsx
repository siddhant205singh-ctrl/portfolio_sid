import { AnimatePresence, motion } from "framer-motion";
import { Compass, Footprints, X } from "lucide-react";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const MAP_NODES = [
  { id: "hero", label: "Great Hall", sub: "3D Snitch & Intro", x: "18%", y: "22%" },
  { id: "about", label: "Restricted Section", sub: "Wizard's Chronicle", x: "50%", y: "18%" },
  { id: "skills", label: "Potions Dungeon", sub: "Spell Categories", x: "80%", y: "24%" },
  { id: "projects", label: "Ancient Grimoire", sub: "Flipping Spellbooks", x: "22%", y: "54%" },
  { id: "experience", label: "Hogwarts Express", sub: "Journey Timeline", x: "52%", y: "52%" },
  { id: "achievements", label: "House Cup Hall", sub: "Hourglasses & Badges", x: "80%", y: "56%" },
  { id: "patronus", label: "Black Lake", sub: "Patronus Generator", x: "32%", y: "82%" },
  { id: "contact", label: "The Owlery", sub: "Send an Owl", x: "70%", y: "82%" },
];

/**
 * Marauder's Map parchment overlay menu with animated footprints
 * and an ink-spread transition on section selection.
 */
export default function MaraudersMapOverlay({ open, onClose, reducedMotion }) {
  const [inkSpread, setInkSpread] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSelectRoom = (id, event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    if (reducedMotion) {
      onClose();
      if (location.pathname !== "/") {
        navigate("/");
        setTimeout(() => document.getElementById(id)?.scrollIntoView(), 120);
      } else {
        document.getElementById(id)?.scrollIntoView();
      }
      return;
    }

    setInkSpread({ x: originX, y: originY });
    setTimeout(() => {
      onClose();
      setInkSpread(null);
      if (location.pathname !== "/") {
        navigate("/");
        setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 180);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }
    }, 520);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Marauder's Map Navigation"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.35 }}
          className="fixed inset-0 z-[85] flex items-center justify-center overflow-y-auto bg-[#120b05]/85 p-3 backdrop-blur-md sm:p-6"
        >
          {/* Ink spread burst on section click */}
          {inkSpread && (
            <motion.div
              aria-hidden="true"
              initial={{ clipPath: `circle(0px at ${inkSpread.x}px ${inkSpread.y}px)` }}
              animate={{ clipPath: `circle(150vmax at ${inkSpread.x}px ${inkSpread.y}px)` }}
              transition={{ duration: 0.52, ease: [0.4, 0, 0.2, 1] }}
              className="pointer-events-none fixed inset-0 z-[92] bg-[#1a1008]"
            />
          )}

          {/* Parchment sheet */}
          <div className="parchment-grain relative w-full max-w-5xl overflow-hidden rounded-3xl border-2 border-[#78511d]/70 bg-[#efe1be] p-6 text-[#26190d] shadow-[0_25px_90px_rgba(0,0,0,0.8)] sm:p-10">
            {/* Decorative parchment fold creases */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/3 w-px bg-[#78511d]/15"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-2/3 w-px bg-[#78511d]/15"
            />

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#78511d]/30 pb-4">
              <div className="flex items-center gap-3">
                <Compass className="h-6 w-6 text-[#7f1d1d]" />
                <div>
                  <h2 className="font-display text-xl font-bold tracking-wide text-[#26190d] sm:text-2xl">
                    The Marauder&apos;s Map
                  </h2>
                  <p className="font-mono text-xs text-[#5c442c]">
                    Messrs Moony, Wormtail, Padfoot &amp; Siddhant present the portfolio corridors
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center gap-2 rounded-xl border border-[#78511d]/45 bg-[#e4d0a1] px-4 py-2 font-display text-xs font-bold tracking-wider uppercase text-[#7f1d1d] transition hover:bg-[#d8be82]"
              >
                <span>Mischief Managed</span>
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Desktop interactive corridor map with animated footprints */}
            <div className="relative mt-6 hidden h-[430px] w-full overflow-hidden rounded-2xl border border-[#78511d]/30 bg-[#f6ebd0]/65 md:block">
              <svg
                viewBox="0 0 1000 430"
                className="pointer-events-none absolute inset-0 h-full w-full"
                fill="none"
              >
                <path
                  d="M180 95 L500 78 L800 105 L800 240 L520 225 L220 232 L320 355 L700 355"
                  stroke="#78511d"
                  strokeWidth="2"
                  strokeDasharray="8 8"
                  opacity="0.45"
                />
                {!reducedMotion && (
                  <motion.circle
                    r="6"
                    fill="#7f1d1d"
                    animate={{
                      offsetDistance: ["0%", "100%"],
                    }}
                    transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
                    style={{
                      offsetPath:
                        'path("M180 95 L500 78 L800 105 L800 240 L520 225 L220 232 L320 355 L700 355")',
                    }}
                  />
                )}
              </svg>

              {/* Animated footprint pairs along corridors */}
              {!reducedMotion && (
                <>
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: [180, 480, 760], y: [92, 76, 102], opacity: [0, 1, 1, 0] }}
                    transition={{ duration: 6.5, repeat: Infinity, ease: "linear" }}
                    className="pointer-events-none absolute text-[#7f1d1d]/75"
                  >
                    <Footprints className="h-5 w-5 rotate-90" />
                  </motion.div>
                  <motion.div
                    aria-hidden="true"
                    animate={{ x: [230, 500, 680], y: [230, 345, 345], opacity: [0, 1, 1, 0] }}
                    transition={{ duration: 7.5, delay: 1.4, repeat: Infinity, ease: "linear" }}
                    className="pointer-events-none absolute text-[#78511d]/80"
                  >
                    <Footprints className="h-5 w-5 rotate-45" />
                  </motion.div>
                </>
              )}

              {MAP_NODES.map((node, idx) => (
                <motion.button
                  key={node.id}
                  type="button"
                  onClick={(e) => handleSelectRoom(node.id, e)}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  whileHover={{ scale: 1.07 }}
                  style={{ left: node.x, top: node.y, transform: "translate(-50%, -50%)" }}
                  className="absolute rounded-2xl border border-[#78511d]/55 bg-[#fbf2dc]/95 px-4 py-2.5 text-left shadow-md transition hover:border-[#7f1d1d] hover:bg-[#fff8e7]"
                >
                  <span className="block font-display text-sm font-bold text-[#7f1d1d]">
                    {node.label}
                  </span>
                  <span className="block font-mono text-[11px] text-[#4a341e]">
                    {node.sub}
                  </span>
                </motion.button>
              ))}
            </div>

            {/* Mobile simplified parchment corridor list */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 md:hidden">
              {MAP_NODES.map((node, idx) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={(e) => handleSelectRoom(node.id, e)}
                  className="flex items-center justify-between rounded-2xl border border-[#78511d]/40 bg-[#f6ebd0] px-4 py-3 text-left transition active:scale-98"
                >
                  <div>
                    <span className="block font-display text-base font-bold text-[#7f1d1d]">
                      {node.label}
                    </span>
                    <span className="block font-mono text-xs text-[#4a341e]">
                      {node.sub}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#78511d]">
                    0{idx + 1}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
