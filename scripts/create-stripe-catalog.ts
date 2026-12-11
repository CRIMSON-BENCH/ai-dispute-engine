/**
 * Create the Stripe catalog for AI Dispute Engine (BUILD-SPEC §3.4 + §6.7).
 *
 * Needs a live STRIPE_SECRET_KEY in the environment. Owner-run (not part of the app build):
 *   STRIPE_SECRET_KEY=sk_live_... npx tsx scripts/create-stripe-catalog.ts --plans --apply
 *   STRIPE_SECRET_KEY=sk_live_... npx tsx scripts/create-stripe-catalog.ts --catalog --limit 500 --apply
 *
 * Without --apply it is a DRY RUN (prints what it would create). Safe to re-run: prices use
 * stable lookup_keys, so checkout always resolves the right price.
 */
import Stripe from "stripe";
import {
  catalogId,
  priceLookupKeys,
  productMetadata,
  yearlyFromMonthlyCents,
} from "@crimson-bench/core/stripe";

const APP_ID = "dis";
const apply = process.argv.includes("--apply");
const doPlans = process.argv.includes("--plans") || (!process.argv.includes("--catalog"));
const doCatalog = process.argv.includes("--catalog");
const limitArg = process.argv.indexOf("--limit");
const limit = limitArg > -1 ? Number(process.argv[limitArg + 1]) || 500 : 500;

const key = process.env.STRIPE_SECRET_KEY;
if (apply && !key) {
  console.error("STRIPE_SECRET_KEY is required with --apply.");
  process.exit(1);
}
const stripe = new Stripe(key ?? "sk_dryrun");

// ── Subscription plans ──
const PLANS: { slug: string; name: string; monthlyCents: number }[] = [
  { slug: "basic", name: "AI Dispute Engine — Basic", monthlyCents: 999 },
  { slug: "pro", name: "AI Dispute Engine — Pro", monthlyCents: 1499 },
  { slug: "family", name: "AI Dispute Engine — Family", monthlyCents: 2499 },
  { slug: "firm", name: "AI Dispute Engine — Firm", monthlyCents: 4900 },
];

async function ensureProduct(id: string, name: string, meta: Record<string, string>) {
  console.log(`${apply ? "create" : "DRY"} product ${id} (${name})`);
  if (!apply) return;
  await stripe.products.create({ name, metadata: { ...meta, catalog_id: id } });
}

async function ensurePrice(
  productLookup: string,
  lookupKey: string,
  unitAmount: number,
  recurring?: "month" | "year",
) {
  console.log(
    `  ${apply ? "create" : "DRY"} price ${lookupKey} = $${(unitAmount / 100).toFixed(2)}${
      recurring ? "/" + recurring : ""
    }`,
  );
  if (!apply) return;
  const product = (
    await stripe.products.search({ query: `metadata['catalog_id']:'${productLookup}'` })
  ).data[0];
  if (!product) {
    console.warn(`  (product ${productLookup} not found; create products first)`);
    return;
  }
  await stripe.prices.create({
    product: product.id,
    currency: "usd",
    unit_amount: unitAmount,
    lookup_key: lookupKey,
    transfer_lookup_key: true,
    ...(recurring ? { recurring: { interval: recurring } } : {}),
  });
}

async function createPlans() {
  for (const p of PLANS) {
    const id = catalogId({ appId: APP_ID, family: "plan", slug: p.slug });
    await ensureProduct(
      id,
      p.name,
      productMetadata({ appId: APP_ID, family: "plan", catalog: "plans", seoSlug: p.slug, license: "subscription" }),
    );
    const keys = priceLookupKeys(id);
    await ensurePrice(id, keys.monthly, p.monthlyCents, "month");
    await ensurePrice(id, keys.yearly, yearlyFromMonthlyCents(p.monthlyCents), "year");
  }
}

// ── One-off demand-letter catalog (state × type × tone) → scales to 10K ──
const STATES = ["California", "Texas", "New York", "Florida", "Illinois"]; // extend to all 50
const TYPES = ["security-deposit", "unpaid-invoice", "contractor-breach", "insurance-denial"];
const TONES = ["firm", "professional", "final"];

async function createCatalog() {
  let n = 0;
  outer: for (const st of STATES) {
    for (const ty of TYPES) {
      for (const tone of TONES) {
        if (n >= limit) break outer;
        const slug = `${st}-${ty}-${tone}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const id = catalogId({ appId: APP_ID, family: "letter", slug });
        await ensureProduct(
          id,
          `Demand letter — ${ty.replace(/-/g, " ")} (${st}, ${tone})`,
          productMetadata({ appId: APP_ID, family: "letter", catalog: "demand-letters", seoSlug: slug, license: "oneoff" }),
        );
        await ensurePrice(id, priceLookupKeys(id).monthly.replace(/_m$/, ""), 999);
        n++;
      }
    }
  }
  console.log(`${apply ? "created" : "would create"} ${n} catalog products (limit ${limit}).`);
}

(async () => {
  if (doPlans) await createPlans();
  if (doCatalog) await createCatalog();
  console.log(apply ? "Done." : "Dry run complete — re-run with --apply to create.");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
