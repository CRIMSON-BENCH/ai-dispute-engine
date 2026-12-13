import { STATES } from "@/lib/states";
import { STATE_STATUTES } from "@/lib/statutes";

// Deadline & statute-of-limitations engine. Everything here is derived from the app's curated,
// verified per-state data — never invented. Dates are informational timeline guidance, not legal
// advice: exact deadlines depend on your facts and your court.

export interface Timeline {
  stateName: string;
  recognized: boolean;
  responseDays: number;
  responseByISO: string;
  statuteOfLimitations?: string;
  depositReturnDays?: number;
  smallClaims?: {
    limit: number;
    court: string;
    filingFee: string;
    onlineFiling: boolean;
    lawyersAllowed: boolean;
  };
  nextSteps: string[];
}

function findState(name?: string) {
  if (!name) return undefined;
  const n = name.trim().toLowerCase();
  return STATES.find(
    (s) => s.name.toLowerCase() === n || s.slug === n || s.abbreviation.toLowerCase() === n,
  );
}

function isHousing(category?: string): boolean {
  return /deposit|housing|landlord|rent|tenant|lease|eviction/i.test(category ?? "");
}

function addDays(d: Date, days: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + days);
  return out;
}

/** Build the response/SoL/small-claims timeline for a dispute from verified per-state data. */
export function computeTimeline(input: {
  state?: string;
  category?: string;
  sentDate?: Date;
}): Timeline {
  const st = findState(input.state);
  const sent = input.sentDate ?? new Date();
  const housing = isHousing(input.category);
  const depositReturnDays = st ? STATE_STATUTES[st.abbreviation]?.returnDeadlineDays : undefined;

  // Response window: a statutory deposit-return deadline where it applies and is known,
  // otherwise a standard 14-day window to respond to a demand.
  const responseDays = housing && depositReturnDays ? depositReturnDays : 14;
  const responseBy = addDays(sent, responseDays);

  const nextSteps = [
    `Give the recipient ${responseDays} days to respond, then follow up if you hear nothing.`,
    "If there's no response, a final notice (intent to sue) is the usual next step.",
    st
      ? `Small-claims court is an option for many disputes in ${st.name} — up to $${st.smallClaimsLimit.toLocaleString()} in ${st.courtName}.`
      : "Small-claims court is an option for many disputes once a demand goes unanswered.",
    "Confirm the exact deadlines for your situation with your local court, or ask a licensed attorney.",
  ];

  return {
    stateName: st?.name ?? (input.state?.trim() ?? ""),
    recognized: Boolean(st),
    responseDays,
    responseByISO: responseBy.toISOString(),
    statuteOfLimitations: st?.statuteOfLimitations,
    depositReturnDays: housing ? depositReturnDays : undefined,
    smallClaims: st
      ? {
          limit: st.smallClaimsLimit,
          court: st.courtName,
          filingFee: st.filingFeeRange,
          onlineFiling: st.onlineFilingAvailable,
          lawyersAllowed: st.lawyersAllowed,
        }
      : undefined,
    nextSteps,
  };
}

function icsEscape(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}

function icsDate(iso: string): string {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`;
}

/** A portable all-day calendar reminder (.ics) — zero dependencies, opens in any calendar app. */
export function buildIcs(o: { title: string; description: string; dateISO: string }): string {
  const stamp = `${icsDate(new Date().toISOString())}T000000Z`;
  const start = icsDate(o.dateISO);
  const end = icsDate(addDays(new Date(o.dateISO), 1).toISOString());
  const uid = `${start}-${Math.random().toString(36).slice(2)}@aidisputeengine.com`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AI Dispute Engine//Deadline//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${icsEscape(o.title)}`,
    `DESCRIPTION:${icsEscape(o.description)}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${icsEscape(o.title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
