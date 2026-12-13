import { NextResponse } from "next/server";
import { requireUser } from "@crimson-bench/core/auth";
import { createApiKey, listApiKeys, revokeApiKey } from "@/lib/apikeys";

// Self-serve API-key management (BUILD-SPEC §3.9). Session-authed (Clerk) — this is how a
// signed-in developer mints the "ade_..." keys the public /api/v1 endpoints and the MCP server
// authenticate with. Keys are shown in full exactly once (on create); listing is masked.
export const dynamic = "force-dynamic";

async function user(): Promise<string | null> {
  try {
    return await requireUser();
  } catch {
    return null;
  }
}

const UNAUTH = NextResponse.json(
  { error: "unauthenticated", hint: "Sign in to manage API keys." },
  { status: 401 },
);

export async function GET() {
  const userId = await user();
  if (!userId) return UNAUTH;
  return NextResponse.json({ keys: await listApiKeys(userId) });
}

export async function POST(req: Request) {
  const userId = await user();
  if (!userId) return UNAUTH;
  const body = (await req.json().catch(() => ({}))) as { label?: string };
  const label = typeof body.label === "string" ? body.label : undefined;
  const created = await createApiKey(userId, label);
  if (!created) {
    return NextResponse.json({ error: "db_unavailable" }, { status: 503 });
  }
  return NextResponse.json(
    {
      id: created.id,
      key: created.key,
      note: "Save this key now — for your security it will never be shown again.",
    },
    { status: 201 },
  );
}

export async function DELETE(req: Request) {
  const userId = await user();
  if (!userId) return UNAUTH;
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 });
  return NextResponse.json({ revoked: await revokeApiKey(userId, id) });
}
