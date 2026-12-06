// Clic su Inizio / Fine prestazione fatti senza rete: restano sul telefono con l'ora del telefono
// e partono, nell'ordine, appena torna la connessione (il database li segna "senza rete").
import { timbra } from './dati.js';

const chiave = (id) => `badante-timbri-coda-${id}`;

export function leggiTimbri(rapportoId) {
  try { return JSON.parse(localStorage.getItem(chiave(rapportoId)) || '[]'); } catch { return []; }
}
function scrivi(rapportoId, righe) {
  try {
    if (righe.length) localStorage.setItem(chiave(rapportoId), JSON.stringify(righe));
    else localStorage.removeItem(chiave(rapportoId));
    return true;
  } catch { return false; }
}

/** Aggiunge un clic alla coda: { azione: 'inizio' | 'fine', quando: ISO }. */
export function mettiTimbroInCoda(rapportoId, azione, quando) {
  return scrivi(rapportoId, [...leggiTimbri(rapportoId), { azione, quando }]);
}

/**
 * Invia la coda nell'ordine. Un clic rifiutato dal server (es. due "inizio" di fila) si scarta.
 * Restituisce { inviati, scartati }.
 */
export async function svuotaTimbri(rapportoId, erroreDiRete) {
  let righe = leggiTimbri(rapportoId);
  let inviati = 0, scartati = 0;
  while (righe.length && navigator.onLine !== false) {
    const [r, ...resto] = righe;
    try {
      await timbra(rapportoId, r.azione, r.quando);
      inviati++;
    } catch (e) {
      if (erroreDiRete(e)) break;
      scartati++;
    }
    righe = resto;
    scrivi(rapportoId, righe);
  }
  return { inviati, scartati };
}

/** Stato "in corso" visto dal telefono, tenendo conto dei clic non ancora partiti. */
export function inCorsoConCoda(inCorsoServer, coda) {
  let inCorso = inCorsoServer ? { inizio: inCorsoServer.inizio, inCoda: false } : null;
  for (const r of coda) inCorso = r.azione === 'inizio' ? { inizio: r.quando, inCoda: true } : null;
  return inCorso;
}
