// "?" accanto ai riquadri (1.15): al tocco apre un fumetto con una spiegazione breve
// e il collegamento "Leggi nella guida" al capitolo giusto. I testi sono in src/guida/fumetti.js.
import { app, esc } from '../stato.js';
import { t, linguaCorrente } from '../i18n.js';
import { usaTimbri } from '../engine/prestazioni.js';

/** Pulsante "?" da mettere nel titolo di un riquadro. */
export const aiuto = (chiave) =>
  `<button type="button" class="aiuto-mini" data-aiuto="${chiave}" aria-label="${esc(t('spiegazione'))}" aria-expanded="false" aria-haspopup="dialog">?</button>`;

let aperto = null; // { fumetto, pulsante }

export function chiudiFumetto({ rimettiFuoco = false } = {}) {
  if (!aperto) return;
  aperto.fumetto.remove();
  aperto.pulsante.setAttribute('aria-expanded', 'false');
  if (rimettiFuoco) aperto.pulsante.focus();
  aperto = null;
}

function posiziona(fum, pulsante) {
  const r = pulsante.getBoundingClientRect();
  const largo = Math.min(300, window.innerWidth - 24);
  fum.style.width = `${largo}px`;
  const sinistra = Math.max(12, Math.min(r.left + r.width / 2 - largo / 2, window.innerWidth - largo - 12));
  fum.style.left = `${sinistra + window.scrollX}px`;
  fum.style.setProperty('--freccia', `${r.left + r.width / 2 - sinistra}px`);
  // sotto il "?", oppure sopra se in basso non c'è spazio
  const alto = fum.offsetHeight;
  const sotto = r.bottom + 10 + alto < window.innerHeight || r.top < alto + 20;
  fum.classList.toggle('sopra', !sotto);
  fum.style.top = `${(sotto ? r.bottom + 10 : r.top - alto - 10) + window.scrollY}px`;
}

async function apri(pulsante, apriCapitolo) {
  const chiave = pulsante.dataset.aiuto;
  if (aperto?.pulsante === pulsante) { chiudiFumetto(); return; }
  chiudiFumetto();
  const { fumetto } = await import('../guida/fumetti.js');
  const f = fumetto(chiave, app.rapporto?.ruolo, linguaCorrente(), { timbri: usaTimbri(app.rapporto?.dati) });
  if (!f) return;
  const fum = document.createElement('div');
  fum.className = 'fumetto';
  fum.setAttribute('role', 'dialog');
  fum.setAttribute('aria-label', t('spiegazione'));
  fum.innerHTML = `
    <button type="button" class="fumetto-chiudi" aria-label="${esc(t('chiudiFumetto'))}">×</button>
    <p>${esc(f.t)}</p>
    ${f.cap ? `<button type="button" class="link fumetto-guida">${esc(t('leggiNellaGuida'))} ›</button>` : ''}`;
  document.body.append(fum);
  posiziona(fum, pulsante);
  pulsante.setAttribute('aria-expanded', 'true');
  aperto = { fumetto: fum, pulsante };
  fum.querySelector('.fumetto-chiudi').addEventListener('click', () => chiudiFumetto({ rimettiFuoco: true }));
  fum.querySelector('.fumetto-guida')?.addEventListener('click', () => { chiudiFumetto(); apriCapitolo(f.cap); });
  fum.querySelector('.fumetto-guida, .fumetto-chiudi').focus({ preventScroll: true });
}

/** Da chiamare una volta: gestisce tutti i "?" dei riquadri, anche quelli disegnati dopo. */
export function installaFumetti({ apriCapitolo }) {
  // in fase di cattura: il "?" dentro un <summary> non apre né chiude il blocco
  document.addEventListener('click', (e) => {
    const p = e.target.closest?.('.aiuto-mini');
    if (p) {
      e.preventDefault();
      e.stopPropagation();
      apri(p, apriCapitolo);
      return;
    }
    if (aperto && !aperto.fumetto.contains(e.target)) chiudiFumetto();
  }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && aperto) chiudiFumetto({ rimettiFuoco: true }); });
  window.addEventListener('resize', () => chiudiFumetto());
}
