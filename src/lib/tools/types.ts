import type { DisputeFeature } from "@/lib/ai";
import type { Citation } from "@/lib/citations/db";

export type FieldType = "text" | "textarea" | "select" | "state" | "money";

export interface ToolField {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  options?: string[];
  required?: boolean;
  help?: string;
}

/** Serializable config handed to the client ToolRunner (no functions crosses the boundary). */
export interface ToolUi {
  slug: string;
  title: string;
  blurb: string;
  priceUsd: string;
  fields: ToolField[];
  opusUpgrade: boolean;
  outputKind: "letter" | "analysis" | "calculation";
  submitLabel: string;
  /** True when this tool verifies every statute/case cited against a real source. Set by toUi(). */
  verifiesCitations?: boolean;
}

/** Server-only spec: adds the deterministic preview + the metered-Claude prompt. */
export interface ToolSpec extends ToolUi {
  feature: DisputeFeature;
  tier: "standard" | "premium";
  /** Deterministic, template-based output — NO paid AI (house rule: free path never calls Claude). */
  preview: (input: Record<string, string>) => string;
  system: string;
  prompt: (input: Record<string, string>) => string;
  /** Verified citations the AI may use for this request (real statutes only). Enables verification. */
  allowedCitations?: (input: Record<string, string>) => Citation[];
}

export function toUi(s: ToolSpec): ToolUi {
  return {
    slug: s.slug,
    title: s.title,
    blurb: s.blurb,
    priceUsd: s.priceUsd,
    fields: s.fields,
    opusUpgrade: s.opusUpgrade,
    outputKind: s.outputKind,
    submitLabel: s.submitLabel,
    verifiesCitations: Boolean(s.allowedCitations),
  };
}

export const US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado", "Connecticut",
  "Delaware", "Florida", "Georgia", "Hawaii", "Idaho", "Illinois", "Indiana", "Iowa",
  "Kansas", "Kentucky", "Louisiana", "Maine", "Maryland", "Massachusetts", "Michigan",
  "Minnesota", "Mississippi", "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire",
  "New Jersey", "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio",
  "Oklahoma", "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota",
  "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington", "West Virginia",
  "Wisconsin", "Wyoming", "Washington, D.C.",
];
