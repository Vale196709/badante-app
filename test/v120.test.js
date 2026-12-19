// 1.20: informativa privacy firmata nell'app.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { testoPrivacy, documentoPrivacy, privacyAttuale, privacyFirmata, VERSIONE_PRIVACY, LINGUE_PRIVACY } from '../src/engine/privacy.js';
import { percorsoInizio } from '../src/engine/workflow.js';

const d = { dataAssunzione: '2027-01-01', datore: { nome: 'Mario Prova', cf: 'PRVMRA60A01H501X', indirizzo: 'Via Uno 1', cap: '00100', citta: 'Roma', provincia: 'RM' }, lavoratrice: { nome: 'Ana $& Prova', cf: 'PRVNAA80A41Z129X' }, pagamento: {} };

test('il testo ha gli stessi punti in tutte le lingue', () => {
  const it = testoPrivacy(d, 'it');
  assert.equal(it.punti.length, 9);
  for (const l of LINGUE_PRIVACY) {
    const x = testoPrivacy(d, l);
    assert.deepEqual(Object.keys(x).sort(), Object.keys(it).sort(), l);
    assert.equal(x.punti.length, it.punti.length, l);
    assert.equal(x.dich.length, it.dich.length, l);
    for (const [a, b] of x.punti) assert.ok(a && b.length > 40, `${l}: ${a}`);
    assert.ok(x.dichIntro.includes('Ana $& Prova'), l);
    assert.match(x.titolareDati, /Mario Prova, C\.F\. PRVMRA60A01H501X, Via Uno 1, 00100 Roma \(RM\)/);
  }
});

test('si salva il testo italiano con la traduzione letta', () => {
  assert.equal(documentoPrivacy(d, 'it').trad, null);
  const ro = documentoPrivacy(d, 'ro');
  assert.equal(ro.lingua, 'ro');
  assert.match(ro.it.titolo, /Informativa/);
  assert.match(ro.trad.titolo, /Informare/);
  assert.equal(documentoPrivacy(d, 'xx').lingua, 'it');
  for (const l of LINGUE_PRIVACY) assert.ok(JSON.stringify(documentoPrivacy(d, l)).length < 30000, l); // il database accetta fino a 60000
});

test('la firma vale solo per la versione attuale del testo', () => {
  assert.match(VERSIONE_PRIVACY, /^\d{4}-\d{2}[a-z]?$/);
  assert.equal(privacyFirmata(null), false);
  assert.equal(privacyFirmata([{ versione: '2020-01', lavoratrice_at: 'x' }]), false);
  const r = { versione: VERSIONE_PRIVACY, lavoratrice_at: 'x' };
  assert.equal(privacyFirmata([r]), true);
  assert.equal(privacyAttuale([{ versione: '2020-01' }, r]), r);
});

test('percorso Inizio rapporto: il passo si spunta con la firma o a mano', () => {
  const passo = (o) => percorsoInizio(d, { oggi: '2026-12-19', ...o }).passi.find((p) => p.id === 'privacy');
  assert.equal(passo({}).stato, 'ora');
  assert.equal(passo({ privacyFirmata: true }).stato, 'fatto');
  assert.equal(passo({ privacyFirmata: true }).manuale, undefined);
  assert.equal(passo({ fatte: new Set(['wf-inizio-privacy']) }).stato, 'fatto');
});

test('le firme entrano nei due backup', () => {
  assert.match(readFileSync('src/lib/dati.js', 'utf8'), /privacy_firme: \(privacy/);
  assert.match(readFileSync('scripts/backup.mjs', 'utf8'), /privacy_firme: privacy/);
});
