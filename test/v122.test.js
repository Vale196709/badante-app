import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pulisciFirma, misuraFirma } from '../src/engine/firma.js';

const leggi = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

/** Immagine finta: sfondo bianco con un tratto nero da (x0,y0) a (x1,y1). */
function immagine(width, height, [x0, y0, x1, y1]) {
  const data = new Uint8ClampedArray(width * height * 4).fill(255);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = (y * width + x) * 4; data[i] = data[i + 1] = data[i + 2] = 0;
  }
  return { data, width, height };
}

test('1.22: sfondo trasparente e ritaglio con margine', () => {
  const img = immagine(100, 50, [30, 20, 60, 25]);
  const box = pulisciFirma(img, 200, 5);
  assert.deepEqual(box, { x: 25, y: 15, w: 41, h: 16 });
  assert.equal(img.data[3], 0, 'lo sfondo diventa trasparente');
  assert.equal(img.data[(22 * 100 + 40) * 4 + 3], 255, 'l\'inchiostro resta pieno');
});

test('1.22: immagine vuota → nessuna firma', () => {
  assert.equal(pulisciFirma(immagine(10, 10, [0, 0, -1, -1])), null);
});

test('1.22: misure finali', () => {
  assert.deepEqual(misuraFirma(1000, 500), { larghezza: 360, altezza: 180 });
  assert.deepEqual(misuraFirma(4000, 400), { larghezza: 900, altezza: 90 });
});

test('1.22: firma solo per il proprio account e nella lettera di assunzione', () => {
  const sql = leggi('supabase/14_firma.sql');
  assert.match(sql, /enable row level security/);
  assert.match(sql, /using \(user_id = auth\.uid\(\)\) with check \(user_id = auth\.uid\(\)\)/);
  assert.match(leggi('src/ui/stampe.js'), /firma-datore-img/);
});

test('1.22: luogo della firma dal luogo di lavoro, data in bianco', async () => {
  const s = leggi('src/ui/stampe.js');
  assert.match(s, /Luogo e data: \$\{esc\(luogoFirma\(d\)\)[^}]*\}, ___\/___\/______/);
  const re = /\b\d{5}\s+([^,(]+?)\s*(?:\(|,|$)/;
  assert.equal(re.exec('Via Tripoli, 40 - 04019 Terracina (LT)')[1], 'Terracina');
  assert.equal(re.exec('Via Roma 1, 00100 Roma')[1], 'Roma');
  assert.equal(re.exec('Via Tripoli, 40'), null);
});
