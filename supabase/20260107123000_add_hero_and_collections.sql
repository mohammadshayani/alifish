-- ==============================================================================
-- Migration: Add Hero Slides, Collections, and Enhance Product Relations
-- Description:
-- 1. Creates 'hero_slides' table for managing homepage hero content.
-- 2. Creates 'collections' table for curated product lists (distinct from categories).
-- 3. Updates 'products' table to reference 'categories' via Foreign Key (category_id)
--    to support the new Admin Category management features.
-- 4. Creates 'product_collections' junction table for many-to-many relationships.
--
-- Date: 2026-01-07
-- Previous Migration: 20260106000000_init_schema.sql
-- ==============================================================================

-- 1. Hero Slides
-- Used for the dynamic Homepage Hero Slider
create table if not exists public.hero_slides (
  id uuid not null default gen_random_uuid(),
  title_line_1 text not null,
  title_line_2 text,
  subtitle text,
  description text,
  image_url text not null,
  button_text text default 'Shop Now',
  button_link text default '/products',
  floating_tag_text text,
  floating_tag_subtext text,
  theme_color text default '#E05F36',
  sort_order integer default 0,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint hero_slides_pkey primary key (id)
);

-- 2. Collections
-- Used for marketing collections like "Summer Sale", "Featured"
create table if not exists public.collections (
  id uuid not null default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  is_featured boolean default false,
  sort_order integer default 0,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  constraint collections_pkey primary key (id)
);

-- 3. Product Relations Update
-- Add FK to categories if not present
do $$ 
begin
  if not exists (select 1 from information_schema.columns where table_name = 'products' and column_name = 'category_id') then
    alter table public.products add column category_id uuid references public.categories(id) on delete set null;
  end if;
end $$;

-- 4. Product Collections Junction
-- Many-to-Many relationship between Products and Collections
create table if not exists public.product_collections (
  product_id uuid references public.products(id) on delete cascade,
  collection_id uuid references public.collections(id) on delete cascade,
  primary key (product_id, collection_id)
);

-- =====================================================
-- ROW LEVEL SECURITY POLICIES (Updates)
-- =====================================================

alter table public.hero_slides enable row level security;
alter table public.collections enable row level security;
alter table public.product_collections enable row level security;

-- Hero Slides Policies
create policy "Public hero_slides read" on public.hero_slides 
  for select using (is_active = true);

create policy "Admin manage hero_slides" on public.hero_slides 
  for all using (
    exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
    or auth.role() = 'service_role' 
    -- fallback for dev environments where profile might not be linked to service role
  );

-- Collections Policies
create policy "Public collections read" on public.collections 
  for select using (is_active = true);

create policy "Admin manage collections" on public.collections 
  for all using (
    exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
    or auth.role() = 'service_role'
  );

-- Product Collections Policies
create policy "Public product_collections read" on public.product_collections 
  for select using (true);

create policy "Admin manage product_collections" on public.product_collections 
  for all using (
    exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
    or auth.role() = 'service_role'
  );
