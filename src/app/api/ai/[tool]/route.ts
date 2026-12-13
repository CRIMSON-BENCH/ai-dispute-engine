import { NextResponse } from "next/server";
import { requireUser } from "@crimson-bench/core/auth";
import { AiNotConfiguredError } from "@crimson-bench/core/ai";
import { InsufficientTokensError, WalletNotConfiguredError } from "@crimson-bench/core/wallet";
import { getSpec } from "@/lib/tools/specs";
import { runTool } from "@/lib/tools/run";
import { recordConsent, createMatter, saveDocument } from "@/lib/matters";
import { storePrivateDocument } from "@/lib/blob";
import { notifyAssetReady, currentUserContact } from "@/lib/notify";
import { SITE } from "@/lib/site";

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
    language?: string;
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
    const run = await runTool(spec, input, userId, body.tier === "premium", body.language === "es" ? "es" : "en");

    // Best-effort save to the secure vault (private Blob + DB). Never blocks the response.
    // The raw blob URL NEVER leaves the server — the client gets an opaque document id and the
    // gated reader path, so a purchased letter is re-downloadable only through the owner check.
    let vaultDocId: string | null = null;
    try {
      const blob = await storePrivateDocument(
        `${userId}/${spec.slug}-${Date.now()}.txt`,
        run.text,
        "text/plain",
      );
      const blobUrl = blob?.url ?? null;
      if (blobUrl) {
        const matterId = await createMatter(userId, spec.feature, spec.title);
        if (matterId) vaultDocId = await saveDocument(matterId, blobUrl, spec.title);
      }
    } catch {
      /* vault is optional; the output still returns */
    }

    // "Your letter/packet is ready" (best-effort; UPL footer injected by cb-core). Never blocks.
    {
      const contact = await currentUserContact();
      if (contact) {
        await notifyAssetReady({
          to: contact.email,
          name: contact.firstName,
          artifactLabel: spec.title,
          resultUrl: `${SITE.url}/vault`,
          summary: `Your ${spec.title.toLowerCase()} is ready to review and download in your secure vault.`,
          idempotencyKey: `${userId}:asset:${run.ref ?? vaultDocId ?? ""}`,
        });
      }
    }

    return NextResponse.json({
      text: run.text,
      ref: run.ref,
      tokensCharged: run.tokensCharged,
      vaultDocId,
      vaultPath: vaultDocId ? `/api/vault/${vaultDocId}` : null,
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
