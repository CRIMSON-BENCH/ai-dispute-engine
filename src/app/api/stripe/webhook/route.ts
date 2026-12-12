import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe, stripeConfigured } from "@/lib/stripe";
import { recordEntitlement, setEntitlementStatus } from "@/lib/entitlements";

export const dynamic = "force-dynamic";

// Stripe webhook — signature-verified; records/updates entitlements. Public (Stripe calls it),
// so it is NOT in the protected middleware matcher; the signature is the authentication.
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripeConfigured() || !secret) {
    return NextResponse.json({ error: "stripe_unavailable" }, { status: 503 });
  }

  const sig = req.headers.get("stripe-signature") ?? "";
  const body = await req.text();

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(body, sig, secret);
  } catch {
    return NextResponse.json({ error: "bad_signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object as Stripe.Checkout.Session;
        const userId = s.client_reference_id;
        const plan = s.metadata?.plan;
        const oneoff = s.metadata?.oneoff;
        if (userId && plan) {
          const subId =
            typeof s.subscription === "string" ? s.subscription : s.subscription?.id ?? s.id;
          await recordEntitlement({
            userId,
            kind: "plan",
            ref: plan,
            status: "active",
            stripeId: subId,
          });
        } else if (userId && oneoff) {
          // À-la-carte purchase (payment mode): grant a permanent one-off entitlement by SKU.
          const payId =
            typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent?.id ?? s.id;
          await recordEntitlement({
            userId,
            kind: "oneoff",
            ref: oneoff,
            status: "active",
            stripeId: payId,
          });
        }
        break;
      }
      case "customer.subscription.updated": {
        const sub = event.data.object as Stripe.Subscription;
        await setEntitlementStatus(sub.id, sub.status === "active" ? "active" : sub.status);
        break;
      }
      case "customer.subscription.deleted": {
        const sub = event.data.object as Stripe.Subscription;
        await setEntitlementStatus(sub.id, "canceled");
        break;
      }
    }
  } catch (e) {
    console.error("stripe webhook handler failed", e);
    // Still 200 so Stripe does not retry forever on a transient DB issue.
  }

  return NextResponse.json({ received: true });
}
