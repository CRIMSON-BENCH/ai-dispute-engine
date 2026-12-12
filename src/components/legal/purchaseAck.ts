// Single source of the per-purchase clickwrap wording (BUILD-SPEC §3.6). Shown at every
// checkout surface and recorded, versioned + timestamped + IP, to legal_consents on purchase.
// This is the operative, user-facing acknowledgement that protects the business — not a hedge
// addressed to the owner.
export function purchaseAck(appName: string): string {
  return `I understand this is self-help software, not legal advice, and ${appName} is not a law firm.`;
}
