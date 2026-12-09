import { supabase } from '../lib/supabase.js';
import { VERSIONE, dataBuildIt } from '../novita.js';
import { restaCollegato, impostaRestaCollegato } from '../lib/sblocco.js';
import { LINGUE, linguaCorrente, impostaLingua } from '../i18n.js';
import { esc } from '../stato.js';
import { emailValida } from '../engine/utenti.js';

// 1.17: pagina di accesso nelle 5 lingue della lavoratrice e "Password dimenticata?".
export const TESTI_LOGIN = {
  it: { sotto: 'Cedolini, costi e scadenze del lavoro domestico', email: 'Email', password: 'Password', resta: 'Resta collegato su questo dispositivo', accedi: 'Accedi', inCorso: 'Accesso in corso…', errati: 'Email o password non corretti.', nonRiuscito: 'Accesso non riuscito: {msg}', dimenticata: 'Password dimenticata?', autore: 'Sviluppata da Valentino', versione: 'Versione {v} · aggiornata il {d}',
    recTitolo: 'Password dimenticata', recTesto: 'Scrivi la tua email: ti mando un link per sceglierne una nuova. Se l\'email non arriva entro qualche minuto (guarda anche nella posta indesiderata), chiedi a chi gestisce l\'app una nuova password: può dartela da Impostazioni → Accessi.', recInvia: 'Mandami il link', recAnnulla: 'Annulla', recInviata: 'Se l\'email è registrata, tra poco ricevi il link. Aprilo da questo dispositivo.', recEmail: 'Scrivi un\'email valida.', recErrore: 'Invio non riuscito: {msg}' },
  ro: { sotto: 'Fluturași, costuri și termene pentru munca casnică', email: 'Email', password: 'Parolă', resta: 'Rămâi conectată pe acest dispozitiv', accedi: 'Intră', inCorso: 'Se intră…', errati: 'Email sau parolă greșită.', nonRiuscito: 'Nu s-a putut intra: {msg}', dimenticata: 'Ai uitat parola?', autore: 'Dezvoltată de Valentino', versione: 'Versiunea {v} · actualizată pe {d}',
    recTitolo: 'Parolă uitată', recTesto: 'Scrie emailul tău: îți trimit un link ca să alegi una nouă. Dacă emailul nu sosește în câteva minute (uită-te și în spam), roagă-l pe angajator să-ți dea o parolă nouă.', recInvia: 'Trimite-mi linkul', recAnnulla: 'Anulează', recInviata: 'Dacă emailul este înregistrat, primești linkul în curând. Deschide-l de pe acest dispozitiv.', recEmail: 'Scrie un email valid.', recErrore: 'Trimiterea nu a reușit: {msg}' },
  uk: { sotto: 'Розрахункові листи, витрати й терміни для домашньої роботи', email: 'Ел. пошта', password: 'Пароль', resta: 'Залишатися в системі на цьому пристрої', accedi: 'Увійти', inCorso: 'Вхід…', errati: 'Неправильна ел. пошта або пароль.', nonRiuscito: 'Не вдалося увійти: {msg}', dimenticata: 'Забули пароль?', autore: 'Розробив Валентино', versione: 'Версія {v} · оновлено {d}',
    recTitolo: 'Забули пароль', recTesto: 'Введіть свою ел. пошту: я надішлю посилання, щоб вибрати новий пароль. Якщо лист не прийде за кілька хвилин (перевірте й «Спам»), попросіть роботодавця дати вам новий пароль.', recInvia: 'Надіслати посилання', recAnnulla: 'Скасувати', recInviata: 'Якщо адресу зареєстровано, незабаром ви отримаєте посилання. Відкрийте його на цьому пристрої.', recEmail: 'Введіть правильну ел. пошту.', recErrore: 'Не вдалося надіслати: {msg}' },
  ru: { sotto: 'Расчётные листы, расходы и сроки для домашней работы', email: 'Эл. почта', password: 'Пароль', resta: 'Оставаться в системе на этом устройстве', accedi: 'Войти', inCorso: 'Вход…', errati: 'Неверная эл. почта или пароль.', nonRiuscito: 'Не удалось войти: {msg}', dimenticata: 'Забыли пароль?', autore: 'Разработал Валентино', versione: 'Версия {v} · обновлено {d}',
    recTitolo: 'Забыли пароль', recTesto: 'Введите свою эл. почту: я пришлю ссылку, чтобы выбрать новый пароль. Если письмо не придёт за несколько минут (проверьте и «Спам»), попросите работодателя дать вам новый пароль.', recInvia: 'Прислать ссылку', recAnnulla: 'Отмена', recInviata: 'Если адрес зарегистрирован, скоро вы получите ссылку. Откройте её на этом устройстве.', recEmail: 'Введите правильную эл. почту.', recErrore: 'Не удалось отправить: {msg}' },
  en: { sotto: 'Payslips, costs and deadlines for domestic work', email: 'Email', password: 'Password', resta: 'Stay signed in on this device', accedi: 'Sign in', inCorso: 'Signing in…', errati: 'Wrong email or password.', nonRiuscito: 'Sign-in failed: {msg}', dimenticata: 'Forgot your password?', autore: 'Developed by Valentino', versione: 'Version {v} · updated on {d}',
    recTitolo: 'Forgot your password', recTesto: 'Type your email: I will send you a link to choose a new one. If the email does not arrive within a few minutes (check your spam too), ask your employer for a new password.', recInvia: 'Send me the link', recAnnulla: 'Cancel', recInviata: 'If the email is registered, you will receive the link shortly. Open it on this device.', recEmail: 'Type a valid email.', recErrore: 'Sending failed: {msg}' },
};

const T = () => TESTI_LOGIN[linguaCorrente()] || TESTI_LOGIN.it;
const fmt = (s, v) => Object.entries(v).reduce((x, [k, val]) => x.replace(`{${k}}`, val), s);

export function mostraLogin(root) {
  const L = T();
  document.documentElement.lang = linguaCorrente();
  root.innerHTML = `
    <main class="login">
      <div class="login-card">
        <select class="lingua lingua-login" aria-label="Lingua / Language">${Object.entries(LINGUE).map(([k, v]) => `<option value="${k}" ${k === linguaCorrente() ? 'selected' : ''}>${v}</option>`).join('')}</select>
        <div class="brand">
          <img src="${import.meta.env.BASE_URL}icons/icon-192.png" alt="" width="56" height="56" />
          <h1>Badante di Maria</h1>
          <p>${esc(L.sotto)}</p>
        </div>
        <form id="f-login" novalidate>
          <label>${esc(L.email)}
            <input name="email" type="email" autocomplete="username" required inputmode="email" />
          </label>
          <label>${esc(L.password)}
            <input name="password" type="password" autocomplete="current-password" required />
          </label>
          <label class="spunta"><input type="checkbox" name="resta" ${restaCollegato() ? 'checked' : ''} /> ${esc(L.resta)}</label>
          <p class="errore" role="alert" hidden></p>
          <button type="submit" class="primario">${esc(L.accedi)}</button>
          <button type="button" class="link dimenticata">${esc(L.dimenticata)}</button>
        </form>
        <p class="nota centro autore" style="margin-top:18px">${esc(L.autore)}</p>
        <p class="nota centro" style="margin-top:2px">${esc(fmt(L.versione, { v: VERSIONE, d: dataBuildIt() }))}</p>
      </div>
    </main>`;

  root.querySelector('.lingua-login').addEventListener('change', (e) => {
    const email = root.querySelector('[name=email]').value;
    impostaLingua(e.target.value);
    mostraLogin(root);
    root.querySelector('[name=email]').value = email;
  });
  root.querySelector('.dimenticata').addEventListener('click', () => apriRecupero(root.querySelector('[name=email]').value.trim()));

  const form = root.querySelector('#f-login');
  const err = root.querySelector('.errore');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.hidden = true;
    const btn = form.querySelector('[type=submit]');
    impostaRestaCollegato(form.resta.checked);
    btn.disabled = true;
    btn.textContent = L.inCorso;
    const { error } = await supabase.auth.signInWithPassword({
      email: form.email.value.trim(),
      password: form.password.value,
    });
    btn.disabled = false;
    btn.textContent = L.accedi;
    if (error) {
      err.textContent = error.message.includes('Invalid login') ? L.errati : fmt(L.nonRiuscito, { msg: error.message });
      err.hidden = false;
    }
  });
}

/** Foglio "Password dimenticata": manda il link di Supabase per sceglierne una nuova. */
function apriRecupero(email) {
  const L = T();
  document.querySelector('.foglio-recupero')?.remove();
  const el = document.createElement('div');
  el.className = 'benvenuto foglio-recupero';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<form class="benvenuto-foglio dialogo" novalidate>
      <h2>${esc(L.recTitolo)}</h2>
      <div class="dialogo-testo"><p>${esc(L.recTesto)}</p></div>
      <label class="dialogo-campo">${esc(L.email)}<input name="email" type="email" inputmode="email" autocomplete="username" value="${esc(email)}" /></label>
      <p class="errore-dialogo" role="alert"></p>
      <div class="benvenuto-azioni">
        <button type="button" class="link no">${esc(L.recAnnulla)}</button>
        <button type="submit" class="primario">${esc(L.recInvia)}</button>
      </div>
    </form>`;
  document.body.appendChild(el);
  const f = el.querySelector('form');
  const msg = el.querySelector('.errore-dialogo');
  const chiudi = () => el.remove();
  el.querySelector('.no').addEventListener('click', chiudi);
  el.addEventListener('click', (e) => { if (e.target === el) chiudi(); });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const mail = f.email.value.trim();
    if (!emailValida(mail)) { msg.textContent = L.recEmail; return; }
    const btn = f.querySelector('[type=submit]');
    btn.disabled = true;
    const { error } = await supabase.auth.resetPasswordForEmail(mail, { redirectTo: `${location.origin}${import.meta.env.BASE_URL}` });
    if (error) { msg.textContent = fmt(L.recErrore, { msg: error.message }); btn.disabled = false; return; }
    // stessa risposta che l'email esista o no: non si rivela chi è registrato
    f.querySelector('.dialogo-testo').innerHTML = `<p>${esc(L.recInviata)}</p>`;
    f.querySelector('.dialogo-campo').remove();
    msg.textContent = '';
    btn.remove();
    el.querySelector('.no').textContent = 'OK';
  });
  setTimeout(() => f.email.focus(), 30);
}
