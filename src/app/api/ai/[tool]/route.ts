import { NextResponse } from "next/server";
import { requireUser } from "@crimson-bench/core/auth";
import { AiNotConfiguredError } from "@crimson-bench/core/ai";
import { InsufficientTokensError, WalletNotConfiguredError } from "@crimson-bench/core/wallet";
import { getSpec } from "@/lib/tools/specs";
import { generate } from "@/lib/ai";
import { recordConsent, createMatter, saveDocument } from "@/lib/matters";
import { storePrivateDocument } from "@/lib/blob";
import { verifyCitations } from "@/lib/citations/verify";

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
    // Verified-citation constraint (flagship): give the model ONLY real statutes for this
    // state + dispute, then verify every citation in the output against that set.
    const allowed = spec.allowedCitations ? spec.allowedCitations(input) : [];
    let prompt = spec.prompt(input);
    if (spec.allowedCitations) {
      prompt +=
        "\n\n" +
        (allowed.length
          ? "VERIFIED CITATIONS YOU MAY USE (cite ONLY these, exactly as written; never invent, alter, or add any statute or case citation):\n" +
            allowed.map((a) => `- ${a.citation}${a.note ? ` — ${a.note}` : ""}`).join("\n")
          : "No verified statute citations are available for this state and dispute. Do NOT cite any specific statute or case number — describe the applicable rule in plain words only.");
    }

    const result = await generate(spec.feature, {
      userId,
      tier,
      system: spec.system,
      prompt,
      maxTokens: 2000,
    });

    // Strip any citation the model produced that is not in the verified set — no hallucinated law.
    let text = result.text;
    let citationMeta:
      | {
          verified: string[];
          removed: string[];
          allVerified: boolean;
          sources: { label: string; citation: string; url?: string; note?: string }[];
        }
      | null = null;
    if (spec.allowedCitations) {
      const v = verifyCitations(result.text, allowed);
      text = v.text;
      citationMeta = {
        verified: v.verified,
        removed: v.removed,
        allVerified: v.allVerified,
        sources: allowed.map((a) => ({ label: a.label, citation: a.citation, url: a.url, note: a.note })),
      };
    }

    // Best-effort save to the secure vault (private Blob + DB). Never blocks the response.
    let vaultUrl: string | null = null;
    try {
      const blob = await storePrivateDocument(
        `${userId}/${spec.slug}-${Date.now()}.txt`,
        text,
        "text/plain",
      );
      vaultUrl = blob?.url ?? null;
      const matterId = await createMatter(userId, spec.feature, spec.title);
      if (matterId && vaultUrl) await saveDocument(matterId, vaultUrl, spec.title);
    } catch {
      /* vault is optional; the output still returns */
    }

    return NextResponse.json({
      text,
      ref: result.ref,
      tokensCharged: result.tokensCharged,
      vaultUrl,
      citationMeta,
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
