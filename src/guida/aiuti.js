// Piccoli blocchi riusati nei testi della guida.
export const passi = (...p) => `<ol class="g-passi">${p.map((x) => `<li>${x}</li>`).join('')}</ol>`;
export const punti = (...p) => `<ul class="g-punti">${p.map((x) => `<li>${x}</li>`).join('')}</ul>`;
export const esempio = (titolo, testo) => `<div class="g-box g-esempio"><strong>${titolo}</strong>${testo}</div>`;
export const evita = (titolo, ...p) => `<div class="g-box g-evita"><strong>${titolo}</strong><ul>${p.map((x) => `<li>${x}</li>`).join('')}</ul></div>`;
export const nota = (testo) => `<div class="g-box g-nota">${testo}</div>`;
/** Nome di un pulsante o di una voce come appare nell'app. */
export const b = (t) => `<span class="g-btn">${t}</span>`;
/** Percorso nell'app, es. via('Impostazioni', 'Rapporto'). */
export const via = (...p) => `<span class="g-via">${p.join(' → ')}</span>`;
