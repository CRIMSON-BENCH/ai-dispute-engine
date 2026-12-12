import { NextResponse } from "next/server";
import { AiNotConfiguredError } from "@crimson-bench/core/ai";
import { InsufficientTokensError, WalletNotConfiguredError } from "@crimson-bench/core/wallet";
import { userIdForApiKey } from "@/lib/apikeys";
import { getSpec } from "@/lib/tools/specs";
import { runTool } from "@/lib/tools/run";

// Public REST API (BUILD-SPEC §3.9). Same tool engine, verification, and metering as the app;
// authenticated by an API key instead of a session. POST /api/v1/{tool} with { input, tier? }.
// CORS is open (the key is the credential), so browser apps + the Chrome extension can call it.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Max-Age": "86400",
};

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: CORS });
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ tool: string }> },
) {
  const { tool } = await params;
  const spec = getSpec(tool);
  if (!spec) return json({ error: "unknown_tool" }, 404);

  const userId = await userIdForApiKey(req);
  if (!userId) {
    return json({ error: "invalid_api_key", hint: "Send 'Authorization: Bearer ade_...'" }, 401);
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
    return json({ error: "missing_fields", fields: missing }, 400);
  }

  try {
    const run = await runTool(spec, input, userId, body.tier === "premium", body.language === "es" ? "es" : "en");
    return json({
      tool: spec.slug,
      text: run.text,
      citations: run.citationMeta,
      tokensCharged: run.tokensCharged,
      ref: run.ref,
    });
  } catch (e) {
    if (e instanceof InsufficientTokensError) {
      return json({ error: "insufficient_tokens", balance: e.balance, needed: e.needed }, 402);
    }
    if (e instanceof AiNotConfiguredError || e instanceof WalletNotConfiguredError) {
      return json({ error: "ai_unavailable" }, 503);
    }
    console.error("api v1 run failed", e);
    return json({ error: "run_failed" }, 500);
  }
}
