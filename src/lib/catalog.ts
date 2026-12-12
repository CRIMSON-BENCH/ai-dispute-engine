// ─────────────────────────────────────────────────────────────────────────────
// Catalog + SKU model — the single source of truth for everything sold.
//
// Owner intake (Products + Catalog deepening pass):
//  • Set 1: products = letter templates + dispute kits + done-for-you + AI tools, each a SKU;
//           dispute-level grain but the taxonomy must grow WELL past the original 38;
//           full catalog→Stripe re-architecture.
//  • Set 2: multi-anchor competitive match, 30–50% undercut, subscription + à la carte one-offs,
//           headline wedge = "verified citations — we never make up the law."
//  • Set 4: kits + subscription + top bundle, both DFY tiers, three add-ons.
//
// Server-only data module (imported by server components, the checkout route, and the Stripe
// catalog script). Uses cb-core's PURE id/lookup helpers — not the local ./stripe (which pulls
// the Stripe Node SDK) — so it never bloats a client bundle. Stripe product ids: dis_{family}_{slug}.
// ─────────────────────────────────────────────────────────────────────────────
import { catalogId, priceLookupKeys } from "@crimson-bench/core/stripe";
import { DISPUTES } from "./disputes";
import { SPECS, SPEC_SLUGS } from "./tools/specs";

export const APP_ID = "dis";

/** Canonical Stripe product id for this app: `dis_{family}_{slug}`. */
export function sku(family: string, slug: string): string {
  return catalogId({ appId: APP_ID, family, slug });
}

/** The Stripe price lookup_key for a ONE-OFF (payment) product — matches create-stripe-catalog.ts. */
export function oneOffLookupKey(skuId: string): string {
  return priceLookupKeys(skuId).monthly.replace(/_m$/, "");
}

const dollars = (n: number) =>
  n % 1 === 0 ? `$${n}` : `$${n.toFixed(2)}`;

// ── Dispute taxonomy ─────────────────────────────────────────────────────────
export interface CatalogDispute {
  slug: string;
  title: string;
  category: string;
  /** True for the 38 fully-built disputes (rich guide + letter template + FAQ). */
  rich: boolean;
}

/**
 * Catalog-only dispute types — lighter than the rich DISPUTES, but real, distinct queries that
 * widen the sellable SKU surface well past the original 38 (owner: "there needs to be more than
 * just 38"). Each still maps to a demand-letter/kit/DFY SKU and a state-specific generated letter.
 */
const EXTRA_DISPUTES: { slug: string; title: string; category: string }[] = [
  // Consumer
  { slug: "defective-product-refund", title: "Defective Product Refund", category: "consumer" },
  { slug: "online-order-never-arrived", title: "Order Never Arrived", category: "consumer" },
  { slug: "price-gouging-refund", title: "Price-Gouging Refund", category: "consumer" },
  { slug: "gift-card-balance-dispute", title: "Gift Card Balance Dispute", category: "consumer" },
  { slug: "restocking-fee-dispute", title: "Restocking Fee Dispute", category: "consumer" },
  { slug: "bait-and-switch", title: "Bait-and-Switch Complaint", category: "consumer" },
  { slug: "counterfeit-goods-refund", title: "Counterfeit Goods Refund", category: "consumer" },
  { slug: "free-trial-charge-dispute", title: "Free-Trial Charge Dispute", category: "consumer" },
  { slug: "event-ticket-refund", title: "Event / Ticket Refund", category: "consumer" },
  { slug: "contractor-abandoned-job", title: "Contractor Abandoned the Job", category: "consumer" },
  // Housing
  { slug: "rent-overcharge", title: "Rent Overcharge Demand", category: "housing" },
  { slug: "illegal-eviction", title: "Illegal Eviction Response", category: "housing" },
  { slug: "uninhabitable-conditions", title: "Uninhabitable Conditions Demand", category: "housing" },
  { slug: "lockout-utility-shutoff", title: "Illegal Lockout / Utility Shutoff", category: "housing" },
  { slug: "roommate-deposit-dispute", title: "Roommate Deposit Dispute", category: "housing" },
  { slug: "application-fee-refund", title: "Rental Application Fee Refund", category: "housing" },
  { slug: "quiet-enjoyment-violation", title: "Quiet Enjoyment Violation", category: "housing" },
  { slug: "mold-remediation-demand", title: "Mold Remediation Demand", category: "housing" },
  // Health
  { slug: "surprise-medical-bill", title: "Surprise Medical Bill Dispute", category: "health" },
  { slug: "balance-billing-dispute", title: "Balance Billing Dispute", category: "health" },
  { slug: "prior-authorization-appeal", title: "Prior Authorization Appeal", category: "health" },
  { slug: "dental-billing-dispute", title: "Dental Billing Dispute", category: "health" },
  { slug: "out-of-network-appeal", title: "Out-of-Network Charge Appeal", category: "health" },
  // Finance
  { slug: "bank-fee-refund", title: "Bank Fee Refund Demand", category: "finance" },
  { slug: "overdraft-fee-dispute", title: "Overdraft Fee Dispute", category: "finance" },
  { slug: "unauthorized-charge-dispute", title: "Unauthorized Charge Dispute", category: "finance" },
  { slug: "credit-limit-error", title: "Credit Report Limit Error", category: "finance" },
  { slug: "wrong-balance-reported", title: "Wrong Balance Reported Dispute", category: "finance" },
  { slug: "zombie-debt-dispute", title: "Time-Barred (Zombie) Debt Dispute", category: "finance" },
  { slug: "wire-fraud-recovery", title: "Wire / Payment Fraud Recovery", category: "finance" },
  { slug: "loan-servicer-error", title: "Loan Servicer Error Demand", category: "finance" },
  // Government
  { slug: "red-light-camera-ticket", title: "Red-Light Camera Ticket Appeal", category: "government" },
  { slug: "toll-violation-dispute", title: "Toll Violation Dispute", category: "government" },
  { slug: "benefits-denial-appeal", title: "Public Benefits Denial Appeal", category: "government" },
  { slug: "records-correction-request", title: "Government Records Correction", category: "government" },
  { slug: "permit-fee-dispute", title: "Permit / License Fee Dispute", category: "government" },
  // Employment
  { slug: "unpaid-overtime", title: "Unpaid Overtime Demand", category: "employment" },
  { slug: "final-paycheck-demand", title: "Final Paycheck Demand", category: "employment" },
  { slug: "misclassification-claim", title: "Contractor Misclassification Claim", category: "employment" },
  { slug: "unpaid-commission", title: "Unpaid Commission Demand", category: "employment" },
  { slug: "pto-payout-demand", title: "Unused PTO Payout Demand", category: "employment" },
  { slug: "retaliation-complaint", title: "Workplace Retaliation Complaint", category: "employment" },
  // Tax
  { slug: "irs-penalty-abatement", title: "IRS Penalty Abatement (Expanded)", category: "tax" },
  { slug: "state-tax-notice-response", title: "State Tax Notice Response", category: "tax" },
  { slug: "property-reassessment-appeal", title: "Property Reassessment Appeal", category: "tax" },
  // Privacy
  { slug: "data-breach-notice-demand", title: "Data Breach Response Demand", category: "privacy" },
  { slug: "ccpa-deletion-request", title: "CCPA / CPRA Deletion Request", category: "privacy" },
  { slug: "background-check-dispute", title: "Background Check Error Dispute", category: "privacy" },
  // IP
  { slug: "copyright-infringement-demand", title: "Copyright Infringement Demand", category: "ip" },
  { slug: "trademark-cease-desist", title: "Trademark Cease & Desist", category: "ip" },
  { slug: "stolen-content-takedown", title: "Stolen Content Takedown", category: "ip" },
];

/** Full sellable taxonomy — the 38 rich disputes + the extended catalog list. */
export const CATALOG_DISPUTES: CatalogDispute[] = [
  ...DISPUTES.map((d) => ({ slug: d.slug, title: d.title, category: d.category, rich: true })),
  ...EXTRA_DISPUTES.map((d) => ({ ...d, rich: false })),
];

export function catalogDispute(slug: string): CatalogDispute | undefined {
  return CATALOG_DISPUTES.find((d) => d.slug === slug);
}

// ── Product families (what each dispute can be bought as) ─────────────────────
export type Family = "letter" | "kit" | "dfy";

export interface FamilyDef {
  family: Family;
  label: string;
  priceUsd: number;
  blurb: string;
  includes: string[];
}

export const FAMILIES: FamilyDef[] = [
  {
    family: "letter",
    label: "AI letter",
    priceUsd: 12.99,
    blurb: "One AI-written, state-specific letter with verified citations, ready to send.",
    includes: [
      "AI-personalized to your facts and state",
      "Verified statutes — never invented",
      "Download as PDF & Word",
      "Free templated preview first",
    ],
  },
  {
    family: "kit",
    label: "Dispute kit",
    priceUsd: 19.99,
    blurb: "Everything to run the dispute end-to-end: letter, checklist, timeline, and evidence guide.",
    includes: [
      "The full AI letter",
      "Step-by-step dispute checklist",
      "Dated timeline builder",
      "Evidence & next-steps guide",
    ],
  },
  {
    family: "dfy",
    label: "Done-for-you",
    priceUsd: 49,
    blurb: "We draft the letter for you and mail it certified. You just approve it.",
    includes: [
      "We draft it for you",
      "Certified mail with tracking",
      "One revision included",
      "Attorney-review referral available",
    ],
  },
];

export function familyDef(family: Family): FamilyDef {
  return FAMILIES.find((f) => f.family === family)!;
}

// ── Add-ons (owner Set 4: all three) ─────────────────────────────────────────
export interface AddOn {
  slug: string;
  name: string;
  priceUsd: number;
  blurb: string;
  /** True = routed to a licensed attorney (UPL-safe exit); not an AI output. */
  referral?: boolean;
  /** True = delivered via the opt-in Opus toggle on any tool, not a separate SKU. */
  viaToggle?: boolean;
}

export const ADDONS: AddOn[] = [
  {
    slug: "certified-mail",
    name: "Certified mail + tracking",
    priceUsd: 9.99,
    blurb: "We print and mail your letter certified with return receipt, so you have proof of delivery.",
  },
  {
    slug: "rush-opus",
    name: "Deep Opus analysis",
    priceUsd: 4.99,
    viaToggle: true,
    blurb: "Run the generation on the deeper Opus model for the hardest, highest-stakes disputes.",
  },
  {
    slug: "attorney-review",
    name: "Attorney review",
    priceUsd: 0,
    referral: true,
    blurb: "Hand the matter to a licensed attorney in your state for a professional review. (Referral — the attorney sets their own fee.)",
  },
];

// ── Done-for-you tiers (owner Set 4: both) ───────────────────────────────────
export interface DfyTier {
  slug: string;
  name: string;
  priceLabel: string;
  priceUsd?: number;
  mode: "oneoff" | "referral";
  sku?: string;
  blurb: string;
  includes: string[];
}

export const DFY_TIERS: DfyTier[] = [
  {
    slug: "dfy-letter",
    name: "Done-for-you letter + certified mail",
    priceLabel: "$49–$99",
    priceUsd: 49,
    mode: "oneoff",
    sku: sku("dfy", "letter"),
    blurb: "You give us the facts; we draft the letter, verify the citations, and mail it certified. One revision included.",
    includes: [
      "We draft the letter for you",
      "Verified, state-specific citations",
      "Printed & mailed certified with tracking",
      "One revision",
      "Delivered in 2 business days",
    ],
  },
  {
    slug: "dfy-packet",
    name: "Full dispute packet — attorney-reviewed",
    priceLabel: "$500–$5,000",
    mode: "referral",
    blurb: "The complete escalation: demand, follow-up, evidence packet, and small-claims filing — reviewed by a licensed attorney in your state before you file.",
    includes: [
      "Full escalation sequence drafted",
      "Evidence packet assembled",
      "Small-claims filing documents prepared",
      "Reviewed by a licensed attorney in your state",
      "Scoped per matter after a free intake",
    ],
  },
];

// ── Competitive positioning (owner Set 2) ────────────────────────────────────
export const WEDGE = "Verified citations — we never make up the law.";

export interface Competitor {
  name: string;
  kind: string;
  theirPrice: string;
  ours: string;
  win: string;
}

export const COMPETITORS: Competitor[] = [
  {
    name: "DoNotPay",
    kind: "AI legal self-help",
    theirPrice: "~$36/mo",
    ours: "Pro $14.99/mo",
    win: "Match the AI breadth at ~60% less — and every statute we cite is checked against a real source, not generated.",
  },
  {
    name: "DemandLetters.com & template sites",
    kind: "Per-letter templates",
    theirPrice: "$10–$40 / letter",
    ours: "$12.99 AI letter",
    win: "Written for your exact facts and your state, not a fill-in-the-blank form you edit yourself.",
  },
  {
    name: "JustAnswer",
    kind: "Pay-per lawyer Q&A",
    theirPrice: "$30–$60/mo",
    ours: "self-serve from $9.99",
    win: "Produce the actual document in minutes instead of paying a meter to ask questions.",
  },
  {
    name: "LegalZoom / Rocket Lawyer",
    kind: "Legal docs + subscriptions",
    theirPrice: "$30–$40/mo",
    ours: "from $9.99/mo",
    win: "Focused on disputes, with verified citations and a defendant-side responder they don't offer.",
  },
];

// ── One-off product registry (à la carte) ────────────────────────────────────
export interface OneOff {
  sku: string;
  kind: "letter" | "kit" | "dfy" | "tool" | "addon";
  slug: string;
  name: string;
  priceUsd: number;
  priceLabel: string;
  blurb: string;
  /** Where to send the buyer to use/configure the purchase. */
  href: string;
}

/**
 * Every à-la-carte SKU — the LOGICAL catalog identity recorded in our DB + Checkout metadata.
 * These are NOT Stripe products: prices come from tierPrices(), and checkoutPriceKey() maps each
 * SKU to its shared Stripe price. The checkout route resolves a SKU here; the script creates tiers.
 */
export function allOneOffs(): OneOff[] {
  const out: OneOff[] = [];

  // Dispute × family (letter / kit / dfy)
  for (const d of CATALOG_DISPUTES) {
    for (const f of FAMILIES) {
      const id = sku(f.family, d.slug);
      out.push({
        sku: id,
        kind: f.family,
        slug: d.slug,
        name: `${d.title} — ${f.label}`,
        priceUsd: f.priceUsd,
        priceLabel: dollars(f.priceUsd),
        blurb: f.blurb,
        href: `/catalog/${id}`,
      });
    }
  }

  // AI tools (each SPEC is a one-off SKU too, for non-subscribers)
  for (const slug of SPEC_SLUGS) {
    const s = SPECS[slug];
    const price = Number(s.priceUsd.replace(/[^0-9.]/g, "")) || 9.99;
    out.push({
      sku: sku("tool", slug),
      kind: "tool",
      slug,
      name: s.title,
      priceUsd: price,
      priceLabel: s.priceUsd,
      blurb: s.blurb,
      href: `/tools/${slug}`,
    });
  }

  // Standalone done-for-you services (generic, not tied to one dispute)
  for (const t of DFY_TIERS) {
    if (t.mode !== "oneoff" || !t.sku || t.priceUsd == null) continue;
    out.push({
      sku: t.sku,
      kind: "dfy",
      slug: t.slug,
      name: t.name,
      priceUsd: t.priceUsd,
      priceLabel: t.priceLabel,
      blurb: t.blurb,
      href: "/done-for-you",
    });
  }

  // Add-ons that are real purchasable SKUs (skip referral + toggle-only)
  for (const a of ADDONS) {
    if (a.referral || a.viaToggle) continue;
    out.push({
      sku: sku("addon", a.slug),
      kind: "addon",
      slug: a.slug,
      name: a.name,
      priceUsd: a.priceUsd,
      priceLabel: dollars(a.priceUsd),
      blurb: a.blurb,
      href: "/catalog",
    });
  }

  return out;
}

export function oneOffBySku(id: string): OneOff | undefined {
  return allOneOffs().find((o) => o.sku === id);
}

// ── Stripe price tiers (CANON) ───────────────────────────────────────────────
// Stripe holds only a SMALL fixed set of prices — never a product per dispute SKU (Stripe is
// not a catalog DB and can't hold 100K+ products). Every dispute × letter/kit/DFY SKU in
// allOneOffs() maps to ONE of the family tier prices below; the specific SKU purchased is
// recorded in OUR DB (entitlements) + the Checkout Session metadata, not as a Stripe product.
// Tools and purchasable add-ons are each a single price (a small fixed set, not per dispute).
// Subscriptions live in plans.ts; token packs, if any, are a wallet concern created elsewhere.
export interface PriceTier {
  id: string; // Stripe product id (dis_{family}_{slug})
  family: string;
  slug: string;
  label: string;
  priceUsd: number;
}

/** The complete fixed set of one-off Stripe prices (dozens total) the catalog script creates. */
export function tierPrices(): PriceTier[] {
  const tiers: PriceTier[] = [];
  // One price per product family — every dispute letter/kit/DFY SKU maps here.
  for (const f of FAMILIES) {
    tiers.push({
      id: sku("tier", f.family),
      family: "tier",
      slug: f.family,
      label: `${f.label} (one-off)`,
      priceUsd: f.priceUsd,
    });
  }
  // One price per AI tool (small fixed set, distinct prices).
  for (const slug of SPEC_SLUGS) {
    const s = SPECS[slug];
    tiers.push({
      id: sku("tool", slug),
      family: "tool",
      slug,
      label: s.title,
      priceUsd: Number(s.priceUsd.replace(/[^0-9.]/g, "")) || 9.99,
    });
  }
  // One price per purchasable add-on (skip referral + toggle-only).
  for (const a of ADDONS) {
    if (a.referral || a.viaToggle) continue;
    tiers.push({ id: sku("addon", a.slug), family: "addon", slug: a.slug, label: a.name, priceUsd: a.priceUsd });
  }
  return tiers;
}

/**
 * The Stripe price lookup_key a catalog SKU actually checks out at — CANON: the shared family
 * tier price, NOT a per-SKU price. Dispute letter/kit/DFY → the family tier; tools and add-ons
 * → their own single price. The specific SKU travels in Checkout metadata + our DB, never Stripe.
 */
export function checkoutPriceKey(o: OneOff): string {
  if (o.kind === "letter" || o.kind === "kit" || o.kind === "dfy") {
    return oneOffLookupKey(sku("tier", o.kind));
  }
  if (o.kind === "tool") return oneOffLookupKey(sku("tool", o.slug));
  if (o.kind === "addon") return oneOffLookupKey(sku("addon", o.slug));
  return oneOffLookupKey(sku("tier", "letter"));
}

/** Catalog grouped by dispute category, for the /catalog index page. */
export function catalogByCategory(): { category: string; disputes: CatalogDispute[] }[] {
  const map = new Map<string, CatalogDispute[]>();
  for (const d of CATALOG_DISPUTES) {
    const arr = map.get(d.category) ?? [];
    arr.push(d);
    map.set(d.category, arr);
  }
  return [...map.entries()].map(([category, disputes]) => ({ category, disputes }));
}

/** Headline counts for marketing/SEO copy. */
export const CATALOG_STATS = {
  disputeTypes: CATALOG_DISPUTES.length,
  families: FAMILIES.length,
  tools: SPEC_SLUGS.length,
  // Logical SKUs (DB identities): dispute×family + tools + purchasable add-ons.
  oneOffSkus: allOneOffs().length,
  // Fixed Stripe prices actually created (CANON: dozens, not per-SKU).
  priceTiers: tierPrices().length,
};
