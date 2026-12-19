# AI Dispute Engine — App Store listing & IAP products

ASC app id **6802127587** · bundle **com.aidisputeengine.app** · team **JU96628V6R**
iOS shell loads the live site (`server.url` → aidisputeengine.com); the Resolve Center flagship,
all tools, and the verified-citation engine run from the live web app — ship a web update and the
installed app updates with it.

---

## 1. Listing copy (confident, UPL-safe — paste into App Store Connect)

**App name** (≤30): `AI Dispute Engine`

**Subtitle** (≤30): `Demand letters & dispute help`

**Promotional text** (≤170):
> Describe your dispute once. Get a free snapshot, then a demand letter tailored to your state with
> the exact statutes cited — ready to send, track, and escalate. Free to start.

**Keywords** (≤100, comma-separated, no spaces after commas):
`demand letter,dispute,small claims,tenant,landlord,refund,consumer,settlement,contract,legal help`

**Description** (≤4000):
> AI Dispute Engine turns a dispute you can describe in plain English into a demand letter that cites
> the real law for your state — the kind of letter that gets landlords, employers, contractors, and
> companies to pay attention.
>
> Start in the Resolve Center. Describe what happened once, and you get a free snapshot: what your
> claim looks like, the likely settlement range, how many real legal sources back it, and your
> deadlines. When you're ready, turn it into a finished demand letter with the governing statutes
> cited and verified, download it as PDF or Word, send it by certified mail, track the response, and
> escalate to a dispute-response letter or small-claims paperwork if you need to.
>
> WHAT YOU CAN DO
> • Resolve Center — one guided flow from "here's my problem" to a letter that's ready to send
> • Demand letters for dozens of dispute types: security deposits, unpaid wages, refunds, contractor
>   work, warranties, services not delivered, and more
> • Respond to a demand letter you received, with a measured, on-the-record reply
> • "Am I screwed?" contract analyzer — paste a clause, see what it really means
> • Settlement calculator and a free settlement range on every dispute
> • Know-your-rights guides and plain-English legal information for all 50 states
> • Secure document vault for your letters, evidence, and timelines
>
> VERIFIED CITATIONS, NOT GUESSES
> Every statute a letter cites is checked against a real legal source before it appears. If a citation
> can't be verified, it's removed — so the law in your letter is law you can stand behind.
>
> FREE TO START
> Preview any letter and run a full dispute snapshot for free. Buy a single letter when you need one,
> or subscribe for unlimited letters, the vault, and every tool.
>
> AI Dispute Engine provides self-help legal information and document automation. It is not a law firm
> and does not provide legal advice. Using it does not create an attorney-client relationship. For
> advice about your specific situation, consult a licensed attorney in your state.

**What's New** (≤4000, this version):
> New Resolve Center: describe your dispute once and move from a free snapshot to a finished, ready-to-send
> demand letter — citations verified, delivery and escalation built in. Faster drafting, clearer deadlines,
> and a smoother native experience.

**URLs**
- Support: https://aidisputeengine.com/support
- Marketing: https://aidisputeengine.com
- Privacy: https://aidisputeengine.com/privacy

**Category:** Primary **Productivity**, Secondary **Business**.

**Age rating:** 4+. Web navigation is restricted to the app's own domain (plus the sign-in and
payment hosts), so this is **not** "unrestricted web access." Owner confirms the rating questionnaire
in ASC.

---

## 2. In-app purchases (StoreKit 2 → shared wallet, Guideline 3.1.1 compliant)

On iOS, purchases go through Apple IAP via the `CbStoreKit` plugin + `@crimson-bench/core/mobile-iap`
(same wallet ledger as Stripe on web/Android). The **metered `evidence-to-demand` draft is the paid
action** — it spends wallet tokens. The **free Snapshot** (`/api/resolve/snapshot`) stays free and
takes no tokens. Create these products in App Store Connect with these exact ids. Prices confirmed
against `src/lib/pricing.ts` (subscriptions) and `src/lib/catalog.ts` (à-la-carte).

### Consumable token packs — `com.aidisputeengine.app.tokens.{small|medium|large}`
| Product id | USD | Mirrors on web | Proposed grant (owner sets final) |
|---|---|---|---|
| `com.aidisputeengine.app.tokens.small`  | **$4.99**  | entry top-up           | ~1 AI letter |
| `com.aidisputeengine.app.tokens.medium` | **$12.99** | "$12.99 AI letter"     | ~3 AI letters |
| `com.aidisputeengine.app.tokens.large`  | **$24.99** | best-value bundle      | ~7 AI letters |

### Auto-renewing subscriptions — `com.aidisputeengine.app.sub.{tier}`
| Product id | USD / mo | Mirrors web tier | Entitlement |
|---|---|---|---|
| `com.aidisputeengine.app.sub.basic`  | **$9.99**  | Basic  | 3 letters / month |
| `com.aidisputeengine.app.sub.pro`    | **$14.99** | Pro    | Unlimited letters + vault + tools |
| `com.aidisputeengine.app.sub.family` | **$24.99** | Family | Pro + up to 5 household members |
| `com.aidisputeengine.app.sub.firm`   | **$49.99** | Firm ($49 web → nearest Apple tier) | Everything + bulk generation |

**Not IAP products:** Free ($0) and Enterprise (custom). Web yearly billing (20% off) has no Apple
equivalent here — offer monthly auto-renew on iOS.

**Server notifications:** point ASC → App Store Server Notifications **V2** at
`https://cb-wallet-crimson-bench1.vercel.app/api/iap/apple/notifications`.

**Owner action before products go live:** the Paid Applications Agreement must be active (in progress),
and the per-pack token grants above are proposals — confirm the final grants in the shared wallet config.

---

## 3. Review notes (for the ASC "App Review Information" / demo)

- The app is a native shell over the live site aidisputeengine.com (Next.js on Vercel; Clerk auth;
  Anthropic Claude for generation; own Neon database). Sign-in uses Clerk — a reviewer demo account is
  provided separately by the owner (do not hard-code credentials).
- Free to evaluate without an account: the home flow and a dispute **Snapshot** need no sign-in.
- Digital purchases on iOS use **Apple In-App Purchase** only (token packs + subscriptions above);
  the web Stripe checkout UI is hidden inside the iOS shell.
- Self-help legal information and document automation; the "not a law firm / not legal advice" notice
  is shown in-app and in this listing.
