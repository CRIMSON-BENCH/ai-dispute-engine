import Script from "next/script";

/**
 * Google Analytics 4 — loads only when NEXT_PUBLIC_GA4_ID is set (in Vercel env).
 * No-op in development / preview and before the Measurement ID is provisioned, so it
 * never blocks a build and nothing ships until the owner wires the real G-XXXXXXX id.
 * Coexists with Vercel Analytics; the two measure independently.
 */
export function GoogleAnalytics() {
  const id = process.env.NEXT_PUBLIC_GA4_ID;
  if (!id) return null;
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');`}
      </Script>
    </>
  );
}
