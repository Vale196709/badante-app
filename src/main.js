import './style.css';
import { supabase } from './lib/supabase.js';
import { caricaOreSegnate, caricaAccessi } from './lib/dati.js';
import { caricaContesto, caricaCedolini, caricaScadenzeFatte, caricaTabelle, caricaVersamenti, caricaRichieste, caricaDocumenti } from './lib/dati.js';
import { impostaTabellePersonalizzate } from './engine/tabelle.js';
import { LINGUE, linguaCorrente, impostaLingua, t } from './i18n.js';
import { app, esc, nomeRapporto, oggiIso } from './stato.js';
import { ICONE } from './ui/icone.js';
import { mostraLogin } from './ui/login.js';
import { RAPPORTO_VUOTO } from './ui/rapporto.js';
import { mostraHome } from './ui/home.js';
import * as moduloScadenze from './ui/scadenze.js';
import { mostraMesi } from './ui/mesi.js';
import { installaFumetti, chiudiFumetto } from './ui/aiuto.js';
import { applicaLeggibilita, leggiLeggibilita, impostaLeggibilita } from './lib/leggibilita.js';

applicaLeggibilita();
import { attivaSegnalazioni, impostaContestoErrori, segnalaErrore } from './lib/errori.js';

attivaSegnalazioni();
import { mostraAltro } from './ui/altro.js';
import { VERSIONE, dataBuildIt } from './novita.js';
import { controllaBlocco } from './ui/blocco.js';
import { sessioneScaduta } from './lib/sblocco.js';
import { mostraLavoratrice, mostraRichiesteLavoratrice, mostraDocumentiLavoratrice } from './ui/lavoratrice.js';
import { mostraOrariLavoratrice, mostraOrari } from './ui/orari.js';
import { usaTimbri } from './engine/prestazioni.js';
import { svuotaTimbri } from './lib/codaTimbri.js';
import { erroreDiRete } from './lib/codaOre.js';
import { caricaPrestazioni, caricaFirmeOrari, caricaPrivacy } from './lib/dati.js';
import { mostraBenvenuto, benvenutoVisto } from './ui/benvenuto.js';
import { apriProfilo } from './ui/profilo.js';
import { apriCambioPassword, deveCambiarePassword, richiestaRimandata, testi as testiPassword } from './ui/password.js';
import { mostraCoseDaFare, datiCoseDaFare, haAccessoLavoratrice } from './ui/cosefare.js';
import { percorsoInizio } from './engine/workflow.js';
import { privacyFirmata } from './engine/privacy.js';


// Sezioni usate di rado: si scaricano solo quando servono, così la prima apertura è più veloce.
const pigro = (carica, nome) => async (el, ctx) => {
  const chiesta = sezione;
  el.innerHTML = '<p class="caricamento">Caricamento…</p>';
  let m;
  try {
    m = await carica();
  } catch {
    // dopo un aggiornamento dell'app i vecchi file non esistono più: si ricarica la versione nuova
    el.innerHTML = '<p class="caricamento">Aggiorno l\'app…</p>';
    location.reload();
    return;
  }
  if (sezione !== chiesta) return; // nel frattempo si è passati a un'altra sezione
  el.innerHTML = '';
  try {
    await m[nome](el, ctx);
  } catch (e) {
    // una sezione in errore non deve lasciare la pagina bianca
    console.error(e);
    segnalaErrore(e);
    el.innerHTML = `<div class="avviso grave"><strong>Questa pagina non si è aperta.</strong> L'errore è stato annotato in Impostazioni → Registro.
      <p><button type="button" class="secondario riprova">Riprova</button></p></div>`;
    el.querySelector('.riprova').addEventListener('click', () => vai(chiesta));
  }
};
const mostraImpostazioni = pigro(() => import('./ui/impostazioni.js'), 'mostraImpostazioni');
const mostraSimulatore = pigro(() => import('./ui/simulatore.js'), 'mostraSimulatore');
const mostraDocumenti = pigro(() => import('./ui/documenti.js'), 'mostraDocumenti');
// Scadenze è la pagina di apertura (1.20.1): sta nel file principale, così si apre anche senza rete.
// Passa comunque da pigro() per l'avviso con «Riprova» se va in errore.
const mostraScadenze = pigro(async () => moduloScadenze, 'mostraScadenze');
const mostraInfo = pigro(() => import('./ui/info.js'), 'mostraInfo');
const mostraReport = pigro(() => import('./ui/report.js'), 'mostraReport');
const mostraFerie = pigro(() => import('./ui/ferie.js'), 'mostraFerie');
const mostraNotifiche = pigro(() => import('./ui/promemoria.js'), 'mostraNotifiche');
const mostraGuida = pigro(() => import('./ui/guida.js'), 'mostraGuida');
/** Apre la Guida sul capitolo della pagina indicata (pulsante "?"). */
async function apriGuida(perSezione, capitolo = null) {
  try { (await import('./ui/guida.js')).apriGuidaSu(perSezione, capitolo); } catch { /* si apre l'indice */ }
  vai('guida');
}
// "?" dei riquadri (1.15): fumetto breve; "Leggi nella guida" apre il capitolo indicato
installaFumetti({ apriCapitolo: (cap) => apriGuida(sezione, cap) });

const root = document.getElementById('app');
impostaContestoErrori(() => ({ rapportoId: app.rapporto?.id, ruolo: app.rapporto?.ruolo, pagina: sezione, versione: VERSIONE }));
let utenteCorrente;
let recuperoPassword = false; // aperta dal link dell'email "Password dimenticata"
let sezione = null;
const GESTIONE = ['titolare', 'gestore', 'lettore'];
// il familiare guarda soltanto: Riepilogo, Report, Presenze, Cose da fare, Scadenze (1.11)
const CON_FAMILIARE = [...GESTIONE, 'familiare'];

// barra: 'basso' = barra in basso su telefono; 'lato' = colonna laterale su PC
const SEZIONI = {
  // ordine del menu scelto dall'utente: Documenti, Report, Simulatore, Presenze, Riepilogo, Cose da fare, Scadenze, Impostazioni
  // sul telefono la barra in basso ha Riepilogo, Report, Presenze, Cose da fare e Altro (dalla 1.9.3: Riepilogo al posto di Documenti, che passa in "Altro")
  documenti: { titolo: 'Documenti', icona: 'documento', mostra: mostraDocumenti, ruoli: GESTIONE, barra: ['lato'] },
  report: { titolo: 'Report', icona: 'grafico', mostra: mostraReport, ruoli: CON_FAMILIARE, barra: ['basso', 'lato'] },
  simulatore: { titolo: 'Simulatore', icona: 'bilancia', mostra: mostraSimulatore, ruoli: GESTIONE, barra: ['lato'] },
  mesi: { titolo: 'Presenze', titoloLungo: 'Presenze e cedolini', icona: 'calendario', mostra: mostraMesi, ruoli: CON_FAMILIARE, barra: ['basso', 'lato'] },
  home: { titolo: 'Riepilogo', icona: 'casa', mostra: mostraHome, ruoli: CON_FAMILIARE, barra: ['basso', 'lato'] },
  cosefare: { titolo: 'Cose da fare', icona: 'spunta', mostra: mostraCoseDaFare, ruoli: CON_FAMILIARE, barra: ['basso', 'lato'] },
  scadenze: { titolo: 'Scadenze', icona: 'campana', mostra: mostraScadenze, ruoli: CON_FAMILIARE, barra: ['lato'] },
  impostazioni: { titolo: 'Impostazioni', icona: 'ingranaggio', mostra: mostraImpostazioni, ruoli: GESTIONE, barra: ['lato'] },
  altro: { titolo: 'Altro', icona: 'altro', mostra: mostraAltro, ruoli: CON_FAMILIARE, barra: ['basso'] },
  ferie: { titolo: 'Ferie', icona: 'calendario', mostra: mostraFerie, ruoli: CON_FAMILIARE, barra: [] },
  // orari timbrati dalla lavoratrice (1.14): si apre da Presenze
  orari: { titolo: 'Orari di lavoro', icona: 'orologio', mostra: mostraOrari, ruoli: CON_FAMILIARE, barra: [] },
  notifiche: { titolo: 'Notifiche', icona: 'campana', mostra: mostraNotifiche, ruoli: ['familiare'], barra: ['lato'] },
  guida: { titolo: () => (app.rapporto?.ruolo === 'lavoratrice' ? t('guida') : 'Guida'), icona: 'libro', mostra: mostraGuida, ruoli: [...CON_FAMILIARE, 'lavoratrice'], barra: ['lato'] },
  info: { titolo: 'Informazioni', icona: 'documento', mostra: mostraInfo, ruoli: [...CON_FAMILIARE, 'lavoratrice'], barra: [] },
  lavoratrice: { titolo: () => t('tabCedolini'), icona: 'euro', mostra: mostraLavoratrice, ruoli: ['lavoratrice'], barra: ['basso', 'lato'] },
  lavOre: { titolo: () => t('tabOre'), icona: 'orologio', mostra: mostraOrariLavoratrice, se: () => usaTimbri(app.rapporto?.dati), ruoli: ['lavoratrice'], barra: ['basso', 'lato'] },
  lavRichieste: { titolo: () => t('tabRichieste'), icona: 'valigia', mostra: mostraRichiesteLavoratrice, ruoli: ['lavoratrice'], barra: ['basso', 'lato'] },
  lavDocumenti: { titolo: () => t('tabDocumenti'), icona: 'documento', mostra: mostraDocumentiLavoratrice, ruoli: ['lavoratrice'], barra: ['basso', 'lato'] },
};
export const RUOLI = { titolare: 'Titolare', gestore: 'Gestore', lettore: 'Sola lettura', lavoratrice: 'Lavoratrice', familiare: 'Familiare' };
// la barra in basso del telefono si apre con il Riepilogo, poi le altre voci nell'ordine del menu
const perBarraBassa = (voci) => {
  const v = voci.filter(([, s]) => s.barra.includes('basso'));
  return [...v.filter(([k]) => k === 'home'), ...v.filter(([k]) => k !== 'home')];
};
/** La sezione esiste per il ruolo e per le impostazioni del rapporto attivo. */
const ammessa = (nome) => {
  const s = SEZIONI[nome];
  return !!s && s.ruoli.includes(app.rapporto?.ruolo) && (!s.se || s.se());
};
const titolo = (s, lungo = false) => (typeof s.titolo === 'function' ? s.titolo() : (lungo && s.titoloLungo) || s.titolo);
const CHIAVE_RAPPORTO = 'badante-rapporto';

export async function ricaricaDati() {
  if (!app.rapporto?.id) { Object.assign(app, { cedolini: [], fatte: new Set(), versamenti: [], richieste: [], documenti: [], ore: [], prestazioni: [], firmeOrari: [], privacy: null }); impostaTabellePersonalizzate({}); return; }
  const id = app.rapporto.id;
  const lav = app.rapporto.ruolo === 'lavoratrice';
  // «Da orario contrattuale»: la pagina degli orari non c'è più, ma i timbri rimasti senza rete non vanno persi
  if (lav && !usaTimbri(app.rapporto.dati)) await svuotaTimbri(id, erroreDiRete).catch(() => {});
  const [cedolini, fatte, tabelle, versamenti, richieste, documenti, ore, prestazioni, firmeOrari, privacy] = await Promise.all([
    caricaCedolini(id),
    lav ? new Set() : caricaScadenzeFatte(id),
    caricaTabelle(id),
    lav ? [] : caricaVersamenti(id),
    caricaRichieste(id),
    caricaDocumenti(id),
    caricaOreSegnate(id),
    caricaPrestazioni(id),
    caricaFirmeOrari(id),
    app.rapporto.ruolo === 'familiare' ? null : caricaPrivacy(id),
  ]);
  Object.assign(app, { cedolini, fatte, versamenti, richieste, documenti, ore, prestazioni, firmeOrari, privacy });
  // per il percorso "Inizio rapporto": la lavoratrice ha già un accesso o un invito?
  if (app.rapporto.ruolo === 'titolare') {
    try {
      const { accessi, inviti } = await caricaAccessi(id);
      app.rapporto.accessoLavoratrice = [...accessi, ...inviti].some((a) => a.ruolo === 'lavoratrice');
    } catch { /* non indispensabile */ }
  }
  impostaTabellePersonalizzate(tabelle);
}

const normalizza = (r) => {
  if (!r?.dati) return r;
  const d = r.dati;
  return { ...r, dati: { ...RAPPORTO_VUOTO, ...d, datore: { ...RAPPORTO_VUOTO.datore, ...d.datore }, lavoratrice: { ...RAPPORTO_VUOTO.lavoratrice, ...d.lavoratrice } } };
};

/** Cambia il rapporto attivo (id null = nuovo rapporto da creare). */
export async function scegliRapporto(id, bozza = null) {
  app.bozzaRapporto = id === null ? bozza : null; // dati proposti per il nuovo rapporto (es. sostituta)
  try { localStorage.setItem(CHIAVE_RAPPORTO, id ?? ''); } catch { /* memoria non disponibile */ }
  if (id === null) {
    app.rapporto = { id: null, dati: null, ruolo: 'titolare' };
    sezione = 'impostazioni';
    await ricaricaDati();
    disegnaApp();
    return;
  }
  app.rapporto = app.rapporti.find((r) => r.id === id) ?? app.rapporti[0];
  await ricaricaDati();
  if (!ammessa(sezione)) sezione = null;
  disegnaApp();
}

export function vai(nome) {
  // una sezione non prevista per il ruolo (es. un pulsante verso le Impostazioni) riporta al Riepilogo
  if (!ammessa(nome)) nome = app.rapporto?.ruolo === 'lavoratrice' ? 'lavoratrice' : 'home';
  sezione = nome;
  chiudiFumetto();
  root.querySelectorAll('[data-s]').forEach((x) => x.toggleAttribute('aria-current', x.dataset.s === nome));
  // sul telefono le sezioni fuori dalla barra in basso evidenziano "Altro"
  const basso = root.querySelector('.barra-bassa');
  if (basso && !basso.querySelector(`[data-s="${nome}"]`)) basso.querySelector('[data-s=altro]')?.setAttribute('aria-current', '');
  aggiornaPallini();
  root.querySelectorAll('.aiuto-pagina').forEach((x) => { x.hidden = nome === 'guida'; });
  const el = root.querySelector('#contenuto');
  el.dataset.sezione = nome; // le pagine con tabelle larghe usano più spazio su PC
  el.innerHTML = '';
  window.scrollTo(0, 0);
  SEZIONI[nome].mostra(el, { vai, ricaricaDati, scegliRapporto, ricaricaApp: () => mostraApp(app.user) });
}

function disegnaApp() {
  const user = app.user;
  const ruolo = app.rapporto.ruolo;
  const lav = ruolo === 'lavoratrice';
  const visibili = Object.entries(SEZIONI).filter(([k]) => ammessa(k));
  // dopo l'accesso si apre su Scadenze (la lavoratrice sui suoi cedolini)
  if (!sezione || !ammessa(sezione)) sezione = lav ? 'lavoratrice' : app.rapporto.dati ? 'scadenze' : 'impostazioni';
  const piu = app.rapporti.length > 1;

  root.innerHTML = `
    <div class="guscio">
      <aside class="lato" aria-label="Menu">
        <div class="lato-testa">
          <img src="${import.meta.env.BASE_URL}icons/icon-192.png" alt="" width="34" height="34" />
          <div><strong>Badante di Maria</strong><small>${esc(RUOLI[ruolo])}</small></div>
        </div>
        ${piu || ruolo === 'titolare' ? `<label class="scelta-rapporto">Rapporto
          <select class="sel-rapporto">
            ${app.rapporti.map((r) => `<option value="${r.id}" ${r.id === app.rapporto.id ? 'selected' : ''}>${esc(nomeRapporto(r))}</option>`).join('')}
            ${!app.rapporto.id ? '<option value="" selected>Nuovo rapporto</option>' : ''}
            ${!lav ? '<option value="__nuovo">+ Aggiungi rapporto…</option>' : ''}
          </select></label>` : ''}
        <nav class="lato-nav">
          ${visibili.filter(([, s]) => s.barra.includes('lato')).map(([k, s]) => `<button type="button" data-s="${k}">${ICONE[s.icona]}<span>${esc(titolo(s, true))}</span></button>`).join('')}
        </nav>
        <div class="lato-piede">
          ${lav ? `<select class="lingua" aria-label="${t('lingua')}">${Object.entries(LINGUE).map(([k, v]) => `<option value="${k}" ${k === linguaCorrente() ? 'selected' : ''}>${v}</option>`).join('')}</select>` : ''}
          <small>${esc(user.email)}</small>
          <small class="autore">Sviluppata da Valentino</small>
          <button type="button" class="link versione" data-s="info">Versione ${esc(VERSIONE)} · ${esc(dataBuildIt().split(' alle')[0])}</button>
          <button type="button" class="piede-password cambia-password">${ICONE.chiave}<span>${esc(testiPassword().titolo)}</span></button>
          <button type="button" class="esci">${ICONE.esci}<span>${lav ? t('esci') : 'Esci'}</span></button>
        </div>
      </aside>

      <div class="principale">
        <header class="barra-alta">
          <span class="barra-alta-titolo">${esc(app.rapporto.dati ? nomeRapporto(app.rapporto) : 'Badante di Maria')}</span>
          ${lav ? '' : '<button type="button" class="tondo aiuto-pagina" aria-label="Guida di questa pagina" title="Guida di questa pagina">?</button>'}
          ${lav ? `<button type="button" class="tondo aiuto" aria-label="?">?</button>
                   <button type="button" class="tondo profilo-btn" aria-label="${esc(t('profilo'))}">${ICONE.persona}</button>` : ''}
        </header>
        ${lav ? '' : '<button type="button" class="tondo aiuto-pagina aiuto-pc" aria-label="Guida di questa pagina" title="Guida di questa pagina">?</button>'}
        <main id="contenuto" class="contenuto"></main>
      </div>

      <nav class="barra-bassa" aria-label="Sezioni">
        ${perBarraBassa(visibili).map(([k, s]) => `<button type="button" data-s="${k}">${ICONE[s.icona]}<span>${esc(titolo(s))}</span></button>`).join('')}
      </nav>
    </div>`;

  root.querySelectorAll('.esci').forEach((b) => b.addEventListener('click', () => supabase.auth.signOut()));
  // "?": apre la Guida sul capitolo della pagina (per la lavoratrice nella sua lingua; da lì può rivedere il benvenuto)
  root.querySelectorAll('.aiuto, .aiuto-pagina').forEach((x) => x.addEventListener('click', () => apriGuida(sezione)));
  root.querySelector('.profilo-btn')?.addEventListener('click', () => apriProfilo({ ridisegna: disegnaApp }));
  root.querySelectorAll('.cambia-password').forEach((b) => b.addEventListener('click', () => apriCambioPassword()));
  if (lav && !benvenutoVisto()) setTimeout(() => mostraBenvenuto({ allaFine: disegnaApp }), 300);
  else if (recuperoPassword) { recuperoPassword = false; setTimeout(() => apriCambioPassword({ recupero: true }), 400); }
  // password temporanea data dal titolare: si chiede di cambiarla (dopo il benvenuto, per la lavoratrice)
  else if (deveCambiarePassword() && !richiestaRimandata() && !document.querySelector('.foglio-password')) setTimeout(() => apriCambioPassword({ primoAccesso: true }), 400);
  root.querySelector('.testo-piu')?.addEventListener('click', (e) => {
    const v = impostaLeggibilita({ grande: !leggiLeggibilita().grande });
    e.currentTarget.classList.toggle('attivo', v.grande);
    e.currentTarget.setAttribute('aria-pressed', v.grande);
  });
  root.querySelectorAll('.lingua').forEach((s) => s.addEventListener('change', (e) => { impostaLingua(e.target.value); disegnaApp(); }));
  root.querySelector('.sel-rapporto')?.addEventListener('change', (e) => scegliRapporto(e.target.value === '__nuovo' ? null : e.target.value));
  root.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => vai(b.dataset.s)));
  vai(sezione);
}

/** Numero di cose urgenti (in ritardo o da fare entro 10 giorni) su "Cose da fare" e sull'icona dell'app. */
export function aggiornaPallini() {
  let n = 0;
  try {
    if (app.rapporto?.dati && app.rapporto.ruolo !== 'lavoratrice') {
      const { percorso, scadenze } = datiCoseDaFare();
      n = scadenze.filter((x) => x.stato === 'ritardo' || x.stato === 'ora').length
        + (percorso?.passi.filter((p) => p.stato === 'ritardo').length || 0);
      // nell'ultimo mese prima dell'assunzione contano anche i passi di preparazione
      const ini = percorsoInizio(app.rapporto.dati, { fatte: app.fatte, oggi: oggiIso(), accessoLavoratrice: haAccessoLavoratrice(), privacyFirmata: privacyFirmata(app.privacy) });
      if (ini.giorni > 0 && ini.giorni <= 30) n += ini.passi.filter((p) => p.stato === 'ora' || p.stato === 'ritardo').length;
    }
  } catch { n = 0; }
  root.querySelectorAll('[data-s=cosefare]').forEach((b) => {
    b.querySelector('.pallino')?.remove();
    if (n) b.insertAdjacentHTML('beforeend', `<span class="pallino" aria-label="${n} da fare">${n > 9 ? '9+' : n}</span>`);
  });
  try { if ('setAppBadge' in navigator) (n ? navigator.setAppBadge(n) : navigator.clearAppBadge()).catch(() => {}); } catch { /* non supportato */ }
}

async function mostraApp(user) {
  if (!root.querySelector('.avvio')) root.innerHTML = '<p class="caricamento">Caricamento…</p>';
  controllaBlocco(user);
  try {
    app.user = user;
    app.rapporti = (await caricaContesto(user)).map(normalizza);
    let scelto = null;
    try { scelto = localStorage.getItem(CHIAVE_RAPPORTO); } catch { /* */ }
    app.rapporto = app.rapporti.find((r) => r.id === scelto) ?? app.rapporti[0] ?? { id: null, dati: null, ruolo: 'titolare' };
    await ricaricaDati();
  } catch (e) {
    root.innerHTML = `<main class="contenuto"><p class="errore">Impossibile leggere i dati: ${esc(e.message)}</p>
      <button class="secondario" onclick="location.reload()">Riprova</button></main>`;
    return;
  }
  disegnaApp();
}
export { mostraApp };

supabase.auth.onAuthStateChange((evento, session) => {
  const user = session?.user ?? null;
  // arrivo dal link "Password dimenticata": appena l'app è pronta si sceglie la nuova password
  if (evento === 'PASSWORD_RECOVERY') { if (user && utenteCorrente?.id === user.id) apriCambioPassword({ recupero: true }); else recuperoPassword = true; }
  if (user && sessioneScaduta()) { supabase.auth.signOut(); return; }
  if (utenteCorrente !== undefined && (user?.id ?? null) === (utenteCorrente?.id ?? null)) return;
  utenteCorrente = user;
  sezione = null; // nuovo accesso: si riparte dalla pagina di apertura
  setTimeout(() => (user ? mostraApp(user) : mostraLogin(root)), 0);
});

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  // la versione nel nome del file fa ripartire il service worker a ogni aggiornamento, che svuota la cache vecchia
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js?v=${encodeURIComponent(VERSIONE)}`);
  // scarica in anticipo le sezioni caricate al bisogno, così si aprono anche senza rete
  const prepara = () => {
    if (navigator.onLine === false) return;
    for (const c of [() => import('./ui/impostazioni.js'), () => import('./ui/simulatore.js'), () => import('./ui/documenti.js'),
      () => import('./ui/info.js'), () => import('./ui/report.js'), () => import('./ui/ferie.js'), () => import('./ui/guida.js')]) c().catch(() => {});
  };
  window.addEventListener('load', () => ('requestIdleCallback' in window ? requestIdleCallback(prepara, { timeout: 8000 }) : setTimeout(prepara, 4000)));
}
