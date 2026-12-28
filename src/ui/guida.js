// Pagina "Guida": indice con ricerca, capitolo, collegamento alla pagina dell'app e stampa/PDF.
// I testi sono in src/guida; il "?" di ogni pagina apre il capitolo giusto (apriGuidaSu).
import { app, esc } from '../stato.js';
import { t, linguaCorrente } from '../i18n.js';
import { ICONE } from './icone.js';
import { usaTimbri } from '../engine/prestazioni.js';
import { capitoliPer, capitoloPerSezione, cercaCapitoli } from '../guida/index.js';

let daAprire = null; // { sezione, id }: capitolo chiesto, oppure quello della sezione

/** Alla prossima apertura della Guida si mostra il capitolo indicato o, in mancanza, quello di questa sezione dell'app. */
export const apriGuidaSu = (sezione, id = null) => { daAprire = { sezione, id }; };

const TITOLI_SEZIONI = {
  home: 'Riepilogo', cosefare: 'Cose da fare', mesi: 'Presenze', ferie: 'Ferie dell\'anno', scadenze: 'Scadenze', documenti: 'Documenti',
  report: 'Report', simulatore: 'Simulatore', impostazioni: 'Impostazioni', notifiche: 'Notifiche',
};

export function mostraGuida(root, { vai }) {
  const ruolo = app.rapporto?.ruolo;
  const lav = ruolo === 'lavoratrice';
  const capitoli = capitoliPer(ruolo, linguaCorrente(), { timbri: usaTimbri(app.rapporto?.dati) });
  let domanda = '';

  const stampa = async (lista) => {
    const { apriStampa } = await import('./stampe.js');
    const corpo = `<div class="guida-stampa">
      <h1>${esc(t('guida'))} · Badante di Maria</h1>
      ${lista.length > 1 ? `<ol class="g-indice-stampa">${lista.map((c) => `<li>${esc(c.titolo)}</li>`).join('')}</ol>` : ''}
      ${lista.map((c) => `<section class="g-capitolo"><h2>${esc(c.titolo)}</h2>${c.html}</section>`).join('')}
    </div>`;
    apriStampa(lista.length > 1 ? `${t('guida')} – Badante di Maria` : `${t('guida')} – ${lista[0].titolo}`, corpo, { piede: '' });
  };

  const indice = () => {
    const trovati = cercaCapitoli(capitoli, domanda);
    root.innerHTML = `
      <div class="card-testa"><h1 class="titolo-pagina">${esc(t('guida'))}</h1>
        <button type="button" class="secondario stampa-tutta">${esc(t('stampaCapitolo'))}</button></div>
      <label class="cerca-guida"><span class="sr-only">${esc(t('cercaGuida'))}</span>
        <input type="search" name="cerca" value="${esc(domanda)}" placeholder="${esc(t('cercaGuida'))}" autocomplete="off" /></label>
      ${trovati.length ? `<ul class="gruppo">${trovati.map((c) => `
        <li><button type="button" class="riga-lista" data-cap="${c.id}"><span class="g-num">${capitoli.indexOf(c) + 1}</span>
          <span class="riga-testo">${esc(c.titolo)}</span>${ICONE.chevron}</button></li>`).join('')}</ul>`
        : `<p class="nota" style="margin:8px 16px">${esc(t('nessunRisultato'))}</p>`}
      ${lav ? `<p style="margin:0 4px 16px"><button type="button" class="secondario rivedi">${esc(t('rivediBenvenuto'))}</button></p>` : ''}`;
    const campo = root.querySelector('[name=cerca]');
    campo.addEventListener('input', () => {
      domanda = campo.value;
      const pos = campo.selectionStart;
      indice();
      const nuovo = root.querySelector('[name=cerca]');
      nuovo.focus();
      try { nuovo.setSelectionRange(pos, pos); } catch { /* */ }
    });
    root.querySelectorAll('[data-cap]').forEach((x) => x.addEventListener('click', () => capitolo(x.dataset.cap)));
    root.querySelector('.stampa-tutta').addEventListener('click', () => stampa(capitoli));
    root.querySelector('.rivedi')?.addEventListener('click', async () => {
      const { mostraBenvenuto } = await import('./benvenuto.js');
      mostraBenvenuto();
    });
  };

  const capitolo = (id) => {
    const i = capitoli.findIndex((c) => c.id === id);
    const c = capitoli[i];
    if (!c) { indice(); return; }
    const prec = capitoli[i - 1];
    const succ = capitoli[i + 1];
    const pagina = !lav && c.sezioni?.find((s) => TITOLI_SEZIONI[s]);
    root.innerHTML = `
      <button type="button" class="link indietro">‹ ${esc(t('indice'))}</button>
      <article class="card guida-capitolo">
        <p class="g-sopra">${esc(t('guida'))} · ${i + 1}/${capitoli.length}</p>
        <h1 class="g-titolo">${esc(c.titolo)}</h1>
        ${c.html}
        <div class="azioni-mese g-azioni">
          ${pagina ? `<button type="button" class="primario vai-pagina">${esc(t('apriPagina'))}: ${esc(TITOLI_SEZIONI[pagina])}</button>` : ''}
          <button type="button" class="secondario stampa-cap">${esc(t('stampaCapitolo'))}</button>
        </div>
      </article>
      <nav class="g-scorri">
        ${prec ? `<button type="button" class="link" data-cap="${prec.id}">‹ ${esc(prec.titolo)}</button>` : '<span></span>'}
        ${succ ? `<button type="button" class="link" data-cap="${succ.id}">${esc(succ.titolo)} ›</button>` : ''}
      </nav>`;
    window.scrollTo(0, 0);
    root.querySelector('.indietro').addEventListener('click', indice);
    root.querySelector('.vai-pagina')?.addEventListener('click', () => vai(pagina));
    root.querySelector('.stampa-cap').addEventListener('click', () => stampa([c]));
    root.querySelectorAll('.g-scorri [data-cap]').forEach((x) => x.addEventListener('click', () => capitolo(x.dataset.cap)));
  };

  const richiesta = daAprire;
  daAprire = null;
  // il capitolo chiesto da un fumetto può non esistere per questo ruolo (es. familiare): si usa quello della pagina
  const scelto = (richiesta?.id && capitoli.find((c) => c.id === richiesta.id))
    || (richiesta?.sezione && capitoloPerSezione(capitoli, richiesta.sezione)) || null;
  if (scelto) capitolo(scelto.id); else indice();
}
