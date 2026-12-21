// Riquadro «La tua firma» nel blocco Datore di Impostazioni → Rapporto (1.22, solo titolare).
import { esc, toast } from '../stato.js';
import { conferma } from './dialogo.js';
import { preparaFirma, leggiFirma, salvaFirma, eliminaFirma } from '../lib/firma.js';

export const htmlFirmaDatore = () => `
        <div class="firma-datore">
          <span class="etichetta-firma">La tua firma</span>
          <div class="firma-anteprima"><small class="nota">Caricamento…</small></div>
          <small class="nota">Foto o scansione della firma su foglio bianco. L'app toglie lo sfondo e la aggiunge sopra «Il datore di lavoro» nella lettera di assunzione. Resta salvata a parte e la vede solo il tuo account.</small>
          <div class="riga">
            <label class="secondario pulsante-file">Carica la firma<input type="file" accept="image/*" class="firma-file" hidden /></label>
            <button type="button" class="secondario pericolo firma-togli" hidden>Togli la firma</button>
          </div>
        </div>`;

export function collegaFirmaDatore(root) {
  const box = root.querySelector('.firma-datore');
  if (!box) return;
  const anteprima = box.querySelector('.firma-anteprima');
  const togli = box.querySelector('.firma-togli');
  const mostra = (img) => {
    anteprima.innerHTML = img
      ? `<img src="${esc(img)}" alt="La tua firma" />`
      : '<small class="nota">Nessuna firma salvata: la lettera esce con lo spazio vuoto da firmare a mano.</small>';
    togli.hidden = !img;
  };
  leggiFirma().then(mostra).catch(() => {
    anteprima.innerHTML = '<small class="nota">Firma non disponibile: esegui lo script supabase/14_firma.sql in Supabase.</small>';
  });
  box.querySelector('.firma-file').addEventListener('change', async (e) => {
    e.stopPropagation();
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const img = await preparaFirma(file);
      await salvaFirma(img);
      mostra(img);
      toast('Firma salvata');
    } catch (err) {
      toast(err.message || 'Firma non salvata', 'ko');
    }
  });
  togli.addEventListener('click', async () => {
    if (!(await conferma('La lettera di assunzione tornerà con lo spazio vuoto da firmare a mano.', { titolo: 'Togliere la firma?', ok: 'Togli', pericolo: true }))) return;
    try { await eliminaFirma(); mostra(null); toast('Firma tolta'); } catch (err) { toast(err.message, 'ko'); }
  });
}
