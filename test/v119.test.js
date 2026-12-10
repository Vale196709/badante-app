// 1.19: colonna «Se pagasse lei i contributi» e «Ipotesi assunzione» nel simulatore.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { simulaCosto, pagaACostoUguale } from '../src/engine/calcolo.js';

const par = { oreSettimanaliTot: 15, anno: 2026, livello: 'C', tipologia: 'ore' };

test('9 €/h non registrati: stessa spesa in regola', () => {
  const spesa = simulaCosto({ ...par, pagaOraria: 9 }).retribuzione; // 65 h × 9 €
  assert.equal(spesa, 585);
  const p = pagaACostoUguale(spesa, par);
  assert.equal(p, 6.6);
  const r = simulaCosto({ ...par, pagaOraria: p });
  assert.ok(r.costoMensile <= spesa);
  assert.ok(simulaCosto({ ...par, pagaOraria: p + 0.01 }).costoMensile > spesa); // la più alta possibile
  assert.equal(r.pagaNettaOraria, 6.15);
  assert.ok(p < r.minimo); // sotto il minimo del livello C
});

test('paga mensile: stessa spesa per un convivente', () => {
  const pc = { oreSettimanaliTot: 54, anno: 2026, livello: 'B', tipologia: 'convivente', vittoAlloggio: true };
  const p = pagaACostoUguale(1200, pc);
  assert.ok(p > 0 && p < 1200);
  assert.ok(simulaCosto({ ...pc, pagaOraria: 0, pagaMensile: p }).costoMensile <= 1200);
});

test('costo nullo o troppo basso: paga 0', () => {
  assert.equal(pagaACostoUguale(0, par), 0);
});

test('il simulatore ha le nuove colonne e non più Ipotesi A/B', () => {
  const s = readFileSync(new URL('../src/ui/simulatore.js', import.meta.url), 'utf8');
  assert.match(s, /Se pagasse lei i contributi/);
  assert.match(s, /nome: 'Ipotesi assunzione', \.\.\.base, paga: mens0 \? base\.paga : 8 \}/);
  assert.doesNotMatch(s, /'Ipotesi A'|'Ipotesi B'/);
});
