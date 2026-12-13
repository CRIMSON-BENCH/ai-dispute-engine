import type { Citation } from "./db";

// A run of capitalized code-name tokens (optionally a leading number like "15") ending in
// "§ <section>". Matches: 15 U.S.C. § 1692g · Cal. Civ. Code § 1950.5 · Ala. Code § 35-9A-201 ·
// Alaska Stat. § 34.03.070 · Tex. Prop. Code § 92.103. A lowercase word (e.g. "to") breaks the run.
const CITE_RE = /((?:\d+\s+)?(?:[A-Z][A-Za-z.&'’-]*\s+){1,6}§+\s*[\w.\-()]+)/g;

// Sentence-initial prose words that can get swept into the run; trimmed from the front.
const STOPWORDS = new Set([
  "under", "per", "see", "pursuant", "according", "the", "as", "in", "of", "and", "your",
  "my", "this", "that", "it", "also", "section", "sec", "a", "an", "to", "for", "by",
  "is", "are", "was", "cite", "cites", "cited", "citing", "citation",
]);

/** Normalize a raw regex match down to just the citation (drop leading prose + trailing punctuation). */
function clean(raw: string): string {
  let s = raw.replace(/\s+/g, " ").trim().replace(/[.,;:)\]\s]+$/, "");
  const tokens = s.split(" ");
  while (tokens.length > 2 && STOPWORDS.has(tokens[0].replace(/[.,]/g, "").toLowerCase())) {
    tokens.shift();
  }
  return tokens.join(" ");
}

function norm(c: string): string {
  return c
    .replace(/\s+/g, " ")
    .replace(/§+/g, "§")
    .replace(/[.,;:]+$/, "")
    .trim()
    .toLowerCase();
}

export function extractCitations(text: string): string[] {
  const matches = text.match(CITE_RE) ?? [];
  return Array.from(new Set(matches.map(clean)));
}

export interface VerifyResult {
  text: string;
  verified: string[];
  removed: string[];
  allVerified: boolean;
}

/**
 * The anti-hallucination guarantee: keep a citation only if it is in the verified `allowed` set;
 * replace any other with neutral wording. A fabricated statute can never reach the user, and
 * real (allowed) citations are preserved intact.
 */
export function verifyCitations(text: string, allowed: Citation[]): VerifyResult {
  const allowedNorm = new Set(allowed.map((a) => norm(a.citation)));
  const verified: string[] = [];
  const removed: string[] = [];

  const out = text.replace(CITE_RE, (match) => {
    const c = clean(match);
    if (allowedNorm.has(norm(c))) {
      verified.push(c);
      return match; // keep the citation (and any leading prose) exactly
    }
    removed.push(c);
    return "the applicable statute";
  });

  return {
    text: out,
    verified: Array.from(new Set(verified)),
    removed: Array.from(new Set(removed)),
    allVerified: removed.length === 0,
  };
}
