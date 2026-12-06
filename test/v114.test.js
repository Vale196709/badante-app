import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  istante, oraRoma, dataRoma, turnoDaOrari, minutiTurno, giornoLavorativo, scadenzaCorrezioni,
  statoMese, riepilogoMese, controllaTurno, eCorretto, orePerPresenze, durataTesto,
} from '../src/engine/prestazioni.js';
import { calendarioMese } from '../src/engine/calcolo.js';

test('orari in ora italiana, anche col cambio dell\'ora', () => {
  assert.equal(istante('2027-01-15', '08:30'), '2027-01-15T07:30:00.000Z'); // inverno UTC+1
  assert.equal(istante('2027-07-15', '08:30'), '2027-07-15T06:30:00.000Z'); // estate UTC+2
  assert.equal(oraRoma('2027-07-15T06:30:00Z'), '08:30');
  assert.equal(dataRoma('2027-01-31T23:30:00Z'), '2027-02-01');
  // notte del cambio d'ora (28/3/2027): dalle 22 alle 6 sono 7 ore
  const t = turnoDaOrari('2027-03-27', '22:00', '06:00');
  assert.equal(t.fine.slice(0, 10), '2027-03-28');
  assert.equal(minutiTurno(t), 7 * 60);
});

test('turno oltre la mezzanotte: la fine passa al giorno dopo', () => {
  const t = turnoDaOrari('2027-01-15', '20:00', '02:15');
  assert.equal(minutiTurno(t), 6 * 60 + 15);
  assert.equal(durataTesto(375), '6 h 15 min');
  assert.equal(durataTesto(180), '3 h');
  assert.equal(durataTesto(59), '59 min');
});

test('2° giorno lavorativo: lun-ven, salta festività e Pasquetta', () => {
  assert.equal(giornoLavorativo(2026, 12, 2), '2026-12-02');
  assert.equal(scadenzaCorrezioni('2026-11'), '2026-12-02');
  // gennaio 2027: 1 Capodanno (ven), 4 lun, 5 mar
  assert.equal(scadenzaCorrezioni('2026-12'), '2027-01-05');
  // aprile 2029: Pasqua il 1/4, Pasquetta lunedì 2/4 → 3 e 4 aprile
  assert.equal(scadenzaCorrezioni('2029-03'), '2029-04-04');
  // maggio 2027: sabato 1 festa del lavoro → lunedì 3, martedì 4
  assert.equal(scadenzaCorrezioni('2027-04'), '2027-05-04');
  // santo patrono il 2 del mese
  assert.equal(scadenzaCorrezioni('2027-02', '03-02'), '2027-03-03');
});

test('stato del mese: correzioni fino al 2° giorno lavorativo, poi solo l\'amministratore', () => {
  assert.equal(statoMese('2027-01', { oggi: '2027-02-02' }).lavoratricePuoCorreggere, true);
  assert.equal(statoMese('2027-01', { oggi: '2027-02-03' }).lavoratricePuoCorreggere, false);
  assert.equal(statoMese('2027-01', { oggi: '2027-01-20' }).finito, false);
  assert.equal(statoMese('2027-01', { oggi: '2027-02-01', aperti: 1 }).firmabile, false);
  // dopo la sua firma la lavoratrice non corregge più
  const s = statoMese('2027-01', { oggi: '2027-02-01', firma: { lavoratrice_at: '2027-02-01T10:00:00Z' } });
  assert.equal(s.lavoratricePuoCorreggere, false);
  assert.equal(s.firmatoDaEntrambi, false);
});

test('riepilogo del mese, ore per le presenze e turni corretti', () => {
  const r = { dataAssunzione: '2027-01-01', orario: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3 } };
  const cal = calendarioMese(r, 2027, 1);
  const a = { id: 'a', ...turnoDaOrari('2027-01-04', '09:00', '12:00') };
  a.inizio_timbrato = a.inizio; a.fine_timbrato = a.fine;
  const b = { id: 'b', ...turnoDaOrari('2027-01-05', '09:00', '12:30'), inizio_timbrato: istante('2027-01-05', '09:00'), fine_timbrato: istante('2027-01-05', '12:00') };
  const c = { id: 'c', ...turnoDaOrari('2027-01-05', '15:00', '16:00') }; // scritto a mano
  const rie = riepilogoMese([a, b, c], cal, '2027-01', '2027-01-20T10:00:00Z');
  assert.equal(rie.ore, 7.5);
  assert.equal(rie.giorniLavorati, 2);
  assert.equal(rie.corretti, 2);
  assert.equal(eCorretto(a), false);
  assert.equal(rie.previste, 57); // 19 giorni feriali (1 e 6 gennaio festivi)
  assert.deepEqual(orePerPresenze(rie), [{ data: '2027-01-04', ore: 3 }, { data: '2027-01-05', ore: 4.5 }]);
});

test('controlli: futuro, sovrapposizioni, due turni aperti', () => {
  const adesso = '2027-01-20T10:00:00Z';
  const x = { id: 'x', ...turnoDaOrari('2027-01-19', '09:00', '12:00') };
  assert.equal(controllaTurno({ ...turnoDaOrari('2027-01-19', '11:00', '13:00') }, [x], adesso), 'turnoSovrapposto');
  assert.equal(controllaTurno({ ...turnoDaOrari('2027-01-19', '12:00', '13:00') }, [x], adesso), null);
  assert.equal(controllaTurno({ ...turnoDaOrari('2027-01-20', '12:00', '13:00') }, [x], adesso), 'turnoFuturo');
  assert.equal(controllaTurno({ inizio: istante('2027-01-20', '08:00'), fine: null }, [{ id: 'y', inizio: istante('2027-01-20', '07:00'), fine: null }], adesso), 'turnoGiaAperto');
  // il turno in modifica non si sovrappone a sé stesso
  assert.equal(controllaTurno(x, [], adesso), null);
});
