import type { ToolSpec } from "./types";
import { US_STATES } from "./types";
import { citationsFor, stateByName } from "@/lib/citations/db";

const today = () =>
  new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

const g = (i: Record<string, string>, k: string, d = "") => (i[k] ?? "").trim() || d;

// ── Settlement multipliers (deterministic; the paid AI adds jurisdiction reasoning) ──
const SEVERITY_MULT: Record<string, [number, number]> = {
  Minor: [1.0, 1.5],
  Moderate: [1.5, 3.0],
  Severe: [3.0, 5.0],
};
const LIABILITY_MULT: Record<string, number> = { Clear: 1.0, Disputed: 0.6, Weak: 0.3 };
const money = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export const SPECS: Record<string, ToolSpec> = {
  "demand-letter": {
    slug: "demand-letter",
    title: "Demand Letter Generator",
    blurb:
      "Answer a few questions and get a formal demand letter that states your claim, your amount, and your deadline — with the right statutes cited in the full version.",
    priceUsd: "$9.99",
    submitLabel: "Generate my demand letter",
    outputKind: "letter",
    opusUpgrade: true,
    feature: "demand-letter",
    tier: "standard",
    fields: [
      { name: "senderName", label: "Your name", type: "text", required: true },
      { name: "recipientName", label: "Who are you writing to?", type: "text", required: true, placeholder: "Person or company" },
      { name: "state", label: "Your state", type: "state", required: true },
      { name: "category", label: "Type of dispute", type: "select", required: true, options: ["Security deposit", "Unpaid invoice", "Contractor / home repair", "Insurance claim", "Consumer / refund", "Property damage", "Other"] },
      { name: "amount", label: "Amount you're owed", type: "money", required: true },
      { name: "summary", label: "What happened?", type: "textarea", required: true, placeholder: "Dates, what was promised, what went wrong." },
      { name: "deadline", label: "Days to respond", type: "text", placeholder: "14", help: "How many days before you escalate." },
    ],
    preview: (i) => {
      const days = g(i, "deadline", "14");
      return `${today()}

To: ${g(i, "recipientName", "[Recipient]")}
Re: Demand for payment — ${g(i, "category", "dispute")} (${g(i, "amount", "[amount]")})

Dear ${g(i, "recipientName", "[Recipient]")},

I am writing regarding the following matter: ${g(i, "summary", "[describe what happened]")}

I am owed ${g(i, "amount", "[amount]")} in connection with this ${g(i, "category", "dispute").toLowerCase()} in the State of ${g(i, "state", "[state]")}. Despite prior efforts to resolve this, the amount remains unpaid.

I hereby demand payment of ${g(i, "amount", "[amount]")} within ${days} days of the date of this letter. If I do not receive payment or a written response within that time, I will pursue all remedies available to me, which may include filing a claim in small claims court and seeking any statutory interest, costs, and penalties allowed by ${g(i, "state", "[state]")} law.

Sincerely,
${g(i, "senderName", "[Your name]")}

———
Free preview. The full version cites the specific ${g(i, "state", "your state")} statutes that apply, hardens the legal language, and formats it ready to send and mail certified.`;
    },
    system:
      "You are a careful legal-writing assistant that drafts formal demand letters for a self-help legal product. You are not a lawyer and do not give legal advice. Write in the user's voice, in plain, firm, professional English. Cite the specific state statute(s) that commonly apply to the dispute type and state, but never invent statute numbers — if unsure, describe the rule generally rather than fabricate a citation. Output only the letter.",
    prompt: (i) =>
      `Draft a formal demand letter.\nSender: ${g(i, "senderName")}\nRecipient: ${g(i, "recipientName")}\nState: ${g(i, "state")}\nDispute type: ${g(i, "category")}\nAmount demanded: ${g(i, "amount")}\nResponse deadline: ${g(i, "deadline", "14")} days\nFacts: ${g(i, "summary")}\n\nMake it ready to send: dated, addressed, with a clear demand, a deadline, and the consequences of non-payment under ${g(i, "state")} law.`,
    allowedCitations: (i) => citationsFor(g(i, "state"), `${g(i, "category")} ${g(i, "summary")}`),
  },

  "dispute-response": {
    slug: "dispute-response",
    title: "Dispute Response Generator",
    blurb:
      "Got a demand letter, collection notice, or claim? Paste it in and get a professional response that protects your position.",
    priceUsd: "$14.99",
    submitLabel: "Generate my response",
    outputKind: "letter",
    opusUpgrade: true,
    feature: "dispute-response",
    tier: "standard",
    fields: [
      { name: "senderName", label: "Your name", type: "text", required: true },
      { name: "state", label: "Your state", type: "state", required: true },
      { name: "goal", label: "What's your goal?", type: "select", required: true, options: ["Deny the claim", "Negotiate / settle", "Request validation / proof", "Request more time", "Counter-offer"] },
      { name: "received", label: "Paste the letter or claim you received", type: "textarea", required: true },
      { name: "summary", label: "Your side of the story", type: "textarea", required: true },
    ],
    preview: (i) =>
      `${today()}

Re: Response to your correspondence

To whom it may concern,

I am writing in response to the correspondence I received regarding this matter. I do not agree with the characterization provided, and I am responding to protect my position.

My position: ${g(i, "summary", "[your side]")}

Goal: ${g(i, "goal", "respond")}.

I request that all further communication be in writing. Nothing in this letter is an admission of liability, and I reserve all rights and defenses available to me under the laws of ${g(i, "state", "[state]")}.

Sincerely,
${g(i, "senderName", "[Your name]")}

———
Free preview. The full version analyzes the exact letter you received, raises the right defenses, and cites the ${g(i, "state", "your state")} rules that apply.`,
    system:
      "You draft professional responses to demand letters, collection notices, and claims for a self-help legal product. You are not a lawyer and do not give legal advice. Read the received letter carefully, identify the sender's claims, and draft a response that advances the user's goal while protecting their rights (no admissions, reserve defenses, request written communication). Cite applicable rules accurately; never fabricate citations. Output only the response letter.",
    prompt: (i) =>
      `Draft a response letter.\nResponder: ${g(i, "senderName")}\nState: ${g(i, "state")}\nGoal: ${g(i, "goal")}\nLetter received:\n"""${g(i, "received")}"""\nResponder's side: ${g(i, "summary")}\n\nAddress the specific claims in the received letter, advance the stated goal, avoid admissions, reserve all rights, and request written communication.`,
    allowedCitations: (i) => citationsFor(g(i, "state"), `${g(i, "goal")} ${g(i, "received")}`),
  },

  "settlement-calculator": {
    slug: "settlement-calculator",
    title: "Settlement Calculator",
    blurb:
      "Estimate a realistic settlement range for your dispute based on your damages, severity, and how clear liability is.",
    priceUsd: "$19.99",
    submitLabel: "Explain my range with AI",
    outputKind: "calculation",
    opusUpgrade: true,
    feature: "settlement-calculator",
    tier: "standard",
    fields: [
      { name: "state", label: "Your state", type: "state", required: true },
      { name: "category", label: "Type of claim", type: "select", required: true, options: ["Personal injury", "Property damage", "Contract / unpaid", "Consumer", "Landlord-tenant", "Insurance", "Other"] },
      { name: "economic", label: "Your out-of-pocket (economic) damages", type: "money", required: true },
      { name: "severity", label: "Severity / impact", type: "select", required: true, options: ["Minor", "Moderate", "Severe"] },
      { name: "liability", label: "How clear is the other side's fault?", type: "select", required: true, options: ["Clear", "Disputed", "Weak"] },
    ],
    preview: (i) => {
      const econ = Number(g(i, "economic", "0").replace(/[^0-9.]/g, "")) || 0;
      const [lo, hi] = SEVERITY_MULT[g(i, "severity", "Moderate")] ?? [1.5, 3];
      const liab = LIABILITY_MULT[g(i, "liability", "Disputed")] ?? 0.6;
      const low = econ * lo * liab;
      const high = econ * hi * liab;
      // Ground the range against the state's verified small-claims cap — a real venue check.
      const st = stateByName(g(i, "state"));
      const cap = st?.smallClaimsLimit;
      const venue = cap
        ? high > cap
          ? `\n• Venue check: the top of this range is above ${st!.name}'s small-claims limit of ${money(cap)}. You'd file in a higher court, or cap/split your claim to stay in small claims.`
          : `\n• Venue check: this range is within ${st!.name}'s small-claims limit of ${money(cap)}, so small claims is an option (${st!.courtName}).`
        : "";
      return `Estimated settlement range: ${money(low)} – ${money(high)}

How we got there (deterministic estimate):
• Economic damages: ${money(econ)}
• Severity multiplier (${g(i, "severity", "Moderate")}): ${lo}×–${hi}×
• Liability factor (${g(i, "liability", "Disputed")}): ${liab}×
• Range = damages × severity × liability${venue}

This is a rough, general estimate for ${g(i, "category", "your claim")} in ${g(i, "state", "your state")} — not an appraisal, prediction, or guarantee of your case outcome.

———
Free preview. Unlock the AI explanation to see how ${g(i, "state", "your state")} rules, comparable outcomes, and your specific facts move the number.`;
    },
    system:
      "You explain settlement-range estimates for a self-help legal product. You are not a lawyer and give no legal advice. Be realistic and conservative, explain the drivers (economic vs non-economic damages, severity, liability clarity, jurisdiction tendencies), and never promise an outcome. Do not fabricate case citations or statistics.",
    prompt: (i) =>
      `Explain a realistic settlement range.\nState: ${g(i, "state")}\nClaim type: ${g(i, "category")}\nEconomic damages: ${g(i, "economic")}\nSeverity: ${g(i, "severity")}\nLiability clarity: ${g(i, "liability")}\n\nExplain what drives the range for this kind of claim in ${g(i, "state")}, what would push it higher or lower, and what evidence strengthens it. Be realistic; make no guarantees.`,
  },

  "am-i-screwed": {
    slug: "am-i-screwed",
    title: "“Am I Screwed?” Contract Analyzer",
    blurb:
      "Paste a contract, lease, or agreement and find the clauses that could hurt you — in plain English.",
    priceUsd: "$7.99",
    submitLabel: "Analyze my contract with AI",
    outputKind: "analysis",
    opusUpgrade: true,
    feature: "contract-analyzer",
    tier: "standard",
    fields: [
      { name: "contract", label: "Paste your contract or agreement", type: "textarea", required: true, placeholder: "Paste the full text here." },
      { name: "concern", label: "Anything specific you're worried about?", type: "text", placeholder: "e.g. can they raise my rent? auto-renewal?" },
    ],
    preview: (i) => {
      const text = g(i, "contract").toLowerCase();
      const flags: string[] = [];
      const check = (kw: string[], label: string) => {
        if (kw.some((k) => text.includes(k))) flags.push(label);
      };
      check(["auto-renew", "automatically renew", "auto renew"], "Auto-renewal — it may renew without you opting in.");
      check(["arbitration", "arbitrate"], "Mandatory arbitration — you may be giving up your right to sue or join a class action.");
      check(["waive", "waiver", "as-is", "as is"], "Waiver / 'as-is' — you may be giving up protections or remedies.");
      check(["late fee", "penalty", "liquidated damages"], "Fees / penalties — check how late fees or penalties are calculated.");
      check(["indemnif", "hold harmless"], "Indemnification — you may be agreeing to cover the other side's losses.");
      check(["terminate", "cancellation fee", "early termination"], "Termination terms — check cancellation fees and notice periods.");
      check(["non-compete", "noncompete", "non-solicit"], "Non-compete / non-solicit — may limit your future work.");
      const list = flags.length
        ? flags.map((f) => `• ${f}`).join("\n")
        : "• No high-risk keywords detected in a quick scan — but a quick scan is not a full review.";
      return `Quick scan results (keyword-based, free):

${list}

${g(i, "concern") ? `You asked about: "${g(i, "concern")}" — the full AI review answers this directly.\n\n` : ""}———
Free preview. Unlock the full AI analysis to get each risky clause quoted, explained in plain English, rated by severity, and paired with what to ask for instead.`;
    },
    system:
      "You review contracts for a self-help product and flag clauses that could harm the user. You are not a lawyer and give no legal advice. Quote the risky clause, explain the risk in plain English, rate severity (low/medium/high), and suggest what to negotiate. Do not invent clauses that aren't in the text. Be direct and practical.",
    prompt: (i) =>
      `Analyze this contract for clauses that could hurt the user.${g(i, "concern") ? `\nThe user specifically asks: ${g(i, "concern")}` : ""}\n\nContract:\n"""${g(i, "contract")}"""\n\nFor each concern: quote the clause, explain the risk in plain English, rate severity (low/medium/high), and say what to ask for instead. End with a one-line bottom line.`,
  },

  "debt-validation": {
    slug: "debt-validation",
    title: "Debt Validation Letter",
    blurb:
      "Being contacted by a collector? Send a debt-validation request under the FDCPA to make them prove the debt before you pay a cent.",
    priceUsd: "$9.99",
    submitLabel: "Generate my validation letter",
    outputKind: "letter",
    opusUpgrade: false,
    feature: "debt-validation",
    tier: "standard",
    fields: [
      { name: "senderName", label: "Your name", type: "text", required: true },
      { name: "state", label: "Your state", type: "state", required: true },
      { name: "collector", label: "Collection agency name", type: "text", required: true },
      { name: "amount", label: "Amount they claim you owe", type: "money" },
      { name: "accountRef", label: "Account / reference number (if any)", type: "text" },
    ],
    preview: (i) =>
      `${today()}

To: ${g(i, "collector", "[Collector]")}
Re: Debt validation request${g(i, "accountRef") ? ` — Account ${g(i, "accountRef")}` : ""}

To whom it may concern,

I am responding to your contact about a debt you claim I owe${g(i, "amount") ? ` in the amount of ${g(i, "amount")}` : ""}. I am exercising my right under the Fair Debt Collection Practices Act (FDCPA), 15 U.S.C. § 1692g, to request validation of this debt.

Please provide: (1) the amount of the debt; (2) the name of the original creditor; (3) proof that you own or are authorized to collect this debt; and (4) verification that it is within the statute of limitations in ${g(i, "state", "[state]")}.

Until you provide validation, I request that you cease collection activity and not report this debt to any credit bureau. This is not an acknowledgment that the debt is owed.

Sincerely,
${g(i, "senderName", "[Your name]")}

———
Free preview. The full version is formatted ready to mail certified and tailored to ${g(i, "state", "your state")} collection rules.`,
    system:
      "You draft FDCPA debt-validation letters for a self-help product. You are not a lawyer and give no legal advice. Use the correct FDCPA framework (15 U.S.C. § 1692g), request validation, cease-communication-until-validated, and no credit reporting until validated, without admitting the debt. Output only the letter.",
    prompt: (i) =>
      `Draft an FDCPA debt-validation letter.\nSender: ${g(i, "senderName")}\nState: ${g(i, "state")}\nCollector: ${g(i, "collector")}\nAmount claimed: ${g(i, "amount") || "unspecified"}\nAccount ref: ${g(i, "accountRef") || "none"}\n\nRequest full validation under § 1692g, make no admission, and tailor to ${g(i, "state")} where relevant.`,
  },

  "small-claims-wizard": {
    slug: "small-claims-wizard",
    title: "Small Claims Wizard",
    blurb:
      "A step-by-step plan for filing in small claims court in your state — what to file, where, and what to bring.",
    priceUsd: "$19.99",
    submitLabel: "Build my filing plan with AI",
    outputKind: "analysis",
    opusUpgrade: true,
    feature: "small-claims-wizard",
    tier: "standard",
    fields: [
      { name: "state", label: "Your state", type: "state", required: true },
      { name: "claimType", label: "What's the claim about?", type: "select", required: true, options: ["Unpaid money", "Security deposit", "Property damage", "Bad work / services", "Consumer refund", "Other"] },
      { name: "amount", label: "Amount you're claiming", type: "money", required: true },
      { name: "defendant", label: "Who are you suing?", type: "text", required: true },
      { name: "facts", label: "Briefly, what happened?", type: "textarea", required: true },
    ],
    preview: (i) =>
      `Your small-claims plan for ${g(i, "state", "[state]")} (free outline):

1. Confirm the amount is within ${g(i, "state", "your state")}'s small-claims limit.
2. Send a final demand letter first (many courts expect it).
3. File the claim form at the correct court for where ${g(i, "defendant", "the defendant")} lives or does business.
4. Pay the filing fee (often recoverable if you win).
5. Serve ${g(i, "defendant", "the defendant")} the correct way for your state.
6. Prepare your evidence: contract, messages, photos, receipts, a short timeline.
7. Attend the hearing; bring copies for the judge and the other side.

Claim: ${g(i, "amount", "[amount]")} — ${g(i, "claimType", "dispute")}.

———
Free preview. Unlock the full AI plan for ${g(i, "state", "your state")}'s exact dollar limit, the right court and form names, service rules, fees, and a tailored evidence checklist for your facts.`,
    system:
      "You build small-claims filing plans for a self-help product. You are not a lawyer and give no legal advice. Give the correct, state-specific steps: dollar limit, correct court/form, service rules, fees, timeline, and an evidence checklist tailored to the facts. If you are unsure of an exact figure (e.g. the dollar limit), say to verify it with the court rather than guessing.",
    prompt: (i) =>
      `Build a small-claims filing plan.\nState: ${g(i, "state")}\nClaim type: ${g(i, "claimType")}\nAmount: ${g(i, "amount")}\nDefendant: ${g(i, "defendant")}\nFacts: ${g(i, "facts")}\n\nGive ${g(i, "state")}'s small-claims limit (or say to verify), the correct court and forms, how to serve, fees, the timeline, and a tailored evidence checklist. Be specific and practical.`,
  },

  "timeline-builder": {
    slug: "timeline-builder",
    title: "Dispute Timeline Builder",
    blurb:
      "Turn your messy notes into a clean, dated timeline — the backbone of any strong dispute or court case.",
    priceUsd: "$4.99",
    submitLabel: "Build my timeline with AI",
    outputKind: "analysis",
    opusUpgrade: false,
    feature: "timeline-builder",
    tier: "standard",
    fields: [
      { name: "events", label: "List what happened (one per line)", type: "textarea", required: true, placeholder: "2024-03-01 - Signed lease\n2024-06-15 - Reported mold\n..." },
      { name: "context", label: "What's this timeline for?", type: "text", placeholder: "e.g. security deposit dispute" },
    ],
    preview: (i) => {
      const lines = g(i, "events")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const body = lines.length
        ? lines.map((l) => `• ${l}`).join("\n")
        : "• (add one event per line, ideally starting with a date)";
      return `Your timeline${g(i, "context") ? ` — ${g(i, "context")}` : ""} (free, as entered):

${body}

———
Free preview. Unlock the AI version to sort it chronologically, flag gaps and missing dates, and turn it into a clean narrative you can attach to a letter or filing.`;
    },
    system:
      "You turn rough event notes into a clean, chronological dispute timeline for a self-help product. You are not a lawyer and give no legal advice. Sort by date, normalize date formats, flag gaps or missing dates to document, and produce a short narrative summary. Do not invent events that weren't provided.",
    prompt: (i) =>
      `Build a clean chronological timeline${g(i, "context") ? ` for: ${g(i, "context")}` : ""}.\nEvents (as entered):\n"""${g(i, "events")}"""\n\nSort chronologically, normalize dates, flag any gaps or missing dates to document, and end with a 2-3 sentence narrative summary.`,
  },

  // ── Net-new AI products (owner Products+Catalog pass — all three, in parallel) ──

  "evidence-to-demand": {
    slug: "evidence-to-demand",
    title: "Evidence-to-Demand Letter",
    blurb:
      "List your receipts, messages, photos, and dates — the AI builds a dated fact timeline and a demand letter grounded in your evidence, with verified citations.",
    priceUsd: "$12.99",
    submitLabel: "Build my evidence-backed letter",
    outputKind: "letter",
    opusUpgrade: true,
    feature: "evidence-to-demand",
    tier: "standard",
    fields: [
      { name: "senderName", label: "Your name", type: "text", required: true },
      { name: "recipientName", label: "Who are you writing to?", type: "text", required: true, placeholder: "Person or company" },
      { name: "state", label: "Your state", type: "state", required: true },
      { name: "category", label: "Type of dispute", type: "select", required: true, options: ["Security deposit", "Unpaid invoice", "Contractor / home repair", "Insurance claim", "Consumer / refund", "Property damage", "Other"] },
      { name: "amount", label: "Amount you're owed", type: "money", required: true },
      { name: "evidence", label: "Your evidence (one item per line)", type: "textarea", required: true, placeholder: "2024-03-01 — Signed contract, agreed $2,400\n2024-04-10 — Paid deposit $1,200 (receipt #A19)\n2024-05-02 — Texted asking for refund, no reply", help: "Start each line with a date where you can. Dates, amounts, and references make the letter stronger." },
      { name: "summary", label: "What happened, in your words?", type: "textarea", required: true },
    ],
    preview: (i) => {
      const lines = g(i, "evidence")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const timeline = lines.length
        ? lines.map((l) => `• ${l}`).join("\n")
        : "• (add your evidence above, one item per line, starting with a date)";
      return `${today()}

To: ${g(i, "recipientName", "[Recipient]")}
Re: Demand for ${g(i, "amount", "[amount]")} — ${g(i, "category", "dispute")}

Evidence timeline (as entered):
${timeline}

Dear ${g(i, "recipientName", "[Recipient]")},

Based on the record above, I am owed ${g(i, "amount", "[amount]")} in connection with this ${g(i, "category", "dispute").toLowerCase()} in ${g(i, "state", "[state]")}. ${g(i, "summary", "[what happened]")}

I demand payment of ${g(i, "amount", "[amount]")}. If I do not receive payment or a written response, I will pursue the remedies available to me under ${g(i, "state", "[state]")} law.

Sincerely,
${g(i, "senderName", "[Your name]")}

———
Free preview. The full version weaves each piece of evidence into a clean dated narrative, cites the specific ${g(i, "state", "your state")} statutes that apply, and formats it ready to send.`;
    },
    system:
      "You draft evidence-grounded demand letters for a self-help legal product. You are not a lawyer and give no legal advice. Build a dated fact timeline STRICTLY from the evidence the user listed — never invent events, dates, amounts, or documents that were not provided. Then write a firm, professional demand letter that references the specific evidence. Cite only the verified statutes provided; never fabricate a citation. Output a short evidence timeline followed by the letter.",
    prompt: (i) =>
      `Build an evidence-backed demand letter.\nSender: ${g(i, "senderName")}\nRecipient: ${g(i, "recipientName")}\nState: ${g(i, "state")}\nDispute type: ${g(i, "category")}\nAmount demanded: ${g(i, "amount")}\nEvidence (verbatim, one item per line):\n"""${g(i, "evidence")}"""\nUser's summary: ${g(i, "summary")}\n\nFirst produce a tight dated timeline using only the listed evidence. Then draft a formal demand letter that cites specific evidence items, states the demand and amount, and sets out the consequences under ${g(i, "state")} law.`,
    allowedCitations: (i) => citationsFor(g(i, "state"), `${g(i, "category")} ${g(i, "summary")}`),
  },

  "response-predictor": {
    slug: "response-predictor",
    title: "Response Predictor",
    blurb:
      "Paste the reply you got from the other side. The AI predicts their most likely next move and drafts your counter — so you're never caught flat-footed.",
    priceUsd: "$14.99",
    submitLabel: "Predict their move & draft my counter",
    outputKind: "analysis",
    opusUpgrade: true,
    feature: "response-predictor",
    tier: "standard",
    fields: [
      { name: "state", label: "Your state", type: "state", required: true },
      { name: "posture", label: "Where are you?", type: "select", required: true, options: ["I sent a demand; they replied", "I received a demand; deciding how to answer", "We're mid-negotiation"] },
      { name: "goal", label: "What's your goal?", type: "select", required: true, options: ["Settle for a fair amount", "Hold firm / full amount", "Escalate (court / regulator)", "Buy time"] },
      { name: "received", label: "Paste what they sent you", type: "textarea", required: true },
      { name: "summary", label: "Your side / what you want them to know", type: "textarea", required: true },
    ],
    preview: (i) => {
      const t = g(i, "received").toLowerCase();
      const signals: string[] = [];
      const check = (kw: string[], label: string) => {
        if (kw.some((k) => t.includes(k))) signals.push(label);
      };
      check(["without merit", "frivolous", "deny", "dispute"], "Flat denial — they may be testing whether you'll give up.");
      check(["attorney", "lawyer", "counsel", "litigation"], "Lawyer mentioned — often posturing; ask for it in writing.");
      check(["offer", "settle", "resolve", "goodwill"], "Settlement signal — there's room to negotiate.");
      check(["final", "no further", "last"], "“Final” framing — frequently a tactic, not a hard stop.");
      check(["policy", "cannot", "unable"], "“Policy” wall — push for the specific rule or a supervisor.");
      const list = signals.length
        ? signals.map((s) => `• ${s}`).join("\n")
        : "• No obvious tells in a quick scan — the full analysis reads it line by line.";
      return `Quick read of their reply (free, keyword-based):

${list}

Your goal: ${g(i, "goal", "respond")}.

———
Free preview. Unlock the full analysis to get their 2–3 most likely next moves ranked by probability, the signal behind each, and a ready-to-send counter aligned to your goal.`;
    },
    system:
      "You analyze the other side's correspondence in a dispute and predict their likely next moves for a self-help product. You are not a lawyer and give no legal advice. Read the message closely, infer realistic next moves ranked by likelihood with the signal behind each, and draft the user's counter aligned to their stated goal. Be realistic and never guarantee an outcome. Do not fabricate facts or citations.",
    prompt: (i) =>
      `Predict the other side's next move and draft a counter.\nState: ${g(i, "state")}\nPosture: ${g(i, "posture")}\nUser's goal: ${g(i, "goal")}\nMessage they sent (verbatim):\n"""${g(i, "received")}"""\nUser's side: ${g(i, "summary")}\n\nGive: (1) their 2–3 most likely next moves ranked by probability, each with the signal that points to it; (2) the single best counter-strategy for the user's goal; (3) a ready-to-send counter message. Be realistic; make no guarantees.`,
    allowedCitations: (i) => citationsFor(g(i, "state"), g(i, "received")),
  },

  "escalation-pack": {
    slug: "escalation-pack",
    title: "Escalation Pack",
    blurb:
      "One guided flow that takes your dispute from first demand → follow-up → small-claims filing packet — sequenced and specific to your state.",
    priceUsd: "$29.99",
    submitLabel: "Build my escalation pack",
    outputKind: "analysis",
    opusUpgrade: true,
    feature: "escalation-pack",
    tier: "standard",
    fields: [
      { name: "senderName", label: "Your name", type: "text", required: true },
      { name: "recipientName", label: "Who's the dispute with?", type: "text", required: true, placeholder: "Person or company" },
      { name: "state", label: "Your state", type: "state", required: true },
      { name: "category", label: "Type of dispute", type: "select", required: true, options: ["Security deposit", "Unpaid invoice", "Contractor / home repair", "Insurance claim", "Consumer / refund", "Property damage", "Other"] },
      { name: "amount", label: "Amount in dispute", type: "money", required: true },
      { name: "summary", label: "What happened?", type: "textarea", required: true },
      { name: "deadline", label: "Days to respond at each stage", type: "text", placeholder: "14" },
    ],
    preview: (i) =>
      `Your escalation sequence for ${g(i, "state", "[state]")} (free outline):

STAGE 1 — Demand letter
  A formal demand for ${g(i, "amount", "[amount]")} with a ${g(i, "deadline", "14")}-day deadline.

STAGE 2 — Follow-up / final notice
  Sent if Stage 1 is ignored: references the first letter, restates the demand, and states you will file.

STAGE 3 — Small-claims filing packet (${g(i, "state", "your state")})
  The dollar limit, the right court and forms, how to serve ${g(i, "recipientName", "the other side")}, the fee, and an evidence checklist.

Dispute: ${g(i, "amount", "[amount]")} — ${g(i, "category", "dispute")}.

———
Free preview. Unlock the full pack to get all three documents written for your facts, with the right ${g(i, "state", "your state")} statutes cited and the exact court, forms, and service rules filled in.`,
    system:
      "You build a sequenced escalation packet for a self-help legal product. You are not a lawyer and give no legal advice. Produce three clearly labeled sections: (1) a formal demand letter, (2) a follow-up/final notice to send if the demand is ignored, and (3) a small-claims filing guide for the user's state (dollar limit or say to verify, correct court and forms, service rules, fees, and an evidence checklist). Cite only the verified statutes provided; never fabricate a citation or a court/form name — if unsure of an exact figure, say to verify it with the court.",
    prompt: (i) =>
      `Build a 3-stage escalation pack.\nSender: ${g(i, "senderName")}\nOther side: ${g(i, "recipientName")}\nState: ${g(i, "state")}\nDispute type: ${g(i, "category")}\nAmount: ${g(i, "amount")}\nDeadline per stage: ${g(i, "deadline", "14")} days\nFacts: ${g(i, "summary")}\n\nSECTION 1 — Demand letter (ready to send).\nSECTION 2 — Follow-up / final notice (to send if ignored; references the first letter).\nSECTION 3 — Small-claims filing guide for ${g(i, "state")} (limit, court, forms, service, fee, evidence checklist). Label each section clearly.`,
    allowedCitations: (i) => citationsFor(g(i, "state"), `${g(i, "category")} ${g(i, "summary")}`),
  },
};

export const SPEC_SLUGS = Object.keys(SPECS);
export function getSpec(slug: string): ToolSpec | undefined {
  return SPECS[slug];
}
