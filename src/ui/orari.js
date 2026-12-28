// Orari di lavoro (1.14): la lavoratrice preme "Inizio prestazione" e "Fine prestazione" e l'orario
// si registra da solo. Il riepilogo del mese si corregge (lavoratrice fino al 2° giorno lavorativo
// del mese dopo, titolare e gestore sempre), si firma col dito da entrambi e si stampa in PDF.
import { app, esc, num, dataIt, oggiIso, toast, puoModificare, nomeMeseMaiusc } from '../stato.js';
import { conferma } from './dialogo.js';
import { t, meseT, linguaCorrente } from '../i18n.js';
import { calendarioMese, oreSettimanali } from '../engine/calcolo.js';
import { condizioniMese } from '../engine/variazioni.js';
import {
  riepilogoMese, statoMese, oraRoma, dataRoma, turnoDaOrari, controllaTurno, minutiTurno, durataTesto, eCorretto,
  straordinariDaTurni, orePerPresenzeConStraordinari,
  usaTimbri,
} from '../engine/prestazioni.js';
import { tipologia } from '../engine/tabelle.js';
import { timbra, caricaPrestazioni, caricaFirmeOrari, salvaPrestazione, eliminaPrestazione, firmaOrari, annullaFirmeOrari } from '../lib/dati.js';
import { leggiTimbri, mettiTimbroInCoda, svuotaTimbri, inCorsoConCoda } from '../lib/codaTimbri.js';
import { erroreDiRete } from '../lib/codaOre.js';
import { chiediFirma } from './lavoratrice.js';
import { applicaOre } from './oreApprova.js';
import { aiuto } from './aiuto.js';

const LOCALI = { it: 'it-IT', ro: 'ro-RO', uk: 'uk-UA', ru: 'ru-RU', en: 'en-GB' };
const chiaveDi = (iso) => iso.slice(0, 7);
const durata = (min) => durataTesto(min, t('abbrOre'), t('abbrMin'));
const oreTesto = (ore) => `${num(ore, ore % 1 ? 2 : 0)} ${t('abbrOre')}`;
const nomeMese = (chiave) => `${meseT(Number(chiave.slice(5)))} ${chiave.slice(0, 4)}`;
/** Mese dentro una frase: minuscolo, tranne in inglese. */
const meseFrase = (chiave) => (linguaCorrente() === 'en' ? nomeMese(chiave) : nomeMese(chiave).toLowerCase());

export async function ricaricaOrari() {
  const id = app.rapporto.id;
  const [p, f] = await Promise.all([caricaPrestazioni(id), caricaFirmeOrari(id)]);
  app.prestazioni = p;
  app.firmeOrari = f;
}

/** Calendario, riepilogo, firme e permessi di un mese (AAAA-MM). */
export function datiMese(chiave) {
  const d = app.rapporto.dati;
  const [anno, mese] = chiave.split('-').map(Number);
  const cal = calendarioMese(condizioniMese(d, anno, mese), anno, mese);
  const rie = riepilogoMese(app.prestazioni || [], cal, chiave);
  const firma = (app.firmeOrari || []).find((f) => f.anno === anno && f.mese === mese) || null;
  const st = statoMese(chiave, { oggi: oggiIso(), firma, santoPatrono: d.santoPatrono, aperti: rie.aperti });
  return { chiave, anno, mese, cal, rie, firma, st };
}

const giornoTesto = (iso, lungo = false) => new Intl.DateTimeFormat(LOCALI[linguaCorrente()] || 'it-IT',
  lungo ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric' }).format(new Date(`${iso}T12:00:00`));

/** Giorno della scadenza nella frase "fino a …": con il giorno della settimana solo in italiano e inglese. */
const giornoScadenza = (iso) => (['it', 'en'].includes(linguaCorrente()) ? giornoTesto(iso, true)
  : new Intl.DateTimeFormat(LOCALI[linguaCorrente()], { day: 'numeric', month: 'long' }).format(new Date(`${iso}T12:00:00`)));

/** Pastiglia di un turno: "08:02–11:05 · 3 h 03 min". */
function chipTurno(tu, cliccabile) {
  const aperto = !tu.fine;
  const corr = eCorretto(tu);
  const testo = `${oraRoma(tu.inizio)}–${aperto ? '…' : oraRoma(tu.fine)}${aperto ? ` · ${t('inCorso')}` : ` · ${durata(minutiTurno(tu))}`}`
    + (corr ? ' ✎' : '') + (tu.senza_rete ? ' ⦸' : '');
  const titolo = [corr ? t('correttoMano') : '', tu.senza_rete ? t('senzaRete') : '', tu.nota || ''].filter(Boolean).join(' · ');
  const cls = `chip-turno${aperto ? ' aperto' : corr ? ' corretto' : ''}`;
  return cliccabile
    ? `<button type="button" class="${cls}" data-turno="${tu.id}" title="${esc(titolo)}">${esc(testo)}</button>`
    : `<span class="${cls}" title="${esc(titolo)}">${esc(testo)}</span>`;
}

/** Elenco dei giorni del mese (dal più recente), con i turni. */
function listaGiorni(rie, modificabile) {
  const oggi = oggiIso();
  const giorni = rie.giorni.filter((g) => g.data <= oggi && (g.attivo || g.turni.length)).reverse();
  if (!giorni.length) return `<p class="nota">${t('vuotoMese')}</p>`;
  return `<ul class="giorni-orari">${giorni.map((g) => {
    const sotto = g.festivita ? t('festivo') : g.previste ? `${oreTesto(g.previste)} ${t('previste')}` : t('riposo');
    return `<li class="${g.festivita || !g.previste ? 'non-lav' : ''}">
      <span class="giorno-ore"><strong>${esc(giornoTesto(g.data))}</strong><small>${esc(sotto)}</small></span>
      <span class="tot-giorno">${g.minuti ? esc(durata(g.minuti)) : '—'}</span>
      ${g.turni.length || (modificabile && g.previste) ? `<span class="turni">${g.turni.map((x) => chipTurno(x, modificabile)).join('')}
        ${modificabile ? `<button type="button" class="chip-turno piu" data-nuovo="${g.data}" aria-label="${esc(t('aggiungiTurno'))}">+</button>` : ''}</span>` : ''}
    </li>`;
  }).join('')}</ul>`;
}

/** Riquadro di inserimento o correzione di un turno. */
function apriTurno(dlg, { turno = null, data = oggiIso(), avvisoFirme = false }, alSalvataggio) {
  const ini = turno ? oraRoma(turno.inizio) : '';
  const fin = turno?.fine ? oraRoma(turno.fine) : '';
  const giorno = turno ? turno.data ?? dataRoma(turno.inizio) : data;
  const originale = turno?.inizio_timbrato && eCorretto(turno)
    ? `${t('dalPulsante')}: ${oraRoma(turno.inizio_timbrato)}–${turno.fine_timbrato ? oraRoma(turno.fine_timbrato) : '…'}` : '';
  dlg.innerHTML = `
    <form method="dialog" class="form-giorno">
      <h3>${turno ? t('modificaTurno') : t('aggiungiTurno')}</h3>
      ${originale ? `<p class="nota">${esc(originale)}</p>` : ''}
      ${avvisoFirme ? `<div class="avviso attenzione">${t('avvisoFirme')}</div>` : ''}
      <label>${t('giorno')}<input type="date" name="data" value="${giorno}" max="${oggiIso()}" required /></label>
      <div class="riga">
        <label>${t('inizio')}<input type="time" name="inizio" value="${ini}" required /></label>
        <label>${t('fine')}<input type="time" name="fine" value="${fin}" ${turno && !turno.fine ? '' : 'required'} /></label>
      </div>
      <p class="nota durata-turno"></p>
      <label>${t('nota')}<input name="nota" maxlength="300" value="${esc(turno?.nota || '')}" /></label>
      <p class="errore" hidden></p>
      <div class="riga fine">
        ${turno ? `<button type="button" class="link ko elimina">${t('elimina')}</button>` : ''}
        <button value="annulla" class="secondario">${t('annulla')}</button>
        <button type="button" class="primario salva">${t('salva')}</button>
      </div>
    </form>`;
  const f = dlg.querySelector('form');
  const err = dlg.querySelector('.errore');
  const mostraErrore = (m) => { err.textContent = m; err.hidden = false; };
  const leggi = () => (f.data.value && f.inizio.value ? turnoDaOrari(f.data.value, f.inizio.value, f.fine.value || null) : null);
  const aggiornaDurata = () => {
    const x = leggi();
    dlg.querySelector('.durata-turno').textContent = x?.fine
      ? `${durata(minutiTurno(x))}${dataRoma(x.fine) !== x.data ? ` · ${t('finisceDopo')}` : ''}` : '';
  };
  f.addEventListener('input', aggiornaDurata);
  aggiornaDurata();
  dlg.querySelector('.salva').addEventListener('click', async (e) => {
    const x = leggi();
    if (!x) { mostraErrore(t('turnoIncompleto')); return; }
    const altri = (app.prestazioni || []).filter((p) => p.id !== turno?.id);
    const problema = controllaTurno({ ...x, id: turno?.id }, altri);
    if (problema) { mostraErrore(t(problema)); return; }
    const btn = e.currentTarget;
    btn.disabled = true;
    try {
      await salvaPrestazione(app.rapporto.id, { id: turno?.id, inizio: x.inizio, fine: x.fine, nota: f.nota.value.trim() });
      dlg.close();
      await alSalvataggio(t('turnoSalvato'));
    } catch (ex) { mostraErrore(ex.message); btn.disabled = false; }
  });
  dlg.querySelector('.elimina')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    if (!(await conferma(t('confermaElimina'), { ok: t('elimina'), pericolo: true }))) return;
    btn.disabled = true;
    try {
      await eliminaPrestazione(turno.id);
      dlg.close();
      await alSalvataggio(t('turnoEliminato'));
    } catch (ex) { mostraErrore(ex.message); btn.disabled = false; }
  });
  dlg.showModal();
}

/** Stato delle due firme del mese. */
function statoFirme(firma) {
  const voce = (et, at) => `<span class="${at ? 'ok' : ''}">${at ? '✍︎' : '○'} ${esc(et)}${at ? ` · ${dataIt(at)}` : ` · ${t('daFirmare')}`}</span>`;
  return `<div class="stato-firme">${voce(t('laLavoratrice'), firma?.lavoratrice_at)}${voce(t('ilDatore'), firma?.datore_at)}</div>`;
}

/** Collega i pulsanti dei turni di un elenco. */
function collegaTurni(root, dlg, { avvisoFirme }, alSalvataggio) {
  root.querySelectorAll('[data-turno]').forEach((b) => b.addEventListener('click', () => {
    const turno = app.prestazioni.find((p) => p.id === b.dataset.turno);
    if (turno) apriTurno(dlg, { turno, avvisoFirme }, alSalvataggio);
  }));
  root.querySelectorAll('[data-nuovo]').forEach((b) => b.addEventListener('click', () => apriTurno(dlg, { data: b.dataset.nuovo, avvisoFirme }, alSalvataggio)));
  root.querySelector('.aggiungi-turno')?.addEventListener('click', () => apriTurno(dlg, { avvisoFirme }, alSalvataggio));
}

// ---------- Vista della lavoratrice ----------
let meseLav = null;
let orologio = null;

let ascoltoRete = false;

export function mostraOrariLavoratrice(root, ctx) {
  const d = app.rapporto.dati;
  const oggi = oggiIso();
  const corrente = chiaveDi(oggi);
  const [a, m] = corrente.split('-').map(Number);
  const prec = m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, '0')}`;
  const scelte = [corrente, prec].filter((k) => k >= chiaveDi(d.dataAssunzione));
  // mese chiesto dal riquadro "Da fare" (es. per firmare il mese scorso)
  if (app.meseOrari) { meseLav = app.meseOrari; app.meseOrari = null; }
  if (!scelte.includes(meseLav)) meseLav = scelte[0] ?? corrente;
  const iniziato = oggi >= d.dataAssunzione;
  const coda = leggiTimbri(app.rapporto.id);
  if (coda.length && navigator.onLine !== false) inviaCoda(root, ctx);
  if (!ascoltoRete) {
    ascoltoRete = true;
    window.addEventListener('online', () => { const el = document.querySelector('.timbro'); if (el) inviaCoda(document.querySelector('#contenuto'), ctx); });
  }
  const aperta = (app.prestazioni || []).find((p) => !p.fine) || null;
  const inCorso = inCorsoConCoda(aperta, coda);
  const dm = datiMese(meseLav);
  const { rie, st, firma } = dm;
  const puoCorreggere = st.lavoratricePuoCorreggere;
  const dimenticata = inCorso && !inCorso.inCoda && dataRoma(inCorso.inizio) < oggi;

  root.innerHTML = `
    <h1 class="titolo-pagina">${t('tabOre')}</h1>
    ${iniziato ? `<section class="card timbro">${aiuto('timbro')}
      ${inCorso
        ? `<p class="stato-timbro">${t('inCorsoDal', { ora: oraRoma(inCorso.inizio) })}${dataRoma(inCorso.inizio) !== oggi ? ` · ${esc(giornoTesto(dataRoma(inCorso.inizio)))}` : ''}</p>
           <div class="cronometro" aria-live="off">${esc(durata(minutiTurno({ inizio: inCorso.inizio }, new Date().toISOString())))}</div>`
        : `<p class="stato-timbro">${t('nessunaInCorso')}</p>`}
      ${dimenticata ? `<div class="avviso attenzione">${t('dimenticata')}</div>` : ''}
      ${coda.length ? `<div class="avviso attenzione">${t('codaTimbriAvviso')}</div>` : ''}
      <button type="button" class="primario btn-timbro ${inCorso ? 'fine' : ''}" data-azione="${inCorso ? 'fine' : 'inizio'}">${inCorso ? t('finePrestazione') : t('inizioPrestazione')}</button>
    </section>` : `<div class="avviso">${t('rapportoDal', { data: dataIt(d.dataAssunzione) })}</div>`}
    <section class="card">
      <div class="card-testa"><h2>${t('riepilogoMese')}${aiuto('riepilogo')}</h2>
        ${scelte.length > 1 ? `<select name="mese" aria-label="${t('riepilogoMese')}">${scelte.map((k) => `<option value="${k}" ${k === meseLav ? 'selected' : ''}>${esc(nomeMese(k))}</option>`).join('')}</select>` : `<strong>${esc(nomeMese(meseLav))}</strong>`}</div>
      <div class="cifre">
        <div><span class="etichetta">${t('oreLavorate')}</span><span class="valore">${esc(durata(rie.minuti))}</span></div>
        <div><span class="etichetta">${t('orePreviste')}</span><span class="valore">${esc(oreTesto(rie.previste))}</span></div>
      </div>
      <p class="nota">${puoCorreggere ? t('correggiFino', { giorno: giornoScadenza(st.scadenza) }) : st.firmatoLavoratrice ? t('firmatoNonCorreggi') : t('correzioniChiuse')}</p>
      ${listaGiorni(rie, puoCorreggere)}
      ${st.finito ? statoFirme(firma) : ''}
      <div class="azioni-mese">
        ${puoCorreggere ? `<button type="button" class="secondario aggiungi-turno">${t('aggiungiTurno')}</button>` : ''}
        <button type="button" class="secondario stampa-orari">${t('stampaCapitolo')}</button>
        ${st.finito && !st.firmatoLavoratrice && rie.giorniLavorati ? `<button type="button" class="primario firma-orari" ${st.firmabile ? '' : 'disabled'}>${t('firmaRiepilogo')}</button>` : ''}
      </div>
      ${st.finito && !st.firmabile && !st.firmatoLavoratrice ? `<p class="nota">${t('chiudiPrima')}</p>` : ''}
    </section>
    <dialog class="dlg-giorno dlg-turno"></dialog>
    <dialog class="dlg-firma"></dialog>`;

  const ridisegna = () => mostraOrariLavoratrice(root, ctx);
  const dopo = async (msg) => { try { await ricaricaOrari(); } catch { /* resta quello che c'è */ } if (msg) toast(msg); ridisegna(); };

  root.querySelector('[name=mese]')?.addEventListener('change', (e) => { meseLav = e.target.value; ridisegna(); });
  root.querySelector('.btn-timbro')?.addEventListener('click', (e) => premi(e.currentTarget, root, ctx));
  collegaTurni(root, root.querySelector('.dlg-turno'), { avvisoFirme: false }, dopo);
  root.querySelector('.stampa-orari').addEventListener('click', () => stampaOrari(meseLav));
  root.querySelector('.firma-orari')?.addEventListener('click', () => {
    chiediFirma(root.querySelector('.dlg-firma'), t('domandaFirmaOrari', { mese: meseFrase(meseLav), ore: durata(rie.minuti) }), async (png) => {
      await firmaOrari(app.rapporto.id, dm.anno, dm.mese, png);
      await dopo(t('firmaOrariOk'));
    });
  });

  // cronometro della prestazione in corso
  clearInterval(orologio);
  if (inCorso) {
    orologio = setInterval(() => {
      const el = document.querySelector('.timbro .cronometro');
      if (!el) { clearInterval(orologio); return; }
      el.textContent = durata(minutiTurno({ inizio: inCorso.inizio }, new Date().toISOString()));
    }, 20000);
  }
}

async function premi(btn, root, ctx) {
  const azione = btn.dataset.azione;
  const quando = new Date().toISOString();
  const id = app.rapporto.id;
  btn.disabled = true;
  // prima i clic rimasti sul telefono, per tenere l'ordine
  if (leggiTimbri(id).length) { try { await svuotaTimbri(id, erroreDiRete); } catch { /* restano in coda */ } }
  try {
    if (leggiTimbri(id).length) throw new TypeError('rete');
    const r = await timbra(id, azione);
    toast(azione === 'inizio' ? t('inizioOk', { ora: oraRoma(r.inizio) }) : t('fineOk', { ora: oraRoma(r.fine), durata: durata(minutiTurno(r)) }));
  } catch (e) {
    if (erroreDiRete(e) && mettiTimbroInCoda(id, azione, quando)) toast(t('timbroInCoda'));
    else { toast(e.message, 'ko'); btn.disabled = false; }
  }
  try { await ricaricaOrari(); } catch { /* senza rete */ }
  mostraOrariLavoratrice(root, ctx);
}

async function inviaCoda(root, ctx) {
  try {
    const { inviati, scartati } = await svuotaTimbri(app.rapporto.id, erroreDiRete);
    if (!inviati && !scartati) return;
    await ricaricaOrari();
    toast(scartati ? t('codaTimbriScartati', { n: scartati }) : t('codaTimbriInviata'), scartati ? 'ko' : 'ok');
    if (root?.querySelector('.timbro')) mostraOrariLavoratrice(root, ctx);
  } catch { /* si riprova al prossimo ritorno della rete */ }
}

// ---------- Vista di titolare, gestore, lettore e familiare ----------
let meseGest = null;

export function mostraOrari(root, ctx) {
  const d = app.rapporto?.dati;
  if (!d) { ctx.vai('impostazioni'); return; }
  const oggi = oggiIso();
  const corrente = chiaveDi(oggi);
  // mesi dall'assunzione (o dal primo orario) a oggi
  const primo = [chiaveDi(d.dataAssunzione), ...(app.prestazioni || []).map((p) => chiaveDi(p.data))].sort()[0];
  const mesi = [];
  for (let k = primo; k <= corrente;) {
    mesi.push(k);
    const [a, m] = k.split('-').map(Number);
    k = m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, '0')}`;
  }
  if (!mesi.length) mesi.push(chiaveDi(d.dataAssunzione));
  if (!mesi.includes(meseGest)) meseGest = mesi[mesi.length - 1];
  const dm = datiMese(meseGest);
  const { rie, st, firma, anno, mese, chiave } = dm;
  const mod = puoModificare();
  const timbri = usaTimbri(d);
  const aperta = (app.prestazioni || []).find((p) => !p.fine);
  const diff = rie.ore - rie.previste;

  root.innerHTML = `
    <div class="card-testa"><h1 class="titolo-pagina">Orari di lavoro</h1>
      <span class="bottoni-testa"><button type="button" class="secondario vai-presenze">Presenze</button></span></div>
    ${timbri ? '' : '<div class="avviso info"><strong>Il cedolino si compila da orario contrattuale.</strong> La lavoratrice non timbra: qui restano gli orari già registrati.</div>'}
    ${aperta ? `<div class="avviso">Prestazione in corso dalle <strong>${oraRoma(aperta.inizio)}</strong> di ${esc(giornoTesto(aperta.data ?? dataRoma(aperta.inizio), true))}.</div>` : ''}
    <section class="card">
      <div class="card-testa"><h2>Riepilogo del mese${aiuto('orariRiepilogo')}</h2>
        <select name="mese" aria-label="Mese">${[...mesi].reverse().map((k) => `<option value="${k}" ${k === meseGest ? 'selected' : ''}>${nomeMeseMaiusc(Number(k.slice(5)))} ${k.slice(0, 4)}</option>`).join('')}</select></div>
      <div class="cifre">
        <div><span class="etichetta">Ore lavorate</span><span class="valore">${esc(durata(rie.minuti))}</span>
          <span class="sotto">${num(rie.ore, 2)} h · ${rie.giorniLavorati} ${rie.giorniLavorati === 1 ? 'giorno' : 'giorni'}</span></div>
        <div><span class="etichetta">Ore previste dall'orario</span><span class="valore">${num(rie.previste, rie.previste % 1 ? 1 : 0)} h</span>
          <span class="sotto">${Math.abs(diff) < 0.01 ? 'come previsto' : `${diff > 0 ? '+' : '−'}${num(Math.abs(diff), 2)} h rispetto all'orario`}</span></div>
        <div><span class="etichetta">Orari corretti a mano</span><span class="valore">${rie.corretti}</span>
          <span class="sotto">${rie.corretti ? 'segnati con ✎' : 'tutti presi dal pulsante'}</span></div>
      </div>
      <p class="nota">${!timbri ? '' : st.lavoratricePuoCorreggere
        ? `La lavoratrice può correggere questo mese fino a ${esc(giornoTesto(st.scadenza, true))}${st.finito ? '' : ' (2° giorno lavorativo del mese dopo)'}.`
        : `Correzioni della lavoratrice chiuse${st.firmatoLavoratrice ? ' (ha firmato)' : ` dal ${dataIt(st.scadenza)}`}.`}
        ${mod ? ' Tu puoi correggere sempre: tocca un orario per cambiarlo, + per aggiungerne uno.' : ''}</p>
      ${st.finito ? statoFirme(firma) : '<p class="nota">Le firme si raccolgono a mese finito.</p>'}
      <div class="azioni-mese">
        ${mod ? '<button type="button" class="secondario aggiungi-turno">+ Aggiungi orario</button>' : ''}
        <button type="button" class="secondario stampa-orari">Stampa / PDF</button>
        ${mod && timbri && rie.giorniLavorati ? '<button type="button" class="secondario porta-presenze">Porta le ore in Presenze</button>' : ''}
        ${mod && st.finito && !st.firmatoDatore && rie.giorniLavorati ? `<button type="button" class="primario piccolo firma-datore" ${st.firmabile ? '' : 'disabled'}>Firma come datore</button>` : ''}
        ${mod && firma ? '<button type="button" class="link ko annulla-firme">Annulla le firme</button>' : ''}
      </div>
      ${mod && st.finito && !st.firmabile ? '<p class="nota">C\'è una prestazione ancora aperta in questo mese: chiudila prima di firmare.</p>' : ''}
    </section>
    <section class="card">
      <h2>Giorno per giorno${aiuto('orariGiorni')}</h2>
      ${listaGiorni(rie, mod)}
      <p class="nota">✎ orario corretto a mano · ⦸ timbrato senza rete (ora del telefono)</p>
    </section>
    <dialog class="dlg-giorno dlg-turno"></dialog>
    <dialog class="dlg-firma"></dialog>`;

  const ridisegna = () => mostraOrari(root, ctx);
  const dopo = async (msg) => { await ricaricaOrari(); if (msg) toast(msg); ridisegna(); };
  root.querySelector('[name=mese]').addEventListener('change', (e) => { meseGest = e.target.value; ridisegna(); });
  root.querySelector('.vai-presenze').addEventListener('click', () => ctx.vai('mesi'));
  collegaTurni(root, root.querySelector('.dlg-turno'), { avvisoFirme: !!firma }, dopo);
  root.querySelector('.stampa-orari').addEventListener('click', () => stampaOrari(meseGest));
  root.querySelector('.firma-datore')?.addEventListener('click', () => {
    chiediFirma(root.querySelector('.dlg-firma'), `Confermi gli orari di ${nomeMeseMaiusc(mese).toLowerCase()} ${anno}: ${durata(rie.minuti)}?`, async (png) => {
      await firmaOrari(app.rapporto.id, anno, mese, png);
      await dopo('Riepilogo firmato');
    });
  });
  root.querySelector('.annulla-firme')?.addEventListener('click', async () => {
    if (!(await conferma('Lavoratrice e datore dovranno firmare di nuovo.', { titolo: 'Annullare le firme del mese?', ok: 'Annulla le firme', annulla: 'Indietro', pericolo: true }))) return;
    try { await annullaFirmeOrari(app.rapporto.id, anno, mese); await dopo('Firme annullate'); } catch (e) { toast(`Errore: ${e.message}`, 'ko'); }
  });
  root.querySelector('.porta-presenze')?.addEventListener('click', async (e) => {
    // rapporti a ore: le ore oltre le 40 settimanali diventano straordinari (+10%, +25%, +50%); conviventi a mano
    const mensile = tipologia(app.rapporto.dati).mensile;
    const straord = mensile ? {} : straordinariDaTurni(app.prestazioni || [], chiave, { santoPatrono: app.rapporto.dati.santoPatrono });
    const righe = orePerPresenzeConStraordinari(rie, straord);
    const tot = Object.values(straord).reduce((x, v) => ({ diurno: x.diurno + v.diurno, notturno: x.notturno + v.notturno, oltre40: x.oltre40 + v.oltre40 }), { diurno: 0, notturno: 0, oltre40: 0 });
    const parti = [[tot.oltre40, 'dalla 41ª alla 44ª ora, di giorno (+10%)'], [tot.diurno, 'oltre la 44ª ora, di giorno (+25%)'], [tot.notturno, 'di notte, tra le 22 e le 6 (+50%)']].filter(([h]) => h > 0);
    const senza = rie.giorni.filter((g) => g.attivo && g.previste > 0 && !g.turni.length && g.data <= oggi).length;
    const msg = `Inserire nelle presenze di ${nomeMeseMaiusc(mese).toLowerCase()} le ore di ${righe.length} ${righe.length === 1 ? 'giorno' : 'giorni'} (${num(rie.ore, 2)} h)?`
      + (parti.length ? `\n\nOltre le 40 ore settimanali, come straordinario:\n${parti.map(([h, d]) => `• ${num(h, 2)} h ${d}`).join('\n')}` : '')
      + (mensile ? '\n\nRapporto a paga mensile: eventuali straordinari si segnano a mano in Presenze.' : '')
      + (senza ? `\n\n${senza} ${senza === 1 ? 'giorno previsto non ha' : 'giorni previsti non hanno'} orari: in Presenze restano come da orario, controllali.` : '')
      + (rie.aperti ? '\n\nLe prestazioni ancora in corso non vengono contate.' : '');
    const btn = e.currentTarget;
    if (!(await conferma(msg, { titolo: 'Portare le ore in Presenze?', ok: 'Inserisci le ore' }))) return;
    btn.disabled = true;
    try {
      const { applicate, bloccati } = await applicaOre(righe.map((r) => ({ ...r, notaPresenze: 'Orari timbrati' })));
      toast(bloccati.length ? 'Cedolino già confermato: riaprilo in Presenze per inserire le ore' : `Ore inserite in Presenze: ${applicate.length} ${applicate.length === 1 ? 'giorno' : 'giorni'}`, bloccati.length ? 'ko' : 'ok');
      ridisegna();
    } catch (err) { toast(`Errore: ${err.message}`, 'ko'); btn.disabled = false; }
  });
}

// ---------- Report stampabile ----------
export async function stampaOrari(chiave) {
  const { apriStampa } = await import('./stampe.js');
  const d = app.rapporto.dati;
  const { rie, firma, anno, mese } = datiMese(chiave);
  const orario = condizioniMese(d, anno, mese).orario;
  const fmtG = new Intl.DateTimeFormat('it-IT', { weekday: 'short', day: '2-digit' });
  const righe = rie.giorni.filter((g) => g.attivo || g.turni.length).map((g) => {
    const etichetta = `${fmtG.format(new Date(`${g.data}T12:00:00`))}${g.festivita ? ' (festivo)' : ''}`;
    if (!g.turni.length) {
      return `<tr class="${g.previste ? '' : 'fest'}"><td>${esc(etichetta)}</td><td>—</td><td>—</td><td class="num">${g.previste ? '0,00' : ''}</td><td class="num">${g.previste ? num(g.previste) : ''}</td><td>${g.previste ? 'nessun orario' : g.festivita ? '' : 'riposo'}</td></tr>`;
    }
    return g.turni.map((tu, i) => {
      const note = [
        eCorretto(tu) ? (tu.inizio_timbrato ? `corretto (pulsante ${oraRoma(tu.inizio_timbrato)}–${tu.fine_timbrato ? oraRoma(tu.fine_timbrato) : '…'})` : 'scritto a mano') : '',
        tu.senza_rete ? 'senza rete' : '', !tu.fine ? 'in corso' : '', tu.nota || '',
      ].filter(Boolean).join('; ');
      const fineGiorno = tu.fine && dataRoma(tu.fine) !== g.data ? ` (${dataIt(dataRoma(tu.fine)).slice(0, 5)})` : '';
      return `<tr>${i === 0 ? `<td rowspan="${g.turni.length}">${esc(etichetta)}</td>` : ''}<td>${oraRoma(tu.inizio)}</td><td>${tu.fine ? oraRoma(tu.fine) + fineGiorno : '—'}</td>
        <td class="num">${tu.fine ? num(minutiTurno(tu) / 60) : ''}</td>${i === 0 ? `<td class="num" rowspan="${g.turni.length}">${g.previste ? num(g.previste) : ''}</td>` : ''}<td class="piccolo">${esc(note)}</td></tr>`;
    }).join('');
  }).join('');
  const firmaBox = (etichetta, png, at) => `<div>
    ${png ? `<img src="${png}" alt="Firma" />` : '<div class="spazio"></div>'}
    <div class="linea">${etichetta}${at ? `<br><span class="firma-digitale">firmato nell'app il ${dataIt(at)} alle ${oraRoma(at)}</span>` : ''}</div></div>`;
  const diff = rie.ore - rie.previste;
  apriStampa(`Orari ${nomeMeseMaiusc(mese)} ${anno}`, `
    <h1>Prospetto orari di lavoro · ${nomeMeseMaiusc(mese)} ${anno}</h1>
    <table class="parti"><tr>
      <td><span class="et">Datore di lavoro</span><strong>${esc(d.datore?.nome || '')}</strong></td>
      <td><span class="et">Lavoratrice</span><strong>${esc(d.lavoratrice?.nome || '')}</strong></td>
    </tr></table>
    <p class="meta">Orario previsto: ${num(oreSettimanali(orario), 0)} ore settimanali · Orari registrati con i pulsanti "Inizio prestazione" e "Fine prestazione" dell'app, in ora italiana</p>
    <table class="dati compatta orari">
      <thead><tr><th>Giorno</th><th>Inizio</th><th>Fine</th><th class="num">Ore</th><th class="num">Previste</th><th>Note</th></tr></thead>
      <tbody>${righe}
        <tr class="tot"><td colspan="3">Totale del mese</td><td class="num">${num(rie.ore)}</td><td class="num">${num(rie.previste)}</td><td>${Math.abs(diff) < 0.01 ? '' : `${diff > 0 ? '+' : '−'}${num(Math.abs(diff))} h rispetto all'orario`}</td></tr>
      </tbody>
    </table>
    <p class="piccolo">Giorni lavorati: ${rie.giorniLavorati} · Orari corretti a mano: ${rie.corretti}${rie.aperti ? ` · Prestazioni ancora in corso: ${rie.aperti}` : ''}. Le ore sono espresse in centesimi (es. 2,50 = 2 ore e 30 minuti).</p>
    <p class="piccolo">Con la firma la lavoratrice e il datore di lavoro confermano che gli orari indicati corrispondono alle prestazioni svolte nel mese.</p>
    <div class="firme-img">
      ${firmaBox('La lavoratrice', firma?.firma_lavoratrice, firma?.lavoratrice_at)}
      ${firmaBox('Il datore di lavoro', firma?.firma_datore, firma?.datore_at)}
    </div>`, { piede: firma?.lavoratrice_at && firma?.datore_at ? 'firmato da entrambe le parti' : 'da firmare' });
}
