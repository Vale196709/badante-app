-- Badante di Maria – gestione degli utenti dall'app (versione 1.16)
-- Da eseguire una volta nel SQL Editor di Supabase DOPO gli script 01–09. Si può rieseguire.
--
-- Serve alla pagina Impostazioni → Accessi, che ora (come in Lemmi) permette al titolare di:
-- creare un utente, cambiargli il ruolo, reimpostare la password, disattivarlo, riattivarlo, eliminarlo.
-- Le operazioni sull'utente di accesso le fa la funzione Supabase "gestisci-utenti"
-- (supabase/functions/gestisci-utenti/index.ts), che tiene la chiave segreta su Supabase.

-- 1. Eliminare un gestore non deve cancellare i cedolini che ha scritto:
--    prima il legame era "on delete cascade", ora l'autore resta vuoto.
alter table public.cedolini drop constraint if exists cedolini_user_id_fkey;
alter table public.cedolini add constraint cedolini_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete set null;

-- 2. Il titolare può cambiare il ruolo di chi ha accesso (il registro lo annota da solo).
drop policy if exists "modifica accessi" on public.accessi;
create policy "modifica accessi" on public.accessi for update to authenticated
  using (public.ruolo_su(rapporto_id) = 'titolare')
  with check (public.ruolo_su(rapporto_id) = 'titolare');

-- 3. Elenco degli utenti del rapporto con nome, ultimo accesso, stato e password ancora temporanea (solo per il titolare).
drop function if exists public.utenti_rapporto(uuid);
create function public.utenti_rapporto(rid uuid)
returns table (user_id uuid, email text, ruolo text, nome text, created_at timestamptz, ultimo_accesso timestamptz, disattivato boolean, password_temporanea boolean)
language plpgsql stable security definer set search_path = '' as $$
begin
  if public.ruolo_su(rid) is distinct from 'titolare' then
    raise exception 'Solo il titolare vede gli utenti del rapporto';
  end if;
  return query
    select a.user_id, a.email, a.ruolo,
           nullif(u.raw_user_meta_data ->> 'nome', ''),
           a.created_at, u.last_sign_in_at,
           coalesce(u.banned_until > now(), false),
           coalesce((u.raw_user_meta_data ->> 'cambia_password')::boolean, false)
    from public.accessi a
    join auth.users u on u.id = a.user_id
    where a.rapporto_id = rid
    order by a.created_at;
end $$;

-- 4. Segnale per la funzione "gestisci-utenti": questo script è stato eseguito.
create or replace function public.utenti_pronto() returns boolean
language sql immutable as $$ select true $$;

revoke all on function public.utenti_rapporto(uuid) from public, anon;
grant execute on function public.utenti_rapporto(uuid) to authenticated;
grant execute on function public.utenti_pronto() to authenticated, service_role;

-- 5. Il registro accetta anche le operazioni sugli utenti (password, disattivazione):
--    le scrive la funzione "gestisci-utenti" con tabella = 'utenti'. Nessun cambio di struttura.
