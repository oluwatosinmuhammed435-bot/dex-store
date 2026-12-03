import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';

const SCHEMA_SQL = fs.readFileSync(
  path.join(process.cwd(), 'supabase', 'schema.sql'),
  'utf-8'
);

const ALIGN_MIGRATION_SQL = fs.readFileSync(
  path.join(process.cwd(), 'supabase', 'migrations', 'align_customer_backend.sql'),
  'utf-8'
);

async function bootstrapPglite(db: PGlite) {
  await db.exec(`
    do $$
    begin
      if not exists (select 1 from pg_roles where rolname = 'anon') then
        create role anon nologin;
      end if;
      if not exists (select 1 from pg_roles where rolname = 'authenticated') then
        create role authenticated nologin;
      end if;
      if not exists (select 1 from pg_roles where rolname = 'service_role') then
        create role service_role nologin;
      end if;
    end $$;

    create schema if not exists auth;
    create schema if not exists storage;

    create or replace function auth.jwt() returns jsonb language sql stable as $$
      select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb;
    $$;

    create table if not exists storage.buckets (
      id text primary key,
      name text not null,
      owner uuid,
      created_at timestamptz default now(),
      updated_at timestamptz default now(),
      public boolean default false
    );

    create table if not exists storage.objects (
      id uuid primary key default gen_random_uuid(),
      bucket_id text references storage.buckets(id),
      name text,
      owner uuid,
      created_at timestamptz default now(),
      updated_at timestamptz default now()
    );
    alter table storage.objects enable row level security;
  `);
}

test('schema.sql creates canonical stock_quantity schema, indexes, zero fake items, and strict anon read-only RLS', async () => {
  const db = new PGlite();
  await bootstrapPglite(db);

  await db.exec(SCHEMA_SQL);

  // 1. Canonical stock_quantity exists (and legacy stock does not)
  const stockCols = await db.query<{ column_name: string }>(
    `select column_name from information_schema.columns
     where table_schema = 'public' and table_name = 'products'
       and column_name in ('stock', 'stock_quantity')`
  );
  assert.deepEqual(
    stockCols.rows.map((r) => r.column_name),
    ['stock_quantity']
  );

  // 1b. Every product must belong to a category (category_id NOT NULL)
  const catCol = await db.query<{ is_nullable: string }>(
    `select is_nullable from information_schema.columns
     where table_schema = 'public' and table_name = 'products' and column_name = 'category_id'`
  );
  assert.equal(catCol.rows[0].is_nullable, 'NO');

  // 2. Customer read performance indexes exist
  const indexes = await db.query<{ indexname: string }>(
    `select indexname from pg_indexes
     where schemaname = 'public'
       and indexname in (
         'idx_categories_active_name',
         'idx_products_active_created_at',
         'idx_products_category_active'
       )
     order by indexname`
  );
  assert.equal(indexes.rows.length, 3);

  // 3. Zero fake products/categories, clean store_settings singleton, public storage bucket
  const prodCount = await db.query<{ c: string }>('select count(*)::text as c from public.products');
  const catCount = await db.query<{ c: string }>('select count(*)::text as c from public.categories');
  assert.equal(prodCount.rows[0].c, '0');
  assert.equal(catCount.rows[0].c, '0');

  const settings = await db.query<{
    id: string;
    whatsapp_display: string;
    sample_inventory_notice: string;
  }>('select id, whatsapp_display, sample_inventory_notice from public.store_settings');
  assert.equal(settings.rows.length, 1);
  assert.equal(settings.rows[0].id, 'singleton');
  assert.equal(settings.rows[0].whatsapp_display, '');
  assert.equal(settings.rows[0].sample_inventory_notice, '');

  const bucket = await db.query<{ id: string; public: boolean }>(
    "select id, public from storage.buckets where id = 'product-images'"
  );
  assert.equal(bucket.rows.length, 1);
  assert.equal(bucket.rows[0].public, true);

  // 4. Seed active + inactive records + private bucket object to verify strict anon RLS
  await db.exec(`
    insert into public.categories (id, slug, name, is_active) values
      ('11111111-1111-1111-1111-111111111111', 'car-parts', 'Car Parts', true),
      ('22222222-2222-2222-2222-222222222222', 'draft-cat', 'Draft Category', false);

    insert into public.products (id, slug, reference, name, category_id, price_ngn, stock_quantity, is_active) values
      ('aaaa1111-1111-1111-1111-111111111111', 'active-headlamp', 'DEX-101', 'Active Headlamp', '11111111-1111-1111-1111-111111111111', 150000, 5, true),
      ('bbbb2222-2222-2222-2222-222222222222', 'draft-mirror', 'DEX-102', 'Draft Mirror', '11111111-1111-1111-1111-111111111111', 65000, 3, false);

    insert into storage.buckets (id, name, public) values ('private-docs', 'private-docs', false);
    insert into storage.objects (bucket_id, name) values
      ('product-images', 'products/active-headlamp/card.webp'),
      ('private-docs', 'invoices/secret.pdf');

    grant usage on schema public to anon;
    grant select, insert, update, delete on public.categories, public.products, public.store_settings to anon;
    grant usage on schema storage to anon;
    grant select, insert, update, delete on storage.objects to anon;
  `);

  // Verify anon read scope
  await db.exec('begin; set local role anon;');
  const anonCats = await db.query<{ slug: string }>('select slug from public.categories');
  assert.deepEqual(anonCats.rows.map((r) => r.slug), ['car-parts']);

  const anonProds = await db.query<{ slug: string }>('select slug from public.products');
  assert.deepEqual(anonProds.rows.map((r) => r.slug), ['active-headlamp']);

  const anonSettings = await db.query<{ id: string }>('select id from public.store_settings');
  assert.equal(anonSettings.rows.length, 1);

  const anonStorage = await db.query<{ bucket_id: string }>('select bucket_id from storage.objects');
  assert.deepEqual(anonStorage.rows.map((r) => r.bucket_id), ['product-images']);

  // Anon cannot call public.is_admin()
  await assert.rejects(async () => {
    await db.query('select public.is_admin()');
  });
  await db.exec('rollback;');

  // Verify anon cannot INSERT into products, categories, store_settings, or storage.objects
  for (const sql of [
    `insert into public.categories (slug, name) values ('hacked', 'Hacked')`,
    `insert into public.products (slug, reference, name, category_id, price_ngn) values ('hacked', 'HACK-1', 'Hacked', '11111111-1111-1111-1111-111111111111', 100)`,
    `insert into public.store_settings (id, brand_name) values ('singleton', 'Hacked')`,
    `insert into storage.objects (bucket_id, name) values ('product-images', 'hacked.webp')`,
  ]) {
    await assert.rejects(async () => {
      await db.exec(`begin; set local role anon; ${sql}; commit;`);
    });
    await db.exec('rollback;').catch(() => {});
  }

  // Verify anon UPDATE / DELETE modifies 0 rows
  await db.exec(`
    begin;
    set local role anon;
    update public.products set price_ngn = 1 where slug = 'active-headlamp';
    delete from public.products where slug = 'active-headlamp';
    update public.store_settings set brand_name = 'HACKED';
    commit;
  `);
  const verifyProd = await db.query<{ price_ngn: string }>(
    "select price_ngn::text from public.products where slug = 'active-headlamp'"
  );
  assert.equal(verifyProd.rows[0].price_ngn, '150000');

  // Verify inserting a product without category_id is rejected by NOT NULL constraint
  await assert.rejects(async () => {
    await db.exec(
      `insert into public.products (slug, reference, name, price_ngn) values ('no-cat', 'DEX-NOCAT', 'Uncategorized Item', 5000)`
    );
  });

  await db.close();
});

test('align_customer_backend.sql aligns live boolean-id schema without data loss or fake records', async () => {
  const db = new PGlite();
  await bootstrapPglite(db);

  await db.exec(`
    create table public.categories (
      id uuid primary key default gen_random_uuid(),
      name text not null,
      slug text unique not null,
      image_url text,
      is_active boolean not null default true,
      created_at timestamptz not null default now()
    );

    create table public.products (
      id uuid primary key default gen_random_uuid(),
      name text not null,
      slug text unique not null,
      reference text unique not null,
      category_id uuid references public.categories(id),
      price_ngn numeric not null default 0,
      stock_quantity integer not null default 0,
      availability text not null default 'In Stock',
      featured boolean not null default false,
      description text,
      image_url text,
      gallery text[] not null default '{}',
      specifications jsonb not null default '{}'::jsonb,
      is_active boolean not null default true,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );

    create table public.store_settings (
      id boolean primary key default true,
      brand_name text not null,
      tagline text not null default '',
      whatsapp_number text not null default '',
      email text not null default '',
      address text not null default '',
      business_hours jsonb not null default '{}'::jsonb,
      sample_inventory_notice text not null default 'Demonstration Catalogue Notice: old text',
      updated_at timestamptz not null default now()
    );

    insert into public.categories (id, name, slug) values
      ('11111111-1111-1111-1111-111111111111', 'Car Parts', 'car-parts');
    insert into public.products (name, slug, reference, category_id, price_ngn, stock_quantity) values
      ('Live Headlamp', 'live-headlamp', 'DEX-LIVE-1', '11111111-1111-1111-1111-111111111111', 185000, 9);
    insert into public.store_settings (id, brand_name, whatsapp_number) values
      (true, 'DEX STORES', '2348012345678');
  `);

  await db.exec(ALIGN_MIGRATION_SQL);

  // Category metadata columns added safely
  const catCols = await db.query<{ column_name: string }>(
    `select column_name from information_schema.columns
     where table_schema = 'public' and table_name = 'categories'
       and column_name in ('short_description', 'editorial_summary', 'highlights', 'updated_at')
     order by column_name`
  );
  assert.equal(catCols.rows.length, 4);

  // Existing rows preserved and stale demonstration notice cleared
  const prod = await db.query<{ stock_quantity: number }>(
    'select stock_quantity from public.products'
  );
  assert.equal(prod.rows.length, 1);
  assert.equal(prod.rows[0].stock_quantity, 9);

  const settings = await db.query<{ id: boolean; sample_inventory_notice: string }>(
    'select id, sample_inventory_notice from public.store_settings'
  );
  assert.equal(settings.rows.length, 1);
  assert.equal(settings.rows[0].id, true);
  assert.equal(settings.rows[0].sample_inventory_notice, '');

  await db.close();
});

test('align_customer_backend.sql safely renames legacy stock column to stock_quantity', async () => {
  const db = new PGlite();
  await bootstrapPglite(db);

  await db.exec(`
    create table public.categories (
      id uuid primary key default gen_random_uuid(),
      name text not null,
      slug text unique not null
    );

    create table public.products (
      id uuid primary key default gen_random_uuid(),
      name text not null,
      slug text unique not null,
      reference text unique not null,
      category_id uuid references public.categories(id),
      price_ngn numeric not null default 0,
      stock integer not null default 0,
      is_active boolean not null default true,
      created_at timestamptz not null default now()
    );

    create table public.store_settings (
      id text primary key default 'singleton',
      brand_name text not null default 'DEX STORES'
    );

    insert into public.products (name, slug, reference, price_ngn, stock)
    values ('Legacy Brake Set', 'legacy-brake-set', 'DEX-LEG-1', 90000, 17);
  `);

  await db.exec(ALIGN_MIGRATION_SQL);

  const cols = await db.query<{ column_name: string }>(
    `select column_name from information_schema.columns
     where table_schema = 'public' and table_name = 'products'
       and column_name in ('stock', 'stock_quantity')`
  );
  assert.deepEqual(
    cols.rows.map((r) => r.column_name),
    ['stock_quantity']
  );

  const prod = await db.query<{ stock_quantity: number }>(
    'select stock_quantity from public.products'
  );
  assert.equal(prod.rows[0].stock_quantity, 17);

  await db.close();
});
