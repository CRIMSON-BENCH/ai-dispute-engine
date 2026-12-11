import { put, type PutBlobResult } from "@vercel/blob";

// Secure document vault. Paid/generated assets are stored PRIVATE and are never served to
// an anonymous user — the Features lane issues a short-lived download only after a Stripe
// entitlement check (BUILD-SPEC §3.5). This is the scaffold those flows build on.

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
