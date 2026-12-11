import Stripe from "stripe";
import { catalogId, createCheckoutSession, type CheckoutArgs } from "@crimson-bench/core/stripe";
import { SITE } from "./site";

let _stripe: Stripe | null = null;

export function stripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function getStripe(): Stripe {
  if (!_stripe) _stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "");
  return _stripe;
}

/** Canonical product id for this app: `dis_{family}_{slug}` (BUILD-SPEC §3.4). */
export function disCatalogId(family: string, slug: string): string {
  return catalogId({ appId: SITE.appId, family, slug });
}

export async function checkout(args: CheckoutArgs) {
  return createCheckoutSession(getStripe(), args);
}
