import { llmsTxt } from "@crimson-bench/core/seo";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

// /llms.txt — AI-readability standard (BUILD-SPEC §3.8).
export function GET() {
  const body = llmsTxt({
    name: SITE.appName,
    summary: `${SITE.tagline} ${SITE.appName} is self-help legal software — not a law firm and not legal advice.`,
    sections: [
      {
        title: "Start here",
        links: [
          { label: "Home", href: SITE.url },
          { label: "Demand letter templates by state", href: `${SITE.url}/demand-letter` },
          { label: "How to respond to a demand letter", href: `${SITE.url}/respond-to-demand-letter` },
          { label: "All disputes", href: `${SITE.url}/disputes` },
          { label: "Pricing", href: `${SITE.url}/pricing` },
        ],
      },
      {
        title: "Learn",
        links: [
          { label: "Guides", href: `${SITE.url}/guides` },
          { label: "How to sue", href: `${SITE.url}/guides/how-to-sue` },
          { label: "Glossary", href: `${SITE.url}/glossary` },
          { label: "Blog", href: `${SITE.url}/blog` },
        ],
      },
      {
        title: "Legal",
        links: [
          { label: "Terms", href: `${SITE.url}/terms` },
          { label: "Privacy", href: `${SITE.url}/privacy` },
        ],
      },
    ],
  });
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
