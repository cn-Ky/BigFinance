create table cariler (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  unvan text not null, vergi_no text, telefon text,
  unique (id, user_id)
);
create table faturalar (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  cari_id uuid not null,
  tur text not null check (tur in ('satis','alis')),
  tarih date not null, vade date not null,
  matrah bigint not null check (matrah > 0),
  kdv_oran int not null check (kdv_oran between 0 and 100),
  toplam bigint generated always as (matrah + round(matrah * kdv_oran / 100.0)::bigint) stored,
  odendi boolean not null default false,
  foreign key (cari_id, user_id) references cariler (id, user_id)
);
alter table cariler enable row level security;
alter table faturalar enable row level security;
create policy own_cari on cariler for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy read_fatura on faturalar for select using (user_id = auth.uid());
create policy add_fatura on faturalar for insert with check (user_id = auth.uid() and not odendi);
create policy pay_fatura on faturalar for update using (user_id = auth.uid() and not odendi) with check (user_id = auth.uid());
revoke update on faturalar from anon, authenticated;
grant update (odendi) on faturalar to authenticated;

create function satir(h text, b bigint, a bigint) returns jsonb language sql immutable as
$$ select jsonb_build_object('hesap', h, 'borc', b, 'alacak', a) $$;

create function fatura_fisi() returns trigger language plpgsql as $$
declare t bigint; k bigint; l jsonb; ad text;
begin
  select toplam into t from faturalar where id = new.id;
  k := t - new.matrah;
  select unvan into ad from cariler where id = new.cari_id;
  if tg_op = 'INSERT' then
    l := case new.tur
      when 'satis' then jsonb_build_array(satir('120', t, 0), satir('600', 0, new.matrah))
      else jsonb_build_array(satir('153', new.matrah, 0), satir('320', 0, t)) end;
    if k > 0 then
      l := l || case new.tur when 'satis' then satir('391', 0, k) else satir('191', k, 0) end;
    end if;
    insert into entries (tarih, aciklama, lines) values (new.tarih, 'Fatura: ' || ad, l);
  elsif new.odendi and not old.odendi then
    l := case new.tur
      when 'satis' then jsonb_build_array(satir('102', t, 0), satir('120', 0, t))
      else jsonb_build_array(satir('320', t, 0), satir('102', 0, t)) end;
    insert into entries (tarih, aciklama, lines) values (current_date, 'Fatura kapama: ' || ad, l);
  end if;
  return new;
end $$;
create trigger fatura_fisi after insert or update on faturalar for each row execute function fatura_fisi();
