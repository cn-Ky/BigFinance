create table folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  parent_id uuid references folders on delete cascade,
  ad text not null,
  unique (id, user_id)
);
create function fis_dengeli(l jsonb) returns boolean language sql immutable as $$
  select count(*) > 1
    and sum((x->>'borc')::bigint) = sum((x->>'alacak')::bigint)
    and bool_and((x->>'borc')::bigint >= 0 and (x->>'alacak')::bigint >= 0)
  from jsonb_array_elements(l) x
$$;
create table entries (
  id uuid primary key default gen_random_uuid(),
  no bigint generated always as identity,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  folder_id uuid,
  tarih date not null,
  aciklama text not null,
  lines jsonb not null check (fis_dengeli(lines)),
  foreign key (folder_id, user_id) references folders (id, user_id)
);
alter table folders enable row level security;
alter table entries enable row level security;
create policy own_folders on folders for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy read_entries on entries for select using (user_id = auth.uid());
create policy add_entries on entries for insert with check (user_id = auth.uid());
