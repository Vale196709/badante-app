// Quanto manca a una scadenza e raggruppamento per mese.
import { nomeMese } from './scadenze.js';

export function quandoScade(data, oggi) {
  const n = Math.round((Date.parse(`${data}T00:00:00Z`) - Date.parse(`${oggi}T00:00:00Z`)) / 86400000);
  if (n < 0) return { livello: 'scaduta', testo: n === -1 ? 'da ieri' : `da ${-n} giorni` };
  const testo = n === 0 ? 'oggi' : n === 1 ? 'domani' : `tra ${n} giorni`;
  return { livello: n <= 10 ? 'vicina' : 'lontana', testo };
}

/** Voci già in ordine di data → [{ titolo, totale, voci }]. */
export function perMese(voci) {
  const mesi = new Map();
  for (const v of voci) {
    const k = v.data.slice(0, 7);
    if (!mesi.has(k)) {
      const nome = nomeMese(Number(k.slice(5)));
      mesi.set(k, { titolo: `${nome[0].toUpperCase()}${nome.slice(1)} ${k.slice(0, 4)}`, totale: 0, voci: [] });
    }
    const g = mesi.get(k);
    g.voci.push(v);
    g.totale = Math.round((g.totale + (v.importo || 0)) * 100) / 100;
  }
  return [...mesi.values()];
}
