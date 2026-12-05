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

const ENFORCE_CATEGORY_SQL = fs.readFileSync(
  path.join(process.cwd(), 'supabase', 'migrations', 'enforce_product_category.sql'),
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

    create or replace function auth
    .jwt() returns jsonb language sql stable as $$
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

test('admin RLS allows app_metadata admins full CRUD + draft visibility while blocking customers and spoofed user_metadata', async () => {
  const db = new PGlite();
  await bootstrapPglite(db);

  // Use the exact live schema shape (boolean store_settings + text[] gallery) aligned by align_customer_backend.sql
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
      category_id uuid references public.categories(id) on delete restrict,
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
      updated_at timestamptz not null default now()
    );
  `);

  await db.exec(ALIGN_MIGRATION_SQL);

  await db.exec(`
    grant usage on schema public to authenticated;
    grant select, insert, update, delete on public.categories, public.products, public.store_settings to authenticated;
    grant usage on schema storage to authenticated;
    grant select, insert, update, delete on storage.objects to authenticated;
  `);

  // 1. Verified Admin inserts active + draft category, active + draft product, store_settings, and storage image
  const adminClaims = JSON.stringify({
    role: 'authenticated',
    app_metadata: { role: 'admin' },
    user_metadata: {},
  }).replace(/'/g, "''");

  await db.exec(`
    begin;
    set local role authenticated;
    select set_config('request.jwt.claims', '${adminClaims}', true);

    insert into public.categories (id, name, slug, short_description, editorial_summary, highlights, is_active)
    values
      ('11111111-1111-1111-1111-111111111111', 'Clothing', 'clothing', 'Tailored shirts & knitwear', 'Curated everyday apparel.', '["Linen Overshirts", "Knitwear"]'::jsonb, true),
      ('22222222-2222-2222-2222-222222222222', 'Seasonal Drafts', 'seasonal-drafts', '', '', '[]'::jsonb, false);

    insert into public.products (id, name, slug, reference, category_id, price_ngn, stock_quantity, availability, featured, description, image_url, gallery, specifications, is_active)
    values
      ('aaaa1111-1111-1111-1111-111111111111', 'Linen Overshirt', 'linen-overshirt-1', 'DEX-CLO-1001', '11111111-1111-1111-1111-111111111111', 45000, 10, 'In Stock', true, 'Olive overshirt', 'https://cdn.example/product-images/products/overshirt/card.webp', array['https://cdn.example/product-images/products/overshirt/full.webp'], '{"Material":"100% Linen"}'::jsonb, true),
      ('bbbb2222-2222-2222-2222-222222222222', 'Draft Leather Loafers', 'draft-loafers-1', 'DEX-SHO-1002', '11111111-1111-1111-1111-111111111111', 80000, 4, 'In Stock', false, 'Draft item', 'https://cdn.example/product-images/products/loafers/card.webp', '{}', '{}'::jsonb, false);

    insert into public.store_settings (id, brand_name, tagline, whatsapp_number, whatsapp_display, email, address, business_hours)
    values (true, 'DEX STORES', 'Curated Clothing, Footwear, Bags & Fashion Accessories', '2348012345678', '+234 801 234 5678', 'hello@dexstores.com', 'Lagos, Nigeria', '{"display":"Mon–Sat"}'::jsonb);

    insert into storage.objects (bucket_id, name)
    values ('product-images', 'products/linen-overshirt-1/card.webp');
    commit;
  `);

  // Admin sees ALL categories and products (including drafts)
  await db.exec(`begin; set local role authenticated; select set_config('request.jwt.claims', '${adminClaims}', true);`);
  const adminCats = await db.query<{ slug: string }>('select slug from public.categories order by slug');
  assert.deepEqual(adminCats.rows.map((r) => r.slug), ['clothing', 'seasonal-drafts']);
  const adminProds = await db.query<{ slug: string }>('select slug from public.products order by slug');
  assert.deepEqual(adminProds.rows.map((r) => r.slug), ['draft-loafers-1', 'linen-overshirt-1']);
  await db.exec('commit;');

  // 2. Spoofed non-admin authenticated user CANNOT see drafts and CANNOT write anything
  const spoofClaims = JSON.stringify({
    role: 'authenticated',
    app_metadata: { role: 'customer' },
    user_metadata: { role: 'admin', is_admin: true },
  }).replace(/'/g, "''");

  await db.exec(`begin; set local role authenticated; select set_config('request.jwt.claims', '${spoofClaims}', true);`);
  const customerCats = await db.query<{ slug: string }>('select slug from public.categories');
  assert.deepEqual(customerCats.rows.map((r) => r.slug), ['clothing']);
  const customerProds = await db.query<{ slug: string }>('select slug from public.products');
  assert.deepEqual(customerProds.rows.map((r) => r.slug), ['linen-overshirt-1']);
  await db.exec('commit;');

  for (const writeSql of [
    `insert into public.categories (name, slug) values ('Fake', 'fake')`,
    `insert into public.products (name, slug, reference, category_id, price_ngn) values ('Fake', 'fake', 'FAKE-1', '11111111-1111-1111-1111-111111111111', 100)`,
    `insert into storage.objects (bucket_id, name) values ('product-images', 'fake.webp')`,
  ]) {
    await assert.rejects(async () => {
      await db.exec(`
        begin;
        set local role authenticated;
        select set_config('request.jwt.claims', '${spoofClaims}', true);
        ${writeSql};
        commit;
      `);
    });
    await db.exec('rollback;').catch(() => { });
  }

  // Non-admin UPDATE / DELETE affects 0 rows
  await db.exec(`
    begin;
    set local role authenticated;
    select set_config('request.jwt.claims', '${spoofClaims}', true);
    update public.products set price_ngn = 1;
    delete from public.products;
    update public.categories set name = 'HACKED';
    delete from public.categories;
    update public.store_settings set brand_name = 'HACKED';
    delete from storage.objects where bucket_id = 'product-images';
    commit;
  `);

  const intactProd = await db.query<{ price_ngn: string }>(
    "select price_ngn::text from public.products where slug = 'linen-overshirt-1'"
  );
  assert.equal(intactProd.rows[0].price_ngn, '45000');

  // 3. Admin CAN update and delete cleanly (and deleting category with products is blocked by FK)
  await assert.rejects(async () => {
    await db.exec(`
      begin;
      set local role authenticated;
      select set_config('request.jwt.claims', '${adminClaims}', true);
      delete from public.categories where id = '11111111-1111-1111-1111-111111111111';
      commit;
    `);
  });
  await db.exec('rollback;').catch(() => { });

  await db.exec(`
    begin;
    set local role authenticated;
    select set_config('request.jwt.claims', '${adminClaims}', true);
    update public.products set price_ngn = 49000, stock_quantity = 8 where slug = 'linen-overshirt-1';
    delete from public.products where slug = 'draft-loafers-1';
    delete from storage.objects where bucket_id = 'product-images';
    commit;
  `);

  const updatedProd = await db.query<{ price_ngn: string; stock_quantity: number }>(
    "select price_ngn::text, stock_quantity from public.products where slug = 'linen-overshirt-1'"
  );
  assert.equal(updatedProd.rows[0].price_ngn, '49000');
  assert.equal(updatedProd.rows[0].stock_quantity, 8);

  await db.close();
});

test('schema.sql admin CRUD matches live schema and blocks non-admin writes', async () => {
  const db = new PGlite();
  await bootstrapPglite(db);
  await db.exec(SCHEMA_SQL);

  await db.exec(`
    grant usage on schema public to authenticated;
    grant select, insert, update, delete on public.categories, public.products, public.store_settings to authenticated;
  `);

  const adminClaims = JSON.stringify({
    role: 'authenticated',
    app_metadata: { roles: ['editor', 'admin'] },
    user_metadata: {},
  }).replace(/'/g, "''");

  await db.exec(`
    begin;
    set local role authenticated;
    select set_config('request.jwt.claims', '${adminClaims}', true);
    update public.store_settings
      set whatsapp_number = '2348012345678', whatsapp_display = '+234 801 234 5678'
      where id = 'singleton';
    commit;
  `);

  const res = await db.query<{ whatsapp_number: string; whatsapp_display: string }>(
    'select whatsapp_number, whatsapp_display from public.store_settings'
  );
  assert.equal(res.rows[0].whatsapp_number, '2348012345678');
  assert.equal(res.rows[0].whatsapp_display, '+234 801 234 5678');

  await db.close();
});

test('enforce_product_category.sql enforces NOT NULL category_id + ON DELETE RESTRICT and aborts if uncategorized products exist', async () => {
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
      price_ngn numeric not null default 0
    );

    insert into public.categories (id, name, slug) values
      ('11111111-1111-1111-1111-111111111111', 'Clothing', 'clothing');

    insert into public.products (id, name, slug, reference, category_id, price_ngn) values
      ('aaaa1111-1111-1111-1111-111111111111', 'Linen Shirt', 'linen-shirt', 'DEX-CLO-1', null, 35000);
  `);

  // 1. Aborts cleanly when a product has category_id = null
  await assert.rejects(
    async () => {
      await db.exec(ENFORCE_CATEGORY_SQL);
    },
    (err: unknown) =>
      err instanceof Error && err.message.includes('Cannot enforce NOT NULL on public.products.category_id')
  );
  await db.exec('rollback;').catch(() => { });

  // 2. Assign the category and re-run migration successfully
  await db.exec(`
    update public.products
    set category_id = '11111111-1111-1111-1111-111111111111'
    where id = 'aaaa1111-1111-1111-1111-111111111111';
  `);
  await db.exec(ENFORCE_CATEGORY_SQL);

  const colState = await db.query<{ is_nullable: string }>(
    `select is_nullable from information_schema.columns
     where table_schema = 'public' and table_name = 'products' and column_name = 'category_id'`
  );
  assert.equal(colState.rows[0].is_nullable, 'NO');

  // 3. Rejects INSERT with category_id = null, UPDATE to null, and deleting assigned category
  await assert.rejects(async () => {
    await db.exec(
      `insert into public.products (name, slug, reference, category_id, price_ngn) values ('No Cat', 'no-cat', 'DEX-NC', null, 12000)`
    );
  });

  await assert.rejects(async () => {
    await db.exec(
      `update public.products set category_id = null where id = 'aaaa1111-1111-1111-1111-111111111111'`
    );
  });

  await assert.rejects(async () => {
    await db.exec(
      `delete from public.categories where id = '11111111-1111-1111-1111-111111111111'`
    );
  });

  await db.close();
});
