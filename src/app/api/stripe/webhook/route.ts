import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe, stripeConfigured } from "@/lib/stripe";
import { recordEntitlement, setEntitlementStatus } from "@/lib/entitlements";
import {
  notifyPurchaseReceipt,
  notifySubscriptionWelcome,
  notifyPaymentFailed,
  formatAmount,
} from "@/lib/notify";

export const dynamic = "force-dynamic";

// Resolve a customer's email + name from a Stripe customer ref (id or expanded object).
// Best-effort — returns null on any error or a deleted/anonymous customer.
async function stripeCustomerContact(
  customer: string | Stripe.Customer | Stripe.DeletedCustomer | null | undefined,
): Promise<{ email: string; name?: string } | null> {
  try {
    if (!customer) return null;
    let cust: Stripe.Customer | null = null;
    if (typeof customer === "string") {
      const c = await getStripe().customers.retrieve(customer);
      if (!(c as Stripe.DeletedCustomer).deleted) cust = c as Stripe.Customer;
    } else if (!(customer as Stripe.DeletedCustomer).deleted) {
      cust = customer as Stripe.Customer;
    }
    return cust?.email ? { email: cust.email, name: cust.name ?? undefined } : null;
  } catch {
    return null;
  }
}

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
        // Purchase receipt (best-effort). cb-core injects the UPL footer; idempotent on event.id.
        {
          const buyerEmail = s.customer_details?.email ?? s.customer_email ?? null;
          if (buyerEmail && (plan || oneoff)) {
            await notifyPurchaseReceipt({
              to: buyerEmail,
              name: s.customer_details?.name ?? undefined,
              orderId: s.id,
              itemName: plan ? `${plan} plan` : (oneoff as string),
              total: formatAmount(s.amount_total, s.currency ?? "usd"),
              currency: (s.currency ?? "usd").toUpperCase(),
              idempotencyKey: event.id,
            });
          }
        }
        break;
      }
      case "customer.subscription.created": {
        // Subscription welcome (best-effort). cb-core injects the UPL footer; idempotent on event.id.
        const sub = event.data.object as Stripe.Subscription;
        const contact = await stripeCustomerContact(sub.customer);
        if (contact) {
          await notifySubscriptionWelcome({
            to: contact.email,
            name: contact.name?.split(" ")[0],
            idempotencyKey: event.id,
          });
        }
        break;
      }
      case "invoice.payment_failed": {
        // Payment-failed notice (best-effort). cb-core injects the UPL footer; idempotent on event.id.
        const inv = event.data.object as Stripe.Invoice;
        const email =
          inv.customer_email ?? (await stripeCustomerContact(inv.customer))?.email ?? null;
        if (email) {
          await notifyPaymentFailed({
            to: email,
            name: inv.customer_name?.split(" ")[0],
            amount: formatAmount(inv.amount_due, inv.currency ?? "usd"),
            idempotencyKey: event.id,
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
