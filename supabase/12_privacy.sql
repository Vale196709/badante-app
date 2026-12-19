-- Badante di Maria – informativa privacy firmata nell'app (versione 1.20)
-- Da eseguire una volta nel SQL Editor di Supabase DOPO gli script 01–11. Si può rieseguire.
--
-- Regole:
--   * con la firma si salva anche il testo firmato (italiano e traduzione): non cambia più,
--     nemmeno se in seguito cambiano i dati del rapporto o l'informativa;
--   * la lavoratrice firma dal suo accesso, oppure in presenza sul telefono del titolare o del gestore:
--     resta scritto da quale accesso è arrivata la firma e in che modo;
--   * firma prima la lavoratrice, poi il datore sullo stesso testo;
--   * ogni firma si mette una volta sola; solo il titolare può annullarle, e resta nel registro;
--   * il ruolo Familiare non vede nulla.

create table if not exists public.privacy_firme (
  rapporto_id       uuid not null references public.rapporti(id) on delete cascade,
  versione          text not null check (versione ~ '^[0-9]{4}-[0-9]{2}[a-z]?$'),
  testo             jsonb not null,        -- { lingua, it, trad }: quello che è stato firmato
  firma_lavoratrice text not null,
  lavoratrice_at    timestamptz not null,
  lavoratrice_email text,                  -- accesso da cui è arrivata la firma
  in_presenza       boolean not null default false, -- firmata sul telefono del titolare o del gestore
  firma_datore      text,
  datore_at         timestamptz,
  datore_email      text,
  created_at        timestamptz not null default now(),
  primary key (rapporto_id, versione)
);
alter table public.privacy_firme enable row level security;

drop policy if exists "leggi privacy" on public.privacy_firme;
drop policy if exists "annulla privacy" on public.privacy_firme;
create policy "leggi privacy" on public.privacy_firme for select to authenticated
  using (public.ruolo_su(rapporto_id) in ('titolare','gestore','lettore','lavoratrice'));
create policy "annulla privacy" on public.privacy_firme for delete to authenticated
  using (public.ruolo_su(rapporto_id) = 'titolare');
-- le firme si scrivono solo con firma_privacy()

-- parte: 'lavoratrice' o 'datore'. La lavoratrice firma solo per sé.
create or replace function public.firma_privacy(rid uuid, ver text, doc jsonb, parte text, firma text) returns public.privacy_firme
language plpgsql security definer set search_path = '' as $$
declare ruolo text := public.ruolo_su(rid); riga public.privacy_firme; email text := auth.jwt() ->> 'email';
begin
  if ruolo is null or ruolo not in ('lavoratrice','titolare','gestore') then raise exception 'Non autorizzato'; end if;
  if parte is null or parte not in ('lavoratrice','datore') then raise exception 'Firma non valida'; end if;
  if ruolo = 'lavoratrice' and parte <> 'lavoratrice' then raise exception 'Non autorizzato'; end if;
  if firma is null or length(firma) > 200000 or firma !~ '^data:image/png;base64,[A-Za-z0-9+/]+=*$' then raise exception 'Firma non valida'; end if;
  if parte = 'lavoratrice' and (doc is null or jsonb_typeof(doc -> 'it') is distinct from 'object' or length(doc::text) > 60000) then raise exception 'Testo non valido'; end if;

  if parte = 'lavoratrice' then
    -- firma per prima la lavoratrice: il testo che ha letto, con la traduzione, resta fissato
    insert into public.privacy_firme (rapporto_id, versione, testo, firma_lavoratrice, lavoratrice_at, lavoratrice_email, in_presenza)
      values (rid, ver, doc, firma, now(), email, ruolo <> 'lavoratrice')
      on conflict (rapporto_id, versione) do nothing returning * into riga;
    if not found then raise exception 'L''informativa è già stata firmata'; end if;
  else
    update public.privacy_firme p set firma_datore = firma, datore_at = now(), datore_email = email
      where p.rapporto_id = rid and p.versione = ver and p.datore_at is null returning * into riga;
    if not found then raise exception 'Prima firma la lavoratrice (oppure il datore ha già firmato)'; end if;
  end if;

  if to_regclass('public.registro') is not null then
    insert into public.registro (rapporto_id, chi, tabella, azione, oggetto, dettaglio)
    values (rid, email, 'privacy_firme', 'INSERT', ver,
            jsonb_build_object('firma', parte, 'in_presenza', parte = 'lavoratrice' and ruolo <> 'lavoratrice'));
  end if;
  return riga;
end $$;
revoke all on function public.firma_privacy(uuid, text, jsonb, text, text) from public, anon;
grant execute on function public.firma_privacy(uuid, text, jsonb, text, text) to authenticated;

-- l'annullamento delle firme resta nel registro
create or replace function public.privacy_annullata() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if to_regclass('public.registro') is not null and exists (select 1 from public.rapporti where id = old.rapporto_id) then
    insert into public.registro (rapporto_id, chi, tabella, azione, oggetto)
    values (old.rapporto_id, coalesce(auth.jwt() ->> 'email', 'sistema'), 'privacy_firme', 'DELETE', old.versione);
  end if;
  return null;
end $$;
drop trigger if exists privacy_annullata on public.privacy_firme;
create trigger privacy_annullata after delete on public.privacy_firme
  for each row execute function public.privacy_annullata();
