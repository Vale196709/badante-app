import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const leggi = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('1.21: campo Cellulare della lavoratrice nel rapporto', () => {
  const s = leggi('src/ui/rapporto.js');
  assert.match(s, /lavoratrice: \{[^}]*telefono: ''/);
  assert.match(s, /'Cellulare', 'lavTelefono'/);
  assert.match(s, /telefono: f\.lavTelefono\.value/);
});

test('1.21: il cellulare è oscurato per il Familiare', () => {
  for (const p of ['supabase/08_familiare.sql', 'supabase/13_telefono.sql']) {
    assert.match(leggi(p), /'lavoratrice\.telefono'/, p);
  }
});
