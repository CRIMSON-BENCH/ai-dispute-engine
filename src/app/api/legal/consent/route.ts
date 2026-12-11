import { NextResponse } from "next/server";
import { requireUser } from "@crimson-bench/core/auth";
import { recordConsent } from "@/lib/matters";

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

  await recordConsent({
    userId,
    scope,
    feature,
    ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined,
    userAgent: req.headers.get("user-agent") || undefined,
  });

  return NextResponse.json({ ok: true });
}
