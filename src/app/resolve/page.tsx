import type { Metadata } from "next";
import { Container, Section } from "@crimson-bench/core/ui";
import { howToLd, faqLd, jsonLdString } from "@crimson-bench/core/seo";
import { SITE } from "@/lib/site";
import { ResolveFlow } from "@/components/resolve/ResolveFlow";

export const metadata: Metadata = {
  title: "Resolve Center — Your Dispute, Start to Finish",
  description:
    "One guided flow: describe your dispute, see a free snapshot of your position, generate a verified-citation demand letter, deliver and track it, and line up your next move. Self-help software, not a law firm.",
  alternates: { canonical: `${SITE.url}/resolve` },
};

const steps = [
  { name: "Describe your dispute", text: "Tell us once what happened, who it's with, your state, the amount, and your evidence." },
  { name: "See your free snapshot", text: "Get an instant, deterministic read: how many verified statutes apply, your small-claims venue, your deadline, and a free template letter — no account, no paid AI." },
  { name: "Generate your verified-citation letter", text: "The AI writes a demand letter for your exact facts, and every statute is checked against a real source before you see it." },
  { name: "Deliver, track, and escalate", text: "Download a court-ready PDF packet, send it certified, add a deadline reminder, and carry your details into a follow-up, a response, or a small-claims filing." },
];

const faqs = [
  {
    question: "Is the Resolve Center free to use?",
    answer:
      "Describing your dispute and your snapshot — the verified-source count, venue check, deadline, and template letter — are free and never use paid AI. Generating the full, AI-written verified-citation letter uses tokens or a plan.",
  },
  {
    question: "What makes the letter different from a template?",
    answer:
      "It's written for your exact facts and evidence, and every statute it cites is checked against a real source. Anything that can't be verified is removed and stated in plain words — we never invent law.",
  },
  {
    question: "Does this replace a lawyer?",
    answer: `No. ${SITE.appName} is self-help software, not a law firm, and does not provide legal advice. For anything complex, high-value, or time-sensitive, we can connect you with a licensed attorney in your state.`,
  },
];

const how = howToLd({ name: "Resolve a dispute end to end", steps });
const faq = faqLd(faqs);

export default function ResolvePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(how) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faq) }} />
      <Section>
        <Container>
          <ResolveFlow />
        </Container>
      </Section>
    </>
  );
}
