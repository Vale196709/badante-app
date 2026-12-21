-- App Badante – ruolo "Familiare" (dalla 1.11)
-- Da eseguire una volta nel SQL Editor di Supabase DOPO gli script da 01 a 07. Si può rieseguire.
--
-- Il familiare vede costi, cedolini, presenze e scadenze, ma non modifica nulla e non vede i dati
-- personali: codici fiscali, indirizzi, luogo e data di nascita, IBAN, codice rapporto INPS e
-- scadenza del documento di soggiorno. Non legge la tabella rapporti: riceve una copia dei dati con
-- quei campi oscurati dalla funzione rapporti_familiare(). Niente documenti, file, registro e accessi.
-- Può iscrivere i suoi dispositivi alle notifiche dei promemoria.

-- ---------- il nuovo ruolo negli accessi e negli inviti ----------
do $$
declare c record;
begin
  for c in
    select con.conrelid::regclass as tabella, con.conname
    from pg_constraint con
    where con.contype = 'c'
      and con.conrelid in ('public.accessi'::regclass, 'public.inviti'::regclass)
      and pg_get_constraintdef(con.oid) like '%ruolo%'
  loop
    execute format('alter table %s drop constraint %I', c.tabella, c.conname);
  end loop;
end $$;
alter table public.accessi add constraint accessi_ruolo_check check (ruolo in ('gestore','lettore','lavoratrice','familiare'));
alter table public.inviti  add constraint inviti_ruolo_check  check (ruolo in ('gestore','lettore','lavoratrice','familiare'));

-- ---------- rapporti: il familiare non li legge direttamente ----------
drop policy if exists "leggi rapporti" on public.rapporti;
create policy "leggi rapporti" on public.rapporti for select to authenticated
  using (coalesce(public.ruolo_su(id), 'familiare') <> 'familiare');

-- Sostituisce un valore non vuoto con "•••" (i campi vuoti restano vuoti, così l'app sa che mancano).
create or replace function public.oscura(v jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select case when v is null or v = 'null'::jsonb or v = '""'::jsonb then v else to_jsonb('•••'::text) end
$$;

-- Dati del rapporto senza i dati personali.
create or replace function public.dati_oscurati(d jsonb) returns jsonb
language plpgsql immutable set search_path = '' as $$
declare
  campo text;
  p text[];
begin
  if d is null then return d; end if;
  foreach campo in array array[
    'datore.cf', 'datore.indirizzo', 'datore.via', 'datore.cap',
    'lavoratrice.cf', 'lavoratrice.nascita', 'lavoratrice.indirizzo', 'lavoratrice.via', 'lavoratrice.cap', 'lavoratrice.telefono',
    'pagamento.iban', 'pagamento.intestatario', 'codiceRapportoInps'
  ] loop
    p := string_to_array(campo, '.');
    if d #> p is not null then
      d := jsonb_set(d, p, public.oscura(d #> p), false);
    end if;
  end loop;
  -- la scadenza del documento di soggiorno non va mostrata nemmeno come data
  d := d - 'scadenzaDocumento';
  return d;
end $$;

-- Rapporti a cui l'utente accede come familiare, con i dati oscurati.
create or replace function public.rapporti_familiare()
returns table (id uuid, user_id uuid, dati jsonb, contatori jsonb, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id, r.user_id, public.dati_oscurati(r.dati), r.contatori, r.updated_at
  from public.rapporti r
  join public.accessi a on a.rapporto_id = r.id and a.user_id = auth.uid() and a.ruolo = 'familiare'
  order by r.created_at
$$;
revoke all on function public.rapporti_familiare() from public, anon;
grant execute on function public.rapporti_familiare() to authenticated;

-- ---------- lettura per il familiare ----------
drop policy if exists "leggi cedolini" on public.cedolini;
create policy "leggi cedolini" on public.cedolini for select to authenticated
  using (
    public.ruolo_su(rapporto_id) in ('titolare','gestore','lettore','familiare')
    or (public.ruolo_su(rapporto_id) = 'lavoratrice' and stato <> 'bozza')
  );

drop policy if exists "leggi scadenze" on public.scadenze_fatte;
create policy "leggi scadenze" on public.scadenze_fatte for select to authenticated
  using (public.ruolo_su(rapporto_id) in ('titolare','gestore','lettore','familiare'));

drop policy if exists "leggi versamenti" on public.versamenti;
create policy "leggi versamenti" on public.versamenti for select to authenticated
  using (public.ruolo_su(rapporto_id) in ('titolare','gestore','lettore','familiare'));

drop policy if exists "leggi richieste" on public.richieste;
create policy "leggi richieste" on public.richieste for select to authenticated
  using (
    public.ruolo_su(rapporto_id) in ('titolare','gestore','lettore','familiare')
    or (public.ruolo_su(rapporto_id) = 'lavoratrice' and richiesta_da = auth.jwt() ->> 'email')
  );

-- ---------- notifiche dei promemoria anche sui dispositivi del familiare ----------
drop policy if exists "iscrivi dispositivo" on public.notifiche_dispositivi;
create policy "iscrivi dispositivo" on public.notifiche_dispositivi for insert to authenticated
  with check (user_id = auth.uid() and public.ruolo_su(rapporto_id) in ('titolare','gestore','lettore','familiare'));
