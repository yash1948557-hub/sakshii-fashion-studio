-- =============================================================================
-- Sakshii Fashion Studio — Production Supabase Postgres & Storage Schema
-- Run this script once in your Supabase Dashboard → SQL Editor
-- =============================================================================

-- 1. Products Table
create table if not exists public.products (
  id text primary key,
  name text not null,
  slug text unique not null,
  description text default '',
  price numeric(10, 2) not null check (price > 0),
  discount_price numeric(10, 2),
  section text not null check (section in ('fashion', 'handmade')),
  category text not null,
  sizes text[] default '{}',
  colors text[] default '{}',
  stock integer not null default 0 check (stock >= 0),
  images text[] not null default '{}',
  published boolean not null default true,
  featured boolean not null default false,
  new_arrival boolean not null default true,
  best_seller boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Orders Table
create table if not exists public.orders (
  id text primary key,
  order_number text unique not null,
  customer_name text not null,
  mobile text not null,
  address text not null,
  city text not null,
  state text not null,
  pin_code text not null,
  items jsonb not null,
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  status text not null default 'Pending'
    check (status in ('Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Enquiries Table
create table if not exists public.enquiries (
  id text primary key,
  name text not null,
  mobile text not null,
  message text not null,
  product_name text,
  created_at timestamptz not null default now()
);

-- 4. Store Settings Table (single row id = 'default')
create table if not exists public.store_settings (
  id text primary key default 'default',
  brand_name text not null default 'Sakshii Fashion Studio',
  tagline text not null default 'Fashion • Creativity • Handmade',
  contact_phone text not null default '+91 8830305810',
  whatsapp_number text not null default '+91 8830305810',
  instagram_username text not null default 'Sakshi_fashion2',
  instagram_url text not null default 'https://www.instagram.com/Sakshi_fashion2/',
  announcement_text text,
  special_offer_title text,
  special_offer_subtitle text,
  special_offer_code text,
  business_hours text,
  location text,
  updated_at timestamptz not null default now()
);

-- 5. Enable Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.enquiries enable row level security;
alter table public.store_settings enable row level security;

-- Public read access ONLY for published products & store settings
create policy "Public read published products"
  on public.products for select
  using (published = true);

create policy "Public read store settings"
  on public.store_settings for select
  using (true);

-- Public can submit orders and enquiries (cannot read other customers' orders!)
create policy "Public create orders"
  on public.orders for insert
  with check (true);

create policy "Public create enquiries"
  on public.enquiries for insert
  with check (true);

-- NOTE: All Admin mutations (products insert/update/delete, orders read/update,
-- settings update) are executed via the server API using SUPABASE_SERVICE_ROLE_KEY
-- after verifying the Admin HttpOnly session cookie.

-- 6. Storage Bucket for Permanent Product Images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public view product images"
  on storage.objects for select
  using (bucket_id = 'product-images');
