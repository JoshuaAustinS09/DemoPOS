-- Siteworthy Restaurant POS — Initial Schema Migration
-- Tables: restaurants, categories, products, restaurant_tables,
--         orders, order_items, payments, kitchen_tickets,
--         activity_logs, demo_state

create extension if not exists "pgcrypto";

-- 1. restaurants
create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  description text check (description is null or char_length(description) <= 500),
  address text check (address is null or char_length(address) <= 300),
  phone text check (phone is null or char_length(phone) <= 40),
  created_at timestamptz not null default now()
);

-- 2. categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  description text check (description is null or char_length(description) <= 250),
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now(),
  unique (restaurant_id, name)
);

-- 3. products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null check (char_length(name) between 1 and 120),
  description text check (description is null or char_length(description) <= 400),
  price numeric(12,2) not null check (price >= 0),
  image_url text check (image_url is null or char_length(image_url) <= 300),
  is_available boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. restaurant_tables
create table if not exists public.restaurant_tables (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  table_number text not null check (char_length(table_number) between 1 and 20),
  capacity integer not null check (capacity > 0 and capacity <= 30),
  status text not null default 'available'
    check (status in ('available', 'occupied', 'reserved')),
  unique (restaurant_id, table_number)
);

-- 5. orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  order_number text not null unique check (char_length(order_number) between 1 and 40),
  table_id uuid references public.restaurant_tables(id) on delete set null,
  order_type text not null check (order_type in ('dine_in', 'takeaway')),
  order_status text not null default 'pending'
    check (order_status in ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'paid', 'refunded')),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  discount numeric(12,2) not null default 0 check (discount >= 0),
  total numeric(12,2) not null check (total >= 0),
  notes text check (notes is null or char_length(notes) <= 300),
  idempotency_key text unique check (idempotency_key is null or char_length(idempotency_key) between 8 and 120),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  check (discount <= subtotal),
  check (total = subtotal - discount),
  check (order_type <> 'dine_in' or table_id is not null or order_status in ('completed', 'cancelled'))
);

-- 6. order_items (snapshot nama & harga produk saat transaksi)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  product_name text not null check (char_length(product_name) between 1 and 120),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0 and quantity <= 100),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  notes text check (notes is null or char_length(notes) <= 200),
  check (subtotal = unit_price * quantity)
);

-- 7. payments
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  payment_method text not null check (payment_method in ('cash', 'qris', 'card')),
  amount numeric(12,2) not null check (amount >= 0),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'paid', 'refunded')),
  paid_at timestamptz
);

-- 8. kitchen_tickets
create table if not exists public.kitchen_tickets (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  status text not null default 'new'
    check (status in ('new', 'preparing', 'ready', 'cancelled')),
  received_at timestamptz not null default now(),
  started_at timestamptz,
  ready_at timestamptz
);

-- 9. activity_logs
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  actor_role text not null check (actor_role in ('cashier', 'kitchen', 'owner', 'system')),
  action text not null check (char_length(action) between 1 and 80),
  entity_type text not null check (char_length(entity_type) between 1 and 50),
  entity_id uuid,
  description text not null check (char_length(description) between 1 and 400),
  created_at timestamptz not null default now()
);

-- 10. demo_state
create table if not exists public.demo_state (
  id uuid primary key default gen_random_uuid(),
  generation bigint not null default 1 check (generation >= 1),
  last_reset_at timestamptz not null default now(),
  next_reset_at timestamptz not null,
  is_resetting boolean not null default false
);

-- Indexes (sesuai ARCHITECTURE.md)
create index if not exists idx_orders_created_at on public.orders(created_at desc);
create index if not exists idx_orders_order_status on public.orders(order_status);
create index if not exists idx_order_items_order_id on public.order_items(order_id);
create index if not exists idx_kitchen_tickets_status on public.kitchen_tickets(status);
create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_payments_order_id on public.payments(order_id);
create index if not exists idx_activity_logs_created_at on public.activity_logs(created_at desc);

-- Trigger updated_at untuk products
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
  before update on public.products
  for each row
  execute function public.set_updated_at();

-- Row Level Security (RLS): aktif di semua tabel, anon hanya boleh SELECT
alter table public.restaurants enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.restaurant_tables enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.kitchen_tickets enable row level security;
alter table public.activity_logs enable row level security;
alter table public.demo_state enable row level security;

-- Policy SELECT saja untuk anon & authenticated
drop policy if exists "Allow public read restaurants" on public.restaurants;
create policy "Allow public read restaurants" on public.restaurants
  for select to anon, authenticated using (true);

drop policy if exists "Allow public read categories" on public.categories;
create policy "Allow public read categories" on public.categories
  for select to anon, authenticated using (true);

drop policy if exists "Allow public read products" on public.products;
create policy "Allow public read products" on public.products
  for select to anon, authenticated using (true);

drop policy if exists "Allow public read restaurant_tables" on public.restaurant_tables;
create policy "Allow public read restaurant_tables" on public.restaurant_tables
  for select to anon, authenticated using (true);

drop policy if exists "Allow public read orders" on public.orders;
create policy "Allow public read orders" on public.orders
  for select to anon, authenticated using (true);

drop policy if exists "Allow public read order_items" on public.order_items;
create policy "Allow public read order_items" on public.order_items
  for select to anon, authenticated using (true);

drop policy if exists "Allow public read payments" on public.payments;
create policy "Allow public read payments" on public.payments
  for select to anon, authenticated using (true);

drop policy if exists "Allow public read kitchen_tickets" on public.kitchen_tickets;
create policy "Allow public read kitchen_tickets" on public.kitchen_tickets
  for select to anon, authenticated using (true);

drop policy if exists "Allow public read activity_logs" on public.activity_logs;
create policy "Allow public read activity_logs" on public.activity_logs
  for select to anon, authenticated using (true);

drop policy if exists "Allow public read demo_state" on public.demo_state;
create policy "Allow public read demo_state" on public.demo_state
  for select to anon, authenticated using (true);

-- Realtime publication (idempotent)
do $$
declare
  tbl text;
  realtime_tables text[] := array[
    'orders',
    'kitchen_tickets',
    'products',
    'restaurant_tables',
    'payments',
    'activity_logs',
    'demo_state'
  ];
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach tbl in array realtime_tables loop
      if not exists (
        select 1
        from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = tbl
      ) then
        execute format('alter publication supabase_realtime add table public.%I', tbl);
      end if;
    end loop;
  end if;
end;
$$;
