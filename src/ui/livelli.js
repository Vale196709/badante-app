// Caratteristiche dei livelli CCNL (1.18): non visibili subito, si aprono con il pulsante
// «Cosa vuol dire ogni livello?» accanto alla scelta del livello (Rapporto, Variazioni, Simulatore).
import { esc, eur, oggiIso } from '../stato.js';
import { tabelleAnno, minimoContrattuale } from '../engine/tabelle.js';

/** Pulsante da mettere sotto un menu del livello. */
export const pulsanteLivelli = (testo = 'Cosa vuol dire ogni livello?') =>
  `<button type="button" class="link apri-livelli" aria-haspopup="dialog">ⓘ ${esc(testo)}</button>`;

/**
 * Apre il foglio con gli 8 livelli. `livello` evidenzia quello scelto;
 * `alScegli(codice)` (facoltativo) aggiunge a ogni livello il pulsante «Scegli».
 */
export async function apriLivelli({ livello = '', alScegli = null, anno: annoTab = null } = {}) {
  const { LIVELLI_CCNL, NOTE_LIVELLI } = await import('../guida/livelli.js');
  const anno = annoTab || Number(oggiIso().slice(0, 4));
  const t = tabelleAnno(anno);
  const minimi = (codice) => {
    const ora = minimoContrattuale(t, { tipologia: 'ore', livello: codice });
    const conv = minimoContrattuale(t, { tipologia: 'convivente', livello: codice });
    return [ora ? `${eur(ora)}/h non convivente` : '', conv ? `${eur(conv)}/mese convivente` : ''].filter(Boolean).join(' · ');
  };

  const prima = document.activeElement;
  const el = document.createElement('div');
  el.className = 'benvenuto foglio-livelli';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'titolo-livelli');
  el.innerHTML = `<div class="benvenuto-foglio livelli-foglio">
      <button type="button" class="fumetto-chiudi chiudi-livelli" aria-label="Chiudi">×</button>
      <h2 id="titolo-livelli">Livelli del CCNL</h2>
      <p class="nota">Il livello dipende dalle mansioni che la lavoratrice svolge davvero, non dal nome dato al lavoro. Minimi ${t.anno}.</p>
      <ul class="livelli-lista">
        ${LIVELLI_CCNL.map((l) => `
        <li class="${l.codice === livello ? 'attuale' : ''}">
          <details ${l.codice === livello ? 'open' : ''}>
            <summary>
              <span class="livello-sigla">${l.codice}</span>
              <span class="livello-testa"><strong>${esc(l.nome)}${l.codice === livello ? ' <span class="livello-scelto">scelto</span>' : ''}</strong><small>${esc(l.breve)}</small></span>
            </summary>
            <div class="livello-corpo">
              <p>${esc(l.descr)}</p>
              <ul>${l.profili.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
              <p class="livello-minimi">Minimi: ${minimi(l.codice)}</p>
              ${alScegli && l.codice !== livello ? `<button type="button" class="secondario piccolo scegli-livello" data-livello="${l.codice}">Scegli il livello ${l.codice}</button>` : ''}
            </div>
          </details>
        </li>`).join('')}
      </ul>
      <details class="livelli-note">
        <summary>Da sapere</summary>
        <ul>${NOTE_LIVELLI.map((n) => `<li>${n}</li>`).join('')}</ul>
      </details>
      <p class="nota">Fonte: CCNL lavoro domestico, art. 9 (rinnovo del 28/10/2025). Testi riassunti: nei casi dubbi vale il contratto.</p>
      <button type="button" class="primario chiudi-livelli">Chiudi</button>
    </div>`;
  (document.querySelector('dialog[open]') || document.body).appendChild(el);

  const fine = () => { el.remove(); document.removeEventListener('keydown', tasto); prima?.focus?.(); };
  const tasto = (e) => { if (e.key === 'Escape') fine(); };
  document.addEventListener('keydown', tasto);
  el.addEventListener('click', (e) => {
    if (e.target === el || e.target.closest('.chiudi-livelli')) { fine(); return; }
    const s = e.target.closest('.scegli-livello');
    if (s) { alScegli(s.dataset.livello); fine(); }
  });
  setTimeout(() => (el.querySelector('.attuale summary') || el.querySelector('.fumetto-chiudi')).focus({ preventScroll: false }), 30);
}
