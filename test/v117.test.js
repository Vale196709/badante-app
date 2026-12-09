// 1.17: straordinari dagli orari timbrati, finestre di conferma, login multilingue.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { straordinariDaTurni, orePerPresenzeConStraordinari, lunediDi, istante } from '../src/engine/prestazioni.js';
import { presenzeDaGiorni } from '../src/engine/presenze.js';

// turno di un giorno italiano tra due ore
const turno = (data, da, a, fineGiorno = data) => ({ inizio: istante(data, da), fine: istante(fineGiorno, a) });

test('lunedì della settimana', () => {
  assert.equal(lunediDi('2027-03-10'), '2027-03-08'); // mercoledì
  assert.equal(lunediDi('2027-03-14'), '2027-03-08'); // domenica
  assert.equal(lunediDi('2027-03-08'), '2027-03-08');
});

test('fino a 40 ore settimanali niente straordinari', () => {
  const turni = ['08', '09', '10', '11', '12'].map((g) => turno(`2027-03-${g}`, '08:00', '16:00')); // 5 × 8 h = 40 h
  assert.deepEqual(straordinariDaTurni(turni, '2027-03'), {});
});

test('41ª–44ª ora di giorno +10%, poi +25%, di notte +50%', () => {
  const turni = [
    ...['08', '09', '10', '11', '12'].map((g) => turno(`2027-03-${g}`, '08:00', '16:00')), // 40 h
    turno('2027-03-13', '14:00', '23:00'), // sabato: 9 h oltre le 40
  ];
  const s = straordinariDaTurni(turni, '2027-03');
  // 14–18 = 4 h +10%; 18–22 = 4 h +25%; 22–23 = 1 h notturno
  assert.deepEqual(s['2027-03-13'], { oltre40: 4, diurno: 4, notturno: 1 });
  // nelle presenze il sabato resta con 0 ore normali e 9 di straordinario, senza contarle due volte
  const rie = { giorni: [{ data: '2027-03-13', attivo: true, minuti: 540, ore: 9 }] };
  const [r] = orePerPresenzeConStraordinari(rie, s);
  assert.equal(r.ore, 0);
  assert.deepEqual(r.straord, s['2027-03-13']);
});

test('domeniche e festività non contano: sono già +60%', () => {
  const turni = [
    ...['08', '09', '10', '11', '12'].map((g) => turno(`2027-03-${g}`, '08:00', '16:00')),
    turno('2027-03-14', '09:00', '12:00'), // domenica
  ];
  assert.deepEqual(straordinariDaTurni(turni, '2027-03'), {});
});

test('la settimana a cavallo del mese usa anche i giorni del mese prima', () => {
  // lun 27/9 – gio 30/9/2027: 4 × 9 h = 36 h; ven 1/10 8–16: alle 12 si superano le 40, 12–16 +10%
  const turni = [...['27', '28', '29', '30'].map((g) => turno(`2027-09-${g}`, '08:00', '17:00')), turno('2027-10-01', '08:00', '16:00')];
  assert.deepEqual(straordinariDaTurni(turni, '2027-10'), { '2027-10-01': { diurno: 0, notturno: 0, oltre40: 4 } });
  // e Pasquetta (29/3/2027) resta fuori dal conto delle 40 ore
  const pasq = [turno('2027-03-29', '07:00', '17:00'), ...['30', '31'].map((g) => turno(`2027-03-${g}`, '07:00', '17:00')), turno('2027-04-01', '08:00', '16:00'), turno('2027-04-02', '08:00', '16:00')];
  assert.deepEqual(straordinariDaTurni(pasq, '2027-04'), {});
});

test('il motore delle presenze somma gli straordinari del giorno', () => {
  const rapporto = { tipologia: 'nonConvivente', orario: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3, 6: 0, 7: 0 }, dataAssunzione: '2027-01-01', pagaOraria: 9, livello: 'B' };
  const p = presenzeDaGiorni(rapporto, 2027, 3, { '2027-03-13': { tipo: 'L', ore: 0, straord: { oltre40: 4, diurno: 4, notturno: 1 } } });
  assert.equal(p.straordinari.oltre40, 4);
  assert.equal(p.straordinari.diurno, 4);
  assert.equal(p.straordinari.notturno, 1);
});

test('nessun confirm() o prompt() del browser nelle pagine', () => {
  for (const f of readdirSync('src/ui').filter((x) => x.endsWith('.js') && x !== 'dialogo.js')) {
    const s = readFileSync(`src/ui/${f}`, 'utf8');
    assert.doesNotMatch(s, /(^|[^.\w])(confirm|prompt|alert)\(/m, f);
  }
});

test('login: testi in 5 lingue (sorgente)', () => {
  const src = readFileSync('src/ui/login.js', 'utf8');
  const blocchi = [...src.matchAll(/^  (it|ro|uk|ru|en): \{([\s\S]*?)\},?\n(?=  [a-z]{2}: \{|\};)/gm)];
  assert.equal(blocchi.length, 5);
  const chiavi = blocchi.map((b) => [...b[2].matchAll(/(\w+): '/g)].map((m) => m[1]).sort().join(','));
  for (const c of chiavi) assert.equal(c, chiavi[0]);
});
