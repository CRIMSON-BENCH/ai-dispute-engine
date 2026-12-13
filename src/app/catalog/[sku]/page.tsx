import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Section } from "@crimson-bench/core/ui";
import { productLd, faqLd, breadcrumbLd, jsonLdString } from "@crimson-bench/core/seo";
import { ShieldCheck, Check } from "lucide-react";
import {
  allOneOffs,
  oneOffBySku,
  catalogDispute,
  familyDef,
  sku as skuId,
  WEDGE,
} from "@/lib/catalog";
import { BuyButton } from "@/components/BuyButton";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";
import { SITE } from "@/lib/site";

// §3.7 rich product page — one per dispute × family (letter / kit / done-for-you).
export const dynamicParams = false;

// One canonical §3.7 page per dispute (the letter SKU); the kit and DFY variants are offered
// in-page as upgrades rather than as near-duplicate pages (SEO-CONTENT-PLAYBOOK §5).
export function generateStaticParams() {
  return allOneOffs()
    .filter((o) => o.kind === "letter" && Boolean(catalogDispute(o.slug)))
    .map((o) => ({ sku: o.sku }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ sku: string }>;
}): Promise<Metadata> {
  const { sku } = await params;
  const p = oneOffBySku(sku);
  if (!p) return {};
  return {
    title: `${p.name} — ${p.priceLabel}`,
    description: p.blurb,
    alternates: { canonical: `${SITE.url}/catalog/${sku}` },
  };
}

export default async function CatalogProductPage({
  params,
}: {
  params: Promise<{ sku: string }>;
}) {
  const { sku } = await params;
  const p = oneOffBySku(sku);
  if (!p || p.kind !== "letter") notFound();

  const dispute = catalogDispute(p.slug);
  const fam = familyDef("letter");
  const kit = familyDef("kit");
  const dfy = familyDef("dfy");
  const kitSku = skuId("kit", p.slug);
  const dfySku = skuId("dfy", p.slug);
  const url = `${SITE.url}/catalog/${sku}`;
  const previewHref = "/tools/demand-letter";

  const faqs = [
    {
      question: "Is this legal advice?",
      answer: `No. ${SITE.appName} is self-help software, not a law firm, and does not give legal advice. You prepare your own document; for advice about your situation, consult a licensed attorney.`,
    },
    {
      question: "Do the citations actually hold up?",
      answer:
        "Yes. Every statute the full version cites is checked against a real source before it's shown. If a citation can't be verified, it's removed and the point is stated in neutral words — we never invent law.",
    },
    {
      question: "Do I have to subscribe?",
      answer:
        "No. You can buy this once, à la carte. If you expect more than one dispute, a Pro plan includes unlimited letters and usually costs less.",
    },
    {
      question: "Will it be right for my state?",
      answer:
        "The full version is tailored to the state you select, with that state's deadlines and statutes. Verify anything time-sensitive with a licensed attorney in your state.",
    },
  ];

  const product = productLd({
    name: p.name,
    description: p.blurb,
    url,
    priceUsd: String(p.priceUsd),
    brand: SITE.appName,
  });
  const crumbs = breadcrumbLd([
    { name: "Catalog", url: `${SITE.url}/catalog` },
    { name: p.name, url },
  ]);
  const faq = faqLd(faqs);

  return (
    <Section className="bg-white dark:bg-slate-950">
      <Container className="py-12 sm:py-16">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(product) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(crumbs) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faq) }} />

        <nav className="mb-6 text-sm text-slate-500">
          <Link href="/catalog" className="hover:underline">Catalog</Link>
          {dispute && <span> / {dispute.category}</span>}
          <span> / {fam.label}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Left: the pitch */}
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{p.name}</h1>
            <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">{p.blurb}</p>

            <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950/30">
              <div className="flex items-center gap-2 text-sm font-semibold text-green-800 dark:text-green-300">
                <ShieldCheck className="h-4 w-4" aria-hidden /> {WEDGE}
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Every statute is checked against a real source before you see it.
              </p>
            </div>

            <h2 className="mt-8 text-lg font-semibold">What's included</h2>
            <ul className="mt-3 space-y-2">
              {fam.includes.map((it) => (
                <li key={it} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden /> {it}
                </li>
              ))}
            </ul>
          </div>

          {/* Right: the buy box */}
          <div className="lg:pl-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-bold">{p.priceLabel}</span>
                <span className="text-sm text-slate-500">one-off</span>
              </div>
              <div className="mt-5">
                <BuyButton sku={p.sku} label={`Buy the ${fam.label} — ${p.priceLabel}`} />
              </div>

              {/* Upgrades — same dispute, more done for you (owner Set 4: kits + DFY) */}
              <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 dark:border-slate-700">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Or get more done
                </p>
                <BuyButton
                  sku={kitSku}
                  label={`${kit.label} — $${kit.priceUsd}`}
                  className="w-full rounded-lg border border-brand-300 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 disabled:opacity-60 dark:border-brand-700 dark:text-brand-400 dark:hover:bg-brand-950/40"
                />
                <BuyButton
                  sku={dfySku}
                  label={`${dfy.label} — $${dfy.priceUsd}`}
                  className="w-full rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                />
              </div>

              <Link
                href={previewHref}
                className="mt-4 block rounded-lg border border-slate-300 py-2.5 text-center text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Try the free preview first
              </Link>
              <p className="mt-4 text-center text-sm text-slate-500">
                More than one dispute?{" "}
                <Link href="/pricing" className="font-semibold text-brand-700 underline dark:text-brand-400">
                  A Pro plan includes unlimited
                </Link>
              </p>
            </div>
            <UplDisclaimer className="mt-5" />
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-16 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight">Common questions</h2>
          <dl className="mt-6 space-y-6">
            {faqs.map((f) => (
              <div key={f.question}>
                <dt className="font-semibold text-slate-900 dark:text-white">{f.question}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </Section>
  );
}
