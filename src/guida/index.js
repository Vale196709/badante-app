// Guida utente: capitoli per ruolo (e lingua, per la lavoratrice).
import { CAPITOLI_GESTIONE } from './gestione.js';
import { CAPITOLI_FAMILIARE } from './familiare.js';
import { capitoliLavoratrice } from './lavoratrice.js';

export function capitoliPer(ruolo, lingua = 'it', { timbri = true } = {}) {
  if (ruolo === 'lavoratrice') return capitoliLavoratrice(lingua, timbri);
  if (ruolo === 'familiare') return CAPITOLI_FAMILIARE;
  return CAPITOLI_GESTIONE;
}

/** Primo capitolo dedicato a una sezione dell'app (per il "?" di ogni pagina). */
export function capitoloPerSezione(capitoli, sezione) {
  return capitoli.find((c) => c.sezioni?.[0] === sezione) || capitoli.find((c) => c.sezioni?.includes(sezione)) || null;
}

const piano = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
export const testoSemplice = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ').trim();

/** Capitoli che contengono tutte le parole cercate (senza badare ad accenti e maiuscole). */
export function cercaCapitoli(capitoli, domanda) {
  const parole = piano(domanda).split(/\s+/).filter((p) => p.length > 1);
  if (!parole.length) return capitoli;
  return capitoli.filter((c) => {
    const testo = piano(`${c.titolo} ${testoSemplice(c.html)}`);
    return parole.every((p) => testo.includes(p));
  });
}
