import { test } from 'node:test';
import assert from 'node:assert/strict';

// localStorage minimo per scegliere la lingua
const memoria = new Map();
globalThis.localStorage = { getItem: (k) => memoria.get(k) ?? null, setItem: (k, v) => memoria.set(k, String(v)), removeItem: (k) => memoria.delete(k) };
const { t, meseT, meseFrase, impostaLingua } = await import('../src/i18n.js');

test('rumeno: sempre del tu e mesi minuscoli dentro le frasi', () => {
  impostaLingua('ro');
  assert.equal(meseT(1), 'Ianuarie');
  assert.equal(meseFrase(1), 'ianuarie');
  assert.equal(t('firmaDi', { mese: `${meseFrase(1)} 2027` }), 'Semnează chitanța pentru ianuarie 2027');
  assert.equal(t('domandaRicevuta', { importo: '527,00 €', mese: `${meseFrase(1)} 2027` }), 'Confirmi că ai primit 527,00 € pentru ianuarie 2027?');
  for (const k of ['firmaQui', 'firmaVuota', 'domandaRicevuta']) assert.doesNotMatch(t(k), /ați|Semnați|Confirmați/, k);
  assert.equal(t('esci'), 'Ieși');
});

test('italiano minuscolo nelle frasi, inglese maiuscolo', () => {
  impostaLingua('it');
  assert.equal(t('firmaDi', { mese: `${meseFrase(3)} 2027` }), 'Firma la ricevuta di marzo 2027');
  impostaLingua('en');
  assert.equal(meseFrase(3), meseT(3));
});
