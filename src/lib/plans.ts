import { priceLookupKeys } from "@crimson-bench/core/stripe";
import { disCatalogId } from "./stripe";

// Subscription plans (BUILD-SPEC §6.7). Stripe product ids follow {appId}_{family}_{slug}.
export const PLANS = {
  basic: { name: "Basic", monthly: "$9.99", yearly: "$7.99" },
  pro: { name: "Pro", monthly: "$14.99", yearly: "$11.99" },
  family: { name: "Family", monthly: "$24.99", yearly: "$19.99" },
  firm: { name: "Firm", monthly: "$49", yearly: "$39" },
} as const;

export type PlanKey = keyof typeof PLANS;
export type Cadence = "monthly" | "yearly";

export function isPlanKey(v: string): v is PlanKey {
  return v in PLANS;
}

export function planProductId(plan: PlanKey): string {
  return disCatalogId("plan", plan);
}

/** The Stripe price lookup_key for a plan + cadence (resolved to a price id at checkout). */
export function planPriceLookupKey(plan: PlanKey, cadence: Cadence): string {
  const keys = priceLookupKeys(planProductId(plan));
  return cadence === "yearly" ? keys.yearly : keys.monthly;
}
