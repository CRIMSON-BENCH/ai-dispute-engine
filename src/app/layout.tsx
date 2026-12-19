import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ClerkProvider } from "@clerk/nextjs";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { CbNav, CbFooter } from "@crimson-bench/core/branding";
import { organizationLd, webApplicationLd, jsonLdString } from "@crimson-bench/core/seo";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { StickyBar } from "@/components/StickyBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MobileAppShell } from "@/components/MobileAppShell";
import { PushBootstrap } from "@/components/PushBootstrap";
import { SITE, NAV_LINKS, NAV_CTA, FOOTER_COLUMNS, FOOTER_LEGAL } from "@/lib/site";
import { UPL_FOOTER } from "@/lib/legal";
import { clerkConfigured } from "@/lib/clerk-config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "AI Dispute Engine — AI Demand Letters in 60 Seconds",
    template: "%s | AI Dispute Engine",
  },
  description:
    "Generate professional demand letters, dispute responses, and self-help legal documents in 60 seconds — with the right state statutes cited. Self-help software, not a law firm.",
  openGraph: {
    title: "AI Dispute Engine — Fight Back and Win",
    description:
      "AI-powered demand letters and dispute tools that cite the right statutes. Preview free.",
    siteName: "AI Dispute Engine",
    url: SITE.url,
    type: "website",
  },
  // Self-referencing canonical per page ("./" resolves to the current path under metadataBase).
  alternates: { canonical: "./" },
  // Google Search Console verification — set NEXT_PUBLIC_GSC_VERIFICATION in Vercel to the token.
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } }
    : {}),
};

// viewport-fit=cover lets the WebView draw into the safe-area regions; the layout then
// pads the sticky header / fixed elements with env(safe-area-inset-*) (globals.css).
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const navLinks = NAV_LINKS.map((l) => ({ label: l.label, href: l.href }));
const navCta = { label: NAV_CTA.label, href: NAV_CTA.href };
const footerColumns = FOOTER_COLUMNS.map((c) => ({
  title: c.title,
  links: c.links.map((l) => ({ label: l.label, href: l.href })),
}));
const footerLegal = FOOTER_LEGAL.map((l) => ({ label: l.label, href: l.href }));

const orgLd = organizationLd({ name: SITE.appName, url: SITE.url });
const appLd = webApplicationLd({
  name: SITE.appName,
  url: SITE.url,
  description: SITE.tagline,
  category: "LegalService",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const hasClerk = clerkConfigured();

  const tree = (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-white text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
        {/* iOS App detection: the Capacitor iOS WebView appends "AIDisputeiOS" to its
            user-agent (capacitor.config.ts). Setting data-app="ios" before paint lets
            globals.css hide all purchase/pricing UI, so the iOS build is a free companion
            with no in-app purchases (App Store Guideline 3.1.1). Android keeps full commerce. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(/AIDisputeiOS/.test(navigator.userAgent)){document.documentElement.setAttribute('data-app','ios')}}catch(e){}",
          }}
        />
        {/* iOS free-companion price scrubber (App Store Guideline 3.1.1): inside the iOS app the
            site must show NO product pricing / purchase for digital goods. CSS ([data-hide-in-app])
            removes the structural commerce UI with no flash; this is the net that also hides any
            stray product-price TEXT (home, tool pages, catalog, comparisons). It only touches the
            element that directly holds a price, and it SKIPS [data-ios-keep] — the user's generated
            letters, dispute amounts, and the compliant in-app (StoreKit) store — so real dispute
            content is never hidden. No-op on web + Android. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(!/AIDisputeiOS/.test(navigator.userAgent))return;var RX=/\\$\\s?\\d|\\b\\d[\\d,.]*\\s*\\/\\s*(?:mo|month|yr|year)s?\\b/i;function dt(el){var s="";for(var n=el.firstChild;n;n=n.nextSibling){if(n.nodeType===3)s+=n.nodeValue;}return s;}function scrub(){if(!document.body)return;var els=document.body.querySelectorAll("*:not(script):not(style)");for(var i=0;i<els.length;i++){var el=els[i];if(el.__iosPx)continue;if(el.closest&&el.closest("[data-ios-keep]")){el.__iosPx=1;continue;}if(RX.test(dt(el))){el.style.setProperty("display","none","important");el.__iosPx=1;}}}var p=false;function s(){if(p)return;p=true;(window.requestAnimationFrame||window.setTimeout)(function(){p=false;scrub();},0);}function start(){scrub();try{new MutationObserver(s).observe(document.body,{childList:true,subtree:true});}catch(e){}}if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",start);}else{start();}}catch(e){}})();`,
          }}
        />
        {/* No-flash dark-mode init: respects saved choice, falls back to system. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark');}}catch(e){}})();",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(orgLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(appLd) }}
        />
        <a
          href="#main"
          className="sr-only rounded-md bg-brand-600 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
        >
          Skip to content
        </a>
        {/* Native-polish shell (Column 2) + push/deep-links (Column 3). All inert on web. */}
        <MobileAppShell>
          <CbNav appName={SITE.appName} homeHref="/" links={navLinks} cta={navCta} />
          <main id="main" className="min-h-[100dvh]">
            {children}
          </main>
          <CbFooter
            appName={SITE.appName}
            columns={footerColumns}
            legal={footerLegal}
            disclaimer={UPL_FOOTER}
          />
          <StickyBar />
          <ThemeToggle />
          {/* Push + deep links need Clerk's getToken — mount only when Clerk is configured. */}
          {hasClerk && <PushBootstrap />}
        </MobileAppShell>
        <Analytics />
        <SpeedInsights />
        <GoogleAnalytics />
      </body>
    </html>
  );

  // Wrap in Clerk only when configured, so `next build` + preview work before the owner
  // adds the keys. cb-core's middleware no-ops the same way (BUILD-SPEC §3.2).
  return hasClerk ? <ClerkProvider>{tree}</ClerkProvider> : tree;
}
