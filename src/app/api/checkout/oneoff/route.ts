import { NextResponse } from "next/server";
import { requireUser } from "@crimson-bench/core/auth";
import { checkout, stripeConfigured } from "@/lib/stripe";
import { oneOffBySku, checkoutPriceKey } from "@/lib/catalog";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

// À-la-carte (one-off) checkout — payment mode, for non-subscribers buying a single
// letter / kit / tool / add-on (owner Set 2: subscription + one-offs). The webhook grants a
// `kind:"oneoff"` entitlement keyed by the SKU so entitlements.ownsProduct() unlocks it.
export async function POST(req: Request) {
  if (!stripeConfigured()) {
    return NextResponse.json({ error: "stripe_unavailable" }, { status: 503 });
  }

  let userId: string;
  try {
    userId = await requireUser();
  } catch {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as { sku?: string };
  const product = body.sku ? oneOffBySku(body.sku) : undefined;
  if (!product) {
    return NextResponse.json({ error: "unknown_sku" }, { status: 400 });
  }

  try {
    const session = await checkout({
      mode: "payment",
      // CANON: charge the shared family/tool/add-on tier price — the specific SKU is recorded
      // in metadata (and our DB on the webhook), never as a per-SKU Stripe product.
      lookupKey: checkoutPriceKey(product),
      // Land on a dedicated dynamic success page (fires the one-off "paid" conversion), then
      // forward back to the product — keeps the 30k static catalog pages free of tracking params.
      successUrl: `${SITE.url}/checkout/success?to=${encodeURIComponent(product.href)}`,
      cancelUrl: `${SITE.url}${product.href}?purchase=cancel`,
      clientReferenceId: userId,
      allowPromotionCodes: true,
      metadata: { oneoff: product.sku, kind: product.kind, app_id: SITE.appId },
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("one-off checkout failed", e);
    return NextResponse.json({ error: "checkout_failed" }, { status: 500 });
  }
}
