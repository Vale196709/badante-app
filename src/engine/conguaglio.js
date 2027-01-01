// Conguaglio dei cedolini confermati quando mancavano le tabelle dell'anno.
// Il cedolino confermato resta com'era: la differenza va nel primo mese non ancora confermato.
import { calcolaCedolino } from './calcolo.js';
import { tabelleAnno } from './tabelle.js';
import { euro } from './calcolo.js';
import { nomeMese } from './scadenze.js';

export const isProvvisorio = (r) => (r?.avvisi || []).some((a) => /^Tabelle \d{4} non ancora inserite/.test(a));

/** Chiavi "anno-mese" dei mesi già conguagliati in un cedolino confermato. */
export const giaConguagliati = (cedolini) => new Map(cedolini
  .filter((c) => c.stato !== 'bozza')
  .flatMap((c) => (c.risultato?.conguagli || []).map((g) => [`${g.anno}-${g.mese}`, { anno: c.anno, mese: c.mese }])));

/** Differenza tra il cedolino ricalcolato con le tabelle vere e quello confermato (null se nulla). */
export function differenza({ cond, presenze, statoPrima, risultato }) {
  const { anno, mese } = presenze;
  if (!isProvvisorio(risultato) || tabelleAnno(anno).provvisorie) return null;
  const n = calcolaCedolino(cond, presenze, statoPrima);
  const d = (f) => euro(f(n) - f(risultato));
  const g = {
    anno, mese,
    lordo: d((x) => x.lordo),
    trattenute: d((x) => x.totaleTrattenute),
    contributi: d((x) => x.contributi.daVersareAInps),
    costo: d((x) => x.costoDatore),
    tfr: d((x) => x.accantonamenti.tfrMese),
    tredicesima: d((x) => x.contatori.tredicesimaMaturata),
  };
  return ['lordo', 'trattenute', 'contributi', 'costo'].some((k) => g[k]) ? g : null;
}

/** Aggiunge i conguagli al cedolino (non ancora confermato) di un mese. */
export function applicaConguagli(r, lista) {
  if (!lista.length) return r;
  const out = {
    ...r, voci: [...r.voci], trattenute: [...r.trattenute], avvisi: [...r.avvisi],
    contributi: { ...r.contributi }, contatori: { ...r.contatori }, conguagli: lista,
  };
  for (const g of lista) {
    const quando = `${nomeMese(g.mese)} ${g.anno}`;
    if (g.lordo) out.voci.push({ codice: 'CONG', descrizione: `Conguaglio retribuzione di ${quando}`, quantita: null, unita: null, tariffa: null, importo: g.lordo });
    if (g.trattenute) out.trattenute.push({ codice: 'CONGC', descrizione: `Conguaglio contributi a carico lavoratrice di ${quando}`, importo: g.trattenute });
    out.lordo = euro(out.lordo + g.lordo);
    out.totaleTrattenute = euro(out.totaleTrattenute + g.trattenute);
    out.netto = euro(out.netto + g.lordo - g.trattenute);
    out.costoDatore = euro(out.costoDatore + g.costo);
    out.contributi.daVersareAInps = euro(out.contributi.daVersareAInps + g.contributi);
    out.contatori.tfrAccantonato = euro(out.contatori.tfrAccantonato + g.tfr);
    // se il mese conguagliato è di un anno chiuso, la sua 13ª è già stata pagata
    if (g.anno === r.periodo.anno && out.contatori.tredicesimaMaturata) out.contatori.tredicesimaMaturata = euro(out.contatori.tredicesimaMaturata + g.tredicesima);
    out.avvisi.push(`Comprende il conguaglio di ${quando} con le tabelle ${g.anno}.`);
  }
  return out;
}
