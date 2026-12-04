import { motion } from "framer-motion";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import MagneticButton from "../components/MagneticButton";
import PageTransition from "../components/PageTransition";

/**
 * Animated 404 Not Found page themed as the Room of Requirement.
 */
export default function NotFoundPage() {
  return (
    <PageTransition>
      <main className="relative flex min-h-[85vh] flex-col items-center justify-center overflow-hidden px-4 pt-24 text-center bg-grid-pattern">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-80 w-80 rounded-full bg-amber-500/15 blur-[120px]"
        />

        <motion.div
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="glass-panel mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-amber-400/40 shadow-[0_0_40px_rgba(212,175,55,0.24)]"
        >
          <Sparkles className="h-9 w-9 text-amber-400" />
        </motion.div>

        <motion.h1
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="font-display text-7xl font-bold tracking-tight gradient-text sm:text-9xl"
        >
          404
        </motion.h1>

        <p className="mt-4 max-w-md text-base text-[#5c442c] sm:text-lg dark:text-[#c2b59b]">
          You wandered past the Room of Requirement—this corridor doesn&apos;t appear on the Marauder&apos;s Map.
        </p>

        <div className="mt-8">
          <Link to="/">
            <MagneticButton className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 to-red-700 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-amber-500/25">
              <ArrowLeft className="h-4 w-4" />
              <span>Apparate Home</span>
            </MagneticButton>
          </Link>
        </div>
      </main>
    </PageTransition>
  );
}
