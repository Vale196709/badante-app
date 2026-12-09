// Cambio della propria password (1.16), per tutti i ruoli. Per la lavoratrice nella sua lingua.
// Si apre da Sicurezza / Altro / colonna laterale (gestione) o dalla chiave in alto (lavoratrice),
// e da solo al primo accesso dopo una password temporanea (user_metadata.cambia_password).
import { app, esc, toast, isLavoratrice } from '../stato.js';
import { linguaCorrente } from '../i18n.js';
import { supabase } from '../lib/supabase.js';
import { controllaNuovaPassword } from '../engine/utenti.js';

export const TESTI_PASSWORD = {
  it: { titolo: 'Cambia la password', recupero: 'Hai chiesto di reimpostare la password: scegline una nuova.', primo: 'Stai usando una password temporanea: scegline una tua, che conosci solo tu.', attuale: 'Password attuale', nuova: 'Nuova password', ripeti: 'Ripeti la nuova password', mostra: 'Mostra le password', salva: 'Cambia password', dopo: 'Più tardi', annulla: 'Annulla',
    regola: 'Almeno 8 caratteri. Meglio una frase facile da ricordare.', corta: 'La nuova password deve avere almeno 8 caratteri.', diverse: 'Le due nuove password non sono uguali.', uguale: 'La nuova password deve essere diversa da quella attuale.', sbagliata: 'La password attuale non è corretta.', vuota: 'Scrivi la password attuale.', ok: 'Password cambiata', errore: 'Password non cambiata: {msg}' },
  ro: { titolo: 'Schimbă parola', recupero: 'Ai cerut să resetezi parola: alege una nouă.', primo: 'Folosești o parolă temporară: alege una a ta, pe care o știi doar tu.', attuale: 'Parola actuală', nuova: 'Parola nouă', ripeti: 'Repetă parola nouă', mostra: 'Arată parolele', salva: 'Schimbă parola', dopo: 'Mai târziu', annulla: 'Anulează',
    regola: 'Cel puțin 8 caractere. Mai bine o frază ușor de ținut minte.', corta: 'Parola nouă trebuie să aibă cel puțin 8 caractere.', diverse: 'Cele două parole noi nu sunt la fel.', uguale: 'Parola nouă trebuie să fie diferită de cea actuală.', sbagliata: 'Parola actuală nu este corectă.', vuota: 'Scrie parola actuală.', ok: 'Parola a fost schimbată', errore: 'Parola nu a fost schimbată: {msg}' },
  uk: { titolo: 'Змінити пароль', recupero: 'Ви попросили скинути пароль: оберіть новий.', primo: 'Ви користуєтеся тимчасовим паролем: оберіть власний, який знаєте лише ви.', attuale: 'Поточний пароль', nuova: 'Новий пароль', ripeti: 'Повторіть новий пароль', mostra: 'Показати паролі', salva: 'Змінити пароль', dopo: 'Пізніше', annulla: 'Скасувати',
    regola: 'Щонайменше 8 символів. Краще фраза, яку легко запам’ятати.', corta: 'Новий пароль має містити щонайменше 8 символів.', diverse: 'Два нові паролі не збігаються.', uguale: 'Новий пароль має відрізнятися від поточного.', sbagliata: 'Поточний пароль неправильний.', vuota: 'Введіть поточний пароль.', ok: 'Пароль змінено', errore: 'Пароль не змінено: {msg}' },
  ru: { titolo: 'Сменить пароль', recupero: 'Вы запросили сброс пароля: выберите новый.', primo: 'Вы используете временный пароль: выберите свой, который знаете только вы.', attuale: 'Текущий пароль', nuova: 'Новый пароль', ripeti: 'Повторите новый пароль', mostra: 'Показать пароли', salva: 'Сменить пароль', dopo: 'Позже', annulla: 'Отмена',
    regola: 'Не менее 8 символов. Лучше фраза, которую легко запомнить.', corta: 'Новый пароль должен содержать не менее 8 символов.', diverse: 'Два новых пароля не совпадают.', uguale: 'Новый пароль должен отличаться от текущего.', sbagliata: 'Текущий пароль неверный.', vuota: 'Введите текущий пароль.', ok: 'Пароль изменён', errore: 'Пароль не изменён: {msg}' },
  en: { titolo: 'Change password', recupero: 'You asked to reset your password: choose a new one.', primo: 'You are using a temporary password: choose your own, one only you know.', attuale: 'Current password', nuova: 'New password', ripeti: 'Repeat the new password', mostra: 'Show passwords', salva: 'Change password', dopo: 'Later', annulla: 'Cancel',
    regola: 'At least 8 characters. A sentence that is easy to remember works well.', corta: 'The new password must have at least 8 characters.', diverse: 'The two new passwords do not match.', uguale: 'The new password must be different from the current one.', sbagliata: 'The current password is not correct.', vuota: 'Type your current password.', ok: 'Password changed', errore: 'Password not changed: {msg}' },
};

export const testi = () => TESTI_PASSWORD[isLavoratrice() ? linguaCorrente() : 'it'] || TESTI_PASSWORD.it;

/** Vero se l'utente entra con una password temporanea data dal titolare. */
export const deveCambiarePassword = () => app.user?.user_metadata?.cambia_password === true;

let rimandato = false; // "Più tardi": non richiedere di nuovo fino alla prossima apertura dell'app
export const richiestaRimandata = () => rimandato;

export function apriCambioPassword({ primoAccesso = false, recupero = false } = {}) {
  if (recupero) primoAccesso = true; // dal link dell'email: la vecchia password non serve
  const T = testi();
  document.querySelector('.foglio-password')?.remove();
  const el = document.createElement('div');
  el.className = 'benvenuto foglio-password';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', T.titolo);
  // al primo accesso la password attuale è quella temporanea appena usata: non serve richiederla
  el.innerHTML = `<form class="benvenuto-foglio form-password" novalidate>
      <h2>${esc(T.titolo)}</h2>
      ${primoAccesso ? `<p>${esc(recupero ? T.recupero : T.primo)}</p>` : ''}
      ${primoAccesso ? '' : `<label>${esc(T.attuale)}<input name="attuale" type="password" autocomplete="current-password" required /></label>`}
      <label>${esc(T.nuova)}<input name="nuova" type="password" autocomplete="new-password" minlength="8" required /></label>
      <label>${esc(T.ripeti)}<input name="ripeti" type="password" autocomplete="new-password" minlength="8" required /></label>
      <label class="spunta"><input type="checkbox" name="mostra" /> ${esc(T.mostra)}</label>
      <p class="nota">${esc(T.regola)}</p>
      <p class="errore-password" role="alert"></p>
      <div class="benvenuto-azioni">
        <button type="button" class="link chiudi">${esc(primoAccesso ? T.dopo : T.annulla)}</button>
        <button type="submit" class="primario">${esc(T.salva)}</button>
      </div>
    </form>`;
  document.body.appendChild(el);
  const f = el.querySelector('form');
  const errore = el.querySelector('.errore-password');
  const chiudi = () => { if (primoAccesso) rimandato = true; el.remove(); };
  if (recupero) el.querySelector('.chiudi').textContent = T.annulla;
  el.querySelector('.chiudi').addEventListener('click', chiudi);
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') chiudi(); });
  f.mostra.addEventListener('change', () => ['attuale', 'nuova', 'ripeti'].forEach((n) => {
    if (f[n]) f[n].type = f.mostra.checked ? 'text' : 'password';
  }));
  setTimeout(() => (f.attuale || f.nuova).focus(), 50);

  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    errore.textContent = '';
    const attuale = f.attuale?.value ?? null;
    const problema = controllaNuovaPassword({ attuale, nuova: f.nuova.value, ripeti: f.ripeti.value, serveAttuale: !primoAccesso });
    if (problema) { errore.textContent = T[problema]; return; }
    const btn = f.querySelector('[type=submit]');
    btn.disabled = true;
    try {
      if (!primoAccesso) {
        // la password attuale si verifica rientrando: così chi trova il telefono aperto non può cambiarla
        const { error } = await supabase.auth.signInWithPassword({ email: app.user.email, password: attuale });
        if (error) { errore.textContent = T.sbagliata; btn.disabled = false; return; }
      }
      const { data, error } = await supabase.auth.updateUser({ password: f.nuova.value, data: { cambia_password: false } });
      if (error) {
        errore.textContent = /different|same/i.test(error.message) ? T.uguale : T.errore.replace('{msg}', error.message);
        btn.disabled = false;
        return;
      }
      if (data?.user) app.user = data.user;
      el.remove();
      toast(T.ok);
    } catch (err) {
      errore.textContent = T.errore.replace('{msg}', err.message);
      btn.disabled = false;
    }
  });
}
