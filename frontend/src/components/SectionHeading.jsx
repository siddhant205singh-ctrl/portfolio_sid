import { motion } from "framer-motion";

/**
 * Consistent wizarding section heading with mono index eyebrow and Cinzel display title.
 */
export default function SectionHeading({ eyebrow, title, subtitle, align = "left" }) {
  const alignment = align === "center" ? "mx-auto text-center" : "";

  return (
    <motion.div
      data-floatable="true"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, ease: "easeOut" }}
      className={`mb-12 max-w-2xl ${alignment}`}
    >
      <span className="inline-flex items-center gap-2 rounded-full border border-amber-600/35 bg-amber-500/10 px-3.5 py-1 font-mono text-xs font-medium tracking-wider uppercase text-amber-800 dark:border-amber-400/30 dark:text-amber-300">
        {eyebrow}
      </span>
      <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#26190d] sm:text-4xl lg:text-5xl dark:text-[#f6eed9]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-3 text-base leading-relaxed text-[#5c442c] sm:text-lg dark:text-[#c2b59b]">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
}
