import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { jsonLdString } from "@crimson-bench/core/seo";

/* ------------------------------------------------------------------ *
 *  Apps page config — per app. Flip APPS_LIVE to true (and fill the
 *  real App Store URLs) the moment Apple approves. Until then the page
 *  is fully indexable and shows an honest "in App Store review" state.
 * ------------------------------------------------------------------ */
const APPS_LIVE: boolean = false;

// PLACEHOLDER App Store URLs — replace with the real product links on approval.
const APP_STORE_URL = "https://apps.apple.com/app/id0000000000"; // PLACEHOLDER
const MAC_APP_STORE_URL = "https://apps.apple.com/app/id0000000000"; // PLACEHOLDER

const APP = {
  name: SITE.appName,
  tagline: "AI demand letters and dispute tools, now on your iPhone, iPad & Mac.",
  // Apple Vision is reserved for the 3D / spatial apps; this is iPhone/iPad/Mac.
  platforms: ["iPhone", "iPad", "Mac"] as const,
  features: [
    {
      title: "Draft a demand letter in 60 seconds",
      body: "Describe the dispute, pick the type, and get a professional letter with the right state statutes cited — ready to send.",
    },
    {
      title: "Respond to a letter you received",
      body: "Paste what landed in your mailbox and get a calm, firm response that protects your position.",
    },
    {
      title: "Your disputes, in your pocket",
      body: "Every letter and case you create syncs to your account, so you can pick up on any device.",
    },
    {
      title: "Know where you stand",
      body: "Run the \u201CAm I screwed?\u201D check and the settlement calculator before you spend a dollar.",
    },
  ],
  faqs: [
    {
      q: `Is the ${SITE.appName} app free?`,
      a: "The app is free to download. You can draft and preview for free; sending and done-for-you work are paid, the same as on the web.",
    },
    {
      q: "Which devices are supported?",
      a: "iPhone and iPad (iOS/iPadOS) and Mac. Your account and documents are shared across every device and the web.",
    },
    {
      q: "When will the app be available?",
      a: "It is in App Store review now. This page will switch to a live download button the moment Apple approves it.",
    },
  ],
};

const canonicalUrl = `${SITE.url}/apps`;

export const metadata: Metadata = {
  title: `${APP.name} for iPhone, iPad & Mac`,
  description: `Get ${APP.name} on iPhone, iPad and Mac — AI demand letters, dispute responses and self-help legal tools that cite the right statutes. In App Store review now.`,
  alternates: { canonical: "/apps" },
  openGraph: {
    title: `${APP.name} for iPhone, iPad & Mac`,
    description: `AI demand letters and dispute tools on iPhone, iPad and Mac. In App Store review now.`,
    url: canonicalUrl,
    type: "website",
  },
};

const softwareApplicationLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: APP.name,
  operatingSystem: "iOS, iPadOS, macOS",
  applicationCategory: "BusinessApplication",
  url: canonicalUrl,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@type": "Organization", name: SITE.company, url: SITE.url },
};

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: APP.faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

function PlatformBadge({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
      <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 fill-current">
        <path d="M16.365 1.43c0 1.14-.42 2.22-1.17 3.03-.81.9-2.13 1.59-3.21 1.5-.13-1.11.44-2.28 1.14-3.03.81-.87 2.22-1.5 3.24-1.5zM20.6 17.1c-.6 1.38-1.32 2.73-2.49 2.76-1.14.03-1.5-.72-3.03-.72s-1.92.69-3 .75c-1.2.06-2.1-1.47-2.73-2.85-1.65-3.6-.42-8.94 2.19-11.46.84-.78 1.95-1.26 3.09-1.26 1.14 0 1.86.72 2.82.72.93 0 1.56-.72 2.88-.72 1.02 0 2.07.42 2.82 1.17-2.49 1.35-2.1 4.86.18 6.18-.48 1.14-.84 1.68-1.0 2.37z" />
      </svg>
      {label}
    </span>
  );
}

export default function AppsPage() {
  return (
    <div className="mx-auto max-w-5xl px-5 py-16 sm:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(softwareApplicationLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(faqLd) }}
      />

      {/* Hero */}
      <header className="text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Coming soon — in App Store review
        </span>
        <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-white">
          {APP.name} for iPhone, iPad &amp; Mac
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
          {APP.tagline} Draft a demand letter, respond to one you received, and track every
          dispute from your pocket — with the same AI engine that powers the web app.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {APP.platforms.map((p) => (
            <PlatformBadge key={p} label={p} />
          ))}
        </div>

        {/* Download buttons — gated behind APPS_LIVE */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {APPS_LIVE ? (
            <>
              <a
                href={APP_STORE_URL}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-white dark:text-slate-900"
              >
                Download on the App Store
              </a>
              <a
                href={MAC_APP_STORE_URL}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                Get it on the Mac App Store
              </a>
            </>
          ) : (
            <span
              aria-disabled
              className="inline-flex cursor-default items-center gap-2 rounded-xl border border-dashed border-slate-300 px-5 py-3 text-sm font-semibold text-slate-500 dark:border-slate-600 dark:text-slate-400"
            >
              App Store link coming on approval
            </span>
          )}
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Use it on the web now
          </Link>
        </div>
      </header>

      {/* Features */}
      <section className="mt-16 grid gap-6 sm:grid-cols-2" aria-label="What the app does">
        {APP.features.map((f) => (
          <div
            key={f.title}
            className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
          >
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{f.title}</h2>
            <p className="mt-2 text-slate-600 dark:text-slate-300">{f.body}</p>
          </div>
        ))}
      </section>

      {/* FAQ */}
      <section className="mt-16" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Questions</h2>
        <dl className="mt-6 divide-y divide-slate-200 dark:divide-slate-800">
          {APP.faqs.map((f) => (
            <div key={f.q} className="py-5">
              <dt className="font-semibold text-slate-900 dark:text-white">{f.q}</dt>
              <dd className="mt-2 text-slate-600 dark:text-slate-300">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
