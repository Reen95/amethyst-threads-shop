-- 1) Bucket for customer inspiration uploads
insert into storage.buckets (id, name, public)
values ('custom_uploads', 'custom_uploads', true)
on conflict (id) do update set public = excluded.public;

-- Storage policies (public read, public insert; admin can delete)
-- NOTE: policies live on storage.objects

drop policy if exists "Public can read custom uploads" on storage.objects;
create policy "Public can read custom uploads"
on storage.objects
for select
using (bucket_id = 'custom_uploads');

drop policy if exists "Anyone can upload custom uploads" on storage.objects;
create policy "Anyone can upload custom uploads"
on storage.objects
for insert
with check (bucket_id = 'custom_uploads');

drop policy if exists "Admins can delete custom uploads" on storage.objects;
create policy "Admins can delete custom uploads"
on storage.objects
for delete
using (bucket_id = 'custom_uploads' and public.is_admin(auth.uid()));

-- 2) Table to register what was uploaded (so you can see it in admin)
create table if not exists public.custom_uploads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  customer_name text null,
  customer_phone text null,
  note text null,
  image_urls text[] not null default '{}'::text[],
  status text not null default 'new'
);

alter table public.custom_uploads enable row level security;

drop policy if exists "Admins can view custom uploads" on public.custom_uploads;
create policy "Admins can view custom uploads"
on public.custom_uploads
for select
using (public.is_admin(auth.uid()));

drop policy if exists "Anyone can create custom uploads" on public.custom_uploads;
create policy "Anyone can create custom uploads"
on public.custom_uploads
for insert
with check (true);

drop policy if exists "Admins can update custom uploads" on public.custom_uploads;
create policy "Admins can update custom uploads"
on public.custom_uploads
for update
using (public.is_admin(auth.uid()));

-- 3) Fix orders INSERT RLS + ensure order_number generation works
alter table public.orders enable row level security;

drop policy if exists "Anyone can create orders" on public.orders;
create policy "Anyone can create orders"
on public.orders
for insert
with check (true);

-- Ensure an order_number always exists even if triggers aren't firing
alter table public.orders alter column order_number set default 'TEMP';

-- Triggers for order_number + updated_at
-- (safe to re-run)
drop trigger if exists generate_order_number_trigger on public.orders;
create trigger generate_order_number_trigger
before insert on public.orders
for each row
execute function public.generate_order_number();

drop trigger if exists update_orders_updated_at_trigger on public.orders;
create trigger update_orders_updated_at_trigger
before update on public.orders
for each row
execute function public.update_orders_updated_at();
