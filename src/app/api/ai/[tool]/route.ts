import { NextResponse } from "next/server";
import { requireUser } from "@crimson-bench/core/auth";
import { AiNotConfiguredError } from "@crimson-bench/core/ai";
import { InsufficientTokensError, WalletNotConfiguredError } from "@crimson-bench/core/wallet";
import { getSpec } from "@/lib/tools/specs";
import { runTool } from "@/lib/tools/run";
import { recordConsent, createMatter, saveDocument } from "@/lib/matters";
import { storePrivateDocument } from "@/lib/blob";

// PAID, metered, protected (Clerk + wallet). This is the in-app path that calls Claude.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ tool: string }> },
) {
  const { tool } = await params;
  const spec = getSpec(tool);
  if (!spec) return NextResponse.json({ error: "unknown_tool" }, { status: 404 });

  let userId: string;
  try {
    userId = await requireUser();
  } catch {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    input?: Record<string, string>;
    tier?: string;
    consent?: boolean;
  };

  // Per-run consent is required before any AI legal output (owner's SET 3).
  if (body.consent !== true) {
    return NextResponse.json({ error: "consent_required" }, { status: 400 });
  }

  const input = body.input ?? {};
  const missing = spec.fields
    .filter((f) => f.required && !(input[f.name] ?? "").trim())
    .map((f) => f.name);
  if (missing.length) {
    return NextResponse.json({ error: "missing_fields", fields: missing }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined;
  const userAgent = req.headers.get("user-agent") || undefined;
  await recordConsent({ userId, scope: "tool", feature: spec.feature, ip, userAgent });

  try {
    const run = await runTool(spec, input, userId, body.tier === "premium");

    // Best-effort save to the secure vault (private Blob + DB). Never blocks the response.
    let vaultUrl: string | null = null;
    try {
      const blob = await storePrivateDocument(
        `${userId}/${spec.slug}-${Date.now()}.txt`,
        run.text,
        "text/plain",
      );
      vaultUrl = blob?.url ?? null;
      const matterId = await createMatter(userId, spec.feature, spec.title);
      if (matterId && vaultUrl) await saveDocument(matterId, vaultUrl, spec.title);
    } catch {
      /* vault is optional; the output still returns */
    }

    return NextResponse.json({
      text: run.text,
      ref: run.ref,
      tokensCharged: run.tokensCharged,
      vaultUrl,
      citationMeta: run.citationMeta,
    });
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return NextResponse.json(
        { error: "insufficient_tokens", balance: e.balance, needed: e.needed, upsellUrl: e.upsellUrl ?? "/pricing" },
        { status: 402 },
      );
    }
    if (e instanceof AiNotConfiguredError || e instanceof WalletNotConfiguredError) {
      return NextResponse.json({ error: "ai_unavailable" }, { status: 503 });
    }
    console.error("tool run failed", e);
    return NextResponse.json({ error: "run_failed" }, { status: 500 });
  }
}
