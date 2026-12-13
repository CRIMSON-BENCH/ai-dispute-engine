import { STATES, type StateInfo } from "@/lib/states";
import { STATE_STATUTES } from "@/lib/statutes";

// The verified-citation source of truth. Every citation surfaced to a letter comes from here —
// real statutes drawn from the app's curated per-state data + well-established federal law.
// The AI may cite ONLY these; anything else is stripped by the verification layer. No hallucinated law.

export interface Citation {
  label: string;
  citation: string;
  url?: string;
  note?: string;
  scope: "federal" | "state";
}

// Federal citations that apply in every state (real, long-standing). Cornell LII permalinks.
const FEDERAL: Record<string, Citation[]> = {
  debt: [
    {
      label: "FDCPA — debt validation",
      citation: "15 U.S.C. § 1692g",
      url: "https://www.law.cornell.edu/uscode/text/15/1692g",
      note: "Right to request validation of a debt within 30 days of first contact.",
      scope: "federal",
    },
    {
      label: "FDCPA — prohibited practices",
      citation: "15 U.S.C. § 1692",
      url: "https://www.law.cornell.edu/uscode/text/15/1692",
      scope: "federal",
    },
  ],
  credit: [
    {
      label: "FCRA — disputing inaccurate information",
      citation: "15 U.S.C. § 1681i",
      url: "https://www.law.cornell.edu/uscode/text/15/1681i",
      scope: "federal",
    },
  ],
  warranty: [
    {
      label: "Magnuson-Moss Warranty Act",
      citation: "15 U.S.C. § 2301",
      url: "https://www.law.cornell.edu/uscode/text/15/2301",
      scope: "federal",
    },
  ],
  consumer: [
    {
      label: "FTC Act — unfair or deceptive acts",
      citation: "15 U.S.C. § 45",
      url: "https://www.law.cornell.edu/uscode/text/15/45",
      scope: "federal",
    },
  ],
};

export function stateByName(name: string): StateInfo | undefined {
  return STATES.find((s) => s.name === name || s.slug === name.toLowerCase());
}

// Pull a citation token out of a free-text entry, e.g.
//   "Lemon Law (Ala. Code § 8-20A-1)" -> "Ala. Code § 8-20A-1"
//   "Ala. Code § 35-9A-201"           -> "Ala. Code § 35-9A-201"
const CITE_TOKEN =
  /(\d+\s+U\.S\.C\.\s*§+\s*[\w.\-]+|[A-Z][A-Za-z.]*(?:\s+[A-Za-z.]+){0,5}\s*§+\s*[\w.\-()]+)/;

function extractToken(s: string): string | null {
  const m = s.match(CITE_TOKEN);
  return m ? m[1].replace(/\s+/g, " ").trim() : null;
}

function labelFor(s: string): string {
  const paren = s.match(/^([^(]+)\(/);
  return (paren ? paren[1] : s.replace(CITE_TOKEN, "")).trim().replace(/[—:-]\s*$/, "") || s.trim();
}

function categoryKeys(category: string): string[] {
  const c = category.toLowerCase();
  const keys: string[] = [];
  if (/deposit|housing|landlord|rent|tenant/.test(c)) keys.push("housing");
  if (/debt|collection|collector/.test(c)) keys.push("debt");
  if (/credit|report/.test(c)) keys.push("credit");
  if (/warranty|lemon|vehicle|car|appliance/.test(c)) keys.push("warranty");
  if (/consumer|refund|deceptive|purchase|merchant|service/.test(c)) keys.push("consumer");
  return keys;
}

/** The verified citations available for a state + dispute category. Only real, curated law. */
export function citationsFor(stateName: string, category: string): Citation[] {
  const out: Citation[] = [];
  const st = stateByName(stateName);
  const keys = categoryKeys(category);

  // Per-state security-deposit statute (real, all 50 states + DC).
  if (st && keys.includes("housing")) {
    const sd = STATE_STATUTES[st.abbreviation];
    if (sd) {
      out.push({
        label: `${st.name} security-deposit statute`,
        citation: sd.relevantCode,
        note: `Deposit must be returned within ${sd.returnDeadlineDays} days; up to ${sd.maxDamagesMultiplier} damages for wrongful withholding.`,
        scope: "state",
      });
    }
  }

  // The state's own curated key statutes + consumer-protection citations (real).
  if (st) {
    for (const ks of st.keyStatutes) {
      const cite = extractToken(ks);
      if (cite) out.push({ label: labelFor(ks) || `${st.name} statute`, citation: cite, scope: "state" });
    }
    for (const kp of st.keyConsumerProtections) {
      const cite = extractToken(kp);
      if (cite) out.push({ label: labelFor(kp), citation: cite, scope: "state" });
    }
  }

  // Federal, matched to the dispute category.
  for (const k of keys) {
    if (FEDERAL[k]) out.push(...FEDERAL[k]);
  }

  // Dedupe by normalized citation.
  const seen = new Set<string>();
  return out.filter((c) => {
    const n = c.citation.replace(/\s+/g, " ").toLowerCase();
    if (seen.has(n)) return false;
    seen.add(n);
    return true;
  });
}
