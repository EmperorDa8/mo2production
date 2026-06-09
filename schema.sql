-- =============================================================================
-- Print / Photo e-commerce — Supabase schema
-- Models the 5 product patterns + print-job pipeline + cart/orders + passport
-- compliance + quote-first document jobs. Money is stored in integer pence.
-- Run in the Supabase SQL editor (or `supabase db push`). Apply RLS at the end.
-- =============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type product_type as enum (
  'photo_editor', 'size_matrix', 'configurable', 'id_passport', 'document_quote'
);
create type print_job_status as enum ('uploaded', 'processing', 'ready', 'failed');
create type order_status as enum (
  'cart', 'quote_requested', 'quoted', 'pending_payment', 'paid',
  'in_production', 'fulfilled', 'cancelled', 'refunded'
);
create type fulfilment_kind as enum ('collect', 'delivery');
create type passport_output as enum ('printed', 'digital', 'both');

-- ---------------------------------------------------------------------------
-- Auth profile (extends auth.users)
-- ---------------------------------------------------------------------------
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  phone       text,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Catalog: categories (hierarchical for the mega-menu) + products
-- ---------------------------------------------------------------------------
create table categories (
  id          uuid primary key default gen_random_uuid(),
  parent_id   uuid references categories(id) on delete set null,
  slug        text unique not null,
  name        text not null,
  image_url   text,
  sort_order  int not null default 0,
  is_active   boolean not null default true
);

create table products (
  id            uuid primary key default gen_random_uuid(),
  category_id   uuid references categories(id) on delete set null,
  product_type  product_type not null,
  slug          text unique not null,
  title         text not null,
  description   text,
  hero_image_url text,
  base_price    int not null default 0,        -- pence; floor price / "from £X"
  currency      char(3) not null default 'GBP',
  requires_login boolean not null default false, -- Max gates personalised buys
  is_active     boolean not null default true,
  -- free-form per-type config (e.g. document per-page rates, editor settings)
  config        jsonb not null default '{}',
  created_at    timestamptz not null default now()
);
create index on products (product_type);
create index on products (category_id);

-- ---------------------------------------------------------------------------
-- Variants (size_matrix + photo_editor sizes) — each priced individually
-- ---------------------------------------------------------------------------
create table product_variants (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products(id) on delete cascade,
  sku         text unique,
  label       text not null,                  -- '6x4"', 'A4', etc.
  base_price  int not null,                   -- pence
  width_mm    int,
  height_mm   int,
  min_dpi     int,                            -- warn if upload below this
  sort_order  int not null default 0,
  is_active   boolean not null default true
);
create index on product_variants (product_id);

-- ---------------------------------------------------------------------------
-- Attributes (configurable products: gsm × format × ...) with price modifiers
-- ---------------------------------------------------------------------------
create table product_attributes (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products(id) on delete cascade,
  code        text not null,                  -- 'paper_weight', 'format', 'sides'
  label       text not null,                  -- 'Paper Weight'
  is_required boolean not null default true,
  sort_order  int not null default 0
);
create table product_attribute_values (
  id            uuid primary key default gen_random_uuid(),
  attribute_id  uuid not null references product_attributes(id) on delete cascade,
  value         text not null,                -- '250gsm Medium'
  price_modifier int not null default 0,      -- pence added to base
  sort_order    int not null default 0
);
create index on product_attribute_values (attribute_id);

-- ---------------------------------------------------------------------------
-- Bulk pricing tiers (Max "order more, pay less"). Keyed by variant + qty band.
-- fulfilment_method is part of the price (20-min vs 5-day differ).
-- ---------------------------------------------------------------------------
create table fulfilment_options (
  id            uuid primary key default gen_random_uuid(),
  code          text unique not null,         -- 'collect_20m', 'collect_5d', 'delivery_next'
  label         text not null,
  kind          fulfilment_kind not null,
  lead_time     text,                         -- '20 minutes', '5 days'
  price_modifier int not null default 0       -- pence (can be negative for cheaper 5-day)
);

create table price_tiers (
  id            uuid primary key default gen_random_uuid(),
  variant_id    uuid not null references product_variants(id) on delete cascade,
  fulfilment_id uuid references fulfilment_options(id) on delete cascade,
  min_qty       int not null default 1,
  unit_price    int not null,                 -- pence per unit at this band
  unique (variant_id, fulfilment_id, min_qty)
);
create index on price_tiers (variant_id);

-- ---------------------------------------------------------------------------
-- Passport specs per country (id_passport pattern)
-- ---------------------------------------------------------------------------
create table passport_specs (
  id              uuid primary key default gen_random_uuid(),
  country_code    text not null,              -- 'GB', 'US', 'IN', 'CA', 'IE', 'EU'
  label           text not null,              -- 'British Passport Photo'
  photo_width_mm  numeric not null,
  photo_height_mm numeric not null,
  head_min_ratio  numeric,                    -- head height as fraction of photo
  head_max_ratio  numeric,
  background       text default 'plain light',
  allows_digital_code boolean not null default false,
  notes           text
);

-- ---------------------------------------------------------------------------
-- Print jobs (THE SPINE) — one per personalised upload; ref snapshotted to order
-- ---------------------------------------------------------------------------
create table print_jobs (
  id              uuid primary key default gen_random_uuid(),
  ref             text unique not null default ('PJ-' || upper(substr(gen_random_uuid()::text,1,8))),
  user_id         uuid references auth.users(id) on delete set null,
  session_id      text,                       -- guest support
  product_id      uuid references products(id) on delete set null,
  status          print_job_status not null default 'uploaded',
  source_file_path text,                      -- Storage path (private)
  print_file_path  text,                      -- generated print-ready file
  thumb_url        text,
  transform       jsonb not null default '{}',-- crop/reposition from the editor
  meta             jsonb not null default '{}',-- dpi, dimensions, warnings
  created_at       timestamptz not null default now()
);
create index on print_jobs (user_id);
create index on print_jobs (session_id);

-- Passport compliance result (links a print_job to a spec)
create table passport_checks (
  id            uuid primary key default gen_random_uuid(),
  print_job_id  uuid not null references print_jobs(id) on delete cascade,
  spec_id       uuid not null references passport_specs(id),
  face_detected boolean,
  background_ok boolean,
  compliance_score numeric,                   -- 0..1
  output_type   passport_output not null default 'printed',
  digital_code  text,                          -- UK online application code if issued
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Cart (guest via session_id OR user_id) + items
-- ---------------------------------------------------------------------------
create table carts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade,
  session_id  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create unique index on carts (user_id) where user_id is not null;
create unique index on carts (session_id) where session_id is not null;

create table cart_items (
  id            uuid primary key default gen_random_uuid(),
  cart_id       uuid not null references carts(id) on delete cascade,
  product_id    uuid not null references products(id),
  variant_id    uuid references product_variants(id),
  fulfilment_id uuid references fulfilment_options(id),
  print_job_id  uuid references print_jobs(id),
  selected_attrs jsonb not null default '{}', -- {attribute_code: value}
  quantity      int not null default 1,
  unit_price    int not null,                 -- pence, server-computed
  line_total    int not null,                 -- pence, server-computed
  created_at    timestamptz not null default now()
);
create index on cart_items (cart_id);

-- ---------------------------------------------------------------------------
-- Orders + items (order_item snapshots price + print_job_ref for fulfilment)
-- ---------------------------------------------------------------------------
create table orders (
  id              uuid primary key default gen_random_uuid(),
  order_number    text unique not null default ('ORD-' || upper(substr(gen_random_uuid()::text,1,8))),
  user_id         uuid references auth.users(id) on delete set null,
  session_id      text,
  status          order_status not null default 'pending_payment',
  email           text,
  fulfilment_id   uuid references fulfilment_options(id),
  subtotal        int not null default 0,
  discount_total  int not null default 0,
  total           int not null default 0,
  currency        char(3) not null default 'GBP',
  discount_code   text,
  stripe_payment_intent text,
  stripe_payment_link   text,                 -- for quote-first document jobs
  quote_amount    int,                          -- set by admin on document_quote
  created_at      timestamptz not null default now()
);
create index on orders (user_id);
create index on orders (status);

create table order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references orders(id) on delete cascade,
  product_id    uuid references products(id),
  product_title text not null,                -- snapshot
  variant_label text,
  fulfilment_label text,
  print_job_ref text,                         -- stable handle for fulfilment
  print_file_path text,
  selected_attrs jsonb not null default '{}',
  quantity      int not null,
  unit_price    int not null,
  line_total    int not null
);
create index on order_items (order_id);

-- ---------------------------------------------------------------------------
-- Document jobs (quote-first): per-file finishing options. Attach to an order
-- in status 'quote_requested'. No account required (session_id allowed).
-- ---------------------------------------------------------------------------
create table document_job_files (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references orders(id) on delete cascade,
  file_path     text not null,                -- Storage; auto-delete 24h post-fulfil
  file_name     text not null,
  pages         int,
  print_size    text not null default 'A4',   -- 'A4' | 'A3'
  colour        boolean not null default false,
  double_sided  boolean not null default false,
  binding       text not null default 'none', -- 'none' | 'wire'
  stapling      text not null default 'none', -- 'none' | 'left_corner'
  reference     text,
  message       text,
  copyright_ok  boolean not null default false
);
create index on document_job_files (order_id);

-- ---------------------------------------------------------------------------
-- Discounts, wishlist, reviews
-- ---------------------------------------------------------------------------
create table discount_codes (
  code          text primary key,
  kind          text not null,                -- 'percent' | 'fixed' | 'bogo_half'
  value         int not null default 0,        -- percent points, or pence
  min_subtotal  int not null default 0,
  starts_at     timestamptz,
  ends_at       timestamptz,
  is_active     boolean not null default true
);

create table wishlist_items (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  product_id  uuid not null references products(id) on delete cascade,
  created_at  timestamptz not null default now(),
  unique (user_id, product_id)
);

create table reviews (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products(id) on delete cascade,
  user_id     uuid references auth.users(id) on delete set null,
  rating      int not null check (rating between 1 and 5),
  body        text,
  created_at  timestamptz not null default now()
);
create index on reviews (product_id);

-- =============================================================================
-- Row Level Security
-- Catalog tables: public read. User-owned tables: scoped to auth.uid().
-- Guest rows (session_id) are reached via server-side service role only.
-- =============================================================================
alter table profiles            enable row level security;
alter table carts               enable row level security;
alter table cart_items          enable row level security;
alter table orders              enable row level security;
alter table order_items         enable row level security;
alter table print_jobs          enable row level security;
alter table passport_checks     enable row level security;
alter table document_job_files  enable row level security;
alter table wishlist_items      enable row level security;
alter table reviews             enable row level security;

-- Public read for catalog
alter table categories               enable row level security;
alter table products                 enable row level security;
alter table product_variants         enable row level security;
alter table product_attributes       enable row level security;
alter table product_attribute_values enable row level security;
alter table fulfilment_options       enable row level security;
alter table price_tiers              enable row level security;
alter table passport_specs           enable row level security;

create policy "catalog read" on categories               for select using (true);
create policy "catalog read" on products                 for select using (is_active);
create policy "catalog read" on product_variants         for select using (true);
create policy "catalog read" on product_attributes       for select using (true);
create policy "catalog read" on product_attribute_values for select using (true);
create policy "catalog read" on fulfilment_options       for select using (true);
create policy "catalog read" on price_tiers              for select using (true);
create policy "catalog read" on passport_specs           for select using (true);

-- Profiles: owner only
create policy "own profile" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- Carts / orders / print jobs: owner can read+write their authenticated rows.
-- (Guest session rows are handled by the server with the service-role key.)
create policy "own carts" on carts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own cart items" on cart_items
  for all using (exists (select 1 from carts c where c.id = cart_id and c.user_id = auth.uid()));
create policy "own orders" on orders
  for select using (auth.uid() = user_id);
create policy "own order items" on order_items
  for select using (exists (select 1 from orders o where o.id = order_id and o.user_id = auth.uid()));
create policy "own print jobs" on print_jobs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own passport checks" on passport_checks
  for select using (exists (select 1 from print_jobs p where p.id = print_job_id and p.user_id = auth.uid()));
create policy "own doc files" on document_job_files
  for select using (exists (select 1 from orders o where o.id = order_id and o.user_id = auth.uid()));

-- Wishlist: owner only
create policy "own wishlist" on wishlist_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Reviews: public read, owner write
create policy "reviews read"  on reviews for select using (true);
create policy "reviews write" on reviews for insert with check (auth.uid() = user_id);

-- =============================================================================
-- Seed examples (uncomment to bootstrap)
-- =============================================================================
-- insert into fulfilment_options (code,label,kind,lead_time,price_modifier) values
--   ('collect_20m','Collect in 20 minutes','collect','20 minutes', 0),
--   ('collect_5d','Collect in 5 days','collect','5 days', -50),
--   ('delivery_next','Next-day delivery','delivery','1-2 days', 399);
--
-- with p as (
--   insert into products (product_type, slug, title, base_price, requires_login)
--   values ('size_matrix','6x4-photo-prints','6x4" Photo Prints', 9, true)
--   returning id)
-- insert into product_variants (product_id, label, base_price, width_mm, height_mm, min_dpi)
-- select p.id, v.label, v.price, v.w, v.h, 150 from p, (values
--   ('6x4"', 9, 152, 102), ('7x5"', 18, 178, 127), ('A4', 900, 297, 210)
-- ) as v(label, price, w, h);
