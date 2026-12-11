// Spec tiers (BUILD-SPEC §6.7 / tracker) — yearly saves 20%. Replaces the v1 $2/$8/$10 model.

export interface Tier {
  tier: string;
  monthly: string;
  yearly: string;
  cadence: string;
  for: string;
  features: string[];
  cta: string;
  href: string;
  highlight?: boolean;
}

export const TIERS: Tier[] = [
  {
    tier: "Free",
    monthly: "$0",
    yearly: "$0",
    cadence: "forever",
    for: "Try it before you pay",
    features: [
      "Preview any demand letter",
      "Basic settlement range",
      "Know-your-rights guides",
      "All 50-state legal info",
    ],
    cta: "Start free",
    href: "/signup",
  },
  {
    tier: "Basic",
    monthly: "$9.99",
    yearly: "$7.99",
    cadence: "/mo",
    for: "The occasional dispute",
    features: [
      "3 full letters / month",
      "State-specific statutes cited",
      "Download as PDF & Word",
      "Email support",
    ],
    cta: "Choose Basic",
    href: "/checkout?plan=basic",
  },
  {
    tier: "Pro",
    monthly: "$14.99",
    yearly: "$11.99",
    cadence: "/mo",
    for: "Serious about winning",
    features: [
      "Unlimited letters & responses",
      "Secure document vault",
      "Settlement calculator",
      "“Am I screwed?” contract analyzer",
      "Priority generation",
    ],
    cta: "Choose Pro",
    href: "/checkout?plan=pro",
    highlight: true,
  },
  {
    tier: "Family",
    monthly: "$24.99",
    yearly: "$19.99",
    cadence: "/mo",
    for: "The whole household",
    features: [
      "Everything in Pro",
      "Up to 5 household members",
      "All dispute categories",
      "Shared vault",
    ],
    cta: "Choose Family",
    href: "/checkout?plan=family",
  },
  {
    tier: "Firm",
    monthly: "$49",
    yearly: "$39",
    cadence: "/mo",
    for: "Power users & pros",
    features: [
      "Everything in Family",
      "All tools + wizards",
      "Bulk letter generation",
      "Priority support",
    ],
    cta: "Choose Firm",
    href: "/checkout?plan=firm",
  },
  {
    tier: "Enterprise",
    monthly: "Custom",
    yearly: "Custom",
    cadence: "",
    for: "Legal-tech & white-label",
    features: [
      "Document API + MCP access",
      "White-label option",
      "Volume token pricing",
      "Dedicated support",
    ],
    cta: "Contact sales",
    href: "/business",
  },
];
