// 1.15: "?" accanto ai riquadri con fumetto e collegamento alla guida.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { FUMETTI_GESTIONE, FUMETTI_LAVORATRICE, fumetto } from '../src/guida/fumetti.js';
import { CAPITOLI_GESTIONE } from '../src/guida/gestione.js';
import { CAPITOLI_LAVORATRICE } from '../src/guida/lavoratrice.js';

const LINGUE = ['it', 'ro', 'uk', 'ru', 'en'];
const VISTE_LAVORATRICE = ['lavoratrice.js'];

/** Chiavi dei "?" usate nelle pagine, divise tra vista della lavoratrice e gestione. */
function chiaviUsate() {
  const gestione = new Set();
  const lavoratrice = new Set();
  for (const f of readdirSync('src/ui').filter((x) => x.endsWith('.js'))) {
    const s = readFileSync(`src/ui/${f}`, 'utf8');
    // in orari.js la parte della lavoratrice sta tra "Vista della lavoratrice" e la vista di gestione
    const parti = f === 'orari.js'
      ? [[s.slice(s.indexOf('// ---------- Vista della lavoratrice'), s.indexOf('export function mostraOrari(')), lavoratrice], [s.slice(s.indexOf('export function mostraOrari(')), gestione]]
      : [[s, VISTE_LAVORATRICE.includes(f) ? lavoratrice : gestione]];
    for (const [testo, insieme] of parti) for (const m of testo.matchAll(/aiuto\('([A-Za-z0-9]+)'\)/g)) insieme.add(m[1]);
  }
  return { gestione, lavoratrice };
}

test('ogni "?" delle pagine di gestione ha il suo testo e un capitolo esistente', () => {
  const { gestione } = chiaviUsate();
  assert.ok(gestione.size >= 50, `solo ${gestione.size} "?"`);
  const capitoli = new Set(CAPITOLI_GESTIONE.map((c) => c.id));
  for (const k of gestione) {
    const f = FUMETTI_GESTIONE[k];
    assert.ok(f, `manca il testo del fumetto ${k}`);
    assert.ok(capitoli.has(f.cap), `${k}: il capitolo ${f.cap} non esiste`);
  }
});

test('ogni "?" della lavoratrice ha il testo in tutte e 5 le lingue e il capitolo nella sua guida', () => {
  const { lavoratrice } = chiaviUsate();
  assert.ok(lavoratrice.size >= 8);
  for (const l of LINGUE) {
    const capitoli = new Set(CAPITOLI_LAVORATRICE[l].map((c) => c.id));
    for (const k of lavoratrice) {
      const f = FUMETTI_LAVORATRICE[l][k];
      assert.ok(f?.t, `${l}: manca il testo del fumetto ${k}`);
      assert.ok(capitoli.has(f.cap), `${l}: ${k} → capitolo ${f.cap} mancante`);
    }
  }
});

test('nessun testo dei fumetti è vuoto o troppo lungo', () => {
  const tutti = [...Object.values(FUMETTI_GESTIONE), ...LINGUE.flatMap((l) => Object.values(FUMETTI_LAVORATRICE[l]))];
  for (const f of tutti) {
    assert.ok(f.t.length > 20, f.t);
    assert.ok(f.t.length <= 240, `troppo lungo: ${f.t}`);
  }
});

test('fumetto() sceglie il testo per ruolo e lingua', () => {
  assert.match(fumetto('timbro', 'lavoratrice', 'ro').t, /Apasă/);
  assert.match(fumetto('timbro', 'lavoratrice', 'xx').t, /Premi/); // lingua sconosciuta → italiano
  assert.match(fumetto('presCedolino', 'familiare').t, /Conferma cedolino/);
  assert.equal(fumetto('nonEsiste', 'titolare'), null);
});
