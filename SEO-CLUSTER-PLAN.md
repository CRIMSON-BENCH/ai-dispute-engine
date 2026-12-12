# SEO §9 Cluster Plan — re-indexing the local pages

**Status: proposal for owner approval (SEO-CONTENT-PLAYBOOK §9, step 1).**
Nothing is generated or re-indexed until you approve clusters below. Companion to `SEO-AUDIT.md`.

## The problem this solves

The §5 audit noindexed **27,816** `/local/[slug]` pages (732 locations × 38 dispute types) because
their legal substance is keyed only by `(dispute, state)` — every city in a state reads identically
except a swapped city name (textbook doorway). **2,388** real-data pages stay indexed.

A local page earns indexing back only one way: by carrying **≥1 real datum unique to that
jurisdiction** that no sibling has — sourced, never invented (§6). This plan proposes which
clusters can meet that bar, what real data each needs, where that data comes from, and how many
of the 27,816 each can realistically rescue. The rest stay honestly noindexed.

**Headline:** this is not a plan to re-index all 27,816. It is a plan to rescue the ~15–20% for
which real, per-jurisdiction data exists, and to stop pretending the rest are unique.

---

## Pillars (hubs each cluster supports)

| # | Pillar | Status | Role |
|---|--------|--------|------|
| P1 | `/demand-letter/[state]` | live, indexed | State statute / deadline / damages — the proof the data model works (cluster B). |
| P2 | `/guides/how-to-sue` + `/guides/how-to-sue/[company]` | live, indexed | Hub for the small-claims-by-location cluster. |
| P3 | `/small-claims/[state]` → `/small-claims/[state]/[county]` | **new** | New hub for real court data per jurisdiction (cluster A/C). |
| P4 | `/local` | live, currently noindex hub | Becomes the index of *rescued* local pages only. |

---

## Proposed clusters

Each cluster lists its search intent, the **real unique datum** that makes a page pass §5, the
**verifiable source** of that datum, and the realistic rescue volume.

### Cluster A — Small-claims court by location  ★ highest priority
- **Intent:** "small claims court [city/county]", "how to file small claims in [city]", "small claims [county] fee".
- **Unique datum (real):** the actual small-claims court **name, address, filing fee, dollar limit, e-filing availability, and clerk phone** for that jurisdiction.
- **Source:** state Administrative Office of the Courts (AOC) small-claims directories + county court websites / published fee schedules (official `.gov`). All verifiable; cite the source URL on-page.
- **Why it passes §5:** court name + address + fee differ per jurisdiction — a genuine unique datum no sibling has.
- **Rescue volume:** ~200 priority metros × the subset of disputes that are small-claims-eligible (~20) ≈ **~4,000 pages** in Phase 1; scales toward county coverage later.

### Cluster B — State law by dispute  (already live — the model, not a rescue)
- **Intent:** "[dispute] [state] law / deadline / limit".
- **Unique datum:** real state statute, deadline, damages multiplier, small-claims limit — already in `STATE_STATUTES`.
- **These are the 2,388 indexed pages.** Listed here only as the proven pattern the rescue clusters copy. No new work.

### Cluster C — Cost & timeline to sue by location
- **Intent:** "cost to sue in [city]", "how long does small claims take in [county]".
- **Unique datum (real):** county **filing fee, service-of-process fee, and the court's stated processing timeline**.
- **Source:** same court fee schedules as Cluster A (acquired together — one data pull feeds A and C).
- **Rescue volume:** rides on Cluster A's jurisdictions (**~same ~200 metros**), as a second page type per jurisdiction.

### Cluster D — Local housing ordinance (deposit / rent)  ☆ honest, limited
- **Intent:** "security deposit law [city]", "rent control [city]", "deposit interest [city]".
- **Unique datum (real):** the **municipal ordinance** that goes beyond state law (local deposit-interest rules, rent-control caps, relocation fees) — only in cities that actually have one.
- **Source:** municipal codes (Municode / American Legal Publishing / city `.gov`).
- **Why it's limited:** most cities have **no** local ordinance beyond state law — those cities get **no** page (they'd be §5 doorways again). Only cities with a real ordinance qualify.
- **Rescue volume:** realistically **a few hundred** ordinance cities, housing disputes only.

### Cluster E — "How to sue [company] in [state]"  (fold-in, not new local pages)
- **Intent:** "sue [company] small claims [state]".
- **Approach:** extend the existing `/guides/how-to-sue/[company]` with the Cluster A court datum per state — do **not** spawn company×city pages (that would re-create the doorway problem).

---

## What stays noindexed (honest)

- Small towns and locations with no distinct court data beyond their county (they inherit the county page via canonical).
- Dispute × location combos with no local dimension (e.g. a federal-law dispute doesn't change by city).
- Any page where the unique datum can't be verified at generation time — it stays noindexed rather than ship invented data (§6).

Estimated honest recovery: **~4,500–5,000** of 27,816 (~16–18%) across clusters A/C/D. The remaining
~23,000 stay noindex,follow — crawlable, passing link equity to the hubs, but out of the index.

---

## Phasing (prioritized by data availability × search volume)

1. **Phase 1 — Top ~200 metros, Clusters A + C.** One court-data pull per metro feeds both page types. Highest ROI; ~4,000 pages. Gate on a 25-metro pilot first.
2. **Phase 2 — County expansion, Cluster A.** Bulk-acquire small-claims data for the ~3,143 US counties where the state AOC publishes a machine-readable directory; generate only where data is complete.
3. **Phase 3 — Cluster D ordinance cities.** Only cities with a confirmed local ordinance.

---

## Data acquisition (real data only — §6)

- **Sources:** state AOC court directories, county court fee schedules, CourtListener / official court datasets, municipal code publishers. All `.gov` or authoritative; each datum carries a cited source URL on the page.
- **Pipeline:** acquire → store per-jurisdiction in a `COURT_DATA` table/module → generate pages only for jurisdictions with a **complete** record → run `scripts/seo-audit.mjs` as the gate → index only those that pass.
- **Never invented.** If a fee or limit can't be verified, the field is omitted and, if that leaves the page without a unique datum, the page stays noindexed.

---

## §5 acceptance gate (every generated page must pass before indexing)

A rescued local page indexes only if it:
1. maps to a real search query (from the cluster list above);
2. carries ≥1 **jurisdiction-specific** datum (court name/address/fee/limit, or a real ordinance), each with a cited source;
3. clears the substance minimum (jurisdiction-specific content, not a swapped noun);
4. is <80% similar to any sibling (the `scripts/seo-audit.mjs` dedupe check);
5. reads as useful to someone actually filing in that place.

Pages that fail stay `noindex,follow`. The audit script is extended to assert datum-presence per page and is run before any sitemap addition.

---

## Owner decisions needed (the §9 approval)

1. **Approve which clusters** to build: A, C, D (B is already live; E is a fold-in). Recommended: **A + C first**, D later, E as a fold-in.
2. **Phase-1 scope:** confirm **top ~200 metros**, gated on a **25-metro pilot** before scaling.
3. **Data acquisition method / budget:** manual curation vs. scripted pulls vs. a licensed court-data feed — this is the real cost and the gating constraint.
4. **Pillar sign-off:** approve the new `/small-claims/[state]/[county]` hub (P3).
5. **Accept the honest cap:** ~16–18% of the 27,816 rescued; the rest stay noindexed by design.

On approval, a build session (owner-gated) acquires the Phase-1 data, generates only verified pages,
runs the §5 gate, and adds the passing pages to the sitemap — leaving the long tail noindexed.
