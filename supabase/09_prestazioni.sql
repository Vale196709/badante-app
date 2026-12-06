-- Badante di Maria – orari di lavoro con "Inizio prestazione" / "Fine prestazione" (versione 1.14)
-- Da eseguire una volta nel SQL Editor di Supabase DOPO gli script da 01 a 08. Si può rieseguire.
--
-- Regole:
--   * la lavoratrice timbra inizio e fine con un pulsante: l'ora è quella del server, non del telefono
--     (senza rete vale l'ora del telefono, e il turno resta segnato "senza rete");
--   * la lavoratrice corregge gli orari di un mese fino al 2° giorno lavorativo del mese dopo
--     (lunedì–venerdì, escluse festività nazionali e santo patrono) e finché non ha firmato;
--   * titolare e gestore li correggono sempre; se correggono un mese già firmato, le firme si annullano;
--   * gli orari presi dal pulsante restano salvati anche dopo una correzione (inizio_timbrato, fine_timbrato);
--   * a mese finito lavoratrice e datore firmano il riepilogo col dito.

-- ---------- calendario ----------
create or replace function public.oggi_roma() returns date
language sql stable set search_path = '' as $$ select (now() at time zone 'Europe/Rome')::date $$;

-- domenica di Pasqua (algoritmo di Meeus/Jones/Butcher, come nell'app)
create or replace function public.pasqua(anno int) returns date
language plpgsql immutable set search_path = '' as $$
declare a int; b int; c int; d int; e int; f int; g int; h int; i int; k int; l int; m int; mese int; giorno int;
begin
  a := anno % 19; b := anno / 100; c := anno % 100; d := b / 4; e := b % 4; f := (b + 8) / 25;
  g := (b - f + 1) / 3; h := (19 * a + b - d - g + 15) % 30; i := c / 4; k := c % 4;
  l := (32 + 2 * e + 2 * i - h - k) % 7; m := (a + 11 * h + 22 * l) / 451;
  mese := (h + l - 7 * m + 114) / 31; giorno := ((h + l - 7 * m + 114) % 31) + 1;
  return make_date(anno, mese, giorno);
end $$;

-- n-esimo giorno lavorativo del mese: lun–ven, escluse festività nazionali e santo patrono ('MM-GG')
create or replace function public.giorno_lavorativo(anno int, mese int, n int, patrono text default null) returns date
language plpgsql immutable set search_path = '' as $$
declare g date := make_date(anno, mese, 1); trovati int := 0; md text;
begin
  while extract(month from g) = mese loop
    md := to_char(g, 'MM-DD');
    if extract(isodow from g) < 6
       and md not in ('01-01','01-06','04-25','05-01','06-02','08-15','11-01','12-08','12-25','12-26')
       and not (md = '10-04' and anno >= 2026)
       and g <> public.pasqua(anno) + 1
       and md is distinct from patrono then
      trovati := trovati + 1;
      if trovati = n then return g; end if;
    end if;
    g := g + 1;
  end loop;
  return null;
end $$;

-- ultimo giorno in cui la lavoratrice può correggere gli orari del mese di "giorno"
create or replace function public.scadenza_correzioni(rid uuid, giorno date) returns date
language sql stable security definer set search_path = '' as $$
  select public.giorno_lavorativo(
    extract(year from (date_trunc('month', giorno) + interval '1 month'))::int,
    extract(month from (date_trunc('month', giorno) + interval '1 month'))::int,
    2,
    (select nullif(r.dati ->> 'santoPatrono', '') from public.rapporti r where r.id = rid))
$$;

-- ---------- tabelle ----------
create table if not exists public.prestazioni (
  id              uuid primary key default gen_random_uuid(),
  rapporto_id     uuid not null references public.rapporti(id) on delete cascade,
  data            date not null,           -- giorno dell'inizio, in ora italiana (lo scrive il trigger)
  inizio          timestamptz not null,
  fine            timestamptz,             -- vuota finché la prestazione è in corso
  inizio_timbrato timestamptz,             -- orari presi dal pulsante: restano anche dopo una correzione
  fine_timbrato   timestamptz,
  senza_rete      boolean not null default false, -- timbrato senza rete: ora del telefono
  nota            text check (char_length(nota) <= 300),
  creato_da       text default (auth.jwt() ->> 'email'),
  modificato_da   text,
  updated_at      timestamptz not null default now(),
  constraint prestazioni_fine_dopo check (fine is null or fine > inizio),
  constraint prestazioni_max_24h check (fine is null or fine - inizio <= interval '24 hours')
);
create index if not exists prestazioni_rapporto_data on public.prestazioni (rapporto_id, data);
-- una sola prestazione in corso per rapporto
create unique index if not exists prestazioni_una_in_corso on public.prestazioni (rapporto_id) where fine is null;

create table if not exists public.prestazioni_firme (
  rapporto_id       uuid not null references public.rapporti(id) on delete cascade,
  anno              int not null,
  mese              int not null check (mese between 1 and 12),
  firma_lavoratrice text,
  lavoratrice_at    timestamptz,
  lavoratrice_email text,
  firma_datore      text,
  datore_at         timestamptz,
  datore_email      text,
  minuti_firmati    int,   -- minuti del mese al momento della firma
  primary key (rapporto_id, anno, mese)
);

alter table public.prestazioni enable row level security;
alter table public.prestazioni_firme enable row level security;

-- la lavoratrice corregge il mese di "giorno"? (entro la scadenza e prima della sua firma)
create or replace function public.lavoratrice_corregge(rid uuid, giorno date) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.oggi_roma() <= public.scadenza_correzioni(rid, giorno)
     and not exists (select 1 from public.prestazioni_firme f
                     where f.rapporto_id = rid and f.anno = extract(year from giorno) and f.mese = extract(month from giorno)
                       and f.lavoratrice_at is not null)
$$;

-- ---------- controlli e dati automatici ----------
create or replace function public.prestazioni_prima() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.data := (new.inizio at time zone 'Europe/Rome')::date;
  new.updated_at := now();
  new.modificato_da := auth.jwt() ->> 'email';
  -- gli orari del pulsante li scrive solo la funzione timbra()
  if coalesce(current_setting('badante.timbra', true), '') <> 'si' then
    if tg_op = 'INSERT' then
      new.inizio_timbrato := null; new.fine_timbrato := null; new.senza_rete := false;
      new.creato_da := auth.jwt() ->> 'email';
    else
      new.inizio_timbrato := old.inizio_timbrato; new.fine_timbrato := old.fine_timbrato; new.senza_rete := old.senza_rete;
      new.creato_da := old.creato_da; new.rapporto_id := old.rapporto_id;
    end if;
  end if;
  if new.inizio > now() + interval '5 minutes' or new.fine > now() + interval '5 minutes' then
    raise exception 'Orario nel futuro';
  end if;
  if exists (select 1 from public.prestazioni p
             where p.rapporto_id = new.rapporto_id and p.id <> new.id
               and p.inizio < coalesce(new.fine, now()) and coalesce(p.fine, now()) > new.inizio) then
    raise exception 'Orario sovrapposto a un''altra prestazione';
  end if;
  return new;
end $$;
drop trigger if exists prestazioni_prima on public.prestazioni;
create trigger prestazioni_prima before insert or update on public.prestazioni
  for each row execute function public.prestazioni_prima();

-- una modifica agli orari di un mese firmato annulla le firme (vanno ripetute)
create or replace function public.prestazioni_dopo() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r record;
begin
  for r in
    select distinct x.rapporto_id, x.data from (
      select old.rapporto_id, old.data where tg_op <> 'INSERT'
      union all select new.rapporto_id, new.data where tg_op <> 'DELETE') x
  loop
    delete from public.prestazioni_firme f
      where f.rapporto_id = r.rapporto_id and f.anno = extract(year from r.data) and f.mese = extract(month from r.data);
    if found and to_regclass('public.registro') is not null
       and exists (select 1 from public.rapporti where id = r.rapporto_id) then
      insert into public.registro (rapporto_id, chi, tabella, azione, oggetto, dettaglio)
      values (r.rapporto_id, coalesce(auth.jwt() ->> 'email', 'sistema'), 'prestazioni_firme', 'DELETE',
              to_char(r.data, 'YYYY-MM'), '{"motivo": "orari modificati"}');
    end if;
  end loop;
  if to_regclass('public.registro') is not null then
    insert into public.registro (rapporto_id, chi, tabella, azione, oggetto, dettaglio)
    select coalesce(new.rapporto_id, old.rapporto_id), coalesce(auth.jwt() ->> 'email', 'sistema'), 'prestazioni', tg_op,
           to_char(coalesce(new.data, old.data), 'YYYY-MM-DD'),
           jsonb_strip_nulls(jsonb_build_object(
             'inizio', to_char(coalesce(new.inizio, old.inizio) at time zone 'Europe/Rome', 'HH24:MI'),
             'fine', to_char(coalesce(new.fine, old.fine) at time zone 'Europe/Rome', 'HH24:MI')))
    where exists (select 1 from public.rapporti where id = coalesce(new.rapporto_id, old.rapporto_id));
  end if;
  return null;
end $$;
drop trigger if exists prestazioni_dopo on public.prestazioni;
create trigger prestazioni_dopo after insert or update or delete on public.prestazioni
  for each row execute function public.prestazioni_dopo();

-- ---------- regole di accesso ----------
drop policy if exists "leggi prestazioni" on public.prestazioni;
drop policy if exists "aggiungi prestazioni" on public.prestazioni;
drop policy if exists "correggi prestazioni" on public.prestazioni;
drop policy if exists "togli prestazioni" on public.prestazioni;

create policy "leggi prestazioni" on public.prestazioni for select to authenticated
  using (public.ruolo_su(rapporto_id) is not null);

create policy "aggiungi prestazioni" on public.prestazioni for insert to authenticated
  with check (
    public.ruolo_su(rapporto_id) in ('titolare','gestore')
    or (public.ruolo_su(rapporto_id) = 'lavoratrice' and public.lavoratrice_corregge(rapporto_id, data))
  );

create policy "correggi prestazioni" on public.prestazioni for update to authenticated
  using (
    public.ruolo_su(rapporto_id) in ('titolare','gestore')
    or (public.ruolo_su(rapporto_id) = 'lavoratrice' and public.lavoratrice_corregge(rapporto_id, data))
  )
  with check (
    public.ruolo_su(rapporto_id) in ('titolare','gestore')
    or (public.ruolo_su(rapporto_id) = 'lavoratrice' and public.lavoratrice_corregge(rapporto_id, data))
  );

create policy "togli prestazioni" on public.prestazioni for delete to authenticated
  using (
    public.ruolo_su(rapporto_id) in ('titolare','gestore')
    or (public.ruolo_su(rapporto_id) = 'lavoratrice' and public.lavoratrice_corregge(rapporto_id, data))
  );

drop policy if exists "leggi firme orari" on public.prestazioni_firme;
drop policy if exists "annulla firme orari" on public.prestazioni_firme;
create policy "leggi firme orari" on public.prestazioni_firme for select to authenticated
  using (public.ruolo_su(rapporto_id) is not null);
create policy "annulla firme orari" on public.prestazioni_firme for delete to authenticated
  using (public.ruolo_su(rapporto_id) in ('titolare','gestore'));
-- le firme si scrivono solo con firma_prestazioni()

-- ---------- pulsante Inizio / Fine prestazione ----------
-- azione: 'inizio' o 'fine'. quando: ora del telefono, solo per i clic fatti senza rete (al massimo 3 giorni prima).
create or replace function public.timbra(rid uuid, azione text, quando timestamptz default null) returns public.prestazioni
language plpgsql security definer set search_path = '' as $$
declare t timestamptz := now(); riga public.prestazioni; ruolo text := public.ruolo_su(rid);
begin
  if ruolo is null or ruolo not in ('lavoratrice','titolare','gestore') then raise exception 'Non autorizzato'; end if;
  if quando is not null then
    if quando > now() + interval '5 minutes' or quando < now() - interval '3 days' then raise exception 'Orario non valido'; end if;
    t := least(quando, now());
  end if;
  perform set_config('badante.timbra', 'si', true);
  select * into riga from public.prestazioni where rapporto_id = rid and fine is null;
  if azione = 'inizio' then
    if found then raise exception 'C''è già una prestazione in corso'; end if;
    insert into public.prestazioni (rapporto_id, inizio, inizio_timbrato, senza_rete)
      values (rid, t, t, quando is not null) returning * into riga;
  elsif azione = 'fine' then
    if not found then raise exception 'Nessuna prestazione in corso'; end if;
    if t <= riga.inizio then raise exception 'La fine deve essere dopo l''inizio'; end if;
    if t - riga.inizio > interval '24 hours' then
      raise exception 'Prestazione iniziata da più di 24 ore: correggi l''orario a mano';
    end if;
    update public.prestazioni set fine = t, fine_timbrato = t, senza_rete = senza_rete or quando is not null
      where id = riga.id returning * into riga;
  else
    raise exception 'Azione non valida';
  end if;
  perform set_config('badante.timbra', '', true);
  return riga;
end $$;
revoke all on function public.timbra(uuid, text, timestamptz) from public, anon;
grant execute on function public.timbra(uuid, text, timestamptz) to authenticated;

-- ---------- firma del riepilogo mensile ----------
-- La lavoratrice firma come lavoratrice, titolare e gestore come datore. Solo a mese finito e senza prestazioni in corso.
create or replace function public.firma_prestazioni(rid uuid, a int, m int, firma text) returns public.prestazioni_firme
language plpgsql security definer set search_path = '' as $$
declare ruolo text := public.ruolo_su(rid); riga public.prestazioni_firme; minuti int; adesso timestamptz := now();
begin
  if ruolo is null or ruolo not in ('lavoratrice','titolare','gestore') then raise exception 'Non autorizzato'; end if;
  if firma is null or length(firma) > 200000 or firma not like 'data:image/png;base64,%' then raise exception 'Firma non valida'; end if;
  if public.oggi_roma() <= (make_date(a, m, 1) + interval '1 month' - interval '1 day')::date then
    raise exception 'Il mese non è ancora finito';
  end if;
  if exists (select 1 from public.prestazioni p where p.rapporto_id = rid and p.fine is null
             and p.data <= (make_date(a, m, 1) + interval '1 month' - interval '1 day')::date) then
    raise exception 'C''è una prestazione ancora in corso: chiudila prima di firmare';
  end if;
  select coalesce(sum(floor(extract(epoch from p.fine) / 60) - floor(extract(epoch from p.inizio) / 60)), 0)::int into minuti
    from public.prestazioni p
    where p.rapporto_id = rid and p.fine is not null and extract(year from p.data) = a and extract(month from p.data) = m;
  insert into public.prestazioni_firme (rapporto_id, anno, mese, minuti_firmati) values (rid, a, m, minuti)
    on conflict (rapporto_id, anno, mese) do nothing;
  if ruolo = 'lavoratrice' then
    update public.prestazioni_firme set firma_lavoratrice = firma, lavoratrice_at = adesso, lavoratrice_email = auth.jwt() ->> 'email', minuti_firmati = minuti
      where rapporto_id = rid and anno = a and mese = m returning * into riga;
  else
    update public.prestazioni_firme set firma_datore = firma, datore_at = adesso, datore_email = auth.jwt() ->> 'email', minuti_firmati = minuti
      where rapporto_id = rid and anno = a and mese = m returning * into riga;
  end if;
  if to_regclass('public.registro') is not null then
    insert into public.registro (rapporto_id, chi, tabella, azione, oggetto, dettaglio)
    values (rid, auth.jwt() ->> 'email', 'prestazioni_firme', 'INSERT', a || '-' || lpad(m::text, 2, '0'),
            jsonb_build_object('firma', case when ruolo = 'lavoratrice' then 'lavoratrice' else 'datore' end, 'ore', round(minuti / 60.0, 2)));
  end if;
  return riga;
end $$;
revoke all on function public.firma_prestazioni(uuid, int, int, text) from public, anon;
grant execute on function public.firma_prestazioni(uuid, int, int, text) to authenticated;
