-- Badante di Maria – notifiche immediate (versione 1.17)
-- Da eseguire una volta nel SQL Editor di Supabase DOPO gli script 01–10. Si può rieseguire.
--
-- Quando succede qualcosa, il database chiama la funzione Supabase "notifica-evento"
-- (supabase/functions/notifica-evento/index.ts), che manda subito la notifica sui telefoni iscritti:
--   al titolare e al gestore: nuova richiesta di ferie/permesso, ricevuta dello stipendio firmata, orari del mese firmati;
--   alla lavoratrice: cedolino confermato, risposta a una richiesta.
-- Gratuito: usa l'estensione pg_net di Supabase e le stesse chiavi delle notifiche dei promemoria.
--
-- Dopo lo script, una volta (sostituendo i due valori):
--   select public.imposta_notifiche_immediate('https://<progetto>.supabase.co/functions/v1/notifica-evento', '<segreto>');
-- dove <segreto> è lo stesso valore del segreto NOTIFICHE_SEGRETO della funzione.

create extension if not exists pg_net with schema extensions;

-- 1. Indirizzo della funzione e segreto condiviso: leggibili solo dal SQL Editor (nessuna policy).
create table if not exists public.notifiche_impostazioni (
  id      int primary key default 1 check (id = 1),
  url     text not null,
  segreto text not null
);
alter table public.notifiche_impostazioni enable row level security;

create or replace function public.imposta_notifiche_immediate(p_url text, p_segreto text) returns text
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.notifiche_impostazioni (id, url, segreto) values (1, p_url, p_segreto)
  on conflict (id) do update set url = excluded.url, segreto = excluded.segreto;
  return 'Notifiche immediate attive';
end $$;
revoke all on function public.imposta_notifiche_immediate(text, text) from public, anon, authenticated;

-- Lingua del telefono iscritto: le notifiche alla lavoratrice arrivano nella sua lingua.
alter table public.notifiche_dispositivi add column if not exists lingua text;
-- Ruolo di chi ha iscritto il telefono, scritto dal database: i promemoria giornalieri saltano quelli della lavoratrice.
alter table public.notifiche_dispositivi add column if not exists ruolo text;
create or replace function public.ruolo_dispositivo() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.ruolo := public.ruolo_su(new.rapporto_id);
  return new;
end $$;
drop trigger if exists ruolo_dispositivo on public.notifiche_dispositivi;
create trigger ruolo_dispositivo before insert on public.notifiche_dispositivi
  for each row execute function public.ruolo_dispositivo();

-- 2. La lavoratrice può iscrivere il suo telefono (riceve solo cedolini confermati e risposte alle richieste:
--    i promemoria giornalieri con costi e scadenze non le arrivano, li filtra scripts/promemoria.mjs).
drop policy if exists "iscrivi dispositivo" on public.notifiche_dispositivi;
create policy "iscrivi dispositivo" on public.notifiche_dispositivi for insert to authenticated
  with check (user_id = auth.uid() and public.ruolo_su(rapporto_id) in ('titolare','gestore','lettore','familiare','lavoratrice'));

-- 3. Trigger: decide se l'evento interessa e chiama la funzione. Non blocca mai la modifica.
create or replace function public.notifica_evento() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  imp record;
  ev text;
  rid uuid := (to_jsonb(new) ->> 'rapporto_id')::uuid;
  dett jsonb := '{}'::jsonb;
begin
  if tg_table_name = 'richieste' then
    if tg_op = 'INSERT' then ev := 'richiesta';
    elsif old.stato = 'in attesa' and new.stato in ('approvata','rifiutata') then ev := 'risposta';
    end if;
    dett := jsonb_build_object('id', new.id);
  elsif tg_table_name = 'cedolini' then
    if old.ricevuta_at is null and new.ricevuta_at is not null then ev := 'ricevuta';
    elsif old.stato = 'bozza' and new.stato = 'confermato' then ev := 'cedolino';
    end if;
    dett := jsonb_build_object('anno', new.anno, 'mese', new.mese);
  elsif tg_table_name = 'prestazioni_firme' then
    if new.lavoratrice_at is not null and (tg_op = 'INSERT' or old.lavoratrice_at is null) then ev := 'orari';
    end if;
    dett := jsonb_build_object('anno', new.anno, 'mese', new.mese);
  end if;
  if ev is null then return null; end if;

  select url, segreto into imp from public.notifiche_impostazioni where id = 1;
  if imp.url is null then return null; end if; -- notifiche immediate non ancora configurate

  begin
    perform net.http_post(
      url := imp.url,
      body := jsonb_build_object('evento', ev, 'rapporto_id', rid, 'chi', auth.uid()) || dett,
      headers := jsonb_build_object('Content-Type', 'application/json', 'x-badante-segreto', imp.segreto),
      timeout_milliseconds := 5000
    );
  exception when others then
    raise warning 'notifica non inviata: %', sqlerrm; -- la modifica resta valida
  end;
  return null;
end $$;

drop trigger if exists notifica_richieste on public.richieste;
create trigger notifica_richieste after insert or update on public.richieste
  for each row execute function public.notifica_evento();
drop trigger if exists notifica_cedolini on public.cedolini;
create trigger notifica_cedolini after update on public.cedolini
  for each row execute function public.notifica_evento();
do $$ begin
  if to_regclass('public.prestazioni_firme') is not null then
    execute 'drop trigger if exists notifica_firme_orari on public.prestazioni_firme';
    execute 'create trigger notifica_firme_orari after insert or update on public.prestazioni_firme for each row execute function public.notifica_evento()';
  end if;
end $$;
