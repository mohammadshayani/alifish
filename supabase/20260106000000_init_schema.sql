-- =====================================================
-- OceanFancy E-Commerce Database Schema
-- Run this in Supabase SQL Editor
-- =====================================================

-- Enable Required Extensions
create extension if not exists "uuid-ossp";

-- =====================================================
-- CORE TABLES
-- =====================================================

-- Products Table
create table if not exists products (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  slug text unique not null,
  description text,
  price decimal(10, 2) not null check (price >= 0),
  compare_price decimal(10, 2) check (compare_price >= 0),
  image_url text,
  images text[] default '{}',
  stock integer default 0 check (stock >= 0),
  category text not null,
  weight_unit text default 'lb',
  origin text,
  catch_method text,
  is_featured boolean default false,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Categories Table
create table if not exists categories (
  id uuid default uuid_generate_v4() primary key,
  name text unique not null,
  slug text unique not null,
  description text,
  image_url text,
  sort_order integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- User Profiles (extends Supabase Auth)
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  full_name text,
  phone text,
  avatar_url text,
  role text default 'customer' check (role in ('customer', 'admin')),
  stripe_customer_id text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Addresses
create table if not exists addresses (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles(id) on delete cascade,
  full_name text not null,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text,
  zip_code text not null,
  country text default 'US',
  phone text,
  is_default boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Orders
create table if not exists orders (
  id uuid default uuid_generate_v4() primary key,
  order_number text unique not null,
  user_id uuid references profiles(id),
  email text not null,
  status text default 'pending' check (status in ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')),
  subtotal decimal(10, 2) not null,
  shipping_cost decimal(10, 2) default 0,
  tax decimal(10, 2) default 0,
  total decimal(10, 2) not null,
  shipping_address jsonb,
  billing_address jsonb,
  stripe_payment_intent_id text,
  stripe_session_id text,
  notes text,
  shipped_at timestamp with time zone,
  delivered_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Order Items
create table if not exists order_items (
  id uuid default uuid_generate_v4() primary key,
  order_id uuid references orders(id) on delete cascade,
  product_id uuid references products(id),
  product_name text not null,
  product_image text,
  quantity integer not null default 1 check (quantity > 0),
  unit_price decimal(10, 2) not null,
  total_price decimal(10, 2) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- =====================================================
-- ROW LEVEL SECURITY POLICIES
-- =====================================================

alter table products enable row level security;
alter table categories enable row level security;
alter table profiles enable row level security;
alter table addresses enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;

-- Products: Public read, Admin write
create policy "Products are viewable by everyone" on products for select using (true);
create policy "Admins can insert products" on products for insert with check (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);
create policy "Admins can update products" on products for update using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);
create policy "Admins can delete products" on products for delete using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- Categories: Public read, Admin write
create policy "Categories are viewable by everyone" on categories for select using (true);
create policy "Admins can manage categories" on categories for all using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- Profiles: Own profile access
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Admins can view all profiles" on profiles for select using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- Addresses: Own addresses only
create policy "Users can view own addresses" on addresses for select using (auth.uid() = user_id);
create policy "Users can insert own addresses" on addresses for insert with check (auth.uid() = user_id);
create policy "Users can update own addresses" on addresses for update using (auth.uid() = user_id);
create policy "Users can delete own addresses" on addresses for delete using (auth.uid() = user_id);

-- Orders: Own orders + Admin access
create policy "Users can view own orders" on orders for select using (auth.uid() = user_id);
create policy "Users can create orders" on orders for insert with check (auth.uid() = user_id OR user_id IS NULL);
create policy "Admins can view all orders" on orders for select using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);
create policy "Admins can update orders" on orders for update using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- Order Items: Follows order access
create policy "Users can view own order items" on order_items for select using (
  exists (select 1 from orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
);
create policy "Order items can be created with order" on order_items for insert with check (true);
create policy "Admins can view all order items" on order_items for select using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- =====================================================
-- STORAGE BUCKET FOR PRODUCT IMAGES
-- =====================================================
-- Run in Supabase Dashboard > Storage > Create Bucket
-- Bucket name: product-images
-- Public bucket: Yes

-- Storage Policy (run separately if needed)
-- insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true);

-- =====================================================
-- FUNCTIONS & TRIGGERS
-- =====================================================

-- Auto-update updated_at timestamp
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

create trigger products_updated_at before update on products
  for each row execute function update_updated_at();

create trigger profiles_updated_at before update on profiles
  for each row execute function update_updated_at();

create trigger orders_updated_at before update on orders
  for each row execute function update_updated_at();

-- Auto-create profile on user signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Generate order number
create or replace function generate_order_number()
returns trigger as $$
begin
  new.order_number = 'OF-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substring(new.id::text from 1 for 6));
  return new;
end;
$$ language plpgsql;

create trigger set_order_number before insert on orders
  for each row execute function generate_order_number();

-- =====================================================
-- SEED DATA
-- =====================================================

-- Insert Categories
insert into categories (name, slug, description, sort_order) values
('Fresh Fish', 'fresh-fish', 'Premium fresh fish delivered on ice', 1),
('Shellfish', 'shellfish', 'Shrimp, oysters, lobster and more', 2),
('Caviar', 'caviar', 'Luxury caviar selection', 3),
('Prepared', 'prepared', 'Ready to cook seafood dishes', 4);

-- Insert Products
insert into products (name, slug, description, price, compare_price, image_url, stock, category, origin, catch_method, is_featured) values
('Atlantic Salmon Fillet', 'atlantic-salmon-fillet', 'Premium fresh Atlantic Salmon fillet, sustainably farmed in Norway. Rich in omega-3 fatty acids with a buttery texture perfect for grilling, baking, or sushi preparations.', 24.99, 29.99, 'product-images/atlantic_salmon.jpg', 150, 'Fresh Fish', 'Norway', 'Aquaculture', true),
('Sashimi Grade Bluefin Tuna', 'bluefin-tuna-sashimi', 'Restaurant-quality Bluefin Tuna loin, hand-selected for sashimi. Deep red color with exceptional marbling and rich, buttery flavor.', 45.50, null, 'product-images/bluefin_tuna.jpg', 45, 'Fresh Fish', 'Japan', 'Wild Caught', true),
('Wild Alaskan Halibut', 'wild-alaskan-halibut', 'Wild-caught Alaskan Halibut with lean, flaky white meat. Mild, sweet flavor perfect for any cooking method.', 32.00, 36.00, 'product-images/wild_halibut.jpg', 80, 'Fresh Fish', 'Alaska, USA', 'Wild Caught', false),
('Jumbo Tiger Shrimp', 'jumbo-tiger-shrimp', 'Extra-large tiger shrimp, shell-on for maximum flavor. Ideal for grilling, sautéing, or adding to pasta dishes.', 18.75, 22.00, 'product-images/jumbo_shrimp.jpg', 200, 'Shellfish', 'Gulf of Mexico', 'Wild Caught', true),
('Pacific Oysters Dozen', 'pacific-oysters-dozen', 'One dozen fresh Pacific oysters, shucked to order. Briny, sweet flavor with a crisp, clean finish.', 22.00, null, 'product-images/fresh_oysters.jpg', 60, 'Shellfish', 'Washington, USA', 'Farmed', false),
('Chilean Sea Bass', 'chilean-sea-bass', 'The "white gold" of seafood. Buttery, rich texture with large, moist flakes. Melts in your mouth.', 38.99, 44.99, 'product-images/chilean_sea_bass.jpg', 35, 'Fresh Fish', 'Chile', 'Wild Caught', true),
('Maine Lobster Tail', 'maine-lobster-tail', 'Cold water Maine lobster tails, sweet and tender. Perfect for special occasions.', 34.00, 39.99, 'product-images/lobster_tail.jpg', 50, 'Shellfish', 'Maine, USA', 'Wild Caught', true),
('Osetra Caviar 50g', 'osetra-caviar-50g', 'Premium Osetra caviar with medium-sized golden pearls. Nutty, buttery flavor with a long finish.', 125.00, null, 'product-images/osetra_caviar.jpg', 20, 'Caviar', 'Caspian Sea', 'Farmed', false);

-- Create Admin User (update email after signup)
-- Run this after creating your admin account:
-- UPDATE profiles SET role = 'admin' WHERE email = 'your-admin@email.com';
