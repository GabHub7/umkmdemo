-- ============================================================
-- PasariaID — Database Schema
-- Marketplace UMKM: roles ADMIN / SELLER / BUYER
-- ============================================================

create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ---------- helpers ----------
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- ---------- roles & users ----------
create table roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,            -- ADMIN | SELLER | BUYER
  description text,
  created_at timestamptz not null default now()
);

create table users (
  id uuid primary key default gen_random_uuid(),
  auth_id uuid unique,                  -- supabase auth.users id (null = demo/display only)
  email text not null unique,
  full_name text,
  phone text,
  avatar_url text,
  role_id uuid references roles(id),
  points int not null default 0,
  status text not null default 'ACTIVE',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_users_auth on users(auth_id);
create trigger trg_users_updated before update on users
  for each row execute function update_updated_at();

-- Auto-create a profile row whenever a Supabase auth user signs up.
create or replace function handle_new_user()
returns trigger as $$
declare
  buyer_role uuid;
begin
  select id into buyer_role from public.roles where name = 'BUYER' limit 1;
  insert into public.users (auth_id, email, full_name, phone, role_id)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'phone',
    buyer_role
  )
  on conflict (email) do update set auth_id = excluded.auth_id;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ---------- categories ----------
create table categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_id text not null,
  name_en text not null,
  icon text not null default 'package',
  sort_order int not null default 0
);

-- ---------- stores (UMKM) ----------
create table stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references users(id) on delete cascade,
  name text not null,
  slug text not null unique,
  description text,
  city text,
  province text,
  logo_url text,
  rating numeric(2,1) not null default 5.0,
  rating_count int not null default 0,
  chat_response_rate int not null default 98,
  status text not null default 'PENDING',   -- PENDING | APPROVED | REJECTED
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_stores_owner on stores(owner_id);
create index idx_stores_status on stores(status);
create trigger trg_stores_updated before update on stores
  for each row execute function update_updated_at();

-- ---------- products ----------
create table products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  category_id uuid references categories(id),
  slug text not null unique,
  name text not null,
  description text,
  price int not null,
  original_price int,
  stock int not null default 0,
  weight_gram int not null default 500,
  material text,
  size text,
  images jsonb not null default '[]'::jsonb,
  emoji text default '🛍️',
  accent text default '#eef6f0',
  rating numeric(2,1) not null default 5.0,
  rating_count int not null default 0,
  sold_count int not null default 0,
  is_featured boolean not null default false,
  status text not null default 'PENDING',  -- PENDING | APPROVED | REJECTED
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_products_store on products(store_id);
create index idx_products_category on products(category_id);
create index idx_products_status on products(status);
create trigger trg_products_updated before update on products
  for each row execute function update_updated_at();

-- ---------- cart ----------
create table cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  quantity int not null default 1,
  selected boolean not null default true,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);
create index idx_cart_user on cart_items(user_id);

-- ---------- addresses ----------
create table addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  recipient_name text not null,
  phone text not null,
  full_address text not null,
  city text not null,
  postal_code text,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index idx_addr_user on addresses(user_id);

-- ---------- orders ----------
create table orders (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  user_id uuid not null references users(id) on delete cascade,
  status text not null default 'PENDING_PAYMENT',
  subtotal int not null default 0,
  shipping_cost int not null default 0,
  discount int not null default 0,
  total int not null default 0,
  courier text,
  tracking_number text,
  recipient_name text,
  recipient_phone text,
  shipping_address text,
  note text,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  updated_at timestamptz not null default now()
);
create index idx_orders_user on orders(user_id);
create trigger trg_orders_updated before update on orders
  for each row execute function update_updated_at();

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id),
  store_id uuid references stores(id),
  product_name text not null,
  product_image text,
  product_emoji text default '🛍️',
  product_accent text default '#eef6f0',
  price int not null,
  quantity int not null,
  subtotal int not null
);
create index idx_oitems_order on order_items(order_id);
create index idx_oitems_store on order_items(store_id);

-- ---------- reviews ----------
create table reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders(id) on delete cascade,
  user_id uuid references users(id) on delete set null,
  rating int not null default 5,
  comment text,
  created_at timestamptz not null default now()
);

-- ---------- vouchers (display) ----------
create table vouchers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label text not null,
  type text not null default 'FIXED',     -- FIXED | PERCENT | SHIPPING
  value int not null default 0,
  min_spend int not null default 0,
  active boolean not null default true
);
