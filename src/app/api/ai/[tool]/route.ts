import { NextResponse } from "next/server";
import { requireUser } from "@crimson-bench/core/auth";
import { AiNotConfiguredError } from "@crimson-bench/core/ai";
import { InsufficientTokensError, WalletNotConfiguredError } from "@crimson-bench/core/wallet";
import { getSpec } from "@/lib/tools/specs";
import { generate } from "@/lib/ai";
import { recordConsent, createMatter, saveDocument } from "@/lib/matters";
import { storePrivateDocument } from "@/lib/blob";

// PAID, metered, protected (Clerk + wallet). This is the only path that calls Claude.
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

  const tier = body.tier === "premium" && spec.opusUpgrade ? "premium" : spec.tier;

  try {
    const result = await generate(spec.feature, {
      userId,
      tier,
      system: spec.system,
      prompt: spec.prompt(input),
      maxTokens: 2000,
    });

    // Best-effort save to the secure vault (private Blob + DB). Never blocks the response.
    let vaultUrl: string | null = null;
    try {
      const blob = await storePrivateDocument(
        `${userId}/${spec.slug}-${Date.now()}.txt`,
        result.text,
        "text/plain",
      );
      vaultUrl = blob?.url ?? null;
      const matterId = await createMatter(userId, spec.feature, spec.title);
      if (matterId && vaultUrl) await saveDocument(matterId, vaultUrl, spec.title);
    } catch {
      /* vault is optional; the output still returns */
    }

    return NextResponse.json({
      text: result.text,
      ref: result.ref,
      tokensCharged: result.tokensCharged,
      vaultUrl,
    });
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return NextResponse.json(
        {
          error: "insufficient_tokens",
          balance: e.balance,
          needed: e.needed,
          upsellUrl: e.upsellUrl ?? "/pricing",
        },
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
