import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generaScadenze, eVersamentoTrimestrale } from '../src/engine/scadenze.js';

const rapporto = { livello: 'B', tipologia: 'ore', pagaOraria: 9, orario: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3 }, dataAssunzione: '2027-01-01', tipoContratto: 'indeterminato', cuaf: true, cassaColf: true };

test('scadenze INPS: solo i versamenti trimestrali hanno il riquadro del pagamento', () => {
  assert.equal(eVersamentoTrimestrale('inps-2027-T1'), true);
  assert.equal(eVersamentoTrimestrale('inps-2026-T4'), true);
  assert.equal(eVersamentoTrimestrale('inps-assunzione'), false);
  assert.equal(eVersamentoTrimestrale('inps-var-2027-03-01'), false);
  assert.equal(eVersamentoTrimestrale('stipendio-2027-01'), false);
  assert.equal(eVersamentoTrimestrale(undefined), false);
});

test('scadenze prima dell\'assunzione: ogni versamento trimestrale ha un importo', () => {
  const tutte = generaScadenze(rapporto, [], '2026-11-30');
  assert.ok(tutte.some((s) => s.chiave === 'inps-assunzione'), 'manca la comunicazione di assunzione');
  for (const s of tutte.filter((x) => eVersamentoTrimestrale(x.chiave))) {
    assert.equal(typeof s.importo, 'number', `${s.chiave} senza importo`);
  }
});
