// Presenze giorno per giorno e cedolino del mese.
import { usaTimbri } from '../engine/prestazioni.js';
import { app, catenaCorrente, puoModificare, isFamiliare, eur, num, esc, dataIt, oggiIso, nomeMeseMaiusc, toast } from '../stato.js';
import { conferma } from './dialogo.js';
import { calcolaCatena, chiaveMese } from '../engine/catena.js';
import { giorniMese, TIPI } from '../engine/presenze.js';
import { nomeFestivita, tipologia } from '../engine/tabelle.js';
import { condizioniMese } from '../engine/variazioni.js';
import { salvaCedolino } from '../lib/dati.js';
const stampaCedolino = async (...a) => (await import('./stampe.js')).stampaCedolino(...a);
import { cardRichieste } from './richieste.js';
import { apriBonifico } from './bonifico.js';
import { cardOre } from './oreApprova.js';
import { aiuto } from './aiuto.js';
import { isProvvisorio, giaConguagliati } from '../engine/conguaglio.js';
const apriRiconciliazione = async (...a) => (await import('./riconcilia.js')).apriRiconciliazione(...a);

const STATI = { 'da fare': 'Da preparare', bozza: 'Bozza', confermato: 'Confermato', pagato: 'Pagato' };
const GSETT = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
const SIGLE = { L: '', F: 'Ferie', M: 'Malattia', P: 'Permesso', A: 'Assente', '': '' };

let meseDaAprire = null;
/** Alla prossima apertura di Presenze si apre direttamente questo mese. */
export const apriMese = (anno, mese) => { meseDaAprire = { anno, mese }; };

export function mostraMesi(root, ctx) {
  const d = app.rapporto?.dati;
  if (!d) { ctx.vai('impostazioni'); return; }
  const catena = catenaCorrente();
  // aggiunge il mese successivo per poter preparare in anticipo
  const ultimo = catena[catena.length - 1];
  if (ultimo && !d.dataCessazione) {
    const a = ultimo.mese === 12 ? ultimo.anno + 1 : ultimo.anno;
    const m = ultimo.mese === 12 ? 1 : ultimo.mese + 1;
    const ext = calcolaCatena(d, app.cedolini, { anno: a, mese: m });
    if (ext.length > catena.length) catena.push(ext[ext.length - 1]);
  }
  if (!catena.length) { anteprimaPrimoMese(root, ctx, d); return; }
  const oggiMese = oggiIso().slice(0, 7);

  root.innerHTML = `
    <div class="card-testa"><h1 class="titolo-pagina">Presenze e cedolini</h1>
      <span class="bottoni-testa">${puoModificare() && catena.some((m) => m.stato === 'confermato') ? '<button type="button" class="secondario abbina">Abbina estratto conto</button>' : ''}
      ${usaTimbri(app.rapporto.dati) || app.prestazioni?.length ? '<button type="button" class="secondario vai-orari">Orari di lavoro</button>' : ''}
      <button type="button" class="secondario vai-ferie">Ferie dell'anno</button></span></div>
    <section class="card ore-box" hidden></section>
    <section class="card richieste-box" hidden></section>
    <ul class="lista-mesi">
      ${[...catena].reverse().map((m) => `
        <li><button type="button" data-k="${chiaveMese(m.anno, m.mese)}" class="${chiaveMese(m.anno, m.mese) === oggiMese ? 'corrente' : ''}">
          <span class="mese">${nomeMeseMaiusc(m.mese)} ${m.anno}</span>
          <span class="pillola ${m.stato.replace(' ', '-')}">${STATI[m.stato]}</span>
          <span class="netto">${eur(m.risultato.netto)}</span>
          <span class="firma">${m.salvato?.ricevuta_at ? '✍︎ firmato' : ''}</span>
        </button></li>`).join('')}
    </ul>`;
  cardRichieste(root.querySelector('.richieste-box'), () => mostraMesi(root, ctx));
  cardOre(root.querySelector('.ore-box'), () => mostraMesi(root, ctx));
  root.querySelector('.vai-ferie').addEventListener('click', () => ctx.vai('ferie'));
  root.querySelector('.vai-orari')?.addEventListener('click', () => ctx.vai('orari'));
  root.querySelector('.abbina')?.addEventListener('click', () => apriRiconciliazione(async () => { await ctx.ricaricaDati(); mostraMesi(root, ctx); }));
  root.querySelectorAll('.lista-mesi button').forEach((b) =>
    b.addEventListener('click', () => {
      const [a, m] = b.dataset.k.split('-').map(Number);
      editorMese(root, ctx, a, m);
    })
  );
  if (meseDaAprire) {
    const { anno, mese } = meseDaAprire;
    meseDaAprire = null;
    if (catena.some((m) => m.anno === anno && m.mese === mese)) editorMese(root, ctx, anno, mese);
  }
}

function editorMese(root, ctx, anno, mese) {
  const d = app.rapporto.dati;
  const dm = condizioniMese(d, anno, mese); // orario e paga in vigore nel mese
  const salvato = app.cedolini.find((c) => c.anno === anno && c.mese === mese) || null;
  const giorniSalvati = structuredClone(salvato?.presenze?.giorni ?? {});
  const extra = structuredClone(salvato?.presenze?.extra ?? {});
  let stato = salvato?.stato ?? 'da fare';
  const modificabile = () => puoModificare() && (stato === 'bozza' || stato === 'da fare');

  const calcola = () => {
    const altri = app.cedolini.filter((c) => !(c.anno === anno && c.mese === mese));
    const questo = { anno, mese, stato: modificabile() ? 'bozza' : stato, presenze: { giorni: giorniSalvati, extra }, risultato: salvato?.risultato };
    const cat = calcolaCatena(d, [...altri, questo], { anno, mese });
    return cat[cat.length - 1];
  };

  root.innerHTML = `
    <div class="testa-editor">
      <button type="button" class="link indietro">‹ Tutti i mesi</button>
      <h1 class="titolo-pagina">${nomeMeseMaiusc(mese)} ${anno}</h1>
    </div>
    <div class="stato-editor"></div>
    <section class="card">
      <div class="card-testa"><h2>Presenze${aiuto('presCalendario')}</h2><span class="nota suggerimento-tocco"></span></div>
      <div class="calendario" role="grid"></div>
      <div class="legenda">
        <span><i class="t-L"></i>Lavorato</span><span><i class="t-F"></i>Ferie</span><span><i class="t-M"></i>Malattia</span>
        <span><i class="t-P"></i>Permesso</span><span><i class="t-A"></i>Assente</span><span><i class="t-fest"></i>Festività</span>
      </div>
      <div class="riga strumenti-presenze"></div>
    </section>
    <section class="card anteprima"></section>
    <div class="azioni-mese"></div>
    <dialog class="dlg-giorno"></dialog>`;

  root.querySelector('.indietro').addEventListener('click', () => mostraMesi(root, ctx));
  const cal = root.querySelector('.calendario');
  const ant = root.querySelector('.anteprima');
  const az = root.querySelector('.azioni-mese');
  const dlg = root.querySelector('.dlg-giorno');
  const strumenti = root.querySelector('.strumenti-presenze');
  const st = root.querySelector('.stato-editor');

  function disegna() {
    const giorni = giorniMese(dm, anno, mese, giorniSalvati);
    const vuoti = giorni[0].giornoSettimana - 1;
    const mod = modificabile();
    root.querySelector('.suggerimento-tocco').textContent = mod ? 'Tocca un giorno per modificarlo' : '';
    cal.innerHTML = GSETT.map((g) => `<div class="gs">${g}</div>`).join('') +
      '<div class="vuoto-cella"></div>'.repeat(vuoti) +
      giorni.map((g) => {
        const n = Number(g.data.slice(8));
        const ore = g.tipo === 'L' || g.tipo === 'P' ? Number(g.ore) || 0 : 0;
        const cambiato = !!giorniSalvati[g.data];
        return `<button type="button" class="cella t-${g.tipo || 'R'} ${g.festivita ? 'fest' : ''} ${g.attivo ? '' : 'fuori'} ${cambiato ? 'cambiato' : ''}"
          data-d="${g.data}" ${mod && g.attivo ? '' : 'disabled'} title="${g.festivita ? esc(nomeFestivita(g.data, d.santoPatrono)) : ''}">
          <span class="n">${n}</span>
          <span class="info">${g.tipo === 'L' || (g.tipo === 'P' && ore) ? `${num(ore, ore % 1 ? 1 : 0)}h` : SIGLE[g.tipo]}${((x) => (x ? `<b>+${num(x, x % 1 ? 1 : 0)}</b>` : ''))((Number(g.extra) || 0) + (g.straord ? g.straord.diurno + g.straord.notturno + g.straord.oltre40 : 0))}</span>
        </button>`;
      }).join('');
    cal.querySelectorAll('.cella:not([disabled])').forEach((c) => c.addEventListener('click', () => apriGiorno(c.dataset.d)));

    strumenti.innerHTML = mod
      ? `<label>Anticipo TFR in questo mese (€)<input type="number" min="0" step="0.01" name="anticipoTfr" value="${extra.anticipoTfr || ''}" placeholder="0" /></label>
         <button type="button" class="secondario ripristina">Riporta tutto all'orario programmato</button>`
      : (extra.anticipoTfr ? `<p class="nota">Anticipo TFR: ${eur(extra.anticipoTfr)}</p>` : '');
    if (mod) {
      strumenti.querySelector('[name=anticipoTfr]').addEventListener('change', (e) => { extra.anticipoTfr = Number(e.target.value) || 0; disegna(); });
      strumenti.querySelector('.ripristina').addEventListener('click', () => { for (const k of Object.keys(giorniSalvati)) delete giorniSalvati[k]; disegna(); });
    }
    anteprima();
    pulsanti();
  }

  function anteprima() {
    const m = calcola();
    const r = m.risultato;
    ant.innerHTML = `
      <div class="card-testa"><h2>Cedolino${aiuto('presCedolino')}</h2>${r.lordo ? '' : ''}</div>
      ${modificabile() && !usaTimbri(d) ? '<div class="avviso info">Da orario contrattuale: il mese parte dall\'orario previsto. Segna solo assenze, ferie, malattia e straordinari, poi conferma il cedolino.</div>' : ''}
      ${(r.avvisi || []).map((a) => `<div class="avviso attenzione">${esc(a)}</div>`).join('')}
      <table class="tab-cedolino">
        <thead><tr><th>Voce</th><th class="num">Q.tà</th><th class="num">Tariffa</th><th class="num">Importo</th></tr></thead>
        <tbody>
          ${r.voci.map((v) => `<tr><td>${esc(v.descrizione)}</td><td class="num">${v.quantita != null ? `${num(v.quantita)}${v.unita === 'gg' ? ' gg' : v.unita === 'mese' ? ' mese' : ''}` : ''}</td><td class="num">${v.tariffa != null ? num(v.tariffa) : ''}</td><td class="num">${num(v.importo)}</td></tr>`).join('')}
          <tr class="totale"><td colspan="3">Totale lordo</td><td class="num">${num(r.lordo)}</td></tr>
          ${r.trattenute.map((t) => `<tr class="meno"><td colspan="3">${esc(t.descrizione)}</td><td class="num">${num(-t.importo)}</td></tr>`).join('')}
          ${r.anticipoTfr ? `<tr><td colspan="3">Anticipo TFR</td><td class="num">${num(r.anticipoTfr)}</td></tr>` : ''}
          <tr class="netto"><td colspan="3">Netto da pagare</td><td class="num">${eur(r.netto)}</td></tr>
        </tbody>
      </table>
      <div class="cifre piccole">
        <div><span class="etichetta">Contributi da versare</span><span class="valore">${eur(r.contributi.daVersareAInps)}</span><span class="sotto">${num(r.contributi.oreContributive)} h · ${esc(r.contributi.fascia)}</span></div>
        <div><span class="etichetta">Costo per te</span><span class="valore">${eur(r.costoDatore)}</span></div>
        <div><span class="etichetta">Ferie residue</span><span class="valore">${num(r.contatori.ferieResidueOre, 1)} h</span></div>
        <div><span class="etichetta">TFR accantonato</span><span class="valore">${eur(r.contatori.tfrAccantonato)}</span></div>
      </div>`;
  }

  function pulsanti() {
    st.innerHTML = `<span class="pillola ${stato.replace(' ', '-')}">${STATI[stato]}</span>
      ${salvato?.pagato_at ? `<span class="nota">pagato il ${dataIt(salvato.pagato_at)}</span>` : ''}
      ${salvato?.ricevuta_at ? `<span class="nota">✍︎ ricevuta firmata da ${esc(salvato.ricevuta_da)} il ${dataIt(salvato.ricevuta_at)}</span>` : ''}`;
    const mod = puoModificare();
    const b = [];
    if (mod && (stato === 'bozza' || stato === 'da fare')) {
      b.push('<button type="button" class="secondario" data-a="bozza">Salva bozza</button>');
      b.push('<button type="button" class="primario" data-a="conferma">Conferma cedolino</button>');
    }
    if (mod && stato === 'confermato') {
      b.push(`<label class="inline">Pagato il <input type="date" name="dataPagamento" value="${oggiIso()}" /></label>`);
      b.push('<button type="button" class="primario" data-a="pagato">Segna come pagato</button>');
    }
    if (mod && (stato === 'confermato' || stato === 'pagato')) b.push('<button type="button" class="link" data-a="riapri">Riapri per modifiche</button>');
    // il familiare non vede IBAN né la stampa del cedolino, che contiene i dati personali
    if (!isFamiliare() && (stato === 'confermato' || stato === 'pagato')) b.push('<button type="button" class="secondario" data-a="bonifico">Dati per il bonifico</button>');
    if (!isFamiliare()) b.push('<button type="button" class="secondario" data-a="stampa">Stampa / PDF</button>');
    az.innerHTML = b.join('');
    az.querySelectorAll('[data-a]').forEach((x) => x.addEventListener('click', () => azione(x.dataset.a)));
  }

  async function salva(nuovoStato, pagato_at = null) {
    const m = calcola();
    const riga = await salvaCedolino(app.rapporto.id, {
      anno, mese, presenze: { giorni: giorniSalvati, extra }, risultato: m.risultato, stato: nuovoStato, pagato_at,
    });
    await ctx.ricaricaDati();
    return riga;
  }

  async function azione(a) {
    try {
      if (a === 'stampa') { stampaCedolino(calcola(), salvato); return; }
      if (a === 'bonifico') { apriBonifico({ anno, mese, importo: calcola().risultato.netto }); return; }
      if (a === 'bozza') { await salva('bozza'); toast('Bozza salvata'); }
      if (a === 'conferma') {
        const provv = isProvvisorio(calcola().risultato)
          ? ` Attenzione: le tabelle ${anno} non sono ancora inserite. Quando le salverai in Impostazioni → Tabelle, l'eventuale differenza comparirà come conguaglio nel primo cedolino non ancora confermato.`
          : '';
        if (!(await conferma(`I valori vengono fissati e la lavoratrice potrà vedere il cedolino.${provv}`, { titolo: 'Confermare il cedolino?', ok: 'Conferma cedolino' }))) return;
        await salva('confermato'); toast('Cedolino confermato');
      }
      if (a === 'pagato') { await salva('pagato', az.querySelector('[name=dataPagamento]').value || oggiIso()); toast('Segnato come pagato'); }
      if (a === 'riapri') {
        const dove = giaConguagliati(app.cedolini).get(`${anno}-${mese}`);
        if (dove) { toast(`Questo mese è già conguagliato nel cedolino di ${dove.mese}/${dove.anno}: riapri prima quello.`, 'ko'); return; }
        const successivi = app.cedolini.filter((c) => (c.anno > anno || (c.anno === anno && c.mese > mese)) && c.stato !== 'bozza');
        const msg = successivi.length
          ? `Ci sono ${successivi.length} cedolini successivi già confermati: se cambi questo mese, i loro contatori non si aggiornano finché non li riapri. Riaprire comunque?`
          : 'Il cedolino torna in bozza e i valori verranno ricalcolati. Riaprire?';
        if (!(await conferma(msg, { titolo: 'Riaprire il cedolino?', ok: 'Riapri' }))) return;
        await salva('bozza'); toast('Cedolino riaperto');
      }
      editorMese(root, ctx, anno, mese);
    } catch (e) {
      toast(`Errore: ${e.message}`, 'ko');
    }
  }

  function apriGiorno(data) {
    const g = giorniMese(dm, anno, mese, giorniSalvati).find((x) => x.data === data);
    const [a, m, gg] = data.split('-');
    dlg.innerHTML = `
      <form method="dialog" class="form-giorno">
        <h3>${GSETT[g.giornoSettimana - 1]} ${Number(gg)}/${Number(m)}/${a}${g.festivita ? ` · <span class="fest-nome">${esc(nomeFestivita(data, d.santoPatrono))}</span>` : ''}</h3>
        <p class="nota">Orario programmato: ${g.oreProgrammate} h${g.festivita ? ' · la festività è pagata comunque (1/6 dell\'orario settimanale)' : ''}</p>
        <div class="scelte">${Object.entries(TIPI).map(([k, v]) => `<label class="scelta"><input type="radio" name="tipo" value="${k}" ${g.tipo === k ? 'checked' : ''}/><span>${v}</span></label>`).join('')}</div>
        <div class="riga">
          <label class="campo-ore"><span class="et-ore">Ore lavorate</span><input type="number" name="ore" min="0" max="16" step="0.25" inputmode="decimal" value="${g.ore ?? g.oreProgrammate}" /></label>
          <label>Straordinario<input type="number" name="extra" min="0" max="12" step="0.25" inputmode="decimal" value="${g.extra || ''}" placeholder="0" /></label>
          <label>Tipo<select name="extraTipo"><option value="diurno">Diurno +25%</option><option value="notturno" ${g.extraTipo === 'notturno' ? 'selected' : ''}>Notturno +50%</option>${tipologia(dm).mensile ? '' : `<option value="oltre40" ${g.extraTipo === 'oltre40' ? 'selected' : ''}>Dalla 41ª alla 44ª ora settimanale, 6–22 (+10%)</option>`}</select></label>
        </div>
        ${g.straord ? `<label class="spunta"><input type="checkbox" name="tieni" checked /> Straordinari dagli orari timbrati: ${[[g.straord.oltre40, '+10%'], [g.straord.diurno, '+25%'], [g.straord.notturno, 'notturno +50%']].filter(([h]) => h > 0).map(([h, x]) => `${num(h, 2)} h ${x}`).join(', ')}</label>` : ''}
        <p class="nota">Le ore oltre l'orario programmato, fino a 40 a settimana, sono pagate a tariffa normale (CCNL art. 15); usa "Straordinario" per quelle da maggiorare: oltre le 40 ore e fino alle 44, di giorno, +10%; oltre, +25% di giorno e +50% di notte. Domenica e festività lavorate sono maggiorate del 60% in automatico.</p>
        <label>Nota<input name="nota" value="${esc(g.nota || '')}" placeholder="facoltativa" /></label>
        <div class="riga fine">
          <button value="annulla" class="secondario">Annulla</button>
          <button value="ok" class="primario">Applica</button>
        </div>
      </form>`;
    const f = dlg.querySelector('form');
    const oreCampo = dlg.querySelector('.campo-ore');
    const sync = () => {
      oreCampo.hidden = !['L', 'P'].includes(f.tipo.value);
      dlg.querySelector('.et-ore').textContent = f.tipo.value === 'P' ? 'Ore di permesso' : 'Ore lavorate';
    };
    f.addEventListener('change', sync);
    sync();
    dlg.onclose = () => {
      if (dlg.returnValue !== 'ok') return;
      const rec = { tipo: f.tipo.value };
      if (['L', 'P'].includes(rec.tipo)) rec.ore = Number(f.ore.value) || 0;
      if (Number(f.extra.value)) { rec.extra = Number(f.extra.value); rec.extraTipo = f.extraTipo.value; }
      if (g.straord && rec.tipo === 'L' && f.tieni?.checked) rec.straord = g.straord;
      if (f.nota.value.trim()) rec.nota = f.nota.value.trim();
      const predef = rec.tipo === (g.oreProgrammate > 0 && !g.festivita ? 'L' : '') && (rec.ore ?? 0) === (rec.tipo === 'L' ? g.oreProgrammate : 0) && !rec.extra && !rec.straord && !rec.nota;
      if (predef) delete giorniSalvati[data]; else giorniSalvati[data] = rec;
      disegna();
    };
    dlg.showModal();
  }

  disegna();
}

/** Prima dell'assunzione: anteprima del primo mese (calendario e cedolino stimato), senza nulla da salvare. */
function anteprimaPrimoMese(root, ctx, d) {
  if (!d.dataAssunzione) {
    root.innerHTML = '<div class="avviso info">Inserisci la data di assunzione in Impostazioni → Rapporto: da lì partono presenze e cedolini.</div>';
    return;
  }
  const [anno, mese] = d.dataAssunzione.split('-').map(Number);
  const primo = calcolaCatena(d, [], { anno, mese })[0];
  if (!primo) {
    root.innerHTML = `<div class="avviso info">Il rapporto inizia il ${dataIt(d.dataAssunzione)}.</div>`;
    return;
  }
  const r = primo.risultato;
  const giorni = giorniMese(condizioniMese(d, anno, mese), anno, mese);
  const vuoti = giorni[0].giornoSettimana - 1;
  const festivi = giorni.filter((g) => g.attivo && g.festivita);
  const ultimoGiorno = `${anno}-${String(mese).padStart(2, '0')}-${String(giorni.length).padStart(2, '0')}`;
  const giorniMancanti = Math.round((new Date(`${d.dataAssunzione}T00:00:00`) - new Date(`${oggiIso()}T00:00:00`)) / 86400000);

  root.innerHTML = `
    <div class="card-testa"><h1 class="titolo-pagina">Presenze e cedolini</h1></div>
    <div class="avviso info"><strong>Il rapporto inizia il ${dataIt(d.dataAssunzione)}${giorniMancanti > 0 ? `, tra ${giorniMancanti} giorn${giorniMancanti === 1 ? 'o' : 'i'}` : ''}.</strong>
      Qui sotto vedi come sarà il primo mese con l'orario programmato. Dal primo giorno di lavoro potrai segnare presenze, ferie e malattia.</div>
    <section class="card">
      <div class="card-testa"><h2>${nomeMeseMaiusc(mese)} ${anno}${aiuto('presAnteprima')}</h2><span class="pillola da-fare">Anteprima</span></div>
      <div class="calendario anteprima-cal" aria-label="Calendario di ${nomeMeseMaiusc(mese)} ${anno}">
        ${GSETT.map((g) => `<div class="gs">${g}</div>`).join('')}
        ${'<div class="vuoto-cella"></div>'.repeat(vuoti)}
        ${giorni.map((g) => {
          const n = Number(g.data.slice(8));
          const info = g.tipo === 'L' ? `${num(g.ore, g.ore % 1 ? 1 : 0)}h` : g.festivita && g.attivo ? 'Festa' : '';
          return `<div class="cella t-${g.tipo || 'R'} ${g.festivita ? 'fest' : ''} ${g.attivo ? '' : 'fuori'}" title="${g.festivita ? esc(nomeFestivita(g.data, d.santoPatrono)) : ''}">
            <span class="n">${n}</span><span class="info">${info}</span></div>`;
        }).join('')}
      </div>
      ${festivi.length ? `<p class="nota">Festività pagate anche se non si lavora: ${festivi.map((g) => `${Number(g.data.slice(8))} (${esc(nomeFestivita(g.data, d.santoPatrono))})`).join(', ')}.</p>` : ''}
    </section>
    <section class="card">
      <h2>Cedolino stimato${aiuto('presStimato')}</h2>
      <dl class="tabella-dl">
        <div><dt>Ore lavorate previste</dt><dd>${num(r.oreLavorate, r.oreLavorate % 1 ? 1 : 0)} h</dd></div>
        <div><dt>Retribuzione lorda</dt><dd>${eur(r.lordo)}</dd></div>
        <div><dt>Trattenute della lavoratrice (INPS e Cassa Colf)</dt><dd>−${eur(r.totaleTrattenute)}</dd></div>
        <div class="tot"><dt>Netto da pagare entro il ${dataIt(ultimoGiorno)}</dt><dd>${eur(r.netto)}</dd></div>
      </dl>
      <dl class="tabella-dl">
        <div><dt>Contributi del mese da versare all'INPS (col trimestre)</dt><dd>${eur(r.contributi.daVersareAInps)}</dd></div>
        <div><dt>13ª e TFR che maturano nel mese</dt><dd>${eur(r.accantonamenti.rateoTredicesima + r.accantonamenti.tfrMese)}</dd></div>
        <div class="tot"><dt>Costo del mese per te</dt><dd>${eur(r.costoDatore)}</dd></div>
      </dl>
      ${(r.avvisi || []).map((a) => `<p class="nota">${esc(a)}</p>`).join('')}
      <p class="bottoni-testa"><button type="button" class="secondario vai-cose">Prepara l'inizio</button>
        <button type="button" class="secondario vai-sim">Prova altri costi nel Simulatore</button></p>
    </section>`;
  root.querySelector('.vai-cose').addEventListener('click', () => ctx.vai('cosefare'));
  root.querySelector('.vai-sim').addEventListener('click', () => ctx.vai('simulatore'));
}
