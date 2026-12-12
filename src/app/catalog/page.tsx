import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@crimson-bench/core/ui";
import { ShieldCheck } from "lucide-react";
import {
  catalogByCategory,
  CATALOG_STATS,
  FAMILIES,
  ADDONS,
  DFY_TIERS,
  COMPETITORS,
  WEDGE,
  sku,
} from "@/lib/catalog";
import { CATEGORIES } from "@/lib/disputes";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Catalog — demand letters, dispute kits & done-for-you",
  description: `Browse ${CATALOG_STATS.disputeTypes} dispute types across ${CATALOG_STATS.oneOffSkus}+ products. Buy a single AI letter from $12.99, a full dispute kit, or done-for-you. Verified citations on every letter.`,
  alternates: { canonical: `${SITE.url}/catalog` },
};

const CAT_LABEL: Record<string, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.label]),
);

export default function CatalogIndex() {
  const groups = catalogByCategory();

  return (
    <Section className="bg-white dark:bg-slate-950">
      <Container className="py-14 sm:py-20">
        {/* Hero */}
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">The dispute catalog</h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
            {CATALOG_STATS.disputeTypes} dispute types, each available as a single AI letter, a full
            dispute kit, or done-for-you. Preview any of them free.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-800 dark:bg-green-950/40 dark:text-green-300">
            <ShieldCheck className="h-4 w-4" aria-hidden /> {WEDGE}
          </p>
        </div>

        {/* Three ways to buy */}
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {FAMILIES.map((f) => (
            <div key={f.family} className="rounded-2xl border border-slate-200 p-6 dark:border-slate-700">
              <div className="flex items-baseline justify-between">
                <h2 className="text-lg font-semibold">{f.label}</h2>
                <span className="text-sm font-semibold text-brand-700 dark:text-brand-400">
                  from ${f.priceUsd}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{f.blurb}</p>
              <ul className="mt-3 space-y-1 text-sm text-slate-600 dark:text-slate-400">
                {f.includes.map((it) => (
                  <li key={it}>• {it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Competitive wedge */}
        <div className="mt-14 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-700 dark:bg-slate-900 sm:p-8">
          <h2 className="text-2xl font-bold tracking-tight">How we compare</h2>
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700">
                  <th className="py-2 pr-4 font-medium">Instead of</th>
                  <th className="py-2 pr-4 font-medium">They charge</th>
                  <th className="py-2 pr-4 font-medium">Us</th>
                  <th className="py-2 font-medium">Why we win</th>
                </tr>
              </thead>
              <tbody>
                {COMPETITORS.map((c) => (
                  <tr key={c.name} className="border-b border-slate-100 align-top dark:border-slate-800">
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                      {c.name}
                      <div className="font-normal text-slate-500">{c.kind}</div>
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">{c.theirPrice}</td>
                    <td className="py-3 pr-4 font-semibold text-brand-700 dark:text-brand-400">{c.ours}</td>
                    <td className="py-3 text-slate-600 dark:text-slate-400">{c.win}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Catalog by category */}
        <div className="mt-16 space-y-12">
          {groups.map((grp) => (
            <div key={grp.category}>
              <h2 className="text-xl font-bold tracking-tight">
                {CAT_LABEL[grp.category] ?? grp.category}
                <span className="ml-2 text-sm font-normal text-slate-500">
                  {grp.disputes.length} types
                </span>
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {grp.disputes.map((d) => (
                  <Link
                    key={d.slug}
                    href={`/catalog/${sku("letter", d.slug)}`}
                    className="group rounded-xl border border-slate-200 p-4 transition hover:border-brand-400 hover:shadow-sm dark:border-slate-700"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-400">
                        {d.title}
                      </span>
                      {d.rich && (
                        <span className="rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-brand-700 dark:bg-brand-950/40 dark:text-brand-400">
                          Guide
                        </span>
                      )}
                    </div>
                    <span className="mt-1 block text-sm text-slate-500">from ${FAMILIES[0].priceUsd}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Done-for-you */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight">Prefer we handle it?</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {DFY_TIERS.map((t) => (
              <div key={t.slug} className="rounded-2xl border border-slate-200 p-6 dark:border-slate-700">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-lg font-semibold">{t.name}</h3>
                  <span className="text-sm font-semibold text-brand-700 dark:text-brand-400">{t.priceLabel}</span>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{t.blurb}</p>
                <Link href="/done-for-you" className="mt-4 inline-block text-sm font-semibold text-brand-700 underline dark:text-brand-400">
                  Learn more
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Add-ons */}
        <div className="mt-14">
          <h2 className="text-xl font-bold tracking-tight">Add-ons</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {ADDONS.map((a) => (
              <div key={a.slug} className="rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-white">{a.name}</span>
                  <span className="text-slate-500">{a.priceUsd > 0 ? `$${a.priceUsd}` : "referral"}</span>
                </div>
                <p className="mt-1 text-slate-600 dark:text-slate-400">{a.blurb}</p>
              </div>
            ))}
          </div>
        </div>

        <UplDisclaimer className="mt-14 max-w-3xl" />
      </Container>
    </Section>
  );
}
