// Firma del datore (1.22): immagine della firma dell'utente, salvata nella tabella firme_utente
// (script 14), che solo il suo account può leggere. Si aggiunge alla lettera di assunzione.
import { supabase } from './supabase.js';
import { pulisciFirma, misuraFirma } from '../engine/firma.js';


/** Da una foto o scansione (anche PNG trasparente) a un PNG trasparente ritagliato, come data URL. */
export async function preparaFirma(file) {
  const bmp = await createImageBitmap(file);
  const scala = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scala), h = Math.round(bmp.height * scala);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  const box = pulisciFirma(img);
  if (!box) throw new Error('Nell\'immagine non trovo una firma: usa una foto su foglio bianco, con l\'inchiostro scuro.');
  ctx.putImageData(img, 0, 0);
  const { larghezza, altezza } = misuraFirma(box.w, box.h);
  const out = document.createElement('canvas');
  out.width = larghezza; out.height = altezza;
  const o = out.getContext('2d');
  o.imageSmoothingQuality = 'high';
  o.drawImage(c, box.x, box.y, box.w, box.h, 0, 0, larghezza, altezza);
  return out.toDataURL('image/png');
}

export async function leggiFirma() {
  const { data, error } = await supabase.from('firme_utente').select('immagine').maybeSingle();
  if (error) throw error;
  return data?.immagine || null;
}

export async function salvaFirma(immagine) {
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase.from('firme_utente').upsert({ user_id: user.id, immagine, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function eliminaFirma() {
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase.from('firme_utente').delete().eq('user_id', user.id);
  if (error) throw error;
}
