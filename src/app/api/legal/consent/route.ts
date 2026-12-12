import { NextResponse } from "next/server";
import { requireUser } from "@crimson-bench/core/auth";
import { recordConsent } from "@/lib/matters";
import { notifyAccountWelcome, currentUserContact } from "@/lib/notify";

export const dynamic = "force-dynamic";

// Records a consent event. scope "signup" is also captured on the /account landing;
// scope "tool" is posted by PerRunConsent before each AI legal output (owner's SET 3).
export async function POST(req: Request) {
  let userId: string;
  try {
    userId = await requireUser();
  } catch {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    scope?: string;
    feature?: string;
  };
  const scope = body.scope === "tool" ? "tool" : "signup";
  const feature = typeof body.feature === "string" ? body.feature : undefined;

  const { firstSignup } = await recordConsent({
    userId,
    scope,
    feature,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined,
    userAgent: req.headers.get("user-agent") || undefined,
  });

  // Account welcome on first signup only (best-effort; UPL footer injected by cb-core).
  if (firstSignup) {
    const contact = await currentUserContact();
    if (contact) {
      await notifyAccountWelcome({
        to: contact.email,
        name: contact.firstName,
        idempotencyKey: `${userId}:account-welcome`,
      });
    }
  }

  return NextResponse.json({ ok: true });
}
