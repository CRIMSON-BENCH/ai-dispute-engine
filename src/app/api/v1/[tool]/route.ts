import { NextResponse } from "next/server";
import { AiNotConfiguredError } from "@crimson-bench/core/ai";
import { InsufficientTokensError, WalletNotConfiguredError } from "@crimson-bench/core/wallet";
import { userIdForApiKey } from "@/lib/apikeys";
import { getSpec } from "@/lib/tools/specs";
import { runTool } from "@/lib/tools/run";

// Public REST API (BUILD-SPEC §3.9). Same tool engine, verification, and metering as the app;
// authenticated by an API key instead of a session. POST /api/v1/{tool} with { input, tier? }.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(
  req: Request,
  { params }: { params: Promise<{ tool: string }> },
) {
  const { tool } = await params;
  const spec = getSpec(tool);
  if (!spec) return NextResponse.json({ error: "unknown_tool" }, { status: 404 });

  const userId = await userIdForApiKey(req);
  if (!userId) {
    return NextResponse.json(
      { error: "invalid_api_key", hint: "Send 'Authorization: Bearer ade_...'" },
      { status: 401 },
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    input?: Record<string, string>;
    tier?: string;
    language?: string;
  };
  const input = body.input ?? {};
  const missing = spec.fields
    .filter((f) => f.required && !(input[f.name] ?? "").trim())
    .map((f) => f.name);
  if (missing.length) {
    return NextResponse.json({ error: "missing_fields", fields: missing }, { status: 400 });
  }

  try {
    const run = await runTool(spec, input, userId, body.tier === "premium", body.language === "es" ? "es" : "en");
    return NextResponse.json({
      tool: spec.slug,
      text: run.text,
      citations: run.citationMeta,
      tokensCharged: run.tokensCharged,
      ref: run.ref,
    });
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return NextResponse.json(
        { error: "insufficient_tokens", balance: e.balance, needed: e.needed },
        { status: 402 },
      );
    }
    if (e instanceof AiNotConfiguredError || e instanceof WalletNotConfiguredError) {
      return NextResponse.json({ error: "ai_unavailable" }, { status: 503 });
    }
    console.error("api v1 run failed", e);
    return NextResponse.json({ error: "run_failed" }, { status: 500 });
  }
}
