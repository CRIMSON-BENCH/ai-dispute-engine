import { NextResponse } from "next/server";
import { requireUser } from "@crimson-bench/core/auth";
import { ownsProduct } from "@/lib/entitlements";
import { sku } from "@/lib/catalog";
import {
  mailConfigured,
  sendCertifiedLetter,
  validateAddress,
  MailNotConfiguredError,
  type MailAddress,
} from "@/lib/mail";

// Send a generated letter by certified mail. Gated by the certified-mail add-on entitlement, and
// a no-op (503) until the owner connects a provider. The user initiates every send explicitly.
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const ADDON_SKU = sku("addon", "certified-mail");

export async function POST(req: Request) {
  let userId: string;
  try {
    userId = await requireUser();
  } catch {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    to?: Partial<MailAddress>;
    letter?: string;
    title?: string;
  };

  const letter = (body.letter ?? "").trim();
  if (!letter) return NextResponse.json({ error: "missing_letter" }, { status: 400 });

  const missing = validateAddress(body.to ?? {});
  if (missing.length) {
    return NextResponse.json({ error: "missing_address", fields: missing }, { status: 400 });
  }

  // Entitlement gate: the certified-mail add-on must be owned.
  if (!(await ownsProduct(userId, ADDON_SKU))) {
    return NextResponse.json(
      { error: "needs_addon", sku: ADDON_SKU, upsellUrl: "/pricing" },
      { status: 402 },
    );
  }

  // Owner-gated: no provider connected yet → clean, non-failing response.
  if (!mailConfigured()) {
    return NextResponse.json({ error: "provider_not_connected" }, { status: 503 });
  }

  try {
    const result = await sendCertifiedLetter(
      body.to as MailAddress,
      letter,
      body.title ? `${body.title} — ${ADDON_SKU}` : "Dispute letter",
    );
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    if (e instanceof MailNotConfiguredError) {
      return NextResponse.json({ error: "provider_not_connected" }, { status: 503 });
    }
    console.error("certified mail send failed", e);
    return NextResponse.json({ error: "mail_failed" }, { status: 502 });
  }
}
