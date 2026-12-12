// Certified-mail adapter (provider-agnostic; Lob implementation). OWNER-GATED: it does nothing
// until the owner connects a provider in Vercel — set LOB_API_KEY plus the return address
// (MAIL_FROM_*). No key, no send: mailConfigured() is false and the route returns a clean
// "provider not connected" response, exactly like the rest of the app's env-gated services.

export class MailNotConfiguredError extends Error {
  constructor() {
    super("certified mail provider not connected");
    this.name = "MailNotConfiguredError";
  }
}

export interface MailAddress {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
}

export interface MailResult {
  id: string;
  carrier?: string;
  trackingNumber?: string;
  expectedDelivery?: string;
  url?: string;
}

function fromAddress(): MailAddress | null {
  const name = process.env.MAIL_FROM_NAME;
  const line1 = process.env.MAIL_FROM_LINE1;
  const city = process.env.MAIL_FROM_CITY;
  const state = process.env.MAIL_FROM_STATE;
  const zip = process.env.MAIL_FROM_ZIP;
  if (name && line1 && city && state && zip) {
    return { name, line1, line2: process.env.MAIL_FROM_LINE2, city, state, zip };
  }
  return null;
}

/** True only when a provider key AND a return address are both configured. */
export function mailConfigured(): boolean {
  return Boolean(process.env.LOB_API_KEY) && fromAddress() !== null;
}

export function validateAddress(a: Partial<MailAddress>): string[] {
  const missing: string[] = [];
  for (const f of ["name", "line1", "city", "state", "zip"] as const) {
    if (!(a[f] ?? "").toString().trim()) missing.push(f);
  }
  return missing;
}

function letterHtml(bodyText: string): string {
  const esc = bodyText
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br/>");
  return `<!doctype html><html><head><meta charset="utf-8"/><style>
    @page { size: letter; margin: 1in; }
    body { font-family: Georgia, "Times New Roman", serif; font-size: 12pt; line-height: 1.5; color: #000; }
  </style></head><body>${esc}</body></html>`;
}

/**
 * Send a letter by USPS certified mail with return receipt via Lob. Throws
 * MailNotConfiguredError when the provider isn't connected. Address values are sent
 * form-encoded (never interpolated into a URL), so recipient PII stays in the request body.
 */
export async function sendCertifiedLetter(
  to: MailAddress,
  bodyText: string,
  description = "Dispute letter",
): Promise<MailResult> {
  const key = process.env.LOB_API_KEY;
  const from = fromAddress();
  if (!key || !from) throw new MailNotConfiguredError();

  const form = new URLSearchParams();
  form.set("description", description);
  form.set("color", "false");
  form.set("extra_service", "certified"); // certified mail + return receipt
  form.set("file", letterHtml(bodyText));
  const put = (prefix: string, a: MailAddress) => {
    form.set(`${prefix}[name]`, a.name);
    form.set(`${prefix}[address_line1]`, a.line1);
    if (a.line2) form.set(`${prefix}[address_line2]`, a.line2);
    form.set(`${prefix}[address_city]`, a.city);
    form.set(`${prefix}[address_state]`, a.state);
    form.set(`${prefix}[address_zip]`, a.zip);
    form.set(`${prefix}[address_country]`, "US");
  };
  put("to", to);
  put("from", from);

  const res = await fetch("https://api.lob.com/v1/letters", {
    method: "POST",
    headers: {
      authorization: `Basic ${Buffer.from(`${key}:`).toString("base64")}`,
      "content-type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`lob_error_${res.status}: ${detail.slice(0, 300)}`);
  }
  const d = (await res.json()) as {
    id: string;
    carrier?: string;
    tracking_number?: string;
    expected_delivery_date?: string;
    url?: string;
  };
  return {
    id: d.id,
    carrier: d.carrier,
    trackingNumber: d.tracking_number,
    expectedDelivery: d.expected_delivery_date,
    url: d.url,
  };
}
