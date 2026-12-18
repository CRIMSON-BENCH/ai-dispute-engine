import { NextResponse } from "next/server";
import { getSpec } from "@/lib/tools/specs";
import { citationsFor } from "@/lib/citations/db";
import { computeTimeline } from "@/lib/deadlines";

/**
 * FREE, public, deterministic "Dispute Snapshot" for the Resolve Center flagship — NO auth, NO
 * paid AI (house rule: the free path never calls Claude). Everything here comes from the app's
 * verified per-state data: the count of real statute sources for the state+dispute, the venue
 * check (small-claims limit / court), the response + statute-of-limitations timeline, and the
 * deterministic template letter preview. Not in the protected middleware matcher, so anyone can
 * see their snapshot before deciding to generate the full, verified-citation letter.
 */
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { input?: Record<string, string> };
  const input = body.input ?? {};
  const state = (input.state ?? "").trim();
  const category = (input.category ?? "").trim();
  const summary = (input.summary ?? "").trim();

  // Deterministic template preview (same engine the full flow upgrades from).
  const spec = getSpec("evidence-to-demand");
  const preview = spec ? spec.preview(input) : "";

  // Verified statute sources available for this state + dispute (real law only — never invented).
  const citations = citationsFor(state, `${category} ${summary}`);

  // Deadlines + venue, all from verified per-state data.
  const t = computeTimeline({ state, category });

  return NextResponse.json({
    preview,
    sourceCount: citations.length,
    sources: citations.slice(0, 6).map((c) => ({
      label: c.label,
      citation: c.citation,
      url: c.url ?? null,
      scope: c.scope,
    })),
    timeline: {
      stateName: t.stateName,
      recognized: t.recognized,
      responseByISO: t.responseByISO,
      responseDays: t.responseDays,
      statuteOfLimitations: t.statuteOfLimitations ?? null,
      smallClaims: t.smallClaims ?? null,
    },
  });
}
