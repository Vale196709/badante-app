// Gestione degli utenti e degli accessi (solo per il titolare).
// Dalla 1.16, come in Lemmi: crea utente, cambia ruolo, nuova password, disattiva/riattiva, elimina.
import { app, esc, dataIt, toast } from '../stato.js';
import { caricaAccessi, creaInvito, eliminaInvito } from '../lib/dati.js';
import { caricaUtenti, cambiaRuolo, gestisciUtente } from '../lib/utenti.js';
import { generaPassword, emailValida, statoUtente } from '../engine/utenti.js';
import { aiuto } from './aiuto.js';
import { conferma, chiedi } from './dialogo.js';

export const RUOLI = {
  gestore: { nome: 'Gestore', descr: 'Familiare o consulente: inserisce presenze, conferma cedolini, modifica i dati. Non gestisce gli accessi.' },
  familiare: { nome: 'Familiare', descr: 'Vede costi, cedolini, presenze e scadenze senza modificare nulla. Non vede codici fiscali, indirizzi, IBAN né documenti. Può ricevere le notifiche dei promemoria.' },
  lettore: { nome: 'Sola lettura', descr: 'Vede tutto, compresi dati personali e documenti, ma non modifica nulla. È il ruolo dell\'utente automatico dei promemoria.' },
  lavoratrice: { nome: 'Lavoratrice', descr: 'Vede i propri cedolini confermati, ferie e TFR e i documenti condivisi; firma la ricevuta dello stipendio e chiede ferie e permessi. Può scegliere la lingua.' },
};

const PASSI_FUNZIONE = `
  <details class="istruzioni-funzione">
    <summary>Prima volta: attivare la gestione utenti su Supabase</summary>
    <ol class="passi">
      <li>Nel <strong>SQL Editor</strong> di Supabase esegui lo script <code>supabase/10_utenti.sql</code>.</li>
      <li>Apri <strong>Edge Functions → Deploy a new function → Via Editor</strong>, chiamala <strong>gestisci-utenti</strong>, incolla il contenuto di <code>supabase/functions/gestisci-utenti/index.ts</code> e premi <strong>Deploy</strong>.</li>
      <li>Nelle impostazioni della funzione togli la spunta a <strong>Verify JWT with legacy secret</strong> e salva: il controllo di chi chiama lo fa la funzione stessa.</li>
    </ol>
    <p class="nota">Non servono segreti: Supabase dà alla funzione da solo indirizzo e chiave. È gratuito nel piano free.</p>
  </details>`;

const fmtOra = new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const quando = (iso) => (iso ? fmtOra.format(new Date(iso)).replace(',', ' alle') : '');

export async function mostraAccessi(root) {
  if (!app.rapporto?.id) { root.innerHTML = '<p class="vuoto">Salva prima i dati del rapporto.</p>'; return; }
  root.innerHTML = '<p class="caricamento">Caricamento…</p>';
  const rid = app.rapporto.id;
  let base;
  try {
    base = await caricaAccessi(rid);
  } catch (e) {
    root.innerHTML = `<div class="avviso grave">Gli accessi non sono ancora attivi nel database: esegui lo script <code>supabase/02_ruoli.sql</code> nel SQL Editor di Supabase. (${esc(e.message)})</div>`;
    return;
  }
  let utenti = null; // null = script 10 non ancora eseguito
  try { utenti = await caricaUtenti(rid); } catch { utenti = null; }

  const riga = (u) => {
    const st = statoUtente(u);
    return `<li class="utente ${u.disattivato ? 'disattivato' : ''}">
      <div class="u-testa">
        <span><strong>${esc(u.nome || u.email)}</strong>${u.nome ? `<br><small>${esc(u.email)}</small>` : ''}</span>
        <span class="pillola u-${st.classe}">${st.testo}</span>
      </div>
      <small class="u-info">Dal ${dataIt(u.created_at)}${u.ultimo_accesso ? ` · ultimo accesso il ${quando(u.ultimo_accesso)}` : ''}</small>
      <div class="u-azioni">
        <label class="u-ruolo">Ruolo
          <select data-ruolo="${u.user_id}" data-email="${esc(u.email)}" data-prima="${u.ruolo}">
            ${Object.entries(RUOLI).map(([k, r]) => `<option value="${k}" ${k === u.ruolo ? 'selected' : ''}>${r.nome}</option>`).join('')}
          </select></label>
        <button type="button" class="link" data-az="password" data-u="${u.user_id}" data-email="${esc(u.email)}">Nuova password</button>
        <button type="button" class="link" data-az="${u.disattivato ? 'riattiva' : 'disattiva'}" data-u="${u.user_id}" data-email="${esc(u.email)}">${u.disattivato ? 'Riattiva' : 'Disattiva'}</button>
        <button type="button" class="link ko" data-az="elimina" data-u="${u.user_id}" data-email="${esc(u.email)}">Elimina</button>
      </div>
    </li>`;
  };

  const elenco = utenti
    ? utenti.map(riga).join('')
    : base.accessi.map((a) => `<li><span><strong>${esc(a.email)}</strong><br><small>${RUOLI[a.ruolo]?.nome || a.ruolo} · dal ${dataIt(a.created_at)}</small></span></li>`).join('');

  root.innerHTML = `
    <section class="card">
      <h2>Chi può entrare${aiuto('accChi')}</h2>
      <ul class="lista-accessi">
        <li><span><strong>${esc(app.user.email)}</strong><br><small>Titolare · tutto, compresa questa pagina</small></span></li>
        ${elenco}
        ${base.inviti.map((i) => `<li class="in-attesa"><span><strong>${esc(i.email)}</strong><br><small>${RUOLI[i.ruolo]?.nome || i.ruolo} · invito in attesa del primo accesso</small></span>
          <button type="button" class="link ko" data-annulla="${i.id}">Annulla</button></li>`).join('')}
      </ul>
      <div class="esito-utente" aria-live="polite"></div>
    </section>
    ${utenti ? `
    <section class="card">
      <h2>Nuovo utente${aiuto('accAggiungi')}</h2>
      <p class="nota">Crea l'accesso all'app: la persona entra con la sua email e la password temporanea che le comunichi.</p>
      <form class="form-utente" autocomplete="off">
        <label>Email<input name="email" type="email" required inputmode="email" autocomplete="off" /></label>
        <label>Nome (facoltativo)<input name="nome" type="text" maxlength="80" autocomplete="off" placeholder="es. Muoara, Giulia" /></label>
        <fieldset class="ruoli">
          ${Object.entries(RUOLI).map(([k, r], i) => `<label class="scelta-ruolo"><input type="radio" name="ruolo" value="${k}" ${i === 0 ? 'checked' : ''}/><span><strong>${r.nome}</strong><small>${r.descr}</small></span></label>`).join('')}
        </fieldset>
        <label>Password temporanea
          <span class="riga-password"><input name="password" type="text" minlength="8" required autocomplete="new-password" spellcheck="false" />
          <button type="button" class="secondario genera">Genera</button></span></label>
        <button type="submit" class="primario">Crea utente</button>
      </form>
    </section>` : `
    <section class="card">
      <div class="avviso attenzione">Per creare gli utenti direttamente da qui segui i passi qui sotto (una volta sola). Intanto puoi usare il metodo di prima.</div>
      <h2>Aggiungi una persona${aiuto('accAggiungi')}</h2>
      <ol class="passi">
        <li>In Supabase apri <strong>Authentication → Users → Add user → Create new user</strong>, inserisci la sua email e una password provvisoria, spunta <strong>Auto Confirm User</strong>.</li>
        <li>Qui sotto scegli il ruolo e invia l'invito con la stessa email.</li>
      </ol>
      <form class="form-invito">
        <label>Email<input name="email" type="email" required inputmode="email" autocomplete="off" /></label>
        <fieldset class="ruoli">
          ${Object.entries(RUOLI).map(([k, r], i) => `<label class="scelta-ruolo"><input type="radio" name="ruolo" value="${k}" ${i === 0 ? 'checked' : ''}/><span><strong>${r.nome}</strong><small>${r.descr}</small></span></label>`).join('')}
        </fieldset>
        <button type="submit" class="primario">Invia invito</button>
      </form>
    </section>`}
    <section class="card">${PASSI_FUNZIONE}</section>`;

  const esito = root.querySelector('.esito-utente');
  const mostraPassword = (titolo, email, password) => {
    esito.innerHTML = `<div class="avviso ok riquadro-password">
      <strong>${esc(titolo)}</strong><br>
      Email: <strong>${esc(email)}</strong><br>
      Password temporanea: <strong class="pw">${esc(password)}</strong>
      <button type="button" class="link copia-pw">Copia</button>
      <p class="nota">La password non verrà più mostrata: comunicala alla persona insieme all'indirizzo dell'app.</p></div>`;
    esito.querySelector('.copia-pw').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(`Indirizzo: ${location.origin}${location.pathname}\nEmail: ${email}\nPassword: ${password}`); toast('Copiato'); } catch { toast('Copia non riuscita: seleziona il testo', 'ko'); }
    });
    esito.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // ---------- nuovo utente ----------
  const form = root.querySelector('.form-utente');
  if (form) {
    form.password.value = generaPassword();
    form.querySelector('.genera').addEventListener('click', () => { form.password.value = generaPassword(); });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = form.email.value.trim().toLowerCase();
      const nome = form.nome.value.trim();
      const ruolo = form.ruolo.value;
      const password = form.password.value;
      if (!emailValida(email)) { toast('Email non valida', 'ko'); return; }
      if (email === app.user.email.toLowerCase()) { toast('Sei già il titolare', 'ko'); return; }
      if (password.length < 8) { toast('La password deve avere almeno 8 caratteri', 'ko'); return; }
      if (!(await conferma(`${email} con il ruolo «${RUOLI[ruolo].nome}».`, { titolo: 'Creare l\'utente?', ok: 'Crea utente' }))) return;
      const btn = form.querySelector('[type=submit]');
      btn.disabled = true;
      try {
        await gestisciUtente({ azione: 'crea', rapporto_id: rid, email, nome, ruolo, password });
        toast('Utente creato');
        await mostraAccessi(root);
        mostraPasswordDopo(root, 'Utente creato', email, password);
      } catch (err) { toast(err.message, 'ko'); btn.disabled = false; }
    });
  }

  // ---------- vecchio invito (script 10 non ancora eseguito) ----------
  root.querySelector('.form-invito')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    const email = f.email.value.trim();
    if (!emailValida(email)) return;
    if (email.toLowerCase() === app.user.email.toLowerCase()) { toast('Sei già il titolare', 'ko'); return; }
    try { await creaInvito(rid, email, f.ruolo.value); toast('Invito registrato'); mostraAccessi(root); } catch (err) { toast(`Errore: ${err.message}`, 'ko'); }
  });
  root.querySelectorAll('[data-annulla]').forEach((b) => b.addEventListener('click', async () => {
    if (!(await conferma('La persona non riceverà l\'accesso.', { titolo: 'Annullare l\'invito?', ok: 'Annulla l\'invito', annulla: 'Indietro', pericolo: true }))) return;
    try { await eliminaInvito(b.dataset.annulla); mostraAccessi(root); } catch (err) { toast(`Errore: ${err.message}`, 'ko'); }
  }));

  // ---------- cambio di ruolo ----------
  root.querySelectorAll('[data-ruolo]').forEach((sel) => sel.addEventListener('change', async () => {
    const nuovo = sel.value;
    if (!(await conferma(`${sel.dataset.email}: da «${RUOLI[sel.dataset.prima]?.nome}» a «${RUOLI[nuovo].nome}».\n\nDal prossimo accesso vedrà solo ciò che il nuovo ruolo consente.`, { titolo: 'Cambiare il ruolo?', ok: 'Cambia ruolo' }))) { sel.value = sel.dataset.prima; return; }
    try { await cambiaRuolo(rid, sel.dataset.ruolo, nuovo); toast('Ruolo cambiato'); sel.dataset.prima = nuovo; } catch (err) { sel.value = sel.dataset.prima; toast(`Errore: ${err.message}`, 'ko'); }
  }));

  // ---------- password, disattiva, riattiva, elimina ----------
  const DOMANDE = {
    password: (c) => ['Nuova password temporanea?', `${c}: la vecchia password smette di funzionare. Ti mostro la nuova da comunicarle; al primo accesso le verrà chiesto di sceglierne una sua.`],
    disattiva: (c) => ['Disattivare l\'utente?', `${c} non potrà più entrare (al massimo entro un'ora sui dispositivi già collegati).\n\nRuolo e dati restano: puoi riattivarlo quando vuoi.`],
    riattiva: (c) => ['Riattivare l\'utente?', `${c} tornerà a entrare con la sua password e il ruolo di prima.`],
    elimina: (c) => ['Eliminare l\'utente?', `${c} perde l'accesso e l'operazione non si annulla: per ridarglielo dovrai creare un nuovo utente. Cedolini, orari e firme restano.\n\nSe vuoi solo sospendere l'accesso, usa «Disattiva».`],
  };
  const OK = { password: 'Nuova password', disattiva: 'Disattiva', riattiva: 'Riattiva', elimina: 'Elimina' };
  const FATTO = { disattiva: 'Utente disattivato', riattiva: 'Utente riattivato', elimina: 'Utente eliminato' };
  root.querySelectorAll('[data-az]').forEach((b) => b.addEventListener('click', async () => {
    const az = b.dataset.az;
    const email = b.dataset.email;
    const [titolo, testo] = DOMANDE[az](email);
    if (!(await conferma(testo, { titolo, ok: OK[az], pericolo: az === 'elimina' || az === 'disattiva' }))) return;
    if (az === 'elimina') {
      const scritta = await chiedi(`Per confermare scrivi l'email dell'utente:\n${email}`, {
        titolo: 'Ultima conferma', ok: 'Elimina per sempre', pericolo: true, placeholder: email,
        controlla: (v) => (v.trim().toLowerCase() === email.toLowerCase() ? '' : 'L\'email non corrisponde.'),
      });
      if (scritta === null) return;
    }
    const corpo = { azione: az, rapporto_id: rid, user_id: b.dataset.u };
    if (az === 'password') corpo.password = generaPassword();
    b.disabled = true;
    try {
      const r = await gestisciUtente(corpo);
      await mostraAccessi(root);
      if (az === 'password') mostraPasswordDopo(root, 'Password reimpostata', email, corpo.password);
      else toast(r?.solo_accesso ? 'Accesso al rapporto tolto (l\'utente usa l\'app per altri rapporti)' : FATTO[az]);
    } catch (err) { toast(err.message, 'ko'); b.disabled = false; }
  }));

  // usato dopo il ricaricamento della pagina, quando il vecchio "esito" non c'è più
  root._mostraPassword = mostraPassword;
}

function mostraPasswordDopo(root, titolo, email, password) {
  root._mostraPassword?.(titolo, email, password);
}
