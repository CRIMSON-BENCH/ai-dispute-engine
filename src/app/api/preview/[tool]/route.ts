import { NextResponse } from "next/server";
import { getSpec } from "@/lib/tools/specs";

// FREE, public, deterministic preview — NO auth, NO paid AI (house rule: free path never
// calls Claude). Not in the protected middleware matcher, so anyone can preview.
export const dynamic = "force-dynamic";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ tool: string }> },
) {
  const { tool } = await params;
  const spec = getSpec(tool);
  if (!spec) return NextResponse.json({ error: "unknown_tool" }, { status: 404 });

  const body = (await req.json().catch(() => ({}))) as { input?: Record<string, string> };
  const input = body.input ?? {};
  return NextResponse.json({ preview: spec.preview(input) });
}
