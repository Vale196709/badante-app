// 1.24: «Compilazione del cedolino», con orari timbrati o da orario contrattuale.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { usaTimbri } from '../src/engine/prestazioni.js';
import { capitoliPer } from '../src/guida/index.js';
import { fumetto } from '../src/guida/fumetti.js';
import { percorsoMese, percorsoInizio } from '../src/engine/workflow.js';
import { calcolaCatena } from '../src/engine/catena.js';

const LINGUE = ['it', 'ro', 'uk', 'ru', 'en'];
const rapporto = (extra = {}) => ({
  livello: 'BS', tipologia: 'ore', pagaOraria: 8, orario: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 3 },
  dataAssunzione: '2027-01-01', tipoContratto: 'indeterminato', lavoratrice: { nome: 'Anna' }, datore: {}, pagamento: {}, ...extra,
});
const presenze = (d, oggi) => percorsoMese(d, calcolaCatena(d, [], { anno: 2027, mese: 1 }), { oggi }).passi;

test('predefinita «con orari timbrati», anche per i rapporti salvati prima', () => {
  assert.equal(usaTimbri({}), true);
  assert.equal(usaTimbri(undefined), true);
  assert.equal(usaTimbri({ compilazioneCedolino: 'orari' }), true);
  assert.equal(usaTimbri({ compilazioneCedolino: 'contratto' }), false);
});

test('la guida della lavoratrice non parla di timbri né di ore da segnare', () => {
  const vietati = /Inizio prestazione|Le mie ore|segni le ore|Orele mele|notezi orele|Мої години|відмічаєте години|Мои часы|отмечаете часы|My hours|record your hours/;
  for (const l of LINGUE) {
    const cap = capitoliPer('lavoratrice', l, { timbri: false });
    assert.ok(!cap.some((c) => c.id === 'lav-ore'), l);
    assert.ok(cap.some((c) => c.id === 'lav-firma'), l);
    for (const c of cap) assert.doesNotMatch(c.html, vietati, `${l} ${c.id}`);
    assert.equal((cap[0].html.match(/<li>/g) || []).length, 3, `${l}: restano tre voci`);
    assert.ok(capitoliPer('lavoratrice', l).some((c) => c.id === 'lav-ore'), l);
  }
});

test('il fumetto «Da fare» cambia in tutte le lingue', () => {
  for (const l of LINGUE) {
    const senza = fumetto('daFare', 'lavoratrice', l, { timbri: false });
    assert.notEqual(senza.t, fumetto('daFare', 'lavoratrice', l).t, l);
    assert.equal(senza.cap, 'lav-firma');
  }
});

test('Cose da fare: a mese finito si passa direttamente alla conferma', () => {
  const [p, c] = presenze(rapporto({ compilazioneCedolino: 'contratto' }), '2027-01-31');
  assert.equal(p.stato, 'fatto');
  assert.equal(c.stato, 'ora');
  assert.equal(presenze(rapporto({ compilazioneCedolino: 'contratto' }), '2027-01-10')[0].stato, 'corso');
  const [p2, c2] = presenze(rapporto(), '2027-01-31');
  assert.equal(p2.stato, 'ora');
  assert.equal(c2.stato, 'attesa');
});

test('Inizio rapporto: senza timbri l\'accesso non parla di ore', () => {
  const testo = (d) => percorsoInizio(d, { fatte: new Set(), oggi: '2026-12-28' }).passi.find((x) => x.id === 'accesso').dettaglio;
  assert.match(testo(rapporto()), /segna le ore/);
  assert.doesNotMatch(testo(rapporto({ compilazioneCedolino: 'contratto' })), /segna le ore/);
});
