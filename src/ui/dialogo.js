// Finestre di conferma dell'app (1.17), al posto di confirm() e prompt() del browser:
// stessa grafica a foglio del benvenuto, niente indirizzo del sito in cima su iPhone,
// pulsanti nella lingua della lavoratrice.
import { esc, isLavoratrice } from '../stato.js';
import { t } from '../i18n.js';

const etichette = () => (isLavoratrice() ? { ok: t('conferma'), no: t('annulla') } : { ok: 'Conferma', no: 'Annulla' });

/** Testo su più righe: le righe vuote separano i paragrafi. */
const paragrafi = (s) => String(s || '').split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');

function apri({ titolo, testo, ok, no, pericolo, campo }) {
  return new Promise((risolvi) => {
    const prima = document.activeElement;
    const el = document.createElement('div');
    el.className = 'benvenuto foglio-dialogo';
    el.setAttribute('role', campo ? 'dialog' : 'alertdialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<form class="benvenuto-foglio dialogo" novalidate>
        ${titolo ? `<h2>${esc(titolo)}</h2>` : ''}
        <div class="dialogo-testo">${paragrafi(testo)}</div>
        ${campo ? `<label class="dialogo-campo">${esc(campo.etichetta || '')}
          <input name="valore" type="${campo.tipo || 'text'}" value="${esc(campo.valore || '')}" autocomplete="${campo.tipo === 'password' ? 'current-password' : 'off'}" ${campo.placeholder ? `placeholder="${esc(campo.placeholder)}"` : ''} /></label>
          <p class="errore-dialogo" role="alert"></p>` : ''}
        <div class="benvenuto-azioni">
          <button type="button" class="link no">${esc(no)}</button>
          <button type="submit" class="primario ${pericolo ? 'pericolo' : ''}">${esc(ok)}</button>
        </div>
      </form>`;
    // sopra una <dialog> aperta con showModal() il foglio va messo dentro, altrimenti resterebbe sotto
    (document.querySelector('dialog[open]') || document.body).appendChild(el);
    const f = el.querySelector('form');
    const fine = (v) => { el.remove(); document.removeEventListener('keydown', tasto); prima?.focus?.(); risolvi(v); };
    const tasto = (e) => { if (e.key === 'Escape') fine(campo ? null : false); };
    document.addEventListener('keydown', tasto);
    el.querySelector('.no').addEventListener('click', () => fine(campo ? null : false));
    el.addEventListener('click', (e) => { if (e.target === el) fine(campo ? null : false); });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!campo) { fine(true); return; }
      const v = f.valore.value;
      const errore = campo.controlla?.(v);
      if (errore) { el.querySelector('.errore-dialogo').textContent = errore; f.valore.focus(); return; }
      fine(v);
    });
    setTimeout(() => (campo ? f.valore : f.querySelector('[type=submit]')).focus(), 30);
  });
}

/** Chiede una conferma: restituisce true o false. */
export function conferma(testo, { titolo = '', ok, annulla, pericolo = false } = {}) {
  const e = etichette();
  return apri({ titolo, testo, ok: ok || e.ok, no: annulla || e.no, pericolo });
}

/** Chiede un testo: restituisce la stringa scritta o null se annullato. */
export function chiedi(testo, { titolo = '', valore = '', tipo = 'text', etichetta = '', placeholder = '', ok, annulla, pericolo = false, controlla } = {}) {
  const e = etichette();
  return apri({ titolo, testo, ok: ok || e.ok, no: annulla || e.no, pericolo, campo: { valore, tipo, etichetta, placeholder, controlla } });
}
