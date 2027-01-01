-- Peut être exécuté plusieurs fois sans problème
alter table products add column if not exists image_back text;
alter table orders add column if not exists status text not null default 'Nouvelle'
  check (status in ('Nouvelle','Confirmée','Envoyée','Livrée','Annulée'));
create table if not exists settings(id int primary key check(id=1), whatsapp text, tiktok text, instagram text);
insert into settings(id) values(1) on conflict do nothing;
alter table settings enable row level security;
grant select on settings to anon, authenticated;
grant update on settings to authenticated;
drop policy if exists s_read on settings;
drop policy if exists s_edit on settings;
create policy s_read on settings for select using (true);
create policy s_edit on settings for update to authenticated using (is_admin()) with check (is_admin());
drop policy if exists c on orders;
create policy c on orders for insert with check (status = 'Nouvelle');
