-- 1.22.0: firma dell'utente (immagine PNG trasparente) da aggiungere alla lettera di assunzione.
-- Ogni account legge e modifica solo la propria: la lavoratrice, i familiari e gli altri ruoli non la vedono.
-- Si può rieseguire. Da eseguire una volta nel SQL Editor di Supabase.

create table if not exists public.firme_utente (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  immagine text not null check (immagine like 'data:image/png;base64,%' and length(immagine) < 400000),
  updated_at timestamptz not null default now()
);

alter table public.firme_utente enable row level security;

drop policy if exists "firma: la propria" on public.firme_utente;
create policy "firma: la propria" on public.firme_utente for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

grant select, insert, update, delete on public.firme_utente to authenticated;
