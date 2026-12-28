// Vista della lavoratrice, tradotta nella lingua scelta: cedolini con firma per ricevuta,
// richieste di ferie e permessi, documenti condivisi.
import { app, eur, num, esc, dataIt, toast, oggiIso } from '../stato.js';
import { saldoPermessi } from '../engine/annuale.js';
import { firmaRicevutaConFirma, creaRichiesta, ritiraRichiesta, caricaRichieste } from '../lib/dati.js';
const stampaCedolino = async (...a) => (await import('./stampe.js')).stampaCedolino(...a);
import { apriFile } from './apriFile.js';
import { t, meseT, linguaCorrente } from '../i18n.js';
import { calendarioMese } from '../engine/calcolo.js';
import { condizioniMese } from '../engine/variazioni.js';
import { usaTimbri } from '../engine/prestazioni.js';
import { aiuto } from './aiuto.js';
import { privacyAttuale, privacyFirmata } from '../engine/privacy.js';
const apriPrivacy = async (...a) => (await import('./privacy.js')).apriPrivacy(...a);

/** Riquadro "Da fare": ricevute da firmare, orari del mese scorso da firmare e giorni senza orari. */
function cardDaFare(visibili) {
  const righe = [];
  // informativa privacy da leggere e firmare (1.20); null = script 12 non ancora eseguito
  if (app.privacy && !privacyFirmata(app.privacy)) righe.push(`<div class="riga-dafare"><span>${t('privacyDaFirmare')}</span><button type="button" class="primario piccolo" data-privacy>${t('privacyLeggi')}</button></div>`);
  const daFirmare = visibili.filter((c) => !c.ricevuta_at);
  for (const c of daFirmare.slice(0, 2)) righe.push(`<div class="riga-dafare"><span>${t('firmaDi', { mese: `${meseT(c.mese)} ${c.anno}` })}</span><button type="button" class="primario piccolo" data-firma="${c.id}">${t('firmaBreve')}</button></div>`);
  const d = app.rapporto.dati;
  const oggi = oggiIso();
  // con «Da orario contrattuale» non ci sono orari da firmare né giorni senza orari
  if (usaTimbri(d) && d?.dataAssunzione && oggi >= d.dataAssunzione) {
    const [anno, mese] = oggi.split('-').map(Number);
    const scorso = mese === 1 ? `${anno - 1}-12` : `${anno}-${String(mese - 1).padStart(2, '0')}`;
    const prest = app.prestazioni || [];
    // orari del mese scorso da firmare
    if (scorso >= d.dataAssunzione.slice(0, 7) && prest.some((p) => p.data.startsWith(scorso))) {
      const [a, m] = scorso.split('-').map(Number);
      const firmato = (app.firmeOrari || []).some((f) => f.anno === a && f.mese === m && f.lavoratrice_at);
      if (!firmato) righe.push(`<div class="riga-dafare"><span>${t('firmaOrariDi', { mese: `${linguaCorrente() === 'en' ? meseT(m) : meseT(m).toLowerCase()} ${a}` })}</span><button type="button" class="primario piccolo" data-vai-ore="${scorso}">${t('firmaBreve')}</button></div>`);
    }
    // giorni di lavoro passati senza orari
    const conOrari = new Set(prest.map((p) => p.data));
    const mancanti = calendarioMese(condizioniMese(d, anno, mese), anno, mese)
      .filter((g) => g.attivo && g.data < oggi && !g.festivita && g.oreProgrammate > 0 && !conOrari.has(g.data)).length;
    if (mancanti) righe.push(`<div class="riga-dafare"><span>${t('giorniSenzaOrari', { n: mancanti })}</span><button type="button" class="secondario piccolo" data-vai-ore>${t('apri')}</button></div>`);
  }
  return righe.length ? `<section class="card lav-dafare"><h2>${t('daFare')}${aiuto('daFare')}</h2>${righe.join('')}</section>` : '';
}

// ---------- Cedolini ----------
export function mostraLavoratrice(root, ctx) {
  const { ricaricaDati } = ctx;
  const visibili = app.cedolini.filter((c) => c.stato !== 'bozza').sort((a, b) => b.anno - a.anno || b.mese - a.mese);
  if (!visibili.length) {
    root.innerHTML = `${cardDaFare(visibili)}<p class="vuoto">${t('nessunCedolino')}</p>`;
    collegaVaiOre(root, ctx);
    return;
  }
  const ultimo = visibili[0].risultato.contatori;
  root.innerHTML = `
    <h1 class="titolo-pagina">${t('tabCedolini')}${aiuto('cedolini')}</h1>
    ${cardDaFare(visibili)}
    <section class="card">
      <div class="cifre">
        <div><span class="etichetta">${t('ferieResidue')}</span><span class="valore">${num(ultimo.ferieResidueOre, 1)} ${t('ore')}</span></div>
        <div><span class="etichetta">${t('tfr')}</span><span class="valore">${eur(ultimo.tfrAccantonato)}</span></div>
        ${((p) => (p && !p.mensile ? `<div><span class="etichetta">${t('permessiResidui')}</span><span class="valore">${num(Math.max(0, p.residue), 1)} ${t('ore')}</span></div>` : ''))(
          saldoPermessi(app.rapporto.dati, visibili.map((c) => ({ anno: c.anno, presenze: { orePermessi: (c.risultato?.voci || []).filter((v) => v.codice === 'PER').reduce((x, v) => x + (v.quantita || 0), 0) } })), Number(oggiIso().slice(0, 4))))}
      </div>
      <p class="nota">${t('aggiornati')}${aiuto('saldi')}</p>
    </section>
    <ul class="lista-mesi">
      ${visibili.map((c) => `
        <li class="riga-lav">
          <span class="mese">${meseT(c.mese)} ${c.anno}</span>
          <span class="netto">${eur(c.risultato.netto)}</span>
          <span class="azioni-lav">
            <button type="button" class="secondario" data-vedi="${c.id}">${t('vedi')}</button>
            ${c.ricevuta_at
              ? `<span class="nota">✍︎ ${t('ricevutoIl')} ${dataIt(c.ricevuta_at)}</span>`
              : `<button type="button" class="primario piccolo" data-firma="${c.id}">${t('confermoRicevuto')} ${eur(c.risultato.netto)}</button>`}
          </span>
        </li>`).join('')}
    </ul>
    <dialog class="dlg-firma"></dialog>`;

  root.querySelectorAll('[data-vedi]').forEach((b) => b.addEventListener('click', () => {
    const c = visibili.find((x) => x.id === b.dataset.vedi);
    stampaCedolino({ anno: c.anno, mese: c.mese, risultato: c.risultato }, c, { traduci: true });
  }));
  collegaVaiOre(root, ctx);
  root.querySelectorAll('[data-firma]').forEach((b) => b.addEventListener('click', () => {
    const c = visibili.find((x) => x.id === b.dataset.firma);
    chiediFirma(root.querySelector('.dlg-firma'), t('domandaRicevuta', { importo: eur(c.risultato.netto), mese: `${meseT(c.mese)} ${c.anno}` }), async (png) => {
      await firmaRicevutaConFirma(c.id, png);
      await ricaricaDati();
      toast(t('ricevutaOk'));
      mostraLavoratrice(root, ctx);
    });
  }));
}

function collegaVaiOre(root, ctx) {
  root.querySelector('[data-privacy]')?.addEventListener('click', () => apriPrivacy({ allaFirma: () => mostraLavoratrice(root, ctx) }));
  root.querySelectorAll('[data-vai-ore]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.vaiOre) app.meseOrari = b.dataset.vaiOre; // la pagina degli orari si apre su quel mese
    ctx.vai('lavOre');
  }));
}

/** Riquadro di firma con il dito (o il mouse). Restituisce un PNG compatto. */
export function chiediFirma(dlg, domanda, alConferma) {
  dlg.innerHTML = `
    <form method="dialog" class="form-giorno">
      <h3>${esc(domanda)}</h3>
      <p class="nota">${t('firmaQui')}</p>
      <canvas class="tavola-firma" width="600" height="220" aria-label="${t('firmaQui')}"></canvas>
      <p class="errore" hidden></p>
      <div class="riga fine">
        <button type="button" class="link pulisci">${t('cancella')}</button>
        <button value="annulla" class="secondario">${t('annulla')}</button>
        <button type="button" class="primario ok">${t('conferma')}</button>
      </div>
    </form>`;
  const cv = dlg.querySelector('canvas');
  const ctx = cv.getContext('2d');
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#1a2a6c';
  let disegnando = false, tratti = 0, ultimo = null;
  const punto = (e) => {
    const r = cv.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * cv.width, y: ((e.clientY - r.top) / r.height) * cv.height };
  };
  cv.addEventListener('pointerdown', (e) => { disegnando = true; ultimo = punto(e); cv.setPointerCapture(e.pointerId); e.preventDefault(); });
  cv.addEventListener('pointermove', (e) => {
    if (!disegnando) return;
    const p = punto(e);
    ctx.beginPath(); ctx.moveTo(ultimo.x, ultimo.y); ctx.lineTo(p.x, p.y); ctx.stroke();
    ultimo = p; tratti++;
    e.preventDefault();
  });
  const fine = () => { disegnando = false; };
  cv.addEventListener('pointerup', fine);
  cv.addEventListener('pointercancel', fine);
  dlg.querySelector('.pulisci').addEventListener('click', () => { ctx.clearRect(0, 0, cv.width, cv.height); tratti = 0; });
  dlg.querySelector('.ok').addEventListener('click', async () => {
    const err = dlg.querySelector('.errore');
    if (tratti < 5) { err.textContent = t('firmaVuota'); err.hidden = false; return; }
    const btn = dlg.querySelector('.ok');
    btn.disabled = true;
    try {
      await alConferma(cv.toDataURL('image/png'));
      dlg.close();
    } catch (e) {
      err.textContent = e.message; err.hidden = false; btn.disabled = false;
    }
  });
  dlg.showModal();
}

// ---------- Richieste di ferie e permessi ----------
export function mostraRichiesteLavoratrice(root) {
  const stati = { 'in attesa': t('inAttesa'), approvata: t('approvata'), rifiutata: t('rifiutata') };
  const classi = { 'in attesa': 'bozza', approvata: 'pagato', rifiutata: '' };
  root.innerHTML = `
    <h1 class="titolo-pagina">${t('tabRichieste')}</h1>
    <section class="card">
      <h2>${t('nuovaRichiesta')}${aiuto('nuovaRichiesta')}</h2>
      <form class="form-richiesta">
        <div class="scelte">
          <label class="scelta"><input type="radio" name="tipo" value="F" checked /><span>${t('ferie')}</span></label>
          <label class="scelta"><input type="radio" name="tipo" value="P" /><span>${t('permesso')}</span></label>
        </div>
        <div class="riga">
          <label>${t('dal')}<input type="date" name="dal" required min="${oggiIso()}" /></label>
          <label>${t('al')}<input type="date" name="al" required min="${oggiIso()}" /></label>
        </div>
        <label class="campo-ore-perm" hidden>${t('orePermesso')}<input type="number" name="ore" min="0.5" max="12" step="0.5" inputmode="decimal" /></label>
        <label>${t('nota')}<input name="nota" maxlength="300" /></label>
        <button type="submit" class="primario">${t('invia')}</button>
      </form>
    </section>
    <section class="card">
      <h2>${t('mieRichieste')}${aiuto('mieRichieste')}</h2>
      ${app.richieste.length ? `<ul class="lista-richieste">${app.richieste.map((r) => `
        <li>
          <span><strong>${r.tipo === 'F' ? t('ferie') : t('permesso')}</strong> ${dataIt(r.dal)}${r.al !== r.dal ? ` – ${dataIt(r.al)}` : ''}${r.ore ? ` · ${num(r.ore, 1)} ${t('ore')}` : ''}
            ${r.risposta ? `<br><small>${t('risposta')}: ${esc(r.risposta)}</small>` : ''}</span>
          <span class="azioni-file"><span class="pillola ${classi[r.stato]}">${stati[r.stato]}</span>
          ${r.stato === 'in attesa' ? `<button type="button" class="link ko" data-ritira="${r.id}">${t('ritira')}</button>` : ''}</span>
        </li>`).join('')}</ul>` : `<p class="nota">${t('nessunaRichiesta')}</p>`}
    </section>`;

  const f = root.querySelector('.form-richiesta');
  const campoOre = root.querySelector('.campo-ore-perm');
  const sync = () => { campoOre.hidden = !(f.tipo.value === 'P' && f.dal.value && f.dal.value === f.al.value); };
  f.addEventListener('change', (e) => {
    if (e.target.name === 'dal' && (!f.al.value || f.al.value < f.dal.value)) f.al.value = f.dal.value;
    sync();
  });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!f.dal.value || !f.al.value || f.al.value < f.dal.value) return;
    try {
      await creaRichiesta(app.rapporto.id, {
        tipo: f.tipo.value, dal: f.dal.value, al: f.al.value,
        ore: !campoOre.hidden && f.ore.value ? Number(f.ore.value) : null,
        nota: f.nota.value.trim() || null,
      });
      app.richieste = await caricaRichieste(app.rapporto.id);
      toast(t('inviata'));
      mostraRichiesteLavoratrice(root);
    } catch (err) { toast(err.message, 'ko'); }
  });
  root.querySelectorAll('[data-ritira]').forEach((b) => b.addEventListener('click', async () => {
    try {
      await ritiraRichiesta(b.dataset.ritira);
      app.richieste = await caricaRichieste(app.rapporto.id);
      mostraRichiesteLavoratrice(root);
    } catch (err) { toast(err.message, 'ko'); }
  }));
}

// ---------- Documenti condivisi ----------
export function mostraDocumentiLavoratrice(root) {
  const privacy = privacyAttuale(app.privacy);
  root.innerHTML = `
    <h1 class="titolo-pagina">${t('docCondivisi')}${aiuto('documenti')}</h1>
    <section class="card">
      ${app.documenti.length ? `<ul class="lista-file">${app.documenti.map((d) => `
        <li><button type="button" class="link apri" data-id="${d.id}">${esc(d.nome)}</button><small>${dataIt(d.created_at)}</small></li>`).join('')}</ul>`
        : `<p class="nota">${t('nessunDocumento')}</p>`}
    </section>
    <section class="card card-privacy">
      <h2>${t('privacyTitolo')}${aiuto('privacy')}</h2>
      <p class="nota">${privacy ? `✍︎ ${t('privacyFirmataIl')} ${dataIt(privacy.lavoratrice_at)}` : t('privacyDaFirmare')}</p>
      <button type="button" class="${privacy ? 'secondario' : 'primario'}" data-privacy>${privacy ? t('vedi') : t('privacyLeggi')}</button>
    </section>`;
  root.querySelector('[data-privacy]').addEventListener('click', () => apriPrivacy({ allaFirma: () => mostraDocumentiLavoratrice(root) }));
  root.querySelectorAll('.apri').forEach((b) => b.addEventListener('click', () => apriFile(app.documenti.find((d) => d.id === b.dataset.id))));
}
