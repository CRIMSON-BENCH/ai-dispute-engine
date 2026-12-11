import { getLegalPages, type LegalPage, LEGAL_VERSION } from "@crimson-bench/core/legal";
import { SITE } from "./site";

export { LEGAL_VERSION };
export type { LegalPage };

/**
 * UPL rider — the heaviest-risk protective terms (BUILD-SPEC §6.7).
 * These are the product's OWN operative, user-facing legal clauses that shield the
 * business (CLAUDE.md explicitly carves these out — they are REQUIRED, not the
 * reviewer/"get this reviewed" hedge the house style removes). They are appended to the
 * shared Terms via @crimson-bench/core/legal getLegalPages({ riders }).
 */
export const UPL_RIDERS: { heading: string; body: string }[] = [
  {
    heading: "Not a law firm; no legal advice",
    body: `${SITE.appName} is self-help software, not a law firm, and is not a substitute for a licensed attorney. We do not provide legal advice, legal opinions, or legal representation, and no attorney-client relationship is created by your use of the Service. The letters, calculators, analyses, and information the Service produces are self-help materials that you prepare yourself using our software; you choose the inputs and decide whether and how to use the output. Your communications with the Service are not protected by the attorney-client privilege.`,
  },
  {
    heading: "No outcome guarantee; verify deadlines",
    body: `Laws, statutes of limitation, filing deadlines, and court procedures vary by state and change over time, and every matter is different. We do not guarantee any particular result, that a letter or filing will be accepted or effective, or that any deadline, statute, or amount shown applies to your specific situation. For advice about your matter — and for anything complex, high-value, time-sensitive, or involving a court deadline — consult a licensed attorney in your jurisdiction before you act.`,
  },
  {
    heading: "Attorney review and referrals",
    body: `Where offered, ${SITE.appName} provides optional attorney-review and attorney-referral services. Participating attorneys are independent third parties; we do not control, and are not responsible for, their advice or services. Any referral-fee arrangement is disclosed where required by law, and a referral is not a recommendation that you need, or do not need, a lawyer.`,
  },
  {
    heading: "Your own self-help use only",
    body: `${SITE.appName} is licensed for your own personal self-help use. You may not use the Service to prepare documents or give legal help for other people, to operate a document-preparation business on top of it, or otherwise to engage in the unauthorized practice of law.`,
  },
];

export function legalPages(): LegalPage[] {
  return getLegalPages({
    appName: SITE.appName,
    company: SITE.company,
    domain: SITE.domain,
    contactEmail: SITE.contactEmail,
    governingLaw: "the State of Delaware, United States",
    riders: UPL_RIDERS,
  });
}

export function legalPage(slug: string): LegalPage | undefined {
  return legalPages().find((p) => p.slug === slug);
}

// ── Operative UPL notices rendered across the product ──

/** Short inline notice — used on every AI tool output and generated document. */
export const UPL_SHORT = `${SITE.appName} is not a law firm and does not give legal advice. This is self-help software — you are preparing your own document. For advice about your situation, talk to a licensed attorney.`;

/** Site-wide footer notice — shown on every content page via the global footer. */
export const UPL_FOOTER = `${SITE.appName} is not a law firm and is not a substitute for an attorney. We provide self-help legal information and document-automation software, not legal advice, and using this site does not create an attorney-client relationship.`;

// Per-state UPL notices. States regulate non-lawyer legal help differently; a few
// register or permit it under specific programs, so we surface state-aware wording.
const STATE_PROGRAMS: Record<string, string> = {
  California:
    "In California, non-lawyers who prepare legal documents at a customer's direction are regulated as Legal Document Assistants (LDAs). We are software, not an LDA or an attorney, and we do not select documents or give advice for you.",
  Arizona:
    "In Arizona, legal-document preparation by non-lawyers is handled by certified Legal Document Preparers (LDPs). We are software, not an LDP or an attorney.",
  Nevada:
    "In Nevada, non-lawyer document preparation is regulated under the state's Document Preparation Services statutes. We are software, not a registered preparer or an attorney.",
  Florida:
    "In Florida, non-lawyers may offer limited self-help services but may not give legal advice or choose forms for you. We are software; you choose and complete your own documents.",
};

export function stateUplNotice(stateName: string): string {
  const base = `${SITE.appName} is not a law firm and does not practice law in ${stateName}. We provide self-help software and general legal information for ${stateName}, not legal advice, and no attorney-client relationship is formed. Statutes and deadlines in ${stateName} change — verify anything time-sensitive with a licensed ${stateName} attorney before you act.`;
  const extra = STATE_PROGRAMS[stateName];
  return extra ? `${base} ${extra}` : base;
}
