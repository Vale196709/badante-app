// Cruscotto: situazione del mese, contatori, prossime scadenze, avvisi e costi dell'anno.
import { app, catenaCorrente, eur, num, esc, dataIt, oggiIso, nomeMeseMaiusc, isFamiliare } from '../stato.js';
import { reportAnno } from '../engine/report.js';
import { apriBonifico } from './bonifico.js';
import { generaScadenze, avvisiRapporto } from '../engine/scadenze.js';
import { riepilogoAnno, saldoPermessi } from '../engine/annuale.js';
import { condizioniAl } from '../engine/variazioni.js';
import { cardProssima, cardPreparazione } from './cosefare.js';
import { aiuto } from './aiuto.js';

const STATI = { 'da fare': 'Da preparare', bozza: 'Bozza', confermato: 'Confermato', pagato: 'Pagato' };

function grafico(mensile) {
  if (!mensile.length) return '';
  const max = Math.max(...mensile.map((m) => m.costo), 1);
  const W = 100 / 12;
  return `
    <figure class="grafico" aria-label="Costo mensile per il datore">
      <div class="barre">
        ${Array.from({ length: 12 }, (_, i) => {
          const m = mensile.find((x) => x.mese === i + 1);
          const h = m ? Math.max(2, (m.costo / max) * 100) : 0;
          return `<div class="colonna" style="width:${W}%">
            ${m ? `<button type="button" class="barra-dato" style="height:${h}%" aria-label="${nomeMeseMaiusc(i + 1)}: ${eur(m.costo)}">
              <span class="suggerimento">${nomeMeseMaiusc(i + 1)}<br><strong>${eur(m.costo)}</strong><br>netto ${eur(m.netto)}</span>
            </button>` : ''}
          </div>`;
        }).join('')}
      </div>
      <div class="asse">${['G', 'F', 'M', 'A', 'M', 'G', 'L', 'A', 'S', 'O', 'N', 'D'].map((l) => `<span>${l}</span>`).join('')}</div>
    </figure>`;
}

/** Prima dell'assunzione: costo previsto del primo anno e prima scadenza da non perdere. */
function cardPrimoAnno(d, oggi) {
  if (!d.dataAssunzione) return '';
  let rep, prima;
  try {
    const anno = Number(d.dataAssunzione.slice(0, 4));
    rep = reportAnno(d, app.cedolini, anno, oggi, app.fatte);
    prima = generaScadenze(d, [], oggi, app.fatte).filter((x) => !x.fatta && x.data >= oggi)[0];
  } catch { return ''; }
  if (!rep?.previsione?.costo) return '';
  const p = rep.previsione;
  const mesi = rep.mesiPrevisti || 12;
  return `
    <section class="card">
      <div class="card-testa"><h2>Il ${rep.anno} in cifre${aiuto('homeAnnoCifre')}</h2><button type="button" class="link" data-vai="report">Report ›</button></div>
      <div class="cifre-anno">
        <div><small>Costo previsto per te</small><strong>${eur(p.costo)}</strong><small>circa ${eur(p.costo / mesi)} al mese</small></div>
        <div><small>Netto alla lavoratrice</small><strong>${eur(p.netto)}</strong><small>${num(p.ore, 0)} ore nell'anno</small></div>
        <div><small>Contributi INPS e Cassa Colf</small><strong>${eur(p.contributiDovuti)}</strong><small>da versare ogni trimestre</small></div>
      </div>
      ${rep.budget ? `<p class="nota">${p.costo > rep.budget ? `<span class="ko">Oltre il budget di ${eur(rep.budget)} di ${eur(p.costo - rep.budget)}.</span>` : `Entro il budget di ${eur(rep.budget)}.`}</p>` : ''}
      ${prima ? `<button type="button" class="avviso ${prima.data <= addGiorniIso(oggi, 10) ? 'attenzione' : 'info'} avviso-link" data-vai="scadenze">Prima scadenza: <strong>${esc(prima.titolo)}</strong> entro il ${dataIt(prima.data)} ›</button>` : ''}
    </section>`;
}
const addGiorniIso = (iso, n) => new Date(new Date(`${iso}T00:00:00Z`).getTime() + n * 86400000).toISOString().slice(0, 10);

export function mostraHome(root, { vai }) {
  const d = app.rapporto?.dati;
  if (!d) { vai('impostazioni'); return; }
  const oggi = oggiIso();
  const anno = Number(oggi.slice(0, 4));
  const mese = Number(oggi.slice(5, 7));
  const catena = catenaCorrente();
  if (!catena.length || oggi < d.dataAssunzione) {
    root.innerHTML = `<h1 class="titolo-pagina">Riepilogo</h1>${cardPreparazione()}${cardPrimoAnno(d, oggi)}
      <div class="avviso info">Il riepilogo con cedolini, contatori e costi si attiva dal primo mese di lavoro. Intanto puoi preparare l'inizio e provare i costi nel Simulatore.</div>`;
    root.querySelectorAll('[data-vai]').forEach((b) => b.addEventListener('click', () => vai(b.dataset.vai)));
    return;
  }
  const corrente = catena.find((m) => m.anno === anno && m.mese === mese) ?? catena[catena.length - 1];
  const s = corrente.risultato.contatori;
  const scad = generaScadenze(d, catena, oggi, app.fatte).filter((x) => !x.fatta);
  const scadute = scad.filter((x) => x.data < oggi);
  const prossime = scad.filter((x) => x.data >= oggi).slice(0, 4);
  const avvisi = avvisiRapporto(d, catena, oggi);
  const ra = riepilogoAnno(catena, anno);
  const rep = d.budgetAnnuo ? reportAnno(d, app.cedolini, anno, oggi, app.fatte) : null;

  root.innerHTML = `
    <h1 class="titolo-pagina">Riepilogo</h1>
    ${avvisi.map((a) => `<div class="avviso ${a.livello}">${esc(a.testo)}</div>`).join('')}
    ${rep?.scostamentoBudget > 0 ? `<button type="button" class="avviso attenzione avviso-link" data-vai="report">La spesa prevista per il ${anno} (${eur(rep.previsione.costo)}) supera il budget di ${eur(rep.scostamentoBudget)} ›</button>` : ''}
    ${((n) => (n ? `<button type="button" class="avviso info avviso-link" data-vai="mesi">${n} ${n === 1 ? 'giorno' : 'giorni'} di ore segnate dalla lavoratrice da approvare ›</button>` : ''))(app.ore.filter((o) => o.stato === 'in attesa').length)}
    ${app.richieste.some((r) => r.stato === 'in attesa') ? `<button type="button" class="avviso info avviso-link" data-vai="mesi">${((n) => `${n} ${n === 1 ? 'richiesta' : 'richieste'} di ferie o permessi in attesa di risposta`)(app.richieste.filter((r) => r.stato === 'in attesa').length)} ›</button>` : ''}

    ${cardProssima()}

    <section class="card evidenza">
      <div class="card-testa">
        <h2>${nomeMeseMaiusc(corrente.mese)} ${corrente.anno}${aiuto('homeMese')}</h2>
        <span class="pillola ${corrente.stato.replace(' ', '-')}">${STATI[corrente.stato]}</span>
      </div>
      <div class="cifre">
        <div><span class="etichetta">Netto alla lavoratrice</span><span class="valore grande">${eur(corrente.risultato.netto)}</span></div>
        <div><span class="etichetta">Costo per te nel mese</span><span class="valore">${eur(corrente.risultato.costoDatore)}</span></div>
        <div><span class="etichetta">Ore lavorate</span><span class="valore">${num(corrente.risultato.oreLavorate, 1)}</span></div>
      </div>
      <div class="azioni-mese">
        <button type="button" class="secondario" data-vai="mesi">Apri presenze e cedolino</button>
        ${corrente.stato === 'confermato' && !isFamiliare() ? '<button type="button" class="primario paga">Dati per il bonifico</button>' : ''}
      </div>
    </section>

    <section class="card">
      <div class="card-testa"><h2>Contatori${aiuto('homeContatori')}</h2><button type="button" class="link" data-vai="ferie">Ferie dell'anno</button></div>
      <div class="cifre">
        <div><span class="etichetta">Ferie residue</span><span class="valore">${num(s.ferieResidueOre, 1)} h</span><span class="sotto">≈ ${num(s.ferieResidueOre / (Object.values(condizioniAl(d, oggi).orario).reduce((a, b) => a + b, 0) / Object.keys(condizioniAl(d, oggi).orario).length || 1), 1)} giorni</span></div>
        <div><span class="etichetta">TFR accantonato</span><span class="valore">${eur(s.tfrAccantonato)}</span></div>
        <div><span class="etichetta">${d.tredicesimaMensile ? 'Tredicesima' : '13ª maturata'}</span><span class="valore">${d.tredicesimaMensile ? 'mensile' : eur(s.tredicesimaMaturata)}</span></div>
        <div><span class="etichetta">Malattia ${anno}</span><span class="valore">${s.anno === anno ? s.giorniMalattiaAnno : 0} gg</span></div>
        ${((p) => (p ? `<div><span class="etichetta">Permessi retribuiti ${anno}</span><span class="valore${p.residue < 0 ? ' negativo' : ''}">${num(p.residue, 1)} h</span><span class="sotto">usate ${num(p.usate, 1)} su ${num(p.spettanti, 1)}</span></div>` : ''))(saldoPermessi(d, catena, anno))}
      </div>
    </section>

    <section class="card">
      <div class="card-testa"><h2>Scadenze${aiuto('homeScadenze')}</h2><button type="button" class="link" data-vai="scadenze">Tutte</button></div>
      ${scadute.length ? `<ul class="lista-scadenze">${scadute.map((x) => `<li class="scaduta"><span class="data">${dataIt(x.data)}</span><span>${esc(x.titolo)}${x.importo != null ? ` · <strong>${eur(x.importo)}</strong>` : ''}</span></li>`).join('')}</ul>` : ''}
      <ul class="lista-scadenze">${prossime.map((x) => `<li><span class="data">${dataIt(x.data)}</span><span>${esc(x.titolo)}${x.importo != null ? ` · <strong>${eur(x.importo)}</strong>` : ''}</span></li>`).join('') || '<li>Nessuna scadenza imminente.</li>'}</ul>
    </section>

    <section class="card">
      <h2>Anno ${anno}${aiuto('homeAnno')}</h2>
      <div class="cifre">
        <div><span class="etichetta">Costo totale per te</span><span class="valore">${eur(ra.costoDatore)}</span></div>
        <div><span class="etichetta">Netto pagato</span><span class="valore">${eur(ra.netto)}</span></div>
        <div><span class="etichetta">Contributi INPS</span><span class="valore">${eur(ra.versamentiInps)}</span></div>
        <div><span class="etichetta">Ore lavorate</span><span class="valore">${num(ra.oreLavorate, 0)}</span></div>
        ${rep?.budget ? `<div><span class="etichetta">Budget annuo</span><span class="valore">${eur(rep.budget)}</span><span class="sotto">${rep.scostamentoBudget > 0 ? `previsto oltre di ${eur(rep.scostamentoBudget)}` : `margine previsto ${eur(-rep.scostamentoBudget)}`}</span></div>` : ''}
      </div>
      <h3 class="sottotitolo">Costo mensile per te</h3>
      ${grafico(ra.mensile)}
      <p class="nota">I mesi futuri non sono inclusi. Il dettaglio mese per mese è nel prospetto annuale (Documenti).</p>
    </section>`;

  root.querySelectorAll('[data-vai]').forEach((b) => b.addEventListener('click', () => vai(b.dataset.vai)));
  root.querySelector('.paga')?.addEventListener('click', () => apriBonifico({ anno: corrente.anno, mese: corrente.mese, importo: corrente.risultato.netto }));
}
