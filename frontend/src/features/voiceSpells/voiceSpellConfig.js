/**
 * Registry of spoken spells, phonetic mishearing aliases, fuzzy phonetic matcher,
 * and friendly error copy for Web Speech API voice spell casting.
 */

export const VOICE_MESSAGES = {
  listeningPrompt: "Listening... speak a spell",
  heardPrefix: "Heard:",
  fallbackError: "The spell didn't reach me, try again, or type it",
  quickHints: "Lumos · Nox · Accio books · Wingardium · Patronus · Alohomora · Settle",
  errorDetails: {
    unsupported: "Speech recognition isn't supported in this browser — use Chrome/Edge or type/click any spell.",
    "not-allowed": "Microphone permission was denied — allow mic access or type/click any spell.",
    "service-not-allowed": "Microphone permission was blocked — allow mic access or type/click any spell.",
    "no-speech": "No spell was heard clearly — speak closer to your mic or try typing it.",
    "audio-capture": "No microphone was found — check your mic input or type/click any spell.",
    network: "Speech service network hiccup — check connection, retry, or type any spell.",
    unknown: "Try speaking clearly or type any spell on your keyboard.",
  },
};

export const VOICE_SPELLS = [
  {
    name: "wingardium leviosa",
    action: "activateAntigravity",
    aliases: [
      "wingardium leviosa",
      "wingardium",
      "wing gardium",
      "win guardium",
      "win guardium leviosa",
      "wingardium levi osa",
      "wing guardian",
      "wind guardian",
      "when guardian",
      "win guardian",
      "winguardium",
      "leviosa",
      "levi o sa",
      "levi osa",
      "levy osa",
      "levy o sa",
      "anti gravity",
      "antigravity",
    ],
  },
  {
    name: "gravitas",
    action: "deactivateAntigravity",
    aliases: [
      "gravitas",
      "gravity",
      "gravity restore",
      "restore gravity",
      "settle everything",
      "settle down",
      "settle",
      "finite incantatem",
      "finite",
      "stop floating",
    ],
  },
  {
    name: "lumos",
    action: "lumos",
    aliases: [
      "lumos maxima",
      "lumos",
      "lumas",
      "lumus",
      "loomos",
      "looms",
      "loomis",
      "loo mos",
      "blue moss",
      "lou moss",
      "light mode",
    ],
  },
  {
    name: "nox",
    action: "nox",
    aliases: ["nox", "knox", "nocks", "knocks", "nux", "dark mode"],
  },
  {
    name: "accio resume",
    action: "accioResume",
    aliases: [
      "accio resume",
      "axio resume",
      "ask your resume",
      "ask you resume",
      "open resume",
      "download resume",
      "get resume",
    ],
  },
  {
    name: "accio projects",
    action: "accioProjects",
    aliases: [
      "accio projects",
      "accio project",
      "accio book",
      "accio books",
      "accio spellbooks",
      "axio projects",
      "axio book",
      "ask your projects",
      "ask your book",
      "ask your books",
      "open projects",
      "open spellbooks",
    ],
  },
  {
    name: "accio",
    action: "accio",
    aliases: [
      "accio platform",
      "accio",
      "acchio",
      "ackio",
      "akio",
      "akiyo",
      "axio",
      "ashio",
      "ashiyo",
      "asho",
      "asio",
      "achoo",
      "atcho",
      "ackeyo",
      "actio",
      "aqio",
      "ekio",
      "ask you",
      "as you",
      "ask your",
      "as your",
      "act you",
      "hack you",
      "at you",
      "fuck you",
      "f you",
    ],
  },
  {
    name: "incendio",
    action: "incendio",
    aliases: [
      "incendio",
      "incendium",
      "in send io",
      "in send you",
      "in cendio",
      "in sandeo",
      "ignite",
      "fire spell",
    ],
  },
  {
    name: "expecto patronum",
    action: "patronus",
    aliases: [
      "expecto patronum",
      "expecto patronus",
      "expect patronum",
      "expect a patronum",
      "expect to patronum",
      "inspector patronum",
      "patronus",
      "patronis",
      "patron us",
      "summon patronus",
    ],
  },
  {
    name: "alohomora",
    action: "alohomora",
    aliases: [
      "alohomora",
      "alomora",
      "alo mora",
      "almohora",
      "alohamora",
      "aloha mora",
      "allo mora",
      "allomora",
      "alhomora",
      "olohomora",
      "elohomora",
      "alohamura",
      "alohomoro",
      "halo mora",
      "hello mora",
      "allow mora",
      "open contact",
      "unlock contact",
    ],
  },
];

const SPELL_BY_ACTION = Object.fromEntries(VOICE_SPELLS.map((s) => [s.action, s]));

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Pre-sort alias pairs longest-first so "accio resume" and "accio projects" beat "accio"
const MATCHERS = VOICE_SPELLS.flatMap((spell) =>
  spell.aliases.map((alias) => {
    const normalized = alias.toLowerCase().trim();
    return {
      spell,
      normalizedAlias: normalized,
      regex: new RegExp(`(?:^|\\s)${escapeRegex(normalized)}(?:$|\\s)`),
    };
  })
).sort((a, b) => b.normalizedAlias.length - a.normalizedAlias.length);

/**
 * Collapses silent H, doubled consonants, and common English-to-Latin vowel/cluster
 * variations so similar pronunciations (e.g. "alohomora" vs "alomora", "ackio" vs "akio") match cleanly.
 */
function phoneticFold(word) {
  return word
    .toLowerCase()
    .replace(/[^a-z]/g, "")
    .replace(/ph/g, "f")
    .replace(/qu/g, "k")
    .replace(/c([ei])/g, "s$1")
    .replace(/[cqx]/g, "k")
    .replace(/h/g, "")
    .replace(/(.)\1+/g, "$1");
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 3) return 99;
  const dp = Array.from({ length: m + 1 }, (_, i) => i);
  for (let j = 1; j <= n; j += 1) {
    let prev = dp[0];
    dp[0] = j;
    for (let i = 1; i <= m; i += 1) {
      const temp = dp[i];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i] = Math.min(dp[i] + 1, dp[i - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[m];
}

const ACCIO_PHONETIC_ROOTS = ["akio", "akiyo", "ashio", "asho", "atio", "asio", "eki"];
const FUZZY_LONG_TARGETS = [
  { key: "alomora", maxDist: 2, action: "alohomora" },
  { key: "alohamora", maxDist: 2, action: "alohomora" },
  { key: "alomara", maxDist: 2, action: "alohomora" },
  { key: "wingardium", maxDist: 2, action: "activateAntigravity" },
  { key: "leviosa", maxDist: 1, action: "activateAntigravity" },
  { key: "gravitas", maxDist: 2, action: "deactivateAntigravity" },
  { key: "insendio", maxDist: 2, action: "incendio" },
  { key: "patronus", maxDist: 2, action: "patronus" },
  { key: "patronum", maxDist: 2, action: "patronus" },
  { key: "ekspekto", maxDist: 2, action: "patronus" },
  { key: "lumos", maxDist: 1, action: "lumos" },
];

function buildTokenCandidates(words) {
  const candidates = [...words];
  for (let i = 0; i < words.length - 1; i += 1) {
    candidates.push(words[i] + words[i + 1]);
    if (i < words.length - 2) {
      candidates.push(words[i] + words[i + 1] + words[i + 2]);
    }
  }
  return candidates;
}

function isNearAccioToken(token) {
  const folded = phoneticFold(token);
  if (folded.length < 3 || folded.length > 8) return false;
  if (!/^[aeo]/.test(folded)) return false;
  return ACCIO_PHONETIC_ROOTS.some((root) => levenshtein(folded, root) <= 1);
}

function resolveAccioTarget(cleaned, fallbackSpell) {
  if (/\b(resumes?|cv|curriculum)\b/.test(cleaned)) {
    return SPELL_BY_ACTION.accioResume;
  }
  if (/\b(projects?|books?|spellbooks?|portfolio)\b/.test(cleaned)) {
    return SPELL_BY_ACTION.accioProjects;
  }
  return fallbackSpell;
}

const BARE_ACCIO_PHRASE_SUFFIXES = [
  "ask you",
  "as you",
  "ask your",
  "as your",
  "act you",
  "hack you",
  "at you",
  "fuck you",
  "f you",
];

function normalizeTranscriptText(rawTranscript) {
  return rawTranscript
    .toLowerCase()
    .replace(/\bf\*+(?=\s|$)/g, "fuck")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Matches spoken transcript (interim or final) against configured spells, phonetic
 * pronunciation aliases, and fuzzy phonetic near-misses (especially Alohomora & Accio).
 */
export function matchSpokenSpell(rawTranscript) {
  if (!rawTranscript) return null;
  const cleaned = normalizeTranscriptText(rawTranscript);

  if (!cleaned) return null;

  // 1. Exact alias phrase match (longest first)
  for (const entry of MATCHERS) {
    if (entry.regex.test(cleaned)) {
      if (entry.spell.action === "accio") {
        return resolveAccioTarget(cleaned, entry.spell);
      }
      return entry.spell;
    }
  }

  // 2. Phonetic near-miss & merged token scan
  const words = cleaned.split(" ").filter(Boolean);
  const candidates = buildTokenCandidates(words);

  // Detect any pronunciation close to "accio" + optional target ("resume", "book", "projects")
  if (candidates.some((cand) => isNearAccioToken(cand))) {
    return resolveAccioTarget(cleaned, SPELL_BY_ACTION.accio);
  }

  // Fuzzy phonetic match on multi-syllable spells ("alomora", "almora", "wingardium", etc.)
  for (const cand of candidates) {
    const folded = phoneticFold(cand);
    if (folded.length < 5) continue;
    for (const target of FUZZY_LONG_TARGETS) {
      if (levenshtein(folded, target.key) <= target.maxDist) {
        return SPELL_BY_ACTION[target.action];
      }
    }
  }

  return null;
}

/**
 * Checks if an interim utterance ends on an Accio pronunciation without its target yet.
 */
export function isBareAccioPrefix(spell, rawTranscript) {
  if (!spell || spell.action !== "accio" || !rawTranscript) return false;
  const cleaned = normalizeTranscriptText(rawTranscript);
  if (!cleaned) return false;
  if (BARE_ACCIO_PHRASE_SUFFIXES.some((suffix) => cleaned.endsWith(suffix))) {
    return true;
  }
  const words = cleaned.split(" ").filter(Boolean);
  if (words.length === 0) return false;
  const last = words[words.length - 1];
  const lastTwo = words.length >= 2 ? words.slice(-2).join("") : "";
  return isNearAccioToken(last) || isNearAccioToken(lastTwo);
}
