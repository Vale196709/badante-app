import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const s = readFileSync(new URL('../src/ui/privacy.js', import.meta.url), 'utf8');

test('1.23: firma salvata del titolare nell\'informativa privacy', () => {
  assert.match(s, /Firma con la tua firma salvata/);
  assert.match(s, /firmaPrivacy\(app\.rapporto\.id, VERSIONE_PRIVACY, doc, 'datore', firmaSalvata\)/);
  assert.match(s, /if \(isTitolare\(\)\) leggiFirma\(\)/);
  assert.match(s, /Firma col dito/);
});
