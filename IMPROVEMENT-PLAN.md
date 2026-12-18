# AI Dispute Engine — Best-in-Class Improvement Plan

_Branch: `claude/peaceful-albattani-cacd4d` (off `main`). Live app: aidisputeengine.com.
Legal self-help, NOT legal advice — every UPL disclaimer stays; it is protective operative text._

## Where the app already stands

V2 is live and deep: the verified-citation engine (every statute checked against a real source
or stripped), 10 functional metered AI tools, a free deterministic preview on each, the secure
Blob vault, court-ready PDF packet, certified-mail (Lob, env-gated), deadline/SoL tracker, the
defendant front door, evidence organizer, e-signature, honest attorney referral, EN/ES output,
Stripe live catalog, the full UPL legal layer, and the Capacitor native shell. Clerk SSO + token
wallet gate every paid AI call. The pieces are all built — but they live as **separate single-shot
tools**. A user who wants to actually resolve a dispute has to hop between `/disputes`,
`/tools/demand-letter`, `/tools/escalation-pack`, `/vault`, and the deadline tracker on their own.

**That fragmentation is the gap, and closing it is the flagship.**

---

## FLAGSHIP (primary): the Resolve Center — one guided, UPL-safe, end-to-end flow

A single journey that carries one intake from _"here's what happened"_ to a drafted, delivered,
tracked, and escalatable dispute — the strongest end-to-end self-help experience in the category.
Nobody else threads a verified-law letter → delivery → deadline tracking → escalation into one
flow; competitors stop at a one-shot letter.

**Route:** `/resolve` — an SSR shell (metadata + HowTo/Breadcrumb JSON-LD + UPL banner) rendering a
client `ResolveFlow` wizard with a progress rail: **Describe → Snapshot → Draft → Deliver → Track → Escalate.**

1. **Describe** _(free, deterministic)_ — one shared intake collected **once**: your name, who the
   dispute is with, your state, dispute type, amount, what happened, your evidence (one item per
   line), response days. Persisted to `localStorage` so it survives reload and offers **resume**.
2. **Snapshot** _(free, deterministic — NO AI)_ — an instant, genuinely useful read built entirely
   from verified data: how many verified statute sources exist for this state + dispute
   (`citationsFor`), the small-claims venue check (limit · court · does the amount fit, from the
   states data), the suggested response deadline + statute of limitations (`computeTimeline`), and
   a free templated letter preview (`/api/preview/evidence-to-demand`). Clearly labeled information,
   not advice.
3. **Draft** _(PAID, token-gated)_ — "Generate your verified-citation demand letter." Calls the
   **existing** `/api/ai/evidence-to-demand` route with the shared intake — the proven metered,
   consent-gated, citation-verified path. Per-run consent gate, EN/ES, opt-in Opus. Renders the
   letter + the Verified Citation Report. Degrades to login / upsell (402 → /pricing) / "switching
   on" (503) exactly like the existing ToolRunner. **No new paid path is created.**
4. **Deliver** — court-ready PDF packet (`PacketButton`), certified mail (`CertifiedMailPanel`),
   copy/download, saved to the secure vault.
5. **Track** — the deadline & SoL timeline with a portable `.ics` reminder (`DeadlineTimeline`).
6. **Escalate** — three real next moves, each carrying the same intake forward via the existing
   `ade_prefill_<slug>` handoff into the dedicated tool (reusing all of ToolRunner's delivery /
   citation / track machinery), plus the UPL-safe exit:
   - _No reply / they said no_ → **Escalation Pack** (`escalation-pack`: demand + follow-up + small-claims).
   - _They replied_ → **Response Predictor** (`response-predictor`).
   - _Ready to file_ → **Small-Claims Wizard** (`small-claims-wizard`).
   - _Get a lawyer_ → `/lawyer-referral` (honest, env-gated referral).

**Native mobile feel** (`@crimson-bench/core/mobile-ui`): `cbHaptic("selection")` on each step
advance, `cbHaptic("light")` on primary CTAs; smooth CSS step transitions; a sticky, safe-area-aware
mobile action bar for Continue.

**Why it wins & stays UPL-safe:** one place, one intake, every step; the free Snapshot makes the
paid Draft an obvious upgrade (and never calls Claude); each gate is user-approved; the
verified-citation engine is the moat; UPL notices appear on the shell, after the Snapshot, before
the paid Draft (per-run consent), and on every output; attorney review is always one tap away.

---

## Rework weak areas (modest, funnel-focused, low-risk)

- **Home hero** → primary CTA to the guided flow ("Resolve my dispute"), keep "Browse 38 types" as
  the secondary path.
- **Nav CTA** → "Resolve a dispute" → `/resolve` (replaces "Start free" → `/signup`; signup is still
  reached inside the flow at the paid gate).
- **Defendant front door** + **tools hub** surface the guided flow.
- `/resolve` added to the sitemap and footer.

Everything is **additive** (one new route, one client component, small nav/home funnel edits) and
reuses the existing proven APIs and components, so the live, high-traffic app is not put at risk.

---

## Guardrails (held throughout)

- **UPL:** every disclaimer stays; new surfaces add them (shell banner, per-state notice, per-run
  consent, every output). Self-help, not legal advice — kept as protective operative text.
- **Token-gating:** the only paid AI in the flow is the existing `/api/ai/evidence-to-demand` route;
  the free path (Snapshot + preview) never calls Claude.
- **No fabricated records:** Snapshot numbers come only from verified state/citation data.
- **No change** to Clerk auth, Stripe, the demo account, or the catalog wiring.

---

## Verify → deploy (critical path)

1. `tsc --noEmit` — must show only the 5 known pre-existing `@crimson-bench/core/mobile-*`
   module-resolution errors (0.6.0 resolves on Vercel, not in the local 0.3.1 install). No new errors.
2. Push the branch → **Vercel PREVIEW** build (authoritative green; resolves cb-core 0.6.0).
3. Smoke-test the preview: home 200, `/resolve` 200, `/sign-in` works with the demo login, no 500s.
4. **Only if all pass:** merge to `main` (production) → confirm aidisputeengine.com live and that
   DB writes hit its Neon. If any check fails: do not merge — report to the mother.
