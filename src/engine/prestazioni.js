// Orari di lavoro timbrati con il pulsante "Inizio prestazione" / "Fine prestazione" (dalla 1.14).
// Tutti gli orari sono letti e scritti nell'ora italiana (Europe/Rome), qualunque sia il fuso del telefono.
// Le stesse regole di modifica stanno nel database (script 09): qui servono per mostrarle.
import { festivitaAnno } from './tabelle.js';

const TZ = 'Europe/Rome';
const FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
/** Margine per l'orologio del telefono un po' avanti rispetto al server. */
export const TOLLERANZA_MS = 5 * 60000;

function parti(ts) {
  const p = Object.fromEntries(FMT.formatToParts(new Date(ts)).map((x) => [x.type, x.value]));
  return { data: `${p.year}-${p.month}-${p.day}`, ora: `${p.hour}:${p.minute}` };
}
/** Giorno (AAAA-MM-GG) di un istante, in ora italiana. */
export const dataRoma = (ts) => parti(ts).data;
/** Ora (HH:MM) di un istante, in ora italiana. */
export const oraRoma = (ts) => parti(ts).ora;

const piuGiorni = (iso, n) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** Istante (ISO UTC) di un giorno e un'ora italiani. */
export function istante(data, ora) {
  const [a, m, g] = data.split('-').map(Number);
  const [h, mi] = ora.split(':').map(Number);
  const voluto = Date.UTC(a, m - 1, g, h, mi);
  const scarto = (t) => {
    const p = parti(t);
    const [pa, pm, pg] = p.data.split('-').map(Number);
    const [ph, pmi] = p.ora.split(':').map(Number);
    return Date.UTC(pa, pm - 1, pg, ph, pmi) - t;
  };
  let t = voluto - scarto(voluto);
  t = voluto - scarto(t);
  return new Date(t).toISOString();
}

/**
 * Inizio e fine di un turno a partire dal giorno e dalle ore scritte a mano.
 * Se la fine è prima dell'inizio il turno finisce il giorno dopo (es. 22:00–06:00).
 */
export function turnoDaOrari(data, oraInizio, oraFine) {
  const inizio = istante(data, oraInizio);
  if (!oraFine) return { data, inizio, fine: null };
  let fine = istante(data, oraFine);
  if (fine <= inizio) fine = istante(piuGiorni(data, 1), oraFine);
  return { data, inizio, fine };
}

const alMinuto = (ts) => Math.floor(new Date(ts).getTime() / 60000);
/** Minuti di un turno (al minuto, come gli orari mostrati). Un turno aperto conta fino ad "adesso". */
export function minutiTurno(t, adesso = null) {
  const fine = t.fine ?? adesso;
  if (!fine) return 0;
  return Math.max(0, alMinuto(fine) - alMinuto(t.inizio));
}
export const oreDaMinuti = (min) => Math.round((min / 60) * 100) / 100;
/** "7 h 05 min" */
export const durataTesto = (min, h = 'h', m = 'min') => (min < 60 ? `${min} ${m}`
  : `${Math.floor(min / 60)} ${h}${min % 60 ? ` ${String(min % 60).padStart(2, '0')} ${m}` : ''}`);

// ---------- Scadenza delle correzioni della lavoratrice ----------
/** n-esimo giorno lavorativo del mese: da lunedì a venerdì, escluse festività nazionali e santo patrono. */
export function giornoLavorativo(anno, mese, n, santoPatrono = null) {
  const feste = new Set(festivitaAnno(anno));
  let trovati = 0;
  for (let g = 1; g <= 31; g++) {
    const iso = `${anno}-${String(mese).padStart(2, '0')}-${String(g).padStart(2, '0')}`;
    const dow = new Date(`${iso}T12:00:00Z`).getUTCDay();
    if (dow === 0 || dow === 6 || feste.has(iso) || (santoPatrono && iso.slice(5) === santoPatrono)) continue;
    if (++trovati === n) return iso;
  }
  return null;
}

const meseDopo = (chiave) => {
  const [a, m] = chiave.split('-').map(Number);
  return m === 12 ? { anno: a + 1, mese: 1 } : { anno: a, mese: m + 1 };
};
export const ultimoGiorno = (chiave) => {
  const [a, m] = chiave.split('-').map(Number);
  return `${chiave}-${String(new Date(Date.UTC(a, m, 0)).getUTCDate()).padStart(2, '0')}`;
};

/** Ultimo giorno in cui la lavoratrice può correggere gli orari del mese (AAAA-MM): il 2° giorno lavorativo del mese dopo. */
export function scadenzaCorrezioni(chiave, santoPatrono = null) {
  const { anno, mese } = meseDopo(chiave);
  return giornoLavorativo(anno, mese, 2, santoPatrono);
}

/**
 * Cosa si può fare sugli orari di un mese.
 * @param firma riga di prestazioni_firme (o null)
 */
export function statoMese(chiave, { oggi, firma = null, santoPatrono = null, aperti = 0 }) {
  const scadenza = scadenzaCorrezioni(chiave, santoPatrono);
  const finito = oggi > ultimoGiorno(chiave);
  return {
    scadenza,
    finito,
    lavoratricePuoCorreggere: oggi <= scadenza && !firma?.lavoratrice_at,
    firmabile: finito && aperti === 0,
    firmatoLavoratrice: !!firma?.lavoratrice_at,
    firmatoDatore: !!firma?.datore_at,
    firmatoDaEntrambi: !!(firma?.lavoratrice_at && firma?.datore_at),
  };
}

// ---------- Riepilogo del mese ----------
/**
 * Giorni del mese con i turni, le ore lavorate e quelle previste.
 * @param turni righe di prestazioni (tutte; si tengono quelle del mese)
 * @param cal   calendarioMese() del mese
 */
export function riepilogoMese(turni, cal, chiave, adesso = new Date().toISOString()) {
  const delMese = turni.filter((t) => (t.data ?? dataRoma(t.inizio)).startsWith(chiave))
    .sort((a, b) => a.inizio.localeCompare(b.inizio));
  const perGiorno = new Map();
  for (const t of delMese) {
    const d = t.data ?? dataRoma(t.inizio);
    if (!perGiorno.has(d)) perGiorno.set(d, []);
    perGiorno.get(d).push(t);
  }
  const giorni = cal.map((g) => {
    const lista = perGiorno.get(g.data) || [];
    const minuti = lista.filter((t) => t.fine).reduce((x, t) => x + minutiTurno(t), 0);
    return {
      data: g.data,
      giornoSettimana: g.giornoSettimana,
      festivita: g.festivita,
      attivo: g.attivo,
      previste: g.attivo && !g.festivita ? g.oreProgrammate : 0,
      turni: lista,
      minuti,
      ore: oreDaMinuti(minuti),
      aperto: lista.some((t) => !t.fine),
      corretto: lista.some((t) => eCorretto(t)),
    };
  });
  const minuti = giorni.reduce((x, g) => x + g.minuti, 0);
  return {
    giorni,
    minuti,
    ore: oreDaMinuti(minuti),
    previste: giorni.reduce((x, g) => x + g.previste, 0),
    giorniLavorati: giorni.filter((g) => g.minuti > 0).length,
    aperti: delMese.filter((t) => !t.fine).length,
    corretti: delMese.filter((t) => eCorretto(t)).length,
    inCorso: delMese.find((t) => !t.fine && dataRoma(t.inizio) === dataRoma(adesso)) || null,
  };
}

/** Turno scritto o corretto a mano (gli orari non sono quelli presi dal pulsante). */
export function eCorretto(t) {
  if (!t.inizio_timbrato) return true;
  if (alMinuto(t.inizio) !== alMinuto(t.inizio_timbrato)) return true;
  if (t.fine && (!t.fine_timbrato || alMinuto(t.fine) !== alMinuto(t.fine_timbrato))) return true;
  return false;
}

/** Ore per giorno da portare nelle presenze: [{ data, ore }] (solo turni chiusi; i giorni senza orari restano come sono). */
export function orePerPresenze(riepilogo) {
  return riepilogo.giorni.filter((g) => g.attivo && g.minuti > 0).map((g) => ({ data: g.data, ore: g.ore }));
}

/**
 * Controlla un turno prima di salvarlo. Restituisce la chiave del messaggio d'errore oppure null.
 * @param altri gli altri turni del rapporto (quello in modifica escluso)
 */
export function controllaTurno(t, altri, adesso = new Date().toISOString()) {
  const lim = new Date(adesso).getTime() + TOLLERANZA_MS;
  if (new Date(t.inizio).getTime() > lim || (t.fine && new Date(t.fine).getTime() > lim)) return 'turnoFuturo';
  if (t.fine && t.fine <= t.inizio) return 'turnoFinePrima';
  if (t.fine && new Date(t.fine) - new Date(t.inizio) > 24 * 3600000) return 'turnoTroppoLungo';
  if (!t.fine && altri.some((x) => !x.fine)) return 'turnoGiaAperto';
  const fine = t.fine ?? adesso;
  const sovrapposto = altri.some((x) => x.id !== t.id && x.inizio < fine && (x.fine ?? adesso) > t.inizio);
  return sovrapposto ? 'turnoSovrapposto' : null;
}

// ---------- Straordinari dagli orari timbrati (1.17) ----------
const ORA_FMT = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hourCycle: 'h23' });
const oraNum = (ms) => Number(ORA_FMT.format(new Date(ms)));
/** Lunedì (AAAA-MM-GG) della settimana di un giorno. */
export function lunediDi(iso) {
  const d = new Date(`${iso}T12:00:00Z`);
  return piuGiorni(iso, -((d.getUTCDay() + 6) % 7));
}

/**
 * Ore da pagare come straordinario per i rapporti a ore (non conviventi), giorno per giorno, dagli orari timbrati.
 * Regole (CCNL art. 15, come nell'editor delle presenze):
 *  - le prime 40 ore della settimana (lun–sab) sono ordinarie o aggiuntive, a tariffa normale;
 *  - oltre le 40 ore: dalle 22 alle 6 notturno +50%; di giorno fino alla 44ª ora +10% (oltre40), poi diurno +25%;
 *  - domeniche e festività restano fuori: sono già pagate +60% in automatico.
 * La settimana usa anche gli orari dei giorni del mese prima o dopo. Ogni turno conta nel giorno in cui inizia.
 * @returns {Object<string, {diurno:number, notturno:number, oltre40:number}>} ore per giorno del mese (solo i giorni con straordinari)
 */
export function straordinariDaTurni(turni, chiave, { santoPatrono = null } = {}) {
  const chiusi = turni.filter((t) => t.fine).map((t) => ({ ...t, giorno: t.data ?? dataRoma(t.inizio) }))
    .sort((a, b) => a.inizio.localeCompare(b.inizio));
  const feste = new Map();
  const festivo = (iso) => {
    const a = Number(iso.slice(0, 4));
    if (!feste.has(a)) feste.set(a, new Set(festivitaAnno(a)));
    return feste.get(a).has(iso) || (santoPatrono && iso.slice(5) === santoPatrono);
  };
  const domenica = (iso) => new Date(`${iso}T12:00:00Z`).getUTCDay() === 0;
  const settimaneDelMese = new Set(chiusi.filter((t) => t.giorno.startsWith(chiave)).map((t) => lunediDi(t.giorno)));
  const minuti = {}; // giorno -> { diurno, notturno, oltre40 } in minuti
  for (const lun of settimaneDelMese) {
    let contati = 0;
    for (const t of chiusi.filter((x) => lunediDi(x.giorno) === lun)) {
      if (domenica(t.giorno) || festivo(t.giorno)) continue;
      const da = new Date(t.inizio).getTime();
      const a = new Date(t.fine).getTime();
      for (let ms = da; ms < a; ms += 60000, contati++) {
        if (contati < 40 * 60) continue;
        const h = oraNum(ms);
        const tipo = h >= 22 || h < 6 ? 'notturno' : contati < 44 * 60 ? 'oltre40' : 'diurno';
        if (!t.giorno.startsWith(chiave)) continue;
        minuti[t.giorno] ??= { diurno: 0, notturno: 0, oltre40: 0 };
        minuti[t.giorno][tipo] += 1;
      }
    }
  }
  return Object.fromEntries(Object.entries(minuti).map(([g, m]) => [g, {
    diurno: oreDaMinuti(m.diurno), notturno: oreDaMinuti(m.notturno), oltre40: oreDaMinuti(m.oltre40),
  }]));
}

/** Ore per Presenze con gli straordinari separati: le ore del giorno restano quelle a tariffa normale. */
export function orePerPresenzeConStraordinari(riepilogo, straord = {}) {
  return orePerPresenze(riepilogo).map((r) => {
    const s = straord[r.data];
    if (!s) return r;
    const tot = s.diurno + s.notturno + s.oltre40;
    return { ...r, ore: Math.round((r.ore - tot) * 100) / 100, straord: s };
  });
}

// ---------- Compilazione del cedolino (1.24) ----------
/**
 * true = «Con orari timbrati» (predefinita, anche per i rapporti salvati prima della 1.24);
 * false = «Da orario contrattuale»: la lavoratrice non timbra e firma solo la ricevuta.
 */
export const usaTimbri = (dati) => dati?.compilazioneCedolino !== 'contratto';
