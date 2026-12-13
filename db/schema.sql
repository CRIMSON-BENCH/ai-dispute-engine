-- AI Dispute Engine — database schema.
-- Run once against the Vercel-marketplace Postgres (DATABASE_URL), e.g.
--   psql "$DATABASE_URL" -f db/schema.sql
-- All app code degrades gracefully until this is applied.

-- Versioned, timestamped legal consent (the key UPL protection, BUILD-SPEC §3.6).
create table if not exists legal_consents (
  id          bigserial primary key,
  user_id     text        not null,
  version     text        not null,
  scope       text        not null default 'signup',   -- 'signup' | 'tool' | 'purchase'
  feature     text        not null default '',
  accepted_at timestamptz not null default now(),
  ip          text,
  user_agent  text,
  app_id      text        not null default 'dis',
  unique (user_id, version, scope, feature)
);
create index if not exists idx_consents_user on legal_consents (user_id);

-- A dispute/matter a user is working on.
create table if not exists matters (
  id         uuid        primary key default gen_random_uuid(),
  user_id    text        not null,
  kind       text        not null,
  title      text        not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_matters_user on matters (user_id);

-- Generated documents stored privately in Vercel Blob (served only via signed URLs).
create table if not exists documents (
  id         uuid        primary key default gen_random_uuid(),
  matter_id  uuid        not null references matters (id) on delete cascade,
  blob_url   text        not null,
  label      text        not null,
  created_at timestamptz not null default now()
);
create index if not exists idx_docs_matter on documents (matter_id);

-- Stripe entitlements: active plan subscriptions and one-off purchases.
create table if not exists entitlements (
  id         bigserial   primary key,
  user_id    text        not null,
  kind       text        not null,                 -- 'plan' | 'oneoff'
  ref        text        not null,                 -- plan key, or product/tool slug
  status     text        not null default 'active',-- 'active' | 'canceled' | 'past_due'
  stripe_id  text,                                 -- subscription or payment id
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, kind, ref)
);
create index if not exists idx_ent_user on entitlements (user_id);

-- Public API keys (ade_...) → Clerk user id (the metered wallet owner).
create table if not exists api_keys (
  id         bigserial   primary key,
  key        text        not null unique,
  user_id    text        not null,
  label      text,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index if not exists idx_api_keys_user on api_keys (user_id);
