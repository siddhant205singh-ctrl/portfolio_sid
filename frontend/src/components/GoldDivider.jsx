/**
 * Ornate enchanted gold filigree divider placed between portfolio sections.
 */
export default function GoldDivider() {
  return (
    <div aria-hidden="true" className="mx-auto my-2 flex max-w-4xl items-center gap-4 px-6 opacity-80">
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-amber-700/45 to-amber-500/70 dark:via-amber-400/35 dark:to-amber-300/70" />
      <svg viewBox="0 0 40 20" className="h-5 w-10 text-amber-700 dark:text-amber-400" fill="none">
        <path
          d="M20 2 L24 10 L20 18 L16 10 Z"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="currentColor"
          fillOpacity="0.25"
        />
        <circle cx="8" cy="10" r="2" fill="currentColor" />
        <circle cx="32" cy="10" r="2" fill="currentColor" />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-l from-transparent via-amber-700/45 to-amber-500/70 dark:via-amber-400/35 dark:to-amber-300/70" />
    </div>
  );
}
