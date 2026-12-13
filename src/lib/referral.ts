// Attorney referral — the UPL-safe exit. OWNER-GATED: the actual matching partner is connected by
// setting ATTORNEY_REFERRAL_URL in Vercel. Until then the surface gives honest guidance and routes
// to the real attorney-review add-on — it never claims a live network that doesn't exist.

export function referralConfigured(): boolean {
  return Boolean(process.env.ATTORNEY_REFERRAL_URL);
}

export function referralUrl(): string | null {
  return process.env.ATTORNEY_REFERRAL_URL || null;
}
