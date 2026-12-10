// 1.18: caratteristiche dei livelli CCNL dietro un pulsante.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LIVELLI_CCNL, NOTE_LIVELLI } from '../src/guida/livelli.js';
import { TABELLE, minimoContrattuale } from '../src/engine/tabelle.js';

const CODICI = ['A', 'AS', 'B', 'BS', 'C', 'CS', 'D', 'DS'];

test('ci sono tutti gli 8 livelli, in ordine, con testi e profili', () => {
  assert.deepEqual(LIVELLI_CCNL.map((l) => l.codice), CODICI);
  for (const l of LIVELLI_CCNL) {
    assert.ok(l.nome && l.breve && l.descr, `testi mancanti per ${l.codice}`);
    assert.ok(l.profili.length > 0, `profili mancanti per ${l.codice}`);
  }
  assert.ok(NOTE_LIVELLI.length >= 5);
});

test('ogni livello ha i minimi orari e conviventi nelle tabelle 2026', () => {
  for (const c of CODICI) {
    assert.ok(minimoContrattuale(TABELLE[2026], { tipologia: 'ore', livello: c }) > 0, c);
    assert.ok(minimoContrattuale(TABELLE[2026], { tipologia: 'convivente', livello: c }) > 0, c);
  }
  // D e DS conviventi comprendono l'indennità di funzione
  assert.equal(minimoContrattuale(TABELLE[2026], { tipologia: 'convivente', livello: 'D' }), 1404.51 + 207.69);
});

test('il pulsante dei livelli è in Rapporto, Variazioni e Simulatore', () => {
  for (const f of ['rapporto', 'variazioni', 'simulatore']) {
    const s = readFileSync(new URL(`../src/ui/${f}.js`, import.meta.url), 'utf8');
    assert.match(s, /pulsanteLivelli\(\)/, f);
    assert.match(s, /apriLivelli\(/, f);
  }
});

test('in Impostazioni → Tabelle c\'è il riquadro dei livelli', () => {
  const s = readFileSync(new URL('../src/ui/tabelle.js', import.meta.url), 'utf8');
  assert.match(s, /Livelli del CCNL/);
  assert.match(s, /apriLivelli\(/);
});
