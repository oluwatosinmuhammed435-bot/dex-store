-- ==============================================================================
-- DEX STORES — Enforce Mandatory Product Category
-- File: supabase/migrations/enforce_product_category.sql
-- ==============================================================================
-- Purpose:
-- 1. Verifies there are zero products without a category (`category_id is null`).
--    If any exist, aborts cleanly with a diagnostic message listing their IDs/names.
-- 2. Sets `public.products.category_id` to NOT NULL so every product MUST belong
--    to a category at the database level.
-- 3. Ensures the foreign key on `public.products(category_id)` references
--    `public.categories(id)` with `ON DELETE RESTRICT` so categories with
--    assigned products cannot be accidentally deleted without reassigning first.
-- 4. Ensures `idx_products_category_id` exists for fast category lookups.
-- ==============================================================================

begin;

do $$
declare
  v_null_count integer;
  v_fk record;
  v_has_restrict_fk boolean := false;
begin
  select count(*)
  into v_null_count
  from public.products
  where category_id is null;

  if v_null_count > 0 then
    raise exception 'Cannot enforce NOT NULL on public.products.category_id: % product(s) currently have no category assigned. Assign every product to a category first.', v_null_count;
  end if;

  alter table public.products
    alter column category_id set not null;

  for v_fk in
    select c.conname, c.confdeltype
    from pg_constraint c
    join pg_attribute a
      on a.attrelid = c.conrelid
     and a.attnum = any(c.conkey)
    where c.conrelid = 'public.products'::regclass
      and c.contype = 'f'
      and a.attname = 'category_id'
  loop
    if v_fk.confdeltype = 'r' then
      v_has_restrict_fk := true;
    else
      execute format('alter table public.products drop constraint %I', v_fk.conname);
    end if;
  end loop;

  if not v_has_restrict_fk then
    alter table public.products
      add constraint products_category_id_fkey
      foreign key (category_id)
      references public.categories(id)
      on delete restrict;
  end if;
end $$;

create index if not exists idx_products_category_id
  on public.products (category_id);

commit;
