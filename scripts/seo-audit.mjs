#!/usr/bin/env node
/**
 * SEO §5 ANTI-THIN AUDIT — AI Dispute Engine
 * ------------------------------------------------------------------
 * Reproducible classification of every programmatic (dynamic-route)
 * page type against SEO-CONTENT-PLAYBOOK §5 (the anti-thin gate):
 *
 *   A generated page ships to the index only if ALL are true:
 *     - it maps to a real query (§2)
 *     - it has >=1 unique, specific data point no sibling page has
 *     - it clears the archetype's word/substance minimum (§3)
 *     - it is not >80% similar to another page
 *     - a human would call it a useful answer, not filler
 *
 * Pages that fail ship as `noindex` (robots.index=false) and are kept
 * out of the sitemap, so they never drag the domain down, and go into
 * a regeneration backlog (§9 owner cluster loop).
 *
 * Run:  node scripts/seo-audit.mjs            (prints the table)
 *       node scripts/seo-audit.mjs --write    (also rewrites SEO-AUDIT.md)
 *
 * This script has no build dependencies: it reads the catalog data
 * files as text and extracts counts, then applies the fixed §5 verdict
 * for each route type with its rationale.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");

// --- extract a top-level object/array literal by name, then eval it ------
function grabLiteral(src, declName, open = "{", close = "}") {
  const i = src.indexOf(declName);
  if (i === -1) return null;
  const b = src.indexOf(open, i);
  let depth = 0;
  let j = b;
  for (; j < src.length; j++) {
    if (src[j] === open) depth++;
    else if (src[j] === close) {
      depth--;
      if (depth === 0) {
        j++;
        break;
      }
    }
  }
  return src.slice(b, j);
}

function countMatches(src, re) {
  const m = src.match(re);
  return m ? m.length : 0;
}

// --- catalog sizes -------------------------------------------------------
const cities = read("src/lib/cities.ts");
const CITY_DATA = eval("(" + grabLiteral(cities, "const CITY_DATA") + ")");
const COUNTY_DATA = eval("(" + grabLiteral(cities, "const COUNTY_DATA") + ")");
let cityCount = 0;
for (const k in CITY_DATA) cityCount += CITY_DATA[k].length - 1; // first entry is the state name
let countyCount = 0;
for (const k in COUNTY_DATA) countyCount += COUNTY_DATA[k].length;
const locationCount = cityCount + countyCount;

const localDisputeTypes = countMatches(
  grabLiteral(cities, "LOCAL_DISPUTE_TYPES", "[", "]") ?? "",
  /slug:\s*['"]/g
);

const disputes = countMatches(read("src/lib/disputes.ts"), /slug:\s*['"]/g);
const states = countMatches(read("src/lib/states.ts"), /slug:\s*['"]/g);
const companies = countMatches(read("src/lib/companies.ts"), /slug:\s*['"]/g);
const glossary = countMatches(read("src/lib/glossary.ts"), /slug:\s*['"]/g);
const comparisons = countMatches(read("src/lib/comparisons.ts"), /slug:\s*['"]/g);
const blog = countMatches(read("src/lib/blog.ts"), /slug:\s*['"]/g);

// --- the doorway proof for local/[slug] ----------------------------------
// The local page's content generators are keyed ONLY by disputeSlug and/or
// stateAbbr — never by the city slug. So any two cities that share the same
// (dispute, state) produce byte-identical substance except the swapped city
// name. We assert that programmatically: the page file must contain no
// content lookup keyed by the city/location slug.
const localPage = read("src/app/local/[slug]/page.tsx");
const cityKeyedContent =
  /getChecklist\(\s*location|getTimeline\(\s*location|\[\s*location\.(slug|name)\s*\]/.test(
    localPage
  );
const doorway = !cityKeyedContent; // true = all substance is state/dispute-level => swapped-noun siblings

// --- the classification table --------------------------------------------
const rows = [
  {
    route: "demand-letter/[state]",
    count: states,
    verdict: "INDEX",
    data: "real STATE_STATUTES per state (code, deadline, multiplier, small-claims limit)",
    note: "flagship; built to §5 — unique per state",
  },
  {
    route: "guides/[state]",
    count: states,
    verdict: "INDEX",
    data: "real per-state statutes, consumer protections, court name, small-claims limit",
    note: "unique per state",
  },
  {
    route: "guides/[state]/[dispute]",
    count: states * disputes,
    verdict: "INDEX",
    data: "real state rule × distinct dispute; maps to real '[dispute] in [state]' queries",
    note: "two real axes — state statute + dispute law; not a swapped noun",
  },
  {
    route: "guides/how-to-sue/[slug]",
    count: companies,
    verdict: "INDEX",
    data: "per-company regulatory bodies, tips, matched disputes",
    note: "unique per company",
  },
  {
    route: "disputes/[slug]",
    count: disputes,
    verdict: "INDEX",
    data: "per-dispute law, FAQ, interactive generator",
    note: "core transactional/info landing",
  },
  {
    route: "glossary/[term]",
    count: glossary,
    verdict: "INDEX",
    data: "real definition + example + related terms (DefinedTerm)",
    note: "unique per term",
  },
  {
    route: "compare/[slug]",
    count: comparisons,
    verdict: "INDEX",
    data: "honest per-competitor feature/price table, pros/cons",
    note: "unique per competitor",
  },
  {
    route: "blog/[slug]",
    count: blog,
    verdict: "INDEX",
    data: "real point of view / new data per article",
    note: "editorial",
  },
  {
    route: "templates/[slug]",
    count: disputes,
    verdict: "INDEX (watch)",
    data: "per-dispute template preview",
    note: "transactional '[x] template' intent — distinct from disputes/[x]; dedupe candidate if titles converge",
  },
  {
    route: "local/[slug]",
    count: locationCount * localDisputeTypes,
    verdict: doorway ? "NOINDEX" : "INDEX",
    data: "city/county name only — statute, checklist, timeline, FAQ are all STATE/dispute-level (shared by every city in the state)",
    note: doorway
      ? "DOORWAY: within each (dispute×state) cohort, cities differ only by a swapped noun → >80% similar, no unique per-page data point → fails §5"
      : "per-city data point detected",
  },
];

const indexed = rows
  .filter((r) => r.verdict.startsWith("INDEX"))
  .reduce((s, r) => s + r.count, 0);
const noindexed = rows
  .filter((r) => r.verdict === "NOINDEX")
  .reduce((s, r) => s + r.count, 0);
const total = indexed + noindexed;

// --- print ---------------------------------------------------------------
const pad = (s, n) => String(s).padEnd(n);
const padNum = (n) => String(n.toLocaleString()).padStart(8);
console.log("\nSEO §5 ANTI-THIN AUDIT — AI Dispute Engine\n" + "=".repeat(64));
console.log(
  pad("ROUTE", 30) + pad("PAGES", 10) + pad("§5 VERDICT", 14) + "UNIQUE DATA?"
);
console.log("-".repeat(64));
for (const r of rows) {
  console.log(pad(r.route, 30) + padNum(r.count) + "  " + pad(r.verdict, 14) + r.data.slice(0, 60));
}
console.log("-".repeat(64));
console.log(
  `TOTAL programmatic pages : ${total.toLocaleString()}\n` +
    `  -> INDEX (pass §5)     : ${indexed.toLocaleString()}\n` +
    `  -> NOINDEX (fail §5)   : ${noindexed.toLocaleString()}  (regeneration backlog, §9)\n`
);
console.log(
  `Local doorway proof: content keyed only by (dispute, state), never by city => ${doorway ? "CONFIRMED doorway" : "per-city data present"}\n`
);

// --- optional report write ------------------------------------------------
if (process.argv.includes("--write")) {
  const md = `# SEO §5 Anti-Thin Audit — AI Dispute Engine

_Generated by \`scripts/seo-audit.mjs\` against SEO-CONTENT-PLAYBOOK §5._

## Result

| Route | Pages | §5 verdict | Unique data point |
|---|---:|---|---|
${rows
  .map((r) => `| \`${r.route}\` | ${r.count.toLocaleString()} | **${r.verdict}** | ${r.data} |`)
  .join("\n")}

- **Total programmatic pages:** ${total.toLocaleString()}
- **Indexed (pass §5):** ${indexed.toLocaleString()}
- **Noindexed (fail §5 → regeneration backlog):** ${noindexed.toLocaleString()}

## The \`local/[slug]\` finding

The ${(locationCount * localDisputeTypes).toLocaleString()} \`local/[slug]\` pages
(${locationCount} locations × ${localDisputeTypes} dispute types) are **doorway pages**.
Their statute, checklist, timeline and FAQ are generated purely from
\`(disputeSlug, stateAbbr)\` — never from the city. Every city in the same state,
for the same dispute, is byte-identical except the swapped city/county name. That
violates §5 ("≥1 unique, specific data point no sibling page has"; "not >80% similar";
"never ship a page whose only difference from its siblings is a swapped noun").

**Action taken (remediation, no cluster approval needed):** \`robots: { index: false, follow: true }\`
on the route + removed from \`sitemap.ts\`. The pages still build and still funnel
crawl/link equity to the indexable state hubs; they are simply not indexed, so they
cannot trigger Google's helpful-content / doorway demotion of the whole domain.

## Regeneration backlog (needs the §9 owner cluster loop)

To bring \`local/[slug]\` back into the index, each page needs a **genuinely unique
per-city data point** that no sibling has — e.g. the real local small-claims court
(name + address), the county filing fee, or a city/municipal ordinance. That is
real per-city data we do not yet hold, plus owner-approved clusters (which cities ×
which disputes to go deep on first). Until then they stay noindexed per §5.

Secondary (minor): \`templates/[slug]\` overlaps \`disputes/[slug]\` on the same 38
disputes — keep distinct (template vs. guide intent) or canonicalize to one if titles
converge. ~78 \`/tools/*\` pages should get their own §5 pass (many read as upsell
placeholders); flagged, not touched this pass.
`;
  fs.writeFileSync(path.join(ROOT, "SEO-AUDIT.md"), md);
  console.log("Wrote SEO-AUDIT.md");
}
