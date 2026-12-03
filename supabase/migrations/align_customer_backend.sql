-- ==============================================================================
-- DEX STORES — Plan 1: Canonical Customer Backend Alignment Migration
-- File: supabase/migrations/align_customer_backend.sql
-- ==============================================================================
-- Purpose:
-- 1. Safe, idempotent alignment for existing live Supabase databases
--    (compatible with both `store_settings.id boolean` and `id text = 'singleton'`).
-- 2. Standardizes `public.products.stock_quantity` (renaming legacy `stock`
--    if present, or adding `stock_quantity` if missing).
-- 3. Ensures `public.categories` supports custom `short_description`,
--    `editorial_summary`, `highlights`, and `updated_at`.
-- 4. Adds partial performance indexes for active storefront reads.
-- 5. Hardens `public.is_admin()` and re-asserts strict public read-only RLS
--    policies on `categories`, `products`, `store_settings`, and `product-images`.
-- 6. Inserts ZERO fake products or categories.
-- ==============================================================================

begin;

-- ------------------------------------------------------------------------------
-- 1. Hardened Case-Insensitive Admin Role Function (`app_metadata` only)
-- ------------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select coalesce(
    lower(trim(coalesce(auth.jwt() -> 'app_metadata' ->> 'role', ''))) = 'admin' or
    (auth.jwt() -> 'app_metadata' -> 'roles') ? 'admin' or
    lower(trim(coalesce(auth.jwt() -> 'app_metadata' ->> 'roles', ''))) = 'admin' or
    lower(trim(coalesce(auth.jwt() -> 'app_metadata' ->> 'is_admin', ''))) in ('true', 't', '1'),
    false
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ------------------------------------------------------------------------------
-- 2. Categories Table Alignment
-- ------------------------------------------------------------------------------
alter table if exists public.categories
  add column if not exists short_description text not null default '';

alter table if exists public.categories
  add column if not exists editorial_summary text not null default '';

alter table if exists public.categories
  add column if not exists highlights jsonb not null default '[]'::jsonb;

alter table if exists public.categories
  add column if not exists is_active boolean not null default true;

alter table if exists public.categories
  add column if not exists created_at timestamptz not null default now();

alter table if exists public.categories
  add column if not exists updated_at timestamptz not null default now();

create index if not exists idx_categories_active_name
  on public.categories (name)
  where is_active = true;

alter table if exists public.categories enable row level security;

drop policy if exists "Public users can view categories" on public.categories;
drop policy if exists "Public users can view active categories" on public.categories;
drop policy if exists "Public can view active categories" on public.categories;
create policy "Public can view active categories"
  on public.categories
  for select
  using (is_active = true);

drop policy if exists "Admins can view all categories" on public.categories;
create policy "Admins can view all categories"
  on public.categories
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert categories" on public.categories;
create policy "Admins can insert categories"
  on public.categories
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update categories" on public.categories;
create policy "Admins can update categories"
  on public.categories
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete categories" on public.categories;
create policy "Admins can delete categories"
  on public.categories
  for delete
  to authenticated
  using (public.is_admin());

-- ------------------------------------------------------------------------------
-- 3. Products Table Alignment (Canonical `stock_quantity` + `short_description`)
-- ------------------------------------------------------------------------------
do $$
declare
  v_has_table boolean;
  v_has_stock boolean;
  v_has_stock_qty boolean;
begin
  select exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'products'
  ) into v_has_table;

  if not v_has_table then
    raise exception 'Table public.products does not exist.';
  end if;

  select exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'products' and column_name = 'stock'
  ) into v_has_stock;

  select exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'products' and column_name = 'stock_quantity'
  ) into v_has_stock_qty;

  if v_has_stock and not v_has_stock_qty then
    alter table public.products rename column stock to stock_quantity;
  elsif not v_has_stock and not v_has_stock_qty then
    alter table public.products
      add column stock_quantity integer not null default 0 check (stock_quantity >= 0);
  end if;
end $$;

alter table if exists public.products
  add column if not exists short_description text not null default '';

alter table if exists public.products
  add column if not exists updated_at timestamptz not null default now();

create index if not exists idx_products_active_created_at
  on public.products (created_at desc)
  where is_active = true;

create index if not exists idx_products_category_active
  on public.products (category_id)
  where is_active = true;

alter table if exists public.products enable row level security;

drop policy if exists "Public users can view products" on public.products;
drop policy if exists "Public users can view active products" on public.products;
drop policy if exists "Public can view active products" on public.products;
create policy "Public can view active products"
  on public.products
  for select
  using (is_active = true);

drop policy if exists "Admins can view all products" on public.products;
create policy "Admins can view all products"
  on public.products
  for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products
  for delete
  to authenticated
  using (public.is_admin());

-- ------------------------------------------------------------------------------
-- 4. Store Settings Alignment (No Hardcoded Demo Notice, Safe RLS)
-- ------------------------------------------------------------------------------
alter table if exists public.store_settings
  add column if not exists tagline text not null default 'Curated Clothing, Footwear, Bags & Fashion Accessories';

alter table if exists public.store_settings
  add column if not exists whatsapp_display text not null default '';

alter table if exists public.store_settings
  add column if not exists sample_inventory_notice text not null default '';

update public.store_settings
set sample_inventory_notice = ''
where sample_inventory_notice like 'Demonstration Catalogue Notice:%';

update public.store_settings
set tagline = 'Curated Clothing, Footwear, Bags & Fashion Accessories'
where tagline = 'Precision Automotive Parts, Scale Models & Essential Equipment';

alter table if exists public.store_settings enable row level security;

drop policy if exists "Public users can view store settings" on public.store_settings;
create policy "Public users can view store settings"
  on public.store_settings
  for select
  using (true);

drop policy if exists "Admins can insert store settings" on public.store_settings;
create policy "Admins can insert store settings"
  on public.store_settings
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "Admins can update store settings" on public.store_settings;
create policy "Admins can update store settings"
  on public.store_settings
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ------------------------------------------------------------------------------
-- 5. Storage Bucket & Public Read / Admin Write Policies (`product-images`)
-- ------------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects
  for select
  using (bucket_id = 'product-images');

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'product-images' and
    public.is_admin()
  );

drop policy if exists "Admins can update product images" on storage.objects;
drop policy if exists "Admins can update and delete product images" on storage.objects;
create policy "Admins can update product images"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'product-images' and
    public.is_admin()
  )
  with check (
    bucket_id = 'product-images' and
    public.is_admin()
  );

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'product-images' and
    public.is_admin()
  );

commit;
