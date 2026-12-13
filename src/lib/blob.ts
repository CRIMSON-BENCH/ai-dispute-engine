import { put, get, type PutBlobResult, type GetBlobResult } from "@vercel/blob";

// Secure document vault. Paid/generated assets are stored PRIVATE and are never served to
// an anonymous user — a download is issued only after an entitlement check and goes through
// the gated reader route (BUILD-SPEC §3.5), which reads the bytes server-side here.

export function blobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function storePrivateDocument(
  pathname: string,
  body: string | Buffer,
  contentType = "application/pdf",
): Promise<PutBlobResult | null> {
  if (!blobConfigured()) return null;
  return put(pathname, body as unknown as string, {
    access: "private",
    contentType,
    addRandomSuffix: true,
  });
}

// Server-side read of a PRIVATE blob (never exposes the underlying URL to the client).
// Returns the 200 result (stream + metadata) or null when unavailable/not-found/not-modified.
export async function readPrivateDocument(
  urlOrPathname: string,
): Promise<Extract<GetBlobResult, { statusCode: 200 }> | null> {
  if (!blobConfigured()) return null;
  const res = await get(urlOrPathname, { access: "private" });
  if (!res || res.statusCode !== 200) return null;
  return res;
}
