// 1.12: punti aperti del CCNL lavoro domestico (testo rinnovato il 28/10/2025)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calcolaCedolino } from '../src/engine/calcolo.js';
import { presenzeDaGiorni } from '../src/engine/presenze.js';
import { calcolaCatena } from '../src/engine/catena.js';

const conv = {
  livello: 'CS', tipologia: 'convivente', pagaMensile: 1193.84, vittoAlloggio: true,
  orario: { 1: 9, 2: 9, 3: 9, 4: 9, 5: 9, 6: 9 }, dataAssunzione: '2026-01-01',
  tipoContratto: 'indeterminato', cuaf: true, cassaColf: true, tredicesimaMensile: false,
};
const ore = {
  livello: 'B', tipologia: 'ore', pagaOraria: 9, orario: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3 },
  dataAssunzione: '2026-01-01', tipoContratto: 'indeterminato', cuaf: true, cassaColf: true,
};
const voce = (c, k) => c.voci.find((v) => v.codice === k);

test('convivente: festività di domenica pagata 1/26 della retribuzione con vitto e alloggio (art. 16)', () => {
  // 1° novembre 2026 è domenica
  const c = calcolaCedolino(conv, presenzeDaGiorni(conv, 2026, 11));
  assert.equal(voce(c, 'FDOM').quantita, 1);
  assert.equal(voce(c, 'FDOM').importo, 53.6); // (1.193,84 + 199,80) / 26
  assert.equal(c.lordo, 1247.44);
  // con il riposo compensativo non si paga
  const r = calcolaCedolino({ ...conv, festivitaDomenicaRecupero: true }, presenzeDaGiorni(conv, 2026, 11));
  assert.equal(voce(r, 'FDOM'), undefined);
  assert.equal(r.lordo, 1193.84);
});

test('a ore: la festività di domenica è già pagata con 1/6 dell\'orario settimanale', () => {
  const c = calcolaCedolino(ore, presenzeDaGiorni(ore, 2026, 11));
  assert.equal(voce(c, 'FDOM'), undefined);
  assert.equal(voce(c, 'FES').quantita, 2.5); // 1/11 (domenica): 15 h / 6
});

test('convivente in ferie: compenso sostitutivo di vitto e alloggio per i giorni di ferie (art. 17)', () => {
  const ferie = Object.fromEntries(['2026-07-06', '2026-07-07', '2026-07-08'].map((x) => [x, { tipo: 'F', ore: 0 }]));
  const c = calcolaCedolino(conv, presenzeDaGiorni(conv, 2026, 7, ferie));
  assert.equal(voce(c, 'VAF').quantita, 3);
  assert.equal(voce(c, 'VAF').importo, 19.98); // 3 × 6,66
  // non entra nella base della 13ª
  const senza = calcolaCedolino({ ...conv, vittoInFerie: true }, presenzeDaGiorni(conv, 2026, 7, ferie));
  assert.equal(voce(senza, 'VAF'), undefined);
  assert.equal(c.accantonamenti.rateoTredicesima, senza.accantonamenti.rateoTredicesima);
});

test('non convivente: ore tra la 41ª e la 44ª settimanale di giorno +10% (art. 15)', () => {
  const c = calcolaCedolino(ore, presenzeDaGiorni(ore, 2026, 3, { '2026-03-10': { tipo: 'L', ore: 3, extra: 2, extraTipo: 'oltre40' } }));
  assert.equal(voce(c, 'ST10').quantita, 2);
  assert.equal(voce(c, 'ST10').importo, 19.8); // 2 × 9,90
});

test('malattia: i giorni pagati si contano sui 365 giorni dall\'evento, non per anno civile (art. 27)', () => {
  // 5 giorni a dicembre 2026 e 5 a gennaio 2027: con meno di 2 anni di anzianità (oltre 6 mesi) ne spettano 10 pagati
  const ced = (anno, mese, giorni) => ({ anno, mese, presenze: { giorni }, stato: 'bozza' });
  const gg = (date) => Object.fromEntries(date.map((x) => [x, { tipo: 'M' }]));
  const cedolini = [
    ced(2026, 11, gg(['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27'])),
    ced(2027, 1, gg(['2027-01-11', '2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15', '2027-01-18'])),
  ];
  const cat = calcolaCatena(ore, cedolini, { anno: 2027, mese: 1 });
  const gen = cat.find((m) => m.anno === 2027 && m.mese === 1).risultato;
  assert.equal(gen.contatori.giorniMalattiaAnno, 6); // contatore dell'anno per i riepiloghi
  assert.equal(gen.contatori.malattiaDate.length, 11);
  // l'ultimo giorno (11° nei 365 giorni) supera i 10 pagati
  assert.ok(gen.avvisi.some((a) => a.includes('oltre i 10 giorni retribuiti')));
});
