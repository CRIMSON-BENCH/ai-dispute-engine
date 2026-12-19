// Central app config — single source for appId, brand, nav, footer, SEO.
// appId "dis" is the Stripe catalog + wallet + UTM prefix (BUILD-SPEC §3.4).

export const SITE = {
  appId: "dis",
  appName: "AI Dispute Engine",
  company: "Crimson Bench",
  domain: "aidisputeengine.com",
  url: "https://www.aidisputeengine.com",
  contactEmail: "support@aidisputeengine.com",
  tagline:
    "AI demand letters, dispute responses, and self-help legal tools — in plain English.",
} as const;

export const NAV_LINKS = [
  { label: "Resolve", href: "/resolve" },
  { label: "Disputes", href: "/disputes" },
  { label: "Tools", href: "/tools" },
  { label: "Respond", href: "/respond-to-demand-letter" },
  { label: "Verified", href: "/verified" },
  { label: "Guides", href: "/guides" },
  { label: "Pricing", href: "/pricing" },
] as const;

export const NAV_CTA = { label: "Resolve a dispute", href: "/resolve" } as const;

export const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Resolve a dispute", href: "/resolve" },
      { label: "All disputes", href: "/disputes" },
      { label: "Catalog", href: "/catalog" },
      { label: "Done-for-you", href: "/done-for-you" },
      { label: "Pricing", href: "/pricing" },
      { label: "Templates", href: "/templates" },
      { label: "Compare", href: "/compare" },
    ],
  },
  {
    title: "Tools",
    links: [
      { label: "Demand letter", href: "/tools/demand-letter" },
      { label: "Dispute response", href: "/tools/dispute-response" },
      { label: '"Am I screwed?"', href: "/tools/am-i-screwed" },
      { label: "Settlement calculator", href: "/tools/settlement-calculator" },
      { label: "Small claims wizard", href: "/tools/small-claims-wizard" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Demand letters by state", href: "/demand-letter" },
      { label: "Respond to a letter", href: "/respond-to-demand-letter" },
      { label: "Check a contract", href: "/am-i-screwed" },
      { label: "How we verify the law", href: "/verified" },
      { label: "Guides", href: "/guides" },
      { label: "Glossary", href: "/glossary" },
      { label: "Find a lawyer", href: "/lawyer-referral" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Developers / API", href: "/developers" },
      { label: "For business", href: "/business" },
      { label: "iPhone, iPad & Mac apps", href: "/apps" },
      { label: "Local pages", href: "/local" },
      { label: "Contact", href: `mailto:${SITE.contactEmail}` },
    ],
  },
] as const;

export const FOOTER_LEGAL = [
  { label: "Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
  { label: "Cookies", href: "/cookies" },
  { label: "Acceptable use", href: "/acceptable-use" },
  { label: "Refunds", href: "/refunds" },
  { label: "DMCA", href: "/dmca" },
] as const;
