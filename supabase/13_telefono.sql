-- 1.21.0: il cellulare della lavoratrice è oscurato anche per il ruolo Familiare.
-- Si può rieseguire. Da eseguire una volta nel SQL Editor di Supabase.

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
