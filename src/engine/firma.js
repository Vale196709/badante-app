// Firma del datore (1.22): parte di calcolo, senza browser né Supabase (provata in test/v122.test.js).
export const SOGLIA = 200;        // più chiaro di così = sfondo
const ALTEZZA = 180;       // px dell'immagine salvata
const LARGHEZZA_MAX = 900;
const INCHIOSTRO = [17, 24, 60];

/**
 * Rende trasparente lo sfondo chiaro e colora l'inchiostro. Lavora sui pixel RGBA (già su fondo bianco)
 * e restituisce il riquadro che contiene la firma, con un margine; null se l'immagine è vuota.
 */
export function pulisciFirma({ data, width, height }, soglia = SOGLIA, margine = 10) {
  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const grigio = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      const alfa = grigio > soglia ? 0 : Math.min(255, Math.round(((soglia - grigio) * 255) / 120));
      data[i] = INCHIOSTRO[0]; data[i + 1] = INCHIOSTRO[1]; data[i + 2] = INCHIOSTRO[2]; data[i + 3] = alfa;
      if (alfa) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
  }
  if (x1 < 0) return null;
  x0 = Math.max(0, x0 - margine); y0 = Math.max(0, y0 - margine);
  x1 = Math.min(width - 1, x1 + margine); y1 = Math.min(height - 1, y1 + margine);
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/** Dimensioni finali: alta ALTEZZA px, al massimo LARGHEZZA_MAX di larghezza. */
export function misuraFirma(w, h) {
  let altezza = ALTEZZA, larghezza = Math.round((w * ALTEZZA) / h);
  if (larghezza > LARGHEZZA_MAX) { larghezza = LARGHEZZA_MAX; altezza = Math.round((h * LARGHEZZA_MAX) / w); }
  return { larghezza, altezza };
}

