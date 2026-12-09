// Gestione degli utenti dall'app (1.16): elenco dal database (script 10) e operazioni
// tramite la funzione Supabase "gestisci-utenti", che tiene la chiave segreta lontana dal sito.
import { supabase } from './supabase.js';
import { spiegaErrore } from '../engine/utenti.js';

const ok = ({ data, error }) => { if (error) throw error; return data; };

/** Utenti del rapporto con nome, ultimo accesso e stato (solo titolare, script 10). */
export async function caricaUtenti(rapportoId) {
  return ok(await supabase.rpc('utenti_rapporto', { rid: rapportoId }));
}

export async function cambiaRuolo(rapportoId, userId, ruolo) {
  ok(await supabase.from('accessi').update({ ruolo }).eq('rapporto_id', rapportoId).eq('user_id', userId));
}

/** Chiama la funzione "gestisci-utenti" e restituisce la risposta, o lancia un errore leggibile. */
export async function gestisciUtente(corpo) {
  const { data, error } = await supabase.functions.invoke('gestisci-utenti', { body: corpo });
  if (!error) return data;
  let msg = error.message || 'errore';
  let stato = 0;
  try {
    stato = error.context?.status || 0;
    const j = await error.context.json();
    if (j?.errore) msg = j.errore;
  } catch { /* risposta senza JSON */ }
  throw new Error(spiegaErrore(msg, stato));
}
