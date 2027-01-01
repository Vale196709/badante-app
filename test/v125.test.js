import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcolaCatena } from '../src/engine/catena.js';
import { generaScadenze } from '../src/engine/scadenze.js';
import { tabelleAnno, impostaTabellePersonalizzate } from '../src/engine/tabelle.js';
import { quandoScade, perMese } from '../src/engine/urgenza.js';

const rapporto = { dataAssunzione: '2027-01-01', livello: 'BS', pagaOraria: 8, orario: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3 }, tipoContratto: 'indeterminato', cassaColf: true };
const conferma = (m) => ({ anno: m.anno, mese: m.mese, stato: 'confermato', presenze: {}, risultato: structuredClone(m.risultato) });

test('1.25: quanto manca e gruppi per mese', () => {
  assert.equal(quandoScade('2027-01-04', '2027-01-01').testo, 'tra 3 giorni');
  assert.equal(quandoScade('2027-01-11', '2027-01-01').livello, 'vicina');
  assert.equal(quandoScade('2027-01-12', '2027-01-01').livello, 'lontana');
  assert.equal(quandoScade('2026-12-31', '2027-01-01').testo, 'da ieri');
  const g = perMese([{ data: '2027-01-31', importo: 100.1 }, { data: '2027-01-31', importo: 0.2 }, { data: '2027-02-15' }]);
  assert.deepEqual(g.map((x) => [x.titolo, x.totale]), [['Gennaio 2027', 100.3], ['Febbraio 2027', 0]]);
});

test('1.25: conguaglio quando arrivano le tabelle 2027', () => {
  impostaTabellePersonalizzate({});
  const gennaio = calcolaCatena(rapporto, [], { anno: 2027, mese: 1 })[0];
  const cedolini = [conferma(gennaio)];
  assert.equal(calcolaCatena(rapporto, cedolini, { anno: 2027, mese: 2 })[1].risultato.conguagli, undefined);

  // tabelle 2027 finte: contributi a carico lavoratrice più alti di 0,10 €/h
  const dati = structuredClone(tabelleAnno(2027));
  delete dati.provvisorie; delete dati.annoTabelle; dati.anno = 2027;
  for (const f of dati.inps.indeterminato.fasce) { f.lavoratore += 0.1; f.conCuaf += 0.1; f.senzaCuaf += 0.1; }
  impostaTabellePersonalizzate({ 2027: dati });
  assert.equal(tabelleAnno(2027).provvisorie, false);

  const [g, f] = calcolaCatena(rapporto, cedolini, { anno: 2027, mese: 2 });
  assert.deepEqual(g.risultato, gennaio.risultato); // il confermato non cambia
  const c = f.risultato.conguagli[0];
  assert.ok(c.trattenute > 0 && c.contributi === c.trattenute);
  assert.ok(f.risultato.trattenute.some((t) => t.codice === 'CONGC'));

  // confermato febbraio, marzo non lo ripete
  const tre = calcolaCatena(rapporto, [...cedolini, conferma(f)], { anno: 2027, mese: 3 });
  assert.equal(tre[2].risultato.conguagli, undefined);

  // il trimestre contiene l'importo ricalcolato
  const t1 = generaScadenze(rapporto, tre, '2027-03-31').find((s) => s.chiave === 'inps-2027-T1');
  const atteso = tre.reduce((x, m) => x + m.risultato.contributi.daVersareAInps, 0);
  assert.ok(Math.abs(t1.importo - atteso) < 0.005);
  impostaTabellePersonalizzate({});
});
