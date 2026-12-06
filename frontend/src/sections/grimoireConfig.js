/**
 * Config-driven magical spell titles, leather bindings, and wax seal insignia
 * for each project grimoire card. Matches backend API or local fallback projects cleanly.
 */

export const GRIMOIRE_ENTRIES = [
  {
    match: ["smartcare", "lifeshare", "hospital"],
    spellTitle: "Tome of Healing & Living Queues",
    volume: "Tome I",
    sealMonogram: "S",
    sealColor: "#991b1b",
    leather: "from-[#4b1216] via-[#2b090d] to-[#120406]",
  },
  {
    match: ["udhaar", "ledger"],
    spellTitle: "Codex of Hinglish Ledger Alchemy",
    volume: "Tome II",
    sealMonogram: "U",
    sealColor: "#065f46",
    leather: "from-[#0e3929] via-[#072118] to-[#04110c]",
  },
  {
    match: ["apna", "bazar", "kirana"],
    spellTitle: "Scroll of Swift Neighbourhood Trade",
    volume: "Tome III",
    sealMonogram: "A",
    sealColor: "#1d4ed8",
    leather: "from-[#12264a] via-[#0a1730] to-[#050c19]",
  },
  {
    match: ["kiet", "moodle", "lms"],
    spellTitle: "Grimoire of Scholarly Trials",
    volume: "Tome IV",
    sealMonogram: "K",
    sealColor: "#9a3412",
    leather: "from-[#3e2409] via-[#241405] to-[#120a02]",
  },
  {
    match: ["expense", "cap", "finance", "wallet"],
    spellTitle: "Chronicle of Golden Coffers",
    volume: "Tome V",
    sealMonogram: "E",
    sealColor: "#0f766e",
    leather: "from-[#0f3439] via-[#082024] to-[#041012]",
  },
];

const FALLBACK_LEATHERS = {
  "cyan-violet": "from-[#4b1216] via-[#2b090d] to-[#120406]",
  "violet-emerald": "from-[#0e3929] via-[#072118] to-[#04110c]",
  "cyan-blue": "from-[#12264a] via-[#0a1730] to-[#050c19]",
  "indigo-cyan": "from-[#3e2409] via-[#241405] to-[#120a02]",
  "emerald-cyan": "from-[#0f3439] via-[#082024] to-[#041012]",
  "purple-pink": "from-[#3d1432] via-[#240a1d] to-[#12040e]",
};

const CATEGORY_SPELL_DEFAULTS = {
  "AI / ML": "Arcane Scroll of Machine Foresight",
  "Real-Time": "Chronicle of Instant Enchantments",
  "Full-Stack": "Compendium of Enduring Architecture",
};

/**
 * Resolves grimoire metadata for any API or fallback project object.
 */
export function getGrimoireMeta(project, index = 0) {
  const haystack = `${project.slug || ""} ${project.title || ""}`.toLowerCase();
  const matched = GRIMOIRE_ENTRIES.find((entry) =>
    entry.match.some((kw) => haystack.includes(kw))
  );

  if (matched) return matched;

  const firstLetter = (project.title || "G").trim().charAt(0).toUpperCase() || "G";
  return {
    spellTitle:
      CATEGORY_SPELL_DEFAULTS[project.category] || "Enchanted Folio of Applied Craft",
    volume: `Tome ${index + 1}`,
    sealMonogram: firstLetter,
    sealColor: "#991b1b",
    leather:
      FALLBACK_LEATHERS[project.previewTheme] || FALLBACK_LEATHERS["cyan-violet"],
  };
}
