create table gorevler (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  baslik text not null,
  tarih date not null,
  tamam boolean not null default false
);
alter table gorevler enable row level security;
create policy own_gorev on gorevler for all using (user_id = auth.uid()) with check (user_id = auth.uid());
notify pgrst, 'reload schema';
