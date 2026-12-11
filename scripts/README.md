# Owner-run setup scripts

These are **not** part of the app build. Run them once, with the live keys, after the Vercel
env is set.

## 1. Database schema

```
psql "$DATABASE_URL" -f db/schema.sql
```

Creates `legal_consents`, `matters`, `documents`, `entitlements`. The app degrades gracefully
until this is applied (no crashes; features that need the DB just no-op).

## 2. Stripe catalog

Requires a live `STRIPE_SECRET_KEY`. Dry-run first (no `--apply`) to see what it will do.

```
# Subscription plans (Basic / Pro / Family / Firm, monthly + yearly). Required for checkout.
STRIPE_SECRET_KEY=sk_live_... npx tsx scripts/create-stripe-catalog.ts --plans --apply

# One-off demand-letter catalog (scales toward the 23K target; set --limit).
STRIPE_SECRET_KEY=sk_live_... npx tsx scripts/create-stripe-catalog.ts --catalog --limit 500 --apply
```

Prices use stable `lookup_key`s (`dis_plan_pro_m`, `dis_plan_pro_y`, …), so `/api/checkout`
always resolves the right price. Extend `STATES` / `TYPES` / `TONES` in the script to reach the
full 50 × 40 × 5 = 10,000 demand-letter catalog.

## 3. Stripe webhook

Point a Stripe webhook at `https://aidisputeengine.com/api/stripe/webhook` for
`checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`,
and set `STRIPE_WEBHOOK_SECRET` in the Vercel env.
