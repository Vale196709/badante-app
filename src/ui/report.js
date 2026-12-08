// Report di sintesi per il datore: quanto costa, quanto costerà, cosa è maturato, cosa c'è da pagare.
import { app, eur, num, esc, dataIt, oggiIso, nomeMeseMaiusc, nomeRapporto } from '../stato.js';
import { reportAnno, sommaReport } from '../engine/report.js';
import { caricaCedolini } from '../lib/dati.js';
import { apriStampa } from './stampe.js';
import { aiuto } from './aiuto.js';

const MESI_BREVI = ['G', 'F', 'M', 'A', 'M', 'G', 'L', 'A', 'S', 'O', 'N', 'D'];
let annoScelto = null;
let ambito = 'questo';
const cacheCedolini = new Map();

const SERIE = [['retribuzione', 'Retribuzione'], ['tredicesima', 'Tredicesima'], ['contributi', 'Contributi'], ['tfr', 'TFR']];

// Barre impilate: il costo di ogni mese diviso nelle sue parti (dalla 1.8).
function grafico(mesi) {
  const max = Math.max(...mesi.map((m) => m.costo), 1);
  return `
    <figure class="grafico" aria-label="Costo mensile diviso in retribuzione, tredicesima, contributi e TFR">
      <div class="legenda-grafico">${SERIE.map(([k, n]) => `<span><i class="s-${k}"></i>${n}</span>`).join('')}<span><i class="prev"></i>Previsione</span></div>
      <div class="barre">
        ${Array.from({ length: 12 }, (_, i) => {
          const m = mesi.find((x) => x.mese === i + 1);
          const h = m ? Math.max(2, (m.costo / max) * 100) : 0;
          return `<div class="colonna" style="width:${100 / 12}%">${m ? `<button type="button" class="barra-dato pila ${m.consuntivo ? '' : 'prevista'}" style="height:${h}%" aria-label="${nomeMeseMaiusc(i + 1)}: ${eur(m.costo)}${m.consuntivo ? '' : ', previsione'}">
            ${[...SERIE].reverse().map(([k]) => (m[k] > 0 ? `<span class="seg s-${k}" style="flex-grow:${m[k]}"></span>` : '')).join('')}
            <span class="suggerimento">${nomeMeseMaiusc(i + 1)}${m.consuntivo ? '' : ' (previsione)'}<br><strong>${eur(m.costo)}</strong>
              ${SERIE.map(([k, n]) => `<br><i class="s-${k}"></i>${n} ${eur(m[k] || 0)}`).join('')}<br>netto ${eur(m.netto)}</span></button>` : ''}</div>`;
        }).join('')}
      </div>
      <div class="asse">${MESI_BREVI.map((l) => `<span>${l}</span>`).join('')}</div>
    </figure>`;
}

function budgetBox(rep) {
  const oltre = rep.scostamentoBudget > 0;
  const perc = Math.min(100, (rep.budgetConsumato || 0) * 100);
  const prev = Math.min(100, (rep.previsione.costo / rep.budget) * 100);
  return `<div class="budget ${oltre ? 'oltre' : ''}">
    <div class="budget-testa"><span>Budget ${eur(rep.budget)}</span><strong>${oltre ? `oltre di ${eur(rep.scostamentoBudget)}` : `margine ${eur(-rep.scostamentoBudget)}`}</strong></div>
    <div class="budget-barra" role="img" aria-label="Speso ${num(perc, 0)}% del budget, previsto ${num(prev, 0)}%"><span class="speso" style="width:${perc}%"></span><span class="previsto" style="width:${prev}%"></span></div>
    <small>Speso ${num(perc, 0)}% · a fine anno ${num((rep.previsione.costo / rep.budget) * 100, 0)}%</small>
  </div>`;
}

function composizione(t) {
  const voci = [['Retribuzione', t.retribuzione, 'retribuzione'], ['Tredicesima', t.tredicesima, 'tredicesima'], ['Contributi INPS e Cassa Colf', t.contributi, 'contributi'], ['TFR', t.tfr, 'tfr']];
  const totale = voci.reduce((a, [, v]) => a + v, 0) || 1;
  return `<ul class="composizione">${voci.map(([n, v, k]) => `
    <li><span class="comp-testa"><span>${n}</span><strong>${eur(v)}</strong></span>
      <span class="comp-barra"><span class="seg s-${k}" style="width:${(v / totale) * 100}%"></span></span>
      <small>${num((v / totale) * 100, 0)}%</small></li>`).join('')}</ul>`;
}

async function dati(anno) {
  const oggi = oggiIso();
  if (ambito === 'questo' || app.rapporti.length < 2) {
    return { rep: reportAnno(app.rapporto.dati, app.cedolini, anno, oggi, app.fatte, { versamenti: app.versamenti }), nomi: [nomeRapporto(app.rapporto)] };
  }
  const lista = [];
  const nomi = [];
  for (const r of app.rapporti.filter((x) => x.ruolo !== 'lavoratrice' && x.dati)) {
    if (!cacheCedolini.has(r.id)) cacheCedolini.set(r.id, r.id === app.rapporto.id ? app.cedolini : await caricaCedolini(r.id));
    const rep = reportAnno(r.dati, cacheCedolini.get(r.id), anno, oggi, r.id === app.rapporto.id ? app.fatte : new Set(), { versamenti: r.id === app.rapporto.id ? app.versamenti : [] });
    if (rep && !rep.vuoto) {
      rep.uscite = rep.uscite.map((u) => ({ ...u, titolo: `${u.titolo} · ${nomeRapporto(r)}` }));
      lista.push(rep); nomi.push(nomeRapporto(r));
    }
  }
  return { rep: sommaReport(lista), nomi };
}

export async function mostraReport(root, { vai }) {
  const d = app.rapporto?.dati;
  if (!d) { vai('impostazioni'); return; }
  const annoOggi = Number(oggiIso().slice(0, 4));
  const primo = Number(d.dataAssunzione.slice(0, 4));
  const anni = [];
  for (let a = Math.max(primo, annoOggi + 1); a >= primo; a--) anni.push(a);
  if (!anni.includes(annoScelto)) annoScelto = anni.includes(annoOggi) ? annoOggi : anni[anni.length - 1];

  root.innerHTML = '<p class="caricamento">Calcolo del report…</p>';
  const { rep, nomi } = await dati(annoScelto);
  const ult = rep?.ultimoConsuntivo;
  const var_ = rep?.variazioneAnnoPrecedente;

  root.innerHTML = `
    <div class="card-testa"><h1 class="titolo-pagina" style="margin-bottom:8px">Report</h1>
      <button type="button" class="secondario stampa-report" ${rep && !rep.vuoto ? '' : 'disabled'}>Stampa / PDF</button></div>
    <div class="riga stretta" style="margin-bottom:16px">
      <select name="anno" aria-label="Anno">${anni.map((a) => `<option ${a === annoScelto ? 'selected' : ''}>${a}</option>`).join('')}</select>
      ${app.rapporti.length > 1 ? `<select name="ambito" aria-label="Rapporti">
        <option value="questo" ${ambito === 'questo' ? 'selected' : ''}>${esc(nomeRapporto(app.rapporto))}</option>
        <option value="tutti" ${ambito === 'tutti' ? 'selected' : ''}>Tutti i rapporti</option></select>` : ''}
    </div>
    ${!rep || rep.vuoto ? `<div class="avviso info">Nel ${annoScelto} il rapporto non è ancora attivo.</div>` : `
    <section class="card evidenza">
      <span class="etichetta">Costo previsto per il ${annoScelto}${ambito === 'tutti' && nomi.length > 1 ? ` · ${nomi.length} rapporti` : ''}</span>
      <span class="valore grande">${eur(rep.previsione.costo)}</span>
      <p class="nota" style="margin-top:6px">${ult ? `Di cui ${eur(rep.consuntivo.costo)} già maturati fino a ${nomeMeseMaiusc(ult.mese).toLowerCase()}` : 'Nessun mese ancora maturato'}${rep.mesiPrevisti ? `; ${rep.mesiPrevisti} ${rep.mesiPrevisti === 1 ? 'mese stimato' : 'mesi stimati'} sull'orario programmato.` : '.'}
        ${var_ != null ? ` Rispetto al ${annoScelto - 1}: ${var_ >= 0 ? '+' : '−'}${num(Math.abs(var_) * 100, 1)}%.` : ''}</p>
      ${rep.budget ? budgetBox(rep) : ''}
    </section>

    <section class="card">
      <div class="cifre">
        <div><span class="etichetta">Costo medio mensile</span><span class="valore">${eur(rep.costoMedioMensile)}</span></div>
        <div><span class="etichetta">Costo per ora lavorata</span><span class="valore">${rep.costoOrario != null ? eur(rep.costoOrario) : '—'}</span><span class="sotto">comprese ferie, festività e assenze pagate</span></div>
        <div><span class="etichetta">Netto pagato</span><span class="valore">${eur(rep.consuntivo.netto)}</span></div>
        <div><span class="etichetta">Contributi da versare</span><span class="valore">${eur(rep.previsione.contributiDovuti)}</span><span class="sotto">nell'anno, quota tua e della lavoratrice</span></div>
        <div><span class="etichetta">Ore lavorate</span><span class="valore">${num(rep.consuntivo.ore, 0)}</span></div>
        <div><span class="etichetta">Malattia</span><span class="valore">${rep.malattiaGiorni} gg</span></div>
      </div>
    </section>

    <section class="card">
      <h2>Costo mese per mese${aiuto('repMese')}</h2>
      ${grafico(rep.mesi)}
    </section>

    <section class="card">
      <h2>Dove vanno i soldi${aiuto('repSoldi')}</h2>
      <p class="nota" style="margin:-4px 0 12px">Previsione per l'intero ${annoScelto}.</p>
      ${composizione(rep.previsione)}
    </section>

    <section class="card">
      <h2>Maturato verso la lavoratrice${aiuto('repMaturato')}</h2>
      <p class="nota" style="margin:-4px 0 12px">Somme già maturate che pagherai più avanti: utile per accantonarle.</p>
      <dl class="tabella-dl">
        <div><dt>TFR accantonato</dt><dd>${eur(rep.impegni.tfr)}</dd></div>
        <div><dt>Ferie non ancora godute (${num(rep.impegni.ferieOre, 1)} h)</dt><dd>${eur(rep.impegni.ferie)}</dd></div>
        <div><dt>Tredicesima maturata</dt><dd>${eur(rep.impegni.tredicesima)}</dd></div>
        <div class="tot"><dt>Totale</dt><dd>${eur(rep.impegni.totale)}</dd></div>
      </dl>
    </section>

    <section class="card">
      <h2>Agevolazioni fiscali ${annoScelto}${aiuto('repAgevolazioni')}</h2>
      <p class="nota" style="margin:-4px 0 12px">Da indicare nella dichiarazione dei redditi dell'anno dopo. Il dettaglio è nel Pacchetto per commercialista o CAF, in Documenti.</p>
      <dl class="tabella-dl">
        <div><dt>Contributi deducibili dal reddito</dt><dd>${eur(rep.fiscale.deducibili)}</dd></div>
        <div><dt>Detrazione 19% per l'assistenza</dt><dd>${rep.fiscale.detrazioneAmmessa ? eur(rep.fiscale.detrazione) : `<span class="nota">non spettante${rep.fiscale.detrazionePotenziale ? ` (potenziale ${eur(rep.fiscale.detrazionePotenziale)})` : ''}</span>`}</dd></div>
      </dl>
      ${!rep.fiscale.detrazioneAmmessa ? `<p class="nota">Per la detrazione servono: assistito non autosufficiente con certificato, reddito fino a 40.000 € e pagamento non in contanti. Si indicano in Impostazioni → Rapporto.</p>` : ''}
    </section>

    <section class="card">
      <h2>Uscite dei prossimi 90 giorni${aiuto('repUscite')}</h2>
      ${rep.uscite.length ? `<ul class="lista-scadenze">${rep.uscite.map((u) => `<li><span class="data">${dataIt(u.data)}</span><span style="flex:1">${esc(u.titolo)}</span><strong class="num">${eur(u.importo)}</strong></li>`).join('')}</ul>
        <p class="totale-uscite"><span>Totale</span><strong>${eur(rep.usciteTotale)}</strong></p>` : '<p class="nota">Nessuna uscita in arrivo.</p>'}
    </section>
    <p class="nota" style="margin:0 16px 16px">I mesi futuri sono stimati con l'orario programmato e le tabelle in vigore; ferie, malattie e straordinari futuri non sono prevedibili.</p>`}`;

  root.querySelector('[name=anno]').addEventListener('change', (e) => { annoScelto = Number(e.target.value); mostraReport(root, { vai }); });
  root.querySelector('[name=ambito]')?.addEventListener('change', (e) => { ambito = e.target.value; mostraReport(root, { vai }); });
  root.querySelector('.stampa-report')?.addEventListener('click', () => stampaReport(rep, annoScelto, nomi));
}

function stampaReport(rep, anno, nomi) {
  const d = app.rapporto.dati;
  apriStampa(`Report ${anno}`, `
    <h1>Report ${anno} · lavoro domestico</h1>
    <p class="meta">${esc(d.datore.nome)} · ${nomi.map(esc).join(', ')} · aggiornato al ${dataIt(oggiIso())}</p>
    <table class="dati">
      <tr><td>Costo previsto per l'anno</td><td class="num"><strong>${eur(rep.previsione.costo)}</strong></td></tr>
      <tr><td>di cui già maturato${rep.ultimoConsuntivo ? ` (fino a ${nomeMeseMaiusc(rep.ultimoConsuntivo.mese).toLowerCase()})` : ''}</td><td class="num">${eur(rep.consuntivo.costo)}</td></tr>
      ${rep.costoAnnoPrecedente != null ? `<tr><td>Costo dell'anno precedente</td><td class="num">${eur(rep.costoAnnoPrecedente)}</td></tr>` : ''}
      <tr><td>Costo medio mensile</td><td class="num">${eur(rep.costoMedioMensile)}</td></tr>
      <tr><td>Costo per ora lavorata</td><td class="num">${rep.costoOrario != null ? eur(rep.costoOrario) : '—'}</td></tr>
      <tr><td>Netto pagato</td><td class="num">${eur(rep.consuntivo.netto)}</td></tr>
      <tr><td>Contributi da versare nell'anno</td><td class="num">${eur(rep.previsione.contributiDovuti)}</td></tr>
      ${rep.budget ? `<tr><td>Budget annuo</td><td class="num">${eur(rep.budget)} (${rep.scostamentoBudget > 0 ? `oltre di ${eur(rep.scostamentoBudget)}` : `margine ${eur(-rep.scostamentoBudget)}`})</td></tr>` : ''}
      <tr><td>Contributi deducibili dal reddito</td><td class="num">${eur(rep.fiscale.deducibili)}</td></tr>
      <tr><td>Detrazione 19% per l'assistenza</td><td class="num">${rep.fiscale.detrazioneAmmessa ? eur(rep.fiscale.detrazione) : 'non spettante'}</td></tr>
    </table>
    <h2>Composizione del costo previsto${aiuto('repComposizione')}</h2>
    <table class="dati compatta">
      <tr><td>Retribuzione</td><td class="num">${eur(rep.previsione.retribuzione)}</td></tr>
      <tr><td>Tredicesima</td><td class="num">${eur(rep.previsione.tredicesima)}</td></tr>
      <tr><td>Contributi a carico del datore</td><td class="num">${eur(rep.previsione.contributi)}</td></tr>
      <tr><td>TFR</td><td class="num">${eur(rep.previsione.tfr)}</td></tr>
    </table>
    <h2>Mese per mese${aiuto('repMese')}</h2>
    <table class="dati compatta">
      <thead><tr><th>Mese</th><th></th><th class="num">Ore</th><th class="num">Netto €</th><th class="num">Costo €</th></tr></thead>
      <tbody>${rep.mesi.map((m) => `<tr><td>${nomeMeseMaiusc(m.mese)}</td><td>${m.consuntivo ? '' : 'stima'}</td><td class="num">${num(m.ore)}</td><td class="num">${num(m.netto)}</td><td class="num">${num(m.costo)}</td></tr>`).join('')}</tbody>
    </table>
    <h2>Maturato verso la lavoratrice${aiuto('repMaturato')}</h2>
    <table class="dati compatta">
      <tr><td>TFR accantonato</td><td class="num">${eur(rep.impegni.tfr)}</td></tr>
      <tr><td>Ferie non godute (${num(rep.impegni.ferieOre, 1)} h)</td><td class="num">${eur(rep.impegni.ferie)}</td></tr>
      <tr><td>Tredicesima maturata</td><td class="num">${eur(rep.impegni.tredicesima)}</td></tr>
      <tr class="tot"><td>Totale</td><td class="num">${eur(rep.impegni.totale)}</td></tr>
    </table>
    <h2>Uscite dei prossimi 90 giorni${aiuto('repUscite')}</h2>
    <table class="dati compatta">${rep.uscite.map((u) => `<tr><td>${dataIt(u.data)}</td><td>${esc(u.titolo)}</td><td class="num">${eur(u.importo)}</td></tr>`).join('')}
      <tr class="tot"><td colspan="2">Totale</td><td class="num">${eur(rep.usciteTotale)}</td></tr></table>
    <p class="piccolo">I mesi indicati come stima sono calcolati sull'orario programmato e sulle tabelle in vigore.</p>`);
}
