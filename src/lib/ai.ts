import {
  meteredGenerate,
  isClaudeConfigured,
  MODELS,
  type GenerateOptions,
  type GenerateResult,
  type ModelTier,
} from "@crimson-bench/core/ai";
import { SITE } from "./site";

export { MODELS, isClaudeConfigured };
export type { GenerateResult, ModelTier };

/** Feature keys for wallet telemetry — one per AI tool in the Features lane. */
export type DisputeFeature =
  | "demand-letter"
  | "dispute-response"
  | "settlement-calculator"
  | "contract-analyzer"
  | "debt-validation"
  | "timeline-builder"
  | "small-claims-wizard"
  | "evidence-to-demand"
  | "response-predictor"
  | "escalation-pack"
  | "doc-vault"
  | "chatbot";

/**
 * The ONLY sanctioned path to paid Claude in this app (BUILD-SPEC §3.3).
 * Wraps cb-core meteredGenerate (wallet.debit → run → wallet.settle), bound to appId "dis".
 *
 * House rule: FREE tools NEVER call this — they emit a deterministic template instead, so
 * there is no free path to paid AI. Default tier = "standard" (Sonnet); pass tier:"premium"
 * for the opt-in Opus "deep analysis" upgrade (owner's SET 2 choice).
 */
export async function generate<T = unknown>(
  feature: DisputeFeature,
  opts: Omit<GenerateOptions<T>, "appId" | "feature">,
): Promise<GenerateResult<T>> {
  return meteredGenerate<T>({ ...opts, appId: SITE.appId, feature });
}
