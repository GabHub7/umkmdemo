-- ============================================================
-- PasariaID — Row Level Security
-- Reads in server components use the service-role client (bypasses RLS).
-- These policies protect the public anon/browser client.
-- ============================================================

-- maps the current Supabase auth uid -> internal users.id
create or replace function current_user_id()
returns uuid as $$
  select id from public.users where auth_id = auth.uid() limit 1;
$$ language sql stable security definer;

alter table roles enable row level security;
alter table users enable row level security;
alter table categories enable row level security;
alter table stores enable row level security;
alter table products enable row level security;
alter table cart_items enable row level security;
alter table addresses enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table reviews enable row level security;
alter table vouchers enable row level security;

-- ---------- public catalog reads ----------
create policy "roles readable" on roles for select using (true);
create policy "categories readable" on categories for select using (true);
create policy "vouchers readable" on vouchers for select using (active = true);
create policy "approved stores readable" on stores for select using (status = 'APPROVED');
create policy "approved products readable" on products for select using (status = 'APPROVED');
create policy "reviews readable" on reviews for select using (true);

-- ---------- own user row ----------
create policy "read own user" on users for select using (auth_id = auth.uid());

-- seller can read & manage own store
create policy "seller reads own store" on stores for select
  using (owner_id = current_user_id());
create policy "seller reads own products" on products for select
  using (store_id in (select id from stores where owner_id = current_user_id()));

-- ---------- owner-scoped data ----------
create policy "own cart" on cart_items for all
  using (user_id = current_user_id()) with check (user_id = current_user_id());
create policy "own addresses" on addresses for all
  using (user_id = current_user_id()) with check (user_id = current_user_id());
create policy "own orders" on orders for select
  using (user_id = current_user_id());
create policy "own order items" on order_items for select
  using (order_id in (select id from orders where user_id = current_user_id()));
