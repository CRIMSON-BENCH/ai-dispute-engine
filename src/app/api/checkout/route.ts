import { NextResponse } from "next/server";
import { requireUser } from "@crimson-bench/core/auth";
import { checkout, stripeConfigured } from "@/lib/stripe";
import { isPlanKey, planPriceLookupKey, type Cadence } from "@/lib/plans";
import { recordConsent } from "@/lib/matters";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

// Creates a Stripe Checkout Session for a subscription plan (BUILD-SPEC §6.7 tiers).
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

  const body = (await req.json().catch(() => ({}))) as {
    plan?: string;
    cadence?: string;
    ack?: boolean;
  };
  const plan = body.plan ?? "";
  if (!isPlanKey(plan)) {
    return NextResponse.json({ error: "unknown_plan" }, { status: 400 });
  }
  const cadence: Cadence = body.cadence === "yearly" ? "yearly" : "monthly";

  // Per-purchase clickwrap is mandatory (BUILD-SPEC §3.6, UPL). No ack → no checkout.
  if (body.ack !== true) {
    return NextResponse.json({ error: "ack_required" }, { status: 400 });
  }
  // Record the acknowledgement (versioned + timestamped + IP) before taking payment.
  await recordConsent({
    userId,
    scope: "purchase",
    feature: `plan:${plan}`,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined,
    userAgent: req.headers.get("user-agent") || undefined,
  });

  try {
    const session = await checkout({
      mode: "subscription",
      lookupKey: planPriceLookupKey(plan, cadence),
      successUrl: `${SITE.url}/account?checkout=success`,
      cancelUrl: `${SITE.url}/pricing?checkout=cancel`,
      clientReferenceId: userId,
      allowPromotionCodes: true,
      metadata: { plan, cadence, app_id: SITE.appId },
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("checkout failed", e);
    return NextResponse.json({ error: "checkout_failed" }, { status: 500 });
  }
}
