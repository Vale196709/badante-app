// Informativa privacy e dichiarazione della lavoratrice (1.20): si legge nella sua lingua, si firma
// col dito (dal suo accesso, o in presenza sul telefono del datore) e resta salvata col testo firmato.
import { app, esc, dataIt, toast, puoModificare, isTitolare, isLavoratrice } from '../stato.js';
import { t, linguaCorrente, LINGUE } from '../i18n.js';
import { VERSIONE_PRIVACY, documentoPrivacy, privacyAttuale } from '../engine/privacy.js';
import { caricaPrivacy, firmaPrivacy, annullaPrivacy } from '../lib/dati.js';
import { chiediFirma } from './lavoratrice.js';
import { conferma } from './dialogo.js';
import { leggiFirma } from '../lib/firma.js';

/** Riga di stato per la pagina Documenti. */
export function statoPrivacyTesto() {
  const r = privacyAttuale(app.privacy);
  if (!r) return app.fatte.has('wf-inizio-privacy') ? 'Firmata su carta' : 'Da leggere e firmare, anche col dito';
  return `Firmata dalla lavoratrice il ${dataIt(r.lavoratrice_at)}${r.datore_at ? ' e da te' : ' · manca la tua firma'}`;
}

const corpo = (x) => `
  <p class="nota">${esc(x.meta)}</p>
  <p><strong>${esc(x.titolare)}:</strong> ${esc(x.titolareDati)}<br><strong>${esc(x.interessata)}:</strong> ${esc(x.interessataDati)}</p>
  <ol>${x.punti.map(([tit, p]) => `<li><strong>${esc(tit)}.</strong> ${esc(p)}</li>`).join('')}</ol>
  <h3>${esc(x.dichTitolo)}</h3>
  <p>${esc(x.dichIntro)}</p>
  <ul>${x.dich.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
  <p class="nota">${esc(x.dichNota)}</p>`;

/** Apre il foglio dell'informativa. allaFirma: chiamata alla chiusura se le firme sono cambiate. */
export function apriPrivacy({ allaFirma = () => {} } = {}) {
  const lav = isLavoratrice();
  const prima = document.activeElement;
  let lingua = lav ? linguaCorrente() : 'it';
  let cambiata = false;
  let firmaSalvata = null; // 1.23: firma caricata dal titolare in Impostazioni → Rapporto
  const el = document.createElement('div');
  el.className = 'benvenuto foglio-livelli foglio-privacy';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'titolo-privacy');
  document.body.appendChild(el);

  const fine = () => {
    el.remove();
    document.removeEventListener('keydown', tasto);
    prima?.focus?.();
    if (cambiata) allaFirma();
  };
  const tasto = (e) => { if (e.key === 'Escape' && !el.querySelector('dialog[open]') && !document.querySelector('.foglio-dialogo, .stampa-overlay')) fine(); };
  document.addEventListener('keydown', tasto);

  const firma = (parte, doc, domanda) => chiediFirma(el.querySelector('dialog'), domanda, async (png) => {
    await firmaPrivacy(app.rapporto.id, VERSIONE_PRIVACY, doc, parte, png);
    cambiata = true;
    app.privacy = await caricaPrivacy(app.rapporto.id);
    toast(lav ? t('privacyOk') : 'Firma salvata');
    disegna();
  });

  function disegna() {
    const riga = privacyAttuale(app.privacy);
    const doc = riga?.testo ?? documentoPrivacy(app.rapporto.dati, lingua);
    // una volta firmata si mostra il testo salvato, nella lingua letta da chi ha firmato
    const mostra = riga ? (lingua === 'it' || !doc.trad ? doc.it : doc.trad) : doc.trad ?? doc.it;
    const attivo = app.privacy !== null;
    const daFirmare = attivo && !riga && (lav || puoModificare());
    const scelte = riga ? ['it', ...(doc.trad ? [doc.lingua] : [])] : Object.keys(LINGUE);
    el.innerHTML = `<div class="benvenuto-foglio livelli-foglio">
      <button type="button" class="fumetto-chiudi chiudi-privacy" aria-label="${esc(lav ? t('chiudiFumetto') : 'Chiudi')}">×</button>
      <h2 id="titolo-privacy">${esc(mostra.titolo)}</h2>
      ${scelte.length > 1 ? `<label class="privacy-lingua">${esc(lav ? t('lingua') : riga ? 'Lingua del testo' : 'Lingua della lavoratrice')}
        <select name="lingua">${scelte.map((k) => `<option value="${esc(k)}" ${k === lingua ? 'selected' : ''}>${esc(LINGUE[k] || k)}</option>`).join('')}</select></label>` : ''}
      ${!attivo && !lav ? '<div class="avviso attenzione">Per firmarla nell\'app esegui lo script <code>supabase/12_privacy.sql</code> nel SQL Editor di Supabase. Intanto puoi stamparla e firmarla su carta.</div>' : ''}
      <div class="privacy-testo" lang="${esc(mostra === doc.it ? 'it' : doc.lingua)}">${corpo(mostra)}</div>
      ${riga ? `<div class="stato-firme">
        <span class="ok">✍︎ ${esc(lav ? t('laLavoratrice') : 'La lavoratrice')} · ${dataIt(riga.lavoratrice_at)}</span>
        <span class="${riga.datore_at ? 'ok' : ''}">${riga.datore_at ? '✍︎' : '○'} ${esc(lav ? t('ilDatore') : 'Il datore di lavoro')} · ${riga.datore_at ? dataIt(riga.datore_at) : esc(lav ? t('daFirmare') : 'da firmare')}</span></div>` : ''}
      ${daFirmare ? `<label class="spunta privacy-letto"><input type="checkbox" name="letto" /> <span>${esc(lav ? t('privacyLetto') : 'La lavoratrice ha letto il testo e lo ha capito')}</span></label>
        <button type="button" class="primario firma-lav" disabled>${esc(lav ? t('firmaBreve') : 'Fai firmare la lavoratrice qui')}</button>
        ${lav ? '' : '<p class="nota">Oppure la firma lei dal suo telefono: la trova in «Da fare» e in Documenti, nella sua lingua.</p>'}` : ''}
      ${riga && !riga.datore_at && puoModificare() ? (firmaSalvata
        ? `<div class="firma-salvata-privacy"><img src="${esc(firmaSalvata)}" alt="La tua firma" /></div>
        <button type="button" class="primario firma-dat-salvata">Firma con la tua firma salvata</button>
        <button type="button" class="secondario firma-dat">Firma col dito</button>`
        : '<button type="button" class="primario firma-dat">Firma come datore di lavoro</button>') : ''}
      <div class="azioni-privacy">
        <button type="button" class="secondario stampa-privacy">${esc(t('stampaCapitolo'))}</button>
        ${riga && isTitolare() ? '<button type="button" class="link ko annulla-privacy">Annulla le firme</button>' : ''}
      </div>
      <dialog class="dlg-firma"></dialog>
    </div>`;

    el.querySelector('.chiudi-privacy').addEventListener('click', fine);
    el.querySelector('[name=lingua]')?.addEventListener('change', (e) => { lingua = e.target.value; disegna(); });
    el.querySelector('[name=letto]')?.addEventListener('change', (e) => { el.querySelector('.firma-lav').disabled = !e.target.checked; });
    el.querySelector('.firma-lav')?.addEventListener('click', () => firma('lavoratrice', doc, mostra.dichTitolo));
    el.querySelector('.firma-dat')?.addEventListener('click', () => firma('datore', doc, 'Firma del datore di lavoro'));
    el.querySelector('.firma-dat-salvata')?.addEventListener('click', async (e) => {
      if (!(await conferma('La tua firma salvata viene apposta come firma del datore di lavoro, con la data di oggi. Resta nell\'informativa che vede anche la lavoratrice.', { titolo: 'Firmare l\'informativa?', ok: 'Firma' }))) return;
      e.target.disabled = true;
      try {
        await firmaPrivacy(app.rapporto.id, VERSIONE_PRIVACY, doc, 'datore', firmaSalvata);
        cambiata = true;
        app.privacy = await caricaPrivacy(app.rapporto.id);
        toast('Firma salvata');
        disegna();
      } catch (err) { e.target.disabled = false; toast(`Errore: ${err.message}`, 'ko'); }
    });
    el.querySelector('.stampa-privacy').addEventListener('click', async () => (await import('./stampe.js')).stampaPrivacy(doc, riga));
    el.querySelector('.annulla-privacy')?.addEventListener('click', async () => {
      if (!(await conferma('Il testo firmato e le firme vengono eliminati: l\'informativa andrà firmata di nuovo. Se ti serve, prima salvala in PDF.', { titolo: 'Annullare le firme?', ok: 'Annulla le firme', annulla: 'Indietro', pericolo: true }))) return;
      try {
        await annullaPrivacy(app.rapporto.id, riga.versione);
        cambiata = true;
        app.privacy = await caricaPrivacy(app.rapporto.id);
        lingua = 'it';
        toast('Firme annullate');
        disegna();
      } catch (e) { toast(`Errore: ${e.message}`, 'ko'); }
    });
  }
  // già firmata: si apre nella lingua in cui è stata letta
  const gia = privacyAttuale(app.privacy);
  if (gia && lav && lingua !== gia.testo.lingua) lingua = 'it';
  disegna();
  if (isTitolare()) leggiFirma().then((f) => { if (f) { firmaSalvata = f; if (document.body.contains(el)) disegna(); } }).catch(() => { /* script 14 non eseguito */ });
  setTimeout(() => el.querySelector('.chiudi-privacy')?.focus(), 30);
}
