// 1.19.1: righe della paga netta mensile nel simulatore.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simulaCosto } from '../src/engine/calcolo.js';

test('netto mensile, con 13ª e con TFR', () => {
  const r = simulaCosto({ pagaOraria: 9, oreSettimanaliTot: 15, anno: 2026, livello: 'C' });
  // 65 h × 9 € = 585 € lordi; contributi della lavoratrice 0,48 + 0,02 €/h
  assert.equal(r.retribuzione, 585);
  assert.equal(r.nettoMensileLavoratrice, Math.round((585 - 65 * 0.5) * 100) / 100);
  assert.equal(r.nettoMedioLavoratrice, Math.round((r.nettoMensileLavoratrice + r.rateo13) * 100) / 100);
  assert.ok(r.tfr > 0);
});
