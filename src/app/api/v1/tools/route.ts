import { NextResponse } from "next/server";
import { SPECS, SPEC_SLUGS } from "@/lib/tools/specs";

// Public tool discovery (no key needed) — lets clients + the MCP server enumerate tools.
export const dynamic = "force-static";

const CORS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Max-Age": "86400",
};

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export function GET() {
  const tools = SPEC_SLUGS.map((slug) => {
    const s = SPECS[slug];
    return {
      slug,
      title: s.title,
      blurb: s.blurb,
      outputKind: s.outputKind,
      verifiesCitations: Boolean(s.allowedCitations),
      priceUsd: s.priceUsd,
      endpoint: `/api/v1/${slug}`,
      fields: s.fields.map((f) => ({
        name: f.name,
        label: f.label,
        type: f.type,
        required: Boolean(f.required),
        options: f.type === "state" ? "US_STATE" : f.options,
      })),
    };
  });
  return NextResponse.json({ api: "AI Dispute Engine", version: "v1", tools }, { headers: CORS });
}
