-- Migration: Fix Products Schema for Admin Panel
-- Description: 
-- 1. Makes the legacy 'category' text column nullable to support the new 'category_id' relation.
-- 2. Ensures 'category_id' exists (just in case).

-- 1. Make 'category' nullable
ALTER TABLE public.products ALTER COLUMN category DROP NOT NULL;

-- 2. Ensure category_id exists (idempotent check)
do $$ 
begin
  if not exists (select 1 from information_schema.columns where table_name = 'products' and column_name = 'category_id') then
    alter table public.products add column category_id uuid references public.categories(id) on delete set null;
  end if;
end $$;
