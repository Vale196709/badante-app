// Documenti stampabili. Si aprono in anteprima; "Stampa" usa la stampa del browser,
// da cui si può anche scegliere "Salva come PDF" (PC e iPhone).
import { app, isTitolare, eur, num, esc, dataIt, oggiIso, nomeMeseMaiusc, indirizzoCompleto } from '../stato.js';
import { leggiFirma } from '../lib/firma.js';
import { oreSettimanali } from '../engine/calcolo.js';
import { riepilogoAnno, contributiDeducibili, detrazioneAssistenza } from '../engine/annuale.js';
import { formattaIban } from '../lib/iban.js';
import { MOTIVI } from '../engine/cessazione.js';
import { REGOLE_CCNL, tipologia } from '../engine/tabelle.js';
import { voceT, meseT } from '../i18n.js';
import { condizioniMese, condizioniAl } from '../engine/variazioni.js';

const GIORNI = ['lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato', 'domenica'];
const CCNL = 'CCNL sulla disciplina del rapporto di lavoro domestico (rinnovo del 28/10/2025) sottoscritto da Fidaldo e Domina con Filcams-CGIL, Fisascat-CISL, Uiltucs e Federcolf';

export function apriStampa(titolo, corpo, { piede = 'verificare i dati prima della firma' } = {}) {
  document.querySelector('.stampa-overlay')?.remove();
  const el = document.createElement('div');
  el.className = 'stampa-overlay';
  el.innerHTML = `
    <div class="stampa-barra">
      <button type="button" class="secondario chiudi">Chiudi</button>
      <span>${esc(titolo)}</span>
      <button type="button" class="primario stampa">Stampa / PDF</button>
    </div>
    <div class="stampa-area"><article class="foglio">${corpo}
      <footer class="foglio-piede">Documento generato il ${dataIt(oggiIso())} con l'app Badante di Maria (v${__VERSIONE__})${piede ? ` · ${piede}` : ''}</footer>
    </article></div>`;
  document.body.appendChild(el);
  document.body.classList.add('in-stampa');
  const prima = document.title;
  document.title = titolo;
  el.querySelector('.chiudi').addEventListener('click', () => { el.remove(); document.body.classList.remove('in-stampa'); document.title = prima; });
  el.querySelector('.stampa').addEventListener('click', () => window.print());
}

const parti = (d) => `
  <table class="parti"><tr>
    <td><span class="et">Datore di lavoro</span><strong>${esc(d.datore.nome)}</strong><br>C.F. ${esc(d.datore.cf)}${indirizzoCompleto(d.datore) ? `<br>${esc(indirizzoCompleto(d.datore))}` : ''}</td>
    <td><span class="et">Lavoratrice</span><strong>${esc(d.lavoratrice.nome)}</strong><br>C.F. ${esc(d.lavoratrice.cf || '—')}${indirizzoCompleto(d.lavoratrice) ? `<br>${esc(indirizzoCompleto(d.lavoratrice))}` : ''}</td>
  </tr></table>`;

const firme = (sx = 'Il datore di lavoro', dx = 'La lavoratrice') => `
  <div class="firme"><div><span>${sx}</span></div><div><span>${dx}</span></div></div>`;

const orarioTesto = (d) => Object.entries(d.orario).map(([g, h]) => `${GIORNI[g - 1]} ${num(h, h % 1 ? 1 : 0)} ore`).join(', ');

// ---------- Cedolino ----------
export function stampaCedolino(m, salvato, { traduci = false } = {}) {
  const d = app.rapporto.dati;
  const r = m.risultato;
  const titolo = `Cedolino ${nomeMeseMaiusc(m.mese)} ${m.anno}`;
  // traduzione affiancata per la lavoratrice: il testo italiano resta quello valido
  const tr = (cod) => (traduci && voceT(cod) ? `<br><span class="trad">${esc(voceT(cod))}</span>` : '');
  apriStampa(titolo, `
    <h1>Prospetto paga · ${nomeMeseMaiusc(m.mese)} ${m.anno}${traduci && voceT('titolo') ? `<br><span class="trad">${esc(voceT('titolo'))} · ${esc(meseT(m.mese))} ${m.anno}</span>` : ''}</h1>
    ${parti(d)}
    <p class="meta">Livello ${esc(condizioniMese(d, m.anno, m.mese).livello)} · ${esc(tipologia(d).breve.toLowerCase())} · ${oreSettimanali(condizioniMese(d, m.anno, m.mese).orario)} ore settimanali · assunzione ${dataIt(d.dataAssunzione)}${d.codiceRapportoInps ? ` · cod. rapporto INPS ${esc(d.codiceRapportoInps)}` : ''}</p>
    <table class="dati">
      <thead><tr><th>Voce</th><th class="num">Q.tà</th><th class="num">Tariffa €</th><th class="num">Importo €</th></tr></thead>
      <tbody>
        ${r.voci.map((v) => `<tr><td>${esc(v.descrizione)}${tr(v.codice)}</td><td class="num">${v.quantita != null ? `${num(v.quantita)}${v.unita === 'gg' ? ' gg' : v.unita === 'mese' ? ' mese' : ''}` : ''}</td><td class="num">${v.tariffa != null ? num(v.tariffa) : ''}</td><td class="num">${num(v.importo)}</td></tr>`).join('')}
        <tr class="tot"><td colspan="3">Totale lordo${tr('lordo')}</td><td class="num">${num(r.lordo)}</td></tr>
        ${r.trattenute.map((x) => `<tr><td colspan="3">${esc(x.descrizione)}${tr(x.codice)}</td><td class="num">−${num(x.importo)}</td></tr>`).join('')}
        ${r.anticipoTfr ? `<tr><td colspan="3">Anticipo TFR${tr('anticipo')}</td><td class="num">${num(r.anticipoTfr)}</td></tr>` : ''}
        <tr class="tot grande"><td colspan="3">NETTO DA PAGARE${tr('netto')}</td><td class="num">${eur(r.netto)}</td></tr>
      </tbody>
    </table>
    <h2>Contatori</h2>
    <table class="dati compatta">
      <tr><td>Ferie maturate nel mese / residue</td><td class="num">${num(r.accantonamenti.ferieMaturateOre)} h / ${num(r.contatori.ferieResidueOre)} h</td></tr>
      <tr><td>Rateo tredicesima del mese${d.tredicesimaMensile ? ' (pagato)' : ` · maturata nell'anno ${eur(r.contatori.tredicesimaMaturata)}`}</td><td class="num">${eur(r.accantonamenti.rateoTredicesima)}</td></tr>
      <tr><td>TFR accantonato nel mese / totale</td><td class="num">${eur(r.accantonamenti.tfrMese)} / ${eur(r.contatori.tfrAccantonato)}</td></tr>
      ${r.accantonamenti.rivalutazioneTfr ? `<tr><td>Rivalutazione TFR anno precedente</td><td class="num">${eur(r.accantonamenti.rivalutazioneTfr)}</td></tr>` : ''}
      <tr><td>Giorni di malattia nell'anno</td><td class="num">${r.contatori.giorniMalattiaAnno}</td></tr>
    </table>
    <h2>Contributi del mese</h2>
    <table class="dati compatta">
      <tr><td>Ore retribuite ai fini INPS (${esc(r.contributi.fascia)})</td><td class="num">${num(r.contributi.oreContributive)}</td></tr>
      <tr><td>Contributi INPS: a carico lavoratrice / datore</td><td class="num">${eur(r.contributi.inpsLavoratore)} / ${eur(r.contributi.inpsDatore)}</td></tr>
      <tr><td>Cassa Colf: a carico lavoratrice / datore</td><td class="num">${eur(r.contributi.cassaColfLavoratore)} / ${eur(r.contributi.cassaColfDatore)}</td></tr>
      <tr><td>Totale da versare con il pagoPA trimestrale</td><td class="num">${eur(r.contributi.daVersareAInps)}</td></tr>
    </table>
    <p class="piccolo">Il datore di lavoro domestico non è sostituto d'imposta: nessuna ritenuta IRPEF è applicata.</p>
    ${salvato?.pagato_at ? `<p>Pagato il ${dataIt(salvato.pagato_at)}.</p>` : ''}
    ${salvato?.ricevuta_at ? `<p class="firma-digitale">Ricevuta confermata nell'app da ${esc(salvato.ricevuta_da)} il ${new Date(salvato.ricevuta_at).toLocaleString('it-IT')}.</p>` : ''}
    <p>Per ricevuta della somma netta di ${eur(r.netto)}.</p>
    ${salvato?.ricevuta_firma
      ? `<div class="firme"><div><span>Il datore di lavoro</span></div><div class="con-firma"><img src="${salvato.ricevuta_firma}" alt="Firma della lavoratrice" /><span>La lavoratrice (per ricevuta)</span></div></div>`
      : firme('Il datore di lavoro', 'La lavoratrice (per ricevuta)')}`);
}

const DESCR_TIPO = {
  ore: 'lavoratrice non convivente pagata a ore',
  convivente: 'lavoratrice convivente a tempo pieno',
  conviventePT: 'lavoratrice convivente a tempo parziale',
  notturna: 'assistenza notturna a persona non autosufficiente',
  presenza: 'presenza notturna',
};

// ---------- Lettera di assunzione ----------
/** Luogo della firma: il comune del luogo di lavoro («…, 04019 Terracina (LT)»), altrimenti quello del datore. */
export function luogoFirma(d) {
  const m = /\b\d{5}\s+([^,(]+?)\s*(?:\(|,|$)/.exec(d.luogoLavoro || '');
  return (m ? m[1] : d.datore?.citta || '').trim();
}
export async function stampaLetteraAssunzione() {
  const d = app.rapporto.dati;
  // 1.22: firma del titolare, se l'ha caricata (Impostazioni → Rapporto → Datore di lavoro)
  let firmaDatore = null;
  if (isTitolare()) { try { firmaDatore = await leggiFirma(); } catch { /* script 14 non eseguito */ } }
  const sett = oreSettimanali(d.orario);
  apriStampa('Lettera di assunzione', `
    <h1>Contratto di lavoro domestico</h1>
    <p class="meta">Lettera di assunzione ai sensi del ${CCNL} e del D.Lgs. 152/1997 come modificato dal D.Lgs. 104/2022</p>
    ${parti(d)}
    ${d.lavoratrice.nascita ? `<p>La lavoratrice è nata a ${esc(d.lavoratrice.nascita)}.</p>` : ''}
    <ol class="clausole">
      <li><strong>Inizio e durata.</strong> Il rapporto inizia il ${dataIt(d.dataAssunzione)} ed è a ${d.tipoContratto === 'determinato' ? `tempo determinato fino al ${dataIt(d.dataFineTermine)}` : 'tempo indeterminato'}.</li>
      <li><strong>Periodo di prova.</strong> ${d.giorniProva ? `${d.giorniProva} giorni di lavoro effettivo, durante i quali ciascuna parte può recedere senza preavviso.` : 'Non previsto.'}</li>
      <li><strong>Inquadramento e mansioni.</strong> Livello ${esc(d.livello)} del CCNL, ${esc(DESCR_TIPO[d.tipologia || 'ore'])}. Mansioni: ${esc(d.mansioni)}.</li>
      <li><strong>Luogo di lavoro.</strong> ${esc(d.luogoLavoro || indirizzoCompleto(d.datore) || 'abitazione del datore di lavoro')}.</li>
      <li><strong>Orario.</strong> ${num(sett, sett % 1 ? 1 : 0)} ore settimanali così distribuite: ${orarioTesto(d)}${d.fasciaOraria ? `, di norma nella fascia ${esc(d.fasciaOraria)}` : ''}. Riposo settimanale la domenica.</li>
      <li><strong>Retribuzione.</strong> ${tipologia(d).mensile
        ? `${eur(d.pagaMensile)} lordi al mese, pagati entro la fine del mese con prospetto paga${d.vittoAlloggio ? ', oltre a vitto e alloggio forniti dal datore di lavoro' : ''}. Straordinari e lavoro festivo sono retribuiti secondo il CCNL; ferie, festività, malattia e permessi sono compresi secondo il CCNL.`
        : `${eur(d.pagaOraria)} lordi l'ora, pagati mensilmente entro la fine del mese sulla base delle ore effettivamente prestate, con prospetto paga. Straordinari, festività, ferie, malattia e permessi sono retribuiti secondo il CCNL.`}${d.pagamento?.modalita === 'bonifico' && d.pagamento?.iban ? ` Pagamento con bonifico sul conto ${esc(formattaIban(d.pagamento.iban))}.` : ''}</li>
      <li><strong>Tredicesima.</strong> ${d.tredicesimaMensile ? 'Per accordo tra le parti è corrisposta in ratei mensili insieme alla retribuzione.' : 'È corrisposta a dicembre, in proporzione ai mesi lavorati.'}</li>
      <li><strong>Ferie.</strong> 26 giorni lavorativi l'anno (settimana di 6 giorni), da concordare tra le parti.</li>
      <li><strong>Trattamento di fine rapporto.</strong> Accantonato ogni anno nella misura della retribuzione annua divisa per 13,5 e rivalutato per legge; è possibile un anticipo annuo fino al 70% del maturato.</li>
      <li><strong>Previdenza e assistenza.</strong> Il datore versa i contributi INPS e${d.cassaColf !== false ? ' il contributo di assistenza contrattuale Cas.Sa.Colf,' : ''} trattenendo la quota a carico della lavoratrice. Il rapporto è comunicato all'INPS entro le ore 24 del giorno precedente l'inizio.</li>
      <li><strong>Preavviso.</strong> In caso di recesso si applicano i termini di preavviso del CCNL, ridotti alla metà in caso di dimissioni.</li>
      <li><strong>Rinvio.</strong> Per quanto non previsto si applicano il CCNL citato e le norme di legge.</li>
    </ol>
    <p>Luogo e data: ${esc(luogoFirma(d)) || '______________________'}, ___/___/______</p>
    ${firmaDatore
      ? `<div class="firme firme-alte"><div class="con-firma"><img class="firma-datore-img" src="${esc(firmaDatore)}" alt="Firma del datore di lavoro" /><span>Il datore di lavoro</span></div><div><span>La lavoratrice, per accettazione</span></div></div>`
      : firme('Il datore di lavoro', 'La lavoratrice, per accettazione')}`);
}

// ---------- Informativa privacy ----------
const corpoPrivacy = (x) => `
    <h1>${esc(x.titolo)}</h1>
    <p class="meta">${esc(x.meta)}</p>
    <p><strong>${esc(x.titolare)}:</strong> ${esc(x.titolareDati)}<br><strong>${esc(x.interessata)}:</strong> ${esc(x.interessataDati)}</p>
    <ol class="clausole">${x.punti.map(([t, p]) => `<li><strong>${esc(t)}.</strong> ${esc(p)}</li>`).join('')}</ol>
    <h2>${esc(x.dichTitolo)}</h2>
    <p>${esc(x.dichIntro)}</p>
    <ul class="clausole">${x.dich.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
    <p class="piccolo">${esc(x.dichNota)}</p>`;

/** Informativa con la dichiarazione della lavoratrice: `doc` è il testo (quello salvato, se firmata), `riga` le firme. */
export function stampaPrivacy(doc, riga = null) {
  const quando = (iso) => new Date(iso).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Rome' });
  const box = (chi, png, at, email, nota = '') => `<div>${png ? `<img src="${esc(png)}" alt="Firma: ${esc(chi)}" />` : '<div class="spazio"></div>'}
      <div class="linea">${esc(chi)}${at ? `<br><small>Firmato nell'app il ${quando(at)} dall'accesso ${esc(email)}${nota}</small>` : ''}</div></div>`;
  apriStampa('Informativa privacy', `<div class="privacy-foglio">
    ${corpoPrivacy(doc.it)}
    ${riga ? '' : '<p>Data: ___/___/______</p>'}
    <div class="firme-img">
      ${box('La lavoratrice, per presa visione', riga?.firma_lavoratrice, riga?.lavoratrice_at, riga?.lavoratrice_email, riga?.in_presenza ? ' (in presenza del datore)' : '')}
      ${box('Il datore di lavoro', riga?.firma_datore, riga?.datore_at, riga?.datore_email)}
    </div>
    ${doc.trad ? `<section class="privacy-traduzione" lang="${esc(doc.lingua)}"><p class="meta" lang="it">Traduzione (il testo valido è quello italiano)</p>${corpoPrivacy(doc.trad)}</section>` : ''}
    </div>`, { piede: riga ? `testo versione ${riga.versione}` : 'da firmare' });
}

// ---------- Dichiarazione annuale dei compensi ----------
export function stampaDichiarazione(catena, anno) {
  const d = app.rapporto.dati;
  const a = riepilogoAnno(catena, anno);
  apriStampa(`Dichiarazione compensi ${anno}`, `
    <h1>Dichiarazione dei compensi corrisposti · anno ${anno}</h1>
    <p class="meta">Dichiarazione sostitutiva della certificazione dei redditi per il lavoro domestico (il datore di lavoro domestico non è sostituto d'imposta)</p>
    ${parti(d)}
    <p>Il sottoscritto ${esc(d.datore.nome)} dichiara di aver corrisposto a ${esc(d.lavoratrice.nome)}, per il rapporto di lavoro domestico in essere dal ${dataIt(d.dataAssunzione)}, nel periodo dal ${dataIt(`${anno}-01-01` < d.dataAssunzione ? d.dataAssunzione : `${anno}-01-01`)} al ${dataIt(d.dataCessazione && d.dataCessazione < `${anno}-12-31` ? d.dataCessazione : `${anno}-12-31`)}, le seguenti somme:</p>
    <table class="dati">
      <tr><td>Retribuzioni lorde complessive</td><td class="num">${eur(a.lordo)}</td></tr>
      <tr><td>di cui tredicesima mensilità</td><td class="num">${eur(a.tredicesima)}</td></tr>
      <tr><td>Contributi previdenziali e assistenziali a carico della lavoratrice, trattenuti</td><td class="num">${eur(a.contributiLavoratrice)}</td></tr>
      <tr class="tot"><td>Reddito di lavoro dipendente (retribuzioni meno contributi a carico)</td><td class="num">${eur(a.imponibileFiscale)}</td></tr>
      <tr><td>Anticipi di TFR corrisposti nell'anno</td><td class="num">${eur(a.anticipiTfr)}</td></tr>
      <tr><td>Ore retribuite nell'anno</td><td class="num">${num(a.oreContributive)}</td></tr>
    </table>
    <h2>Dettaglio mensile</h2>
    <table class="dati compatta">
      <thead><tr><th>Mese</th><th class="num">Ore lavorate</th><th class="num">Lordo €</th><th class="num">Netto €</th></tr></thead>
      <tbody>${a.mensile.map((m) => `<tr><td>${nomeMeseMaiusc(m.mese)}</td><td class="num">${num(m.ore)}</td><td class="num">${num(m.lordo)}</td><td class="num">${num(m.netto)}</td></tr>`).join('')}</tbody>
    </table>
    <p class="piccolo">Nessuna ritenuta IRPEF è stata operata. Il documento è rilasciato per gli usi consentiti dalla legge (dichiarazione dei redditi, ISEE, permesso di soggiorno).</p>
    <p>Luogo e data: ______________________, ${dataIt(oggiIso())}</p>
    ${firme('Il datore di lavoro', 'La lavoratrice, per ricevuta')}`);
}

// ---------- Prospetto annuale per il datore ----------
export function stampaProspettoAnnuale(catena, anno) {
  const d = app.rapporto.dati;
  const a = riepilogoAnno(catena, anno);
  const ded = contributiDeducibili(catena, anno, app.versamenti);
  apriStampa(`Prospetto costi ${anno}`, `
    <h1>Prospetto dei costi · anno ${anno}</h1>
    ${parti(d)}
    <table class="dati compatta">
      <thead><tr><th>Mese</th><th class="num">Q.tà</th><th class="num">Lordo €</th><th class="num">Netto €</th><th class="num">Costo datore €</th><th>Stato</th></tr></thead>
      <tbody>${a.mensile.map((m) => `<tr><td>${nomeMeseMaiusc(m.mese)}</td><td class="num">${num(m.ore)}</td><td class="num">${num(m.lordo)}</td><td class="num">${num(m.netto)}</td><td class="num">${num(m.costo)}</td><td>${esc(m.stato)}</td></tr>`).join('')}
      <tr class="tot"><td>Totale</td><td class="num">${num(a.oreLavorate)}</td><td class="num">${num(a.lordo)}</td><td class="num">${num(a.netto)}</td><td class="num">${num(a.costoDatore)}</td><td></td></tr></tbody>
    </table>
    <table class="dati">
      <tr><td>Contributi INPS e Cas.Sa.Colf da versare (quota datore + lavoratrice)</td><td class="num">${eur(a.versamentiInps)}</td></tr>
      <tr><td>di cui a carico del datore</td><td class="num">${eur(a.contributiDatore)}</td></tr>
      <tr><td>TFR maturato nell'anno</td><td class="num">${eur(a.tfrMaturato)}</td></tr>
      <tr class="tot"><td>Contributi a carico del datore pagati nell'anno (4° trim. ${anno - 1} + 1°–3° trim. ${anno})${ded.trimestriRegistrati ? ` · ${ded.trimestriRegistrati} trimestri da pagamenti registrati` : ' · stima dai cedolini'}</td><td class="num">${eur(ded.pagati)}</td></tr>
      <tr><td>Importo deducibile dal reddito (massimo ${eur(ded.massimo)})</td><td class="num">${eur(ded.deducibili)}</td></tr>
    </table>
    <p class="piccolo">Il costo del datore comprende retribuzione, rateo di tredicesima, contributi a suo carico e TFR maturato. La deduzione vale per i contributi effettivamente pagati nell'anno solare: conservare le ricevute pagoPA. Le spese per l'assistenza di persone non autosufficienti possono dare diritto a un'ulteriore detrazione, a condizioni di reddito: verificare con il CAF.</p>`);
}

// ---------- Prospetto TFR ----------
export function stampaTfr(catena) {
  const d = app.rapporto.dati;
  let righe = '';
  for (const m of catena) {
    const r = m.risultato;
    righe += `<tr><td>${nomeMeseMaiusc(m.mese)} ${m.anno}</td><td class="num">${num(r.accantonamenti.tfrMese)}</td><td class="num">${r.accantonamenti.rivalutazioneTfr ? num(r.accantonamenti.rivalutazioneTfr) : ''}</td><td class="num">${r.anticipoTfr ? `−${num(r.anticipoTfr)}` : ''}</td><td class="num">${num(r.contatori.tfrAccantonato)}</td></tr>`;
  }
  const ult = catena[catena.length - 1]?.risultato.contatori.tfrAccantonato ?? 0;
  apriStampa('Prospetto TFR', `
    <h1>Prospetto del trattamento di fine rapporto</h1>
    ${parti(d)}
    <table class="dati compatta">
      <thead><tr><th>Mese</th><th class="num">Quota €</th><th class="num">Rivalutazione €</th><th class="num">Anticipi €</th><th class="num">Fondo €</th></tr></thead>
      <tbody>${righe}<tr class="tot"><td colspan="4">TFR accantonato</td><td class="num">${eur(ult)}</td></tr></tbody>
    </table>
    <p class="piccolo">Quota annua = retribuzione dell'anno (con tredicesima) / 13,5. Rivalutazione annua: 1,5% fisso + 75% dell'inflazione ISTAT di dicembre. Anticipo massimo: ${REGOLE_CCNL.anticipoTfrMassimo * 100}% del maturato, una volta l'anno.</p>`);
}

// ---------- Conteggi di fine rapporto ----------
export function stampaCessazione(c) {
  const d = app.rapporto.dati;
  apriStampa('Conteggi di fine rapporto', `
    <h1>Conteggi di fine rapporto</h1>
    ${parti(d)}
    <p class="meta">Cessazione il ${dataIt(c.dataCessazione)} · ${esc(MOTIVI[c.motivo])} · preavviso ${c.giorniPreavviso} giorni</p>
    <table class="dati">
      ${c.voci.map((v) => `<tr><td>${esc(v.descrizione)}</td><td class="num">${num(v.importo)}</td></tr>`).join('')}
      <tr class="tot"><td>Totale lordo spettanze finali</td><td class="num">${eur(c.lordo)}</td></tr>
      <tr><td>Contributi a carico della lavoratrice sulle indennità</td><td class="num">−${num(c.trattenute)}</td></tr>
      <tr class="tot grande"><td>NETTO DA PAGARE</td><td class="num">${eur(c.netto)}</td></tr>
    </table>
    <p class="piccolo">A questi importi si aggiunge lo stipendio dell'ultimo mese, da elaborare in Presenze e cedolini. Contributi a carico del datore sulle indennità: ${eur(c.contributiDatore)}.</p>
    <ul class="piccolo">${c.note.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
    <p>Per ricevuta e a saldo di ogni spettanza relativa al rapporto di lavoro.</p>
    ${firme('Il datore di lavoro', 'La lavoratrice (per ricevuta)')}`);
}

// ---------- Simulatore: confronto di scenari ----------
export function stampaConfronto({ anno, aliquota, intestazioni, righe, nota }) {
  apriStampa('Simulatore: confronto di scenari', `
    <h1>Simulatore: confronto di scenari</h1>
    <p class="meta">Tabelle ${anno} · valori medi mensili su base annua (52 settimane) · aliquota marginale per la stima del risparmio fiscale: ${num(aliquota, 2)}%</p>
    <table class="dati compatta confronto">
      <thead><tr><th></th>${intestazioni.map((h) => `<th class="num">${esc(h.nome)}${h.sotto ? `<br><span class="sotto">${esc(h.sotto)}</span>` : ''}</th>`).join('')}</tr></thead>
      <tbody>${righe.map((r) => `<tr class="${r.ingresso ? 'ingresso' : ''}${r.forte ? ' forte' : ''}"><td>${esc(r.et)}</td>${r.celle.map((c) => `<td class="num">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
    </table>
    <div class="piccolo nota-confronto">${nota}</div>
    <p class="piccolo">Simulazione indicativa, non vincolante: la paga netta è al netto dei soli contributi a carico della lavoratrice. Le agevolazioni fiscali vanno verificate con il commercialista o il CAF.</p>`);
}

// ---------- Pacchetto per commercialista o CAF ----------
export function stampaPacchettoFiscale(catena, anno) {
  const d = app.rapporto.dati;
  const a = riepilogoAnno(catena, anno);
  const ded = contributiDeducibili(catena, anno, app.versamenti);
  const det = detrazioneAssistenza(catena, anno, d);
  const si = (ok) => (ok ? '✓ sì' : '✗ no');
  const trimestri = [{ anno: anno - 1, q: 4 }, { anno, q: 1 }, { anno, q: 2 }, { anno, q: 3 }].map((t) => {
    const mesi = catena.filter((m) => m.anno === t.anno && Math.ceil(m.mese / 3) === t.q);
    const dovuto = mesi.reduce((x, m) => x + m.risultato.contributi.daVersareAInps, 0);
    const v = app.versamenti.find((x) => x.anno === t.anno && x.trimestre === t.q);
    return { ...t, dovuto, v, mesi: mesi.length };
  }).filter((t) => t.mesi);
  const docs = (app.documenti || []).filter((x) => /pagoPA|Contratto/i.test(x.categoria || '') || (x.nome || '').includes(String(anno)));
  apriStampa(`Dati per il 730 · ${anno}`, `
    <h1>Dati per la dichiarazione dei redditi · spese ${anno}</h1>
    <p class="meta">Lavoro domestico: deduzione dei contributi e detrazione delle spese di assistenza (modello 730/${anno + 1} o Redditi PF)</p>
    ${parti(d)}
    ${d.detrazione?.assistito ? `<p>Persona assistita: <strong>${esc(d.detrazione.assistito)}</strong></p>` : ''}

    <h2>1. Contributi previdenziali deducibili · rigo E23</h2>
    ${trimestri.length ? `<table class="dati compatta">
      <thead><tr><th>Trimestre</th><th class="num">Dovuto €</th><th>Pagato il</th><th class="num">Importo pagato €</th></tr></thead>
      <tbody>${trimestri.map((t) => `<tr><td>${t.q}° ${t.anno}</td><td class="num">${num(t.dovuto)}</td><td>${t.v?.data_pagamento ? dataIt(t.v.data_pagamento) : '<em>non registrato</em>'}</td><td class="num">${t.v ? num(Number(t.v.importo)) : ''}</td></tr>`).join('')}</tbody>
    </table>` : `<p>Nessun trimestre di contributi da pagare nel ${anno}: il primo versamento cade nell'anno successivo.</p>`}
    <table class="dati">
      <tr><td>Contributi a carico del datore pagati nel ${anno}${ded.trimestriRegistrati < trimestri.length ? ' (in parte stimati dai cedolini)' : ''}</td><td class="num">${eur(ded.pagati)}</td></tr>
      <tr class="tot"><td>Importo deducibile (massimo ${eur(ded.massimo)})</td><td class="num">${eur(ded.deducibili)}</td></tr>
    </table>
    <p class="piccolo">Si deduce solo la quota a carico del datore, per i versamenti fatti nell'anno solare: il 4° trimestre ${anno} si paga a gennaio ${anno + 1} e va nella dichiarazione successiva.</p>

    <h2>2. Detrazione 19% per l'assistenza personale · righi E8–E10, codice 15</h2>
    <table class="dati">
      <tr><td>Persona assistita non autosufficiente, con certificato medico</td><td class="num">${si(det.requisiti.nonAutosufficiente)}</td></tr>
      <tr><td>Reddito complessivo di chi detrae non superiore a ${eur(det.limiteReddito)}</td><td class="num">${si(det.requisiti.redditoEntroLimite)}</td></tr>
      <tr><td>Pagamenti con bonifico, assegno o carta (non contanti)</td><td class="num">${si(det.requisiti.pagamentoTracciabile)}</td></tr>
      <tr><td>Retribuzioni lorde ${det.perCassa ? `pagate nel ${anno} (${det.mesi} cedolini)` : `di competenza ${anno} (stima: nessun cedolino segnato come pagato)`}</td><td class="num">${eur(det.spesa)}</td></tr>
      <tr><td>Spesa ammessa (massimo ${eur(det.spesaMassima)} per persona assistita)</td><td class="num">${eur(det.base)}</td></tr>
      <tr class="tot"><td>Detrazione d'imposta (19%)</td><td class="num">${det.ammessa ? eur(det.detrazione) : `non spettante${det.detrazionePotenziale ? ` (sarebbe ${eur(det.detrazionePotenziale)})` : ''}`}</td></tr>
    </table>
    <p class="piccolo">Il tetto di ${eur(det.spesaMassima)} vale per ogni persona assistita, anche se la spesa è divisa tra più familiari o più badanti. La detrazione spetta anche se l'assistito non è fiscalmente a carico. Deduzione dei contributi e detrazione si possono sommare.</p>

    <h2>3. Compensi corrisposti alla lavoratrice</h2>
    <table class="dati">
      <tr><td>Retribuzioni lorde di competenza ${anno}</td><td class="num">${eur(a.lordo)}</td></tr>
      <tr><td>di cui tredicesima</td><td class="num">${eur(a.tredicesima)}</td></tr>
      <tr><td>Contributi a carico della lavoratrice trattenuti</td><td class="num">${eur(a.contributiLavoratrice)}</td></tr>
      <tr><td>TFR maturato nell'anno</td><td class="num">${eur(a.tfrMaturato)}</td></tr>
      <tr class="tot"><td>Costo complessivo per il datore</td><td class="num">${eur(a.costoDatore)}</td></tr>
    </table>

    <h2>4. Documenti da portare</h2>
    <ul class="piccolo elenco-doc">
      <li>Ricevute pagoPA dei contributi INPS pagati nel ${anno}${trimestri.filter((t) => t.v).length ? ` (${trimestri.filter((t) => t.v).length} registrate nell'app)` : ''}</li>
      <li>Certificato medico di non autosufficienza della persona assistita</li>
      <li>Prove dei pagamenti degli stipendi (estratto conto o contabili dei bonifici)</li>
      <li>Dichiarazione dei compensi ${anno} firmata dalla lavoratrice (da Documenti → Ogni anno)</li>
      <li>Lettera di assunzione e ricevuta della comunicazione INPS (per il primo anno)</li>
      ${docs.map((x) => `<li>In archivio: ${esc(x.nome || '')} <em>(${esc(x.categoria || '')})</em></li>`).join('')}
    </ul>
    <p class="piccolo">Prospetto preparato con l'app Badante di Maria il ${dataIt(oggiIso())}. Gli importi vanno verificati dal commercialista o dal CAF sulle ricevute originali.</p>`);
}

// ---------- Rendiconto Prestazione universale ----------
export function stampaRendicontoPU(catena, anno) {
  const d = app.rapporto.dati;
  const trimestri = [1, 2, 3, 4].map((q) => ({
    q,
    mesi: catena.filter((m) => m.anno === anno && Math.ceil(m.mese / 3) === q),
    v: app.versamenti.find((x) => x.anno === anno && x.trimestre === q),
  })).filter((t) => t.mesi.length);
  apriStampa(`Rendiconto Prestazione universale ${anno}`, `
    <h1>Rendiconto della Prestazione universale · ${anno}</h1>
    <p class="meta">Spese per il lavoro domestico regolare dell'assistente familiare, da caricare sul sito INPS entro il 10 del mese successivo a ogni trimestre</p>
    ${parti(d)}
    ${d.detrazione?.assistito ? `<p>Persona assistita: <strong>${esc(d.detrazione.assistito)}</strong></p>` : ''}
    ${trimestri.map((t) => `
      <h2>${t.q}° trimestre ${anno}</h2>
      <table class="dati compatta">
        <thead><tr><th>Mese</th><th class="num">Ore</th><th class="num">Netto pagato €</th><th>Pagato il</th><th>Ricevuta firmata</th></tr></thead>
        <tbody>${t.mesi.map((m) => `<tr><td>${nomeMeseMaiusc(m.mese)}</td><td class="num">${num(m.risultato.oreLavorate)}</td><td class="num">${num(m.risultato.netto)}</td>
          <td>${m.salvato?.pagato_at ? dataIt(m.salvato.pagato_at) : '<em>non pagato</em>'}</td><td>${m.salvato?.ricevuta_at ? `✓ ${dataIt(m.salvato.ricevuta_at)}` : '—'}</td></tr>`).join('')}
        <tr class="tot"><td>Totale</td><td class="num">${num(t.mesi.reduce((s, m) => s + m.risultato.oreLavorate, 0))}</td><td class="num">${num(t.mesi.reduce((s, m) => s + m.risultato.netto, 0))}</td><td colspan="2"></td></tr></tbody>
      </table>
      <p class="piccolo">Contributi INPS del trimestre: ${eur(t.mesi.reduce((s, m) => s + m.risultato.contributi.daVersareAInps, 0))}${t.v ? ` · pagati il ${dataIt(t.v.data_pagamento)} (${eur(Number(t.v.importo))})` : ' · pagamento non ancora registrato'}.</p>`).join('')}
    <p class="piccolo">Allegare i cedolini del trimestre firmati per ricevuta (Presenze → mese → Stampa / PDF) e le ricevute pagoPA dei contributi. Prospetto preparato con l'app Badante di Maria il ${dataIt(oggiIso())}.</p>`);
}
