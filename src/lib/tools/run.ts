import { generate } from "@/lib/ai";
import { verifyCitations } from "@/lib/citations/verify";
import type { ToolSpec } from "./types";

export interface CitationMeta {
  verified: string[];
  removed: string[];
  allVerified: boolean;
  /** ISO timestamp the citations were checked against source — stamped on the Citation Report. */
  checkedAt: string;
  sources: { label: string; citation: string; url?: string; note?: string }[];
}

export interface RunResult {
  text: string;
  ref: string;
  tokensCharged: number;
  citationMeta: CitationMeta | null;
}

/**
 * Run a tool's paid generation with the verified-citation constraint + verification pass.
 * Shared by the in-app route and the public API so both behave identically. Metered via
 * cb-core (wallet debit→run→settle); throws InsufficientTokens / AiNotConfigured upward.
 */
export type OutputLanguage = "en" | "es";

export async function runTool(
  spec: ToolSpec,
  input: Record<string, string>,
  userId: string,
  wantPremium: boolean,
  language: OutputLanguage = "en",
): Promise<RunResult> {
  const allowed = spec.allowedCitations ? spec.allowedCitations(input) : [];
  let prompt = spec.prompt(input);
  if (spec.allowedCitations) {
    prompt +=
      "\n\n" +
      (allowed.length
        ? "VERIFIED CITATIONS YOU MAY USE (cite ONLY these, exactly as written; never invent, alter, or add any statute or case citation):\n" +
          allowed.map((a) => `- ${a.citation}${a.note ? ` — ${a.note}` : ""}`).join("\n")
        : "No verified statute citations are available for this state and dispute. Do NOT cite any specific statute or case number — describe the applicable rule in plain words only.");
  }
  if (language === "es") {
    // Write the output in Spanish but keep citation identifiers verbatim so the verification
    // layer still matches them (citations are language-agnostic tokens).
    prompt +=
      "\n\nWrite the ENTIRE output in natural, fluent Spanish (español), in a formal register. " +
      "Keep every statute or case citation EXACTLY as given in Latin/English characters (do not " +
      "translate or alter citation identifiers). Keep legal terms accurate.";
  }

  const tier = wantPremium && spec.opusUpgrade ? "premium" : spec.tier;
  const result = await generate(spec.feature, {
    userId,
    tier,
    system: spec.system,
    prompt,
    maxTokens: 2000,
  });

  let text = result.text;
  let citationMeta: CitationMeta | null = null;
  if (spec.allowedCitations) {
    const v = verifyCitations(result.text, allowed);
    text = v.text;
    citationMeta = {
      verified: v.verified,
      removed: v.removed,
      allVerified: v.allVerified,
      checkedAt: new Date().toISOString(),
      sources: allowed.map((a) => ({ label: a.label, citation: a.citation, url: a.url, note: a.note })),
    };
  }

  return { text, ref: result.ref, tokensCharged: result.tokensCharged, citationMeta };
}
