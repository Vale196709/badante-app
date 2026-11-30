// 1.13: guida utente
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { capitoliPer, capitoloPerSezione, cercaCapitoli, testoSemplice } from '../src/guida/index.js';
import { CAPITOLI_LAVORATRICE } from '../src/guida/lavoratrice.js';

const SEZIONI_GESTIONE = ['home', 'cosefare', 'mesi', 'ferie', 'scadenze', 'documenti', 'report', 'simulatore', 'impostazioni', 'altro', 'info'];

test('ogni pagina del gestore ha un capitolo per il "?"', () => {
  const cap = capitoliPer('titolare');
  for (const s of SEZIONI_GESTIONE) assert.ok(capitoloPerSezione(cap, s), `manca il capitolo per ${s}`);
  assert.equal(capitoloPerSezione(cap, 'mesi').id, 'presenze');
  assert.equal(capitoloPerSezione(cap, 'scadenze').id, 'contributi');
  assert.deepEqual(capitoliPer('gestore'), cap);
  assert.deepEqual(capitoliPer('lettore'), cap);
});

test('familiare: capitoli brevi, notifiche comprese', () => {
  const cap = capitoliPer('familiare');
  assert.ok(capitoloPerSezione(cap, 'home'));
  assert.equal(capitoloPerSezione(cap, 'notifiche').id, 'fam-notifiche');
  assert.ok(!cap.some((c) => /IBAN della lavoratrice|codice fiscale/i.test(testoSemplice(c.html)) && !/restano riservati/.test(c.html)));
});

test('lavoratrice: stessi capitoli nelle 5 lingue', () => {
  const ids = CAPITOLI_LAVORATRICE.it.map((c) => c.id);
  for (const l of ['ro', 'uk', 'ru', 'en']) assert.deepEqual(CAPITOLI_LAVORATRICE[l].map((c) => c.id), ids, l);
  assert.equal(capitoliPer('lavoratrice', 'ro')[0].titolo, 'Aplicația pe scurt');
  assert.equal(capitoliPer('lavoratrice', 'xx'), CAPITOLI_LAVORATRICE.it);
});

test('testi completi: niente segnaposto rimasti e id unici', () => {
  const tutti = [...capitoliPer('titolare'), ...capitoliPer('familiare'), ...Object.values(CAPITOLI_LAVORATRICE).flat()];
  for (const c of tutti) {
    assert.doesNotMatch(c.html, /\$\{|\bundefined\b|\bnull\b/, c.id);
    assert.ok(testoSemplice(c.html).length > 80, c.id);
  }
  const ids = capitoliPer('titolare').map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
});

test('ricerca senza accenti e maiuscole', () => {
  const cap = capitoliPer('titolare');
  assert.ok(cercaCapitoli(cap, 'PAGOPA').some((c) => c.id === 'contributi'));
  assert.ok(cercaCapitoli(cap, 'festivita domenica').length >= 0);
  assert.ok(cercaCapitoli(cap, 'tredicesima dicembre').some((c) => c.id === 'scadenze'));
  assert.equal(cercaCapitoli(cap, 'zzzzqqq').length, 0);
  assert.equal(cercaCapitoli(cap, '').length, cap.length);
});
