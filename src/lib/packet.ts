// Court-ready dispute packet — a self-contained, print-optimized HTML document the user can
// save as PDF from any browser. Zero dependencies, serverless-safe, and the private letter never
// leaves the client that already holds it. The "not a law firm" footer prints on every page.

export interface PacketSource {
  label: string;
  citation: string;
  url?: string;
  note?: string;
}

export interface PacketInput {
  appName: string;
  siteUrl: string;
  title: string; // e.g. "Demand Letter"
  letter: string; // the generated letter text
  state?: string;
  checkedAt?: string; // ISO
  sources: PacketSource[];
  removedCount?: number;
  signature?: { name: string; dateISO: string }; // self-adopted e-signature
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtDate(iso?: string): string {
  const d = iso ? new Date(iso) : new Date();
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

const NEXT_STEPS = [
  "Send the letter by a method that creates a record — certified mail with return receipt, or email with a read receipt. Keep proof of the date you sent it.",
  "Keep a copy of this entire packet, including the citation report, with your records.",
  "Note the response deadline stated in your letter on your calendar.",
  "If you get no response by the deadline, a follow-up or a final notice is the usual next step, and small-claims court is an option for many disputes.",
  "For advice about your specific situation, talk to a licensed attorney in your state.",
];

const EVIDENCE = [
  "Receipts, invoices, or proof of payment",
  "The contract, lease, or agreement at issue",
  "Photos or screenshots",
  "Prior messages, letters, or emails with the other side",
  "Any notices or responses you have already received",
];

/** Build a complete, printable HTML document for a dispute packet. */
export function buildPacketHtml(p: PacketInput): string {
  const date = fmtDate();
  const checked = p.checkedAt ? fmtDate(p.checkedAt) : "";
  const letterHtml = esc(p.letter).replace(/\n/g, "<br/>");

  const signatureBlock = p.signature
    ? `<div class="sig">
        <div class="sig-line">${esc(p.signature.name)}</div>
        <div class="note">Electronically signed by ${esc(p.signature.name)} on ${esc(
          fmtDate(p.signature.dateISO),
        )}. A fully executed agreement is signed by all parties.</div>
      </div>`
    : "";

  const sourcesRows = p.sources.length
    ? p.sources
        .map(
          (s) => `<tr>
            <td class="cite">${esc(s.citation)}</td>
            <td>${esc(s.label || "")}${s.note ? `<div class="note">${esc(s.note)}</div>` : ""}${
              s.url ? `<div class="src">${esc(s.url)}</div>` : ""
            }</td>
          </tr>`,
        )
        .join("")
    : `<tr><td colspan="2" class="note">No specific statute was cited — the letter states the applicable rule in plain words rather than risk an unverified citation.</td></tr>`;

  const removedLine =
    p.removedCount && p.removedCount > 0
      ? `<p class="note">${p.removedCount} citation(s) could not be verified and were removed, replaced with neutral wording.</p>`
      : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${esc(p.appName)} — ${esc(p.title)} packet</title>
<style>
  @page { size: letter; margin: 0.9in 0.85in 1in 0.85in; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { font-family: Georgia, "Times New Roman", serif; color: #111827; font-size: 12pt; line-height: 1.5; }
  .wrap { max-width: 7in; margin: 0 auto; padding: 24px 16px 96px; }
  .letterhead { border-bottom: 2px solid #0f766e; padding-bottom: 10px; margin-bottom: 18px; display: flex; justify-content: space-between; align-items: baseline; }
  .brand { font-weight: 700; font-size: 15pt; color: #0f766e; letter-spacing: 0.01em; }
  .muted { color: #6b7280; font-size: 10pt; }
  h1 { font-size: 17pt; margin: 6px 0 2px; }
  h2 { font-size: 12.5pt; margin: 22px 0 8px; color: #0f766e; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; }
  .meta { color: #6b7280; font-size: 10.5pt; margin-bottom: 8px; }
  .letter { white-space: normal; }
  .section { page-break-inside: avoid; }
  table { width: 100%; border-collapse: collapse; margin-top: 6px; font-size: 10.5pt; }
  td { border: 1px solid #e5e7eb; padding: 6px 8px; vertical-align: top; }
  td.cite { font-weight: 700; white-space: nowrap; width: 34%; }
  .note { color: #6b7280; font-size: 9.5pt; margin-top: 3px; }
  .src { color: #0f766e; font-size: 9pt; margin-top: 3px; word-break: break-all; }
  ol, ul { margin: 6px 0 0; padding-left: 20px; }
  li { margin: 4px 0; }
  .verified-badge { display: inline-block; background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; border-radius: 6px; padding: 2px 8px; font-size: 9.5pt; font-weight: 700; }
  .sig { margin-top: 26px; }
  .sig-line { font-family: "Segoe Script", "Snell Roundhand", cursive; font-size: 18pt; border-bottom: 1px solid #111827; display: inline-block; padding: 0 24px 2px; min-width: 240px; }
  .footer { position: fixed; bottom: 0.45in; left: 0; right: 0; text-align: center; color: #6b7280; font-size: 8.5pt; padding-top: 6px; border-top: 1px solid #e5e7eb; }
  @media screen { body { background: #f1f5f9; } .wrap { background: #fff; margin: 24px auto; box-shadow: 0 1px 8px rgba(0,0,0,0.08); } .noprint { position: sticky; top: 0; } }
  @media print { .noprint { display: none !important; } }
  .noprint { text-align: center; padding: 12px; }
  .btn { font-family: -apple-system, system-ui, sans-serif; background: #0f766e; color: #fff; border: 0; border-radius: 8px; padding: 10px 18px; font-size: 13px; font-weight: 600; cursor: pointer; }
</style>
</head>
<body>
  <div class="noprint"><button class="btn" onclick="window.print()">Save as PDF / Print</button></div>
  <div class="wrap">
    <div class="letterhead">
      <span class="brand">${esc(p.appName)}</span>
      <span class="muted">Court-ready dispute packet</span>
    </div>

    <h1>${esc(p.title)}</h1>
    <div class="meta">Prepared ${esc(date)}${p.state ? ` · ${esc(p.state)}` : ""}</div>

    <div class="section">
      <h2>1 · Your letter</h2>
      <div class="letter">${letterHtml}</div>
      ${signatureBlock}
    </div>

    <div class="section">
      <h2>2 · Verified Citation Report</h2>
      <p><span class="verified-badge">Verified against source</span></p>
      <p class="note">Every statute cited above was checked against a real source${
        checked ? ` on ${esc(checked)}` : ""
      }. We never invent law — any citation we could not verify was removed and replaced with neutral wording.</p>
      <table>${sourcesRows}</table>
      ${removedLine}
    </div>

    <div class="section">
      <h2>3 · How to use this packet</h2>
      <ol>${NEXT_STEPS.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
    </div>

    <div class="section">
      <h2>4 · Evidence index</h2>
      <p class="note">Attach your supporting evidence in this order and reference it in your letter:</p>
      <ul>${EVIDENCE.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
    </div>
  </div>

  <div class="footer">
    ${esc(p.appName)} is not a law firm and does not provide legal advice. This packet is verified legal information, not legal advice. ${esc(
      p.siteUrl,
    )}/verified
  </div>
</body>
</html>`;
}
