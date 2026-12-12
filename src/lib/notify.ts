// Transactional email seam for AI Dispute Engine.
//
// All sends go through @crimson-bench/core/email (the single shared Resend key, one verified
// domain, per-app From resolved from env). Because NEXT_PUBLIC_APP_ID=dis, every template renders
// the "dis" brand — so the operative UPL footer ("AI Dispute Engine is not a law firm and does not
// provide legal advice. Using it does not create an attorney–client relationship…") is injected
// into the HTML and text of EVERY email here, automatically. We also pass appId explicitly so the
// disclaimer is guaranteed even if the env var is ever unset.
//
// These are all TRANSACTIONAL (service) templates — no marketing, no unsubscribe injection.
// Every function is best-effort: it never throws into its caller and never blocks a webhook ack or
// a tool response. With no RESEND_API_KEY set, cb-core simulates the send (logs, no delivery), so
// this is fully build- and preview-safe.

import "server-only";
import { getCurrentUser } from "@crimson-bench/core/auth";
import { sendTransactional, type EmailSendResult } from "@crimson-bench/core/email";
import { SITE } from "./site";

const APP_ID = SITE.appId; // "dis"

/** Resolve the signed-in user's email + first name from Clerk (or null if none/unavailable). */
export async function currentUserContact(): Promise<{ email: string; firstName?: string } | null> {
  try {
    const user = await getCurrentUser();
    if (!user) return null;
    const primary =
      user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId)?.emailAddress ??
      user.emailAddresses[0]?.emailAddress;
    if (!primary) return null;
    return { email: primary, firstName: user.firstName ?? undefined };
  } catch {
    return null;
  }
}

/** Format a Stripe minor-unit amount (cents) into a currency string, e.g. 1499 → "$14.99". */
export function formatAmount(amountMinor: number | null | undefined, currency = "usd"): string {
  const major = (amountMinor ?? 0) / 100;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: (currency || "usd").toUpperCase(),
    }).format(major);
  } catch {
    return `$${major.toFixed(2)}`;
  }
}

async function safe(send: () => Promise<EmailSendResult>, label: string): Promise<void> {
  try {
    const r = await send();
    if (!r.ok) console.error(`[notify] ${label} failed:`, r.error);
  } catch (e) {
    console.error(`[notify] ${label} threw:`, e);
  }
}

/** Purchase receipt — fired on a completed Stripe checkout (plan or one-off). */
export async function notifyPurchaseReceipt(opts: {
  to: string;
  orderId: string;
  itemName: string;
  total: string;
  currency?: string;
  cardBrand?: string;
  last4?: string;
  name?: string;
  invoiceUrl?: string;
  idempotencyKey?: string;
}): Promise<void> {
  await safe(
    () =>
      sendTransactional({
        to: opts.to,
        appId: APP_ID,
        template: "receipt",
        idempotencyKey: opts.idempotencyKey,
        data: {
          name: opts.name,
          orderId: opts.orderId,
          items: [{ name: opts.itemName, amount: opts.total }],
          total: opts.total,
          currency: opts.currency,
          cardBrand: opts.cardBrand,
          last4: opts.last4,
          invoiceUrl: opts.invoiceUrl,
        },
      }),
    "receipt",
  );
}

/** Subscription welcome — fired when a Stripe subscription is created. */
export async function notifySubscriptionWelcome(opts: {
  to: string;
  name?: string;
  planName?: string;
  idempotencyKey?: string;
}): Promise<void> {
  await safe(
    () =>
      sendTransactional({
        to: opts.to,
        appId: APP_ID,
        template: "welcome",
        idempotencyKey: opts.idempotencyKey,
        data: {
          name: opts.name,
          firstActionLabel: "Draft your first letter",
          firstActionUrl: `${SITE.url}/tools/demand-letter`,
          dashboardUrl: `${SITE.url}/account`,
        },
      }),
    "subscription-welcome",
  );
}

/** Account welcome — fired once, on a user's first signup consent. */
export async function notifyAccountWelcome(opts: {
  to: string;
  name?: string;
  idempotencyKey?: string;
}): Promise<void> {
  await safe(
    () =>
      sendTransactional({
        to: opts.to,
        appId: APP_ID,
        template: "welcome",
        idempotencyKey: opts.idempotencyKey,
        data: {
          name: opts.name,
          firstActionLabel: "Explore your tools",
          firstActionUrl: `${SITE.url}/tools`,
          dashboardUrl: `${SITE.url}/account`,
        },
      }),
    "account-welcome",
  );
}

/** "Your letter/packet is ready" — fired after a successful metered AI generation. */
export async function notifyAssetReady(opts: {
  to: string;
  artifactLabel: string;
  resultUrl: string;
  name?: string;
  summary?: string;
  idempotencyKey?: string;
}): Promise<void> {
  await safe(
    () =>
      sendTransactional({
        to: opts.to,
        appId: APP_ID,
        template: "asset-ready",
        idempotencyKey: opts.idempotencyKey,
        data: {
          name: opts.name,
          artifactLabel: opts.artifactLabel,
          resultUrl: opts.resultUrl,
          summary: opts.summary,
        },
      }),
    "asset-ready",
  );
}

/** Payment failed — fired on a failed Stripe invoice charge. */
export async function notifyPaymentFailed(opts: {
  to: string;
  amount: string;
  reason?: string;
  name?: string;
  updateUrl?: string;
  idempotencyKey?: string;
}): Promise<void> {
  await safe(
    () =>
      sendTransactional({
        to: opts.to,
        appId: APP_ID,
        template: "payment-failed",
        idempotencyKey: opts.idempotencyKey,
        data: {
          name: opts.name,
          amount: opts.amount,
          reason: opts.reason,
          updateUrl: opts.updateUrl ?? `${SITE.url}/account`,
        },
      }),
    "payment-failed",
  );
}
