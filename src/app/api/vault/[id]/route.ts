import { NextResponse } from "next/server";
import { requireUser } from "@crimson-bench/core/auth";
import { getUserDocument, verifyVaultToken } from "@/lib/vault";
import { readPrivateDocument } from "@/lib/blob";

// Gated reader for the private document vault. A purchased letter is re-downloadable here —
// and only by its buyer. The raw blob URL is never returned to the client.
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let userId: string;
  try {
    userId = await requireUser();
  } catch {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 });
  }

  // Entitlement gate: resolves only if the document is in one of this user's matters.
  const doc = await getUserDocument(id, userId);
  if (!doc) return NextResponse.json({ error: "not_found" }, { status: 404 });

  // Defense-in-depth: a signed-in owner may download directly (the vault links here), but if a
  // short-lived token is present it must verify — so time-boxed links can be handed out safely.
  const token = new URL(req.url).searchParams.get("t");
  if (token && !verifyVaultToken(id, userId, token)) {
    return NextResponse.json({ error: "link_expired" }, { status: 403 });
  }

  let read;
  try {
    read = await readPrivateDocument(doc.blob_url);
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
  if (!read) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  const base = doc.label.replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "document";
  const contentType = read.blob.contentType || "text/plain; charset=utf-8";
  const ext = contentType.startsWith("application/pdf") ? "pdf" : "txt";

  return new Response(read.stream, {
    headers: {
      "content-type": contentType,
      "content-disposition": `attachment; filename="${base}.${ext}"`,
      "cache-control": "private, no-store, max-age=0",
    },
  });
}
