// 1.16: gestione utenti come in Lemmi.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { generaPassword, emailValida, statoUtente, spiegaErrore } from '../src/engine/utenti.js';

test('la password temporanea ha 12 caratteri, minuscola, maiuscola e cifra, senza caratteri ambigui', () => {
  for (let i = 0; i < 300; i++) {
    const p = generaPassword();
    assert.equal(p.length, 12);
    assert.match(p, /[a-z]/);
    assert.match(p, /[A-Z]/);
    assert.match(p, /[2-9]/);
    assert.doesNotMatch(p, /[0O1lI]/);
  }
  assert.notEqual(generaPassword(), generaPassword());
});

test('controllo dell\'email', () => {
  assert.ok(emailValida('muoara@example.com'));
  assert.ok(emailValida('  a.b+c@dominio.it '));
  assert.ok(!emailValida('muoara@'));
  assert.ok(!emailValida('senza chiocciola.it'));
  assert.ok(!emailValida(''));
});

test('stato dell\'utente', () => {
  assert.equal(statoUtente({ disattivato: true, ultimo_accesso: '2026-12-01T10:00:00Z' }).testo, 'Disattivato');
  assert.equal(statoUtente({ disattivato: false, ultimo_accesso: null }).testo, 'Mai entrato');
  assert.equal(statoUtente({ disattivato: false, ultimo_accesso: '2026-12-01T10:00:00Z' }).testo, 'Attivo');
});

test('funzione non pubblicata: messaggio con le istruzioni', () => {
  assert.match(spiegaErrore('Failed to send a request to the Edge Function', 0), /non risulta pubblicata/);
  assert.match(spiegaErrore('x', 404), /non risulta pubblicata/);
  assert.equal(spiegaErrore('Esiste già un utente con questa email.', 400), 'Esiste già un utente con questa email.');
});

test('script 10: i cedolini non spariscono eliminando un utente; solo il titolare vede e cambia gli accessi', () => {
  const sql = readFileSync('supabase/10_utenti.sql', 'utf8');
  assert.match(sql, /cedolini_user_id_fkey[\s\S]*on delete set null/);
  assert.match(sql, /"modifica accessi"[\s\S]*ruolo_su\(rapporto_id\) = 'titolare'/);
  assert.match(sql, /ruolo_su\(rid\) is distinct from 'titolare'/);
});

test('funzione gestisci-utenti: controlla titolare, sé stessi, ruoli e password', () => {
  const ts = readFileSync('supabase/functions/gestisci-utenti/index.ts', 'utf8');
  assert.match(ts, /\.eq\('user_id', chi\.id\)/); // rapporto del chiamante
  assert.match(ts, /userId === chi\.id/); // non su sé stessi
  assert.match(ts, /RUOLI = \['gestore', 'familiare', 'lettore', 'lavoratrice'\]/);
  assert.match(ts, /password\.length < 8/);
  assert.match(ts, /ban_duration/);
  assert.doesNotMatch(ts, /titolare'\]/); // il ruolo titolare non si assegna
});

test('i ruoli della pagina Accessi coincidono con quelli della funzione', async () => {
  const src = readFileSync('src/ui/accessi.js', 'utf8');
  for (const r of ['gestore', 'familiare', 'lettore', 'lavoratrice']) assert.match(src, new RegExp(`\\b${r}: \\{ nome`));
});

test('cambio della propria password: controlli', async () => {
  const { controllaNuovaPassword } = await import('../src/engine/utenti.js');
  assert.equal(controllaNuovaPassword({ attuale: '', nuova: 'abcdefgh', ripeti: 'abcdefgh' }), 'vuota');
  assert.equal(controllaNuovaPassword({ attuale: 'vecchia123', nuova: 'corta', ripeti: 'corta' }), 'corta');
  assert.equal(controllaNuovaPassword({ attuale: 'vecchia123', nuova: 'nuovapass1', ripeti: 'nuovapass2' }), 'diverse');
  assert.equal(controllaNuovaPassword({ attuale: 'stessa1234', nuova: 'stessa1234', ripeti: 'stessa1234' }), 'uguale');
  assert.equal(controllaNuovaPassword({ attuale: 'vecchia123', nuova: 'nuovapass1', ripeti: 'nuovapass1' }), null);
  // al primo accesso la password attuale non si chiede
  assert.equal(controllaNuovaPassword({ attuale: null, nuova: 'nuovapass1', ripeti: 'nuovapass1', serveAttuale: false }), null);
  assert.equal(statoUtente({ ultimo_accesso: '2026-12-01T10:00:00Z', password_temporanea: true }).testo, 'Password temporanea');
});

test('testi del cambio password in tutte e 5 le lingue, con le stesse chiavi', () => {
  const src = readFileSync('src/ui/password.js', 'utf8');
  const blocchi = [...src.matchAll(/^  (it|ro|uk|ru|en): \{([\s\S]*?)\},?\n(?=  [a-z]{2}: \{|\};)/gm)];
  assert.equal(blocchi.length, 5);
  const chiavi = blocchi.map((b) => [...b[2].matchAll(/(\w+): '/g)].map((m) => m[1]).sort().join(','));
  for (const c of chiavi) assert.equal(c, chiavi[0]);
  assert.match(readFileSync('supabase/functions/gestisci-utenti/index.ts', 'utf8'), /cambia_password: true/);
});
