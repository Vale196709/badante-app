// Profilo della lavoratrice (1.17): sul telefono raccoglie in un foglio lingua, testo grande,
// password, benvenuto ed Esci, così la barra in alto resta libera per il titolo.
import { app, esc, toast } from '../stato.js';
import { notificheSupportate, iscrizioneCorrente, attivaNotifiche, disattivaNotifiche, installata, iOS } from '../lib/notifiche.js';
import { LINGUE, linguaCorrente, impostaLingua, t } from '../i18n.js';
import { leggiLeggibilita, impostaLeggibilita } from '../lib/leggibilita.js';
import { supabase } from '../lib/supabase.js';
import { apriCambioPassword, testi as testiPassword } from './password.js';
import { mostraBenvenuto } from './benvenuto.js';
import { ICONE } from './icone.js';

export async function apriProfilo({ ridisegna } = {}) {
  let notificheAttive = false;
  try { notificheAttive = !!(await iscrizioneCorrente()); } catch { /* non supportate */ }
  document.querySelector('.foglio-profilo')?.remove();
  const el = document.createElement('div');
  el.className = 'benvenuto foglio-profilo';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  const disegna = () => {
    const grande = leggiLeggibilita().grande;
    el.setAttribute('aria-label', t('profilo'));
    el.innerHTML = `<div class="benvenuto-foglio profilo">
      <div class="profilo-testa"><span class="profilo-icona">${ICONE.persona}</span>
        <div><strong>${esc(t('profiloAccount'))}</strong><small>${esc(app.user?.email || '')}</small></div></div>
      <ul class="gruppo profilo-voci">
        <li><label class="riga-profilo">${ICONE.scambia}<span>${esc(t('lingua'))}</span>
          <select class="lingua-profilo" aria-label="${esc(t('lingua'))}">${Object.entries(LINGUE).map(([k, v]) => `<option value="${k}" ${k === linguaCorrente() ? 'selected' : ''}>${v}</option>`).join('')}</select></label></li>
        <li><label class="riga-profilo"><span class="ico-testo" aria-hidden="true">A<sup>+</sup></span><span>${esc(t('testoGrande'))}</span>
          <input type="checkbox" class="interruttore grande" ${grande ? 'checked' : ''} /></label></li>
        ${iOS() && !installata()
          ? `<li><div class="riga-profilo">${ICONE.campana}<span>${esc(t('notifiche'))}<small>${esc(t('notificheInstalla'))}</small></span></div></li>`
          : notificheSupportate() ? `<li><label class="riga-profilo">${ICONE.campana}<span>${esc(t('notifiche'))}<small>${esc(t('notificheSotto'))}</small></span>
              <input type="checkbox" class="interruttore notifiche" ${notificheAttive ? 'checked' : ''} /></label></li>` : ''}
        <li><button type="button" class="riga-profilo password">${ICONE.chiave}<span>${esc(testiPassword().titolo)}</span>${ICONE.chevron}</button></li>
        <li><button type="button" class="riga-profilo benvenuto-di-nuovo">${ICONE.libro}<span>${esc(t('rivediBenvenuto'))}</span>${ICONE.chevron}</button></li>
      </ul>
      <ul class="gruppo profilo-voci"><li><button type="button" class="riga-profilo esci-profilo">${ICONE.esci}<span>${esc(t('esci'))}</span></button></li></ul>
      <button type="button" class="primario chiudi-profilo">${esc(t('chiudiFumetto'))}</button>
    </div>`;
    el.querySelector('.lingua-profilo').addEventListener('change', (e) => { impostaLingua(e.target.value); disegna(); ridisegna?.(); });
    el.querySelector('.grande').addEventListener('change', (e) => { impostaLeggibilita({ grande: e.target.checked }); });
    el.querySelector('.notifiche')?.addEventListener('change', async (e) => {
      const box = e.target;
      box.disabled = true;
      try {
        if (box.checked) {
          if (await attivaNotifiche(app.rapporto.id)) { notificheAttive = true; toast(t('notificheOk')); } else { box.checked = false; toast(t('notificheNo'), 'ko'); }
        } else { await disattivaNotifiche(); notificheAttive = false; toast(t('notificheTolte')); }
      } catch (err) { box.checked = notificheAttive; toast(err.message, 'ko'); }
      box.disabled = false;
    });
    el.querySelector('.password').addEventListener('click', () => { chiudi(); apriCambioPassword(); });
    el.querySelector('.benvenuto-di-nuovo').addEventListener('click', () => { chiudi(); mostraBenvenuto({ allaFine: ridisegna }); });
    el.querySelector('.esci-profilo').addEventListener('click', () => { chiudi(); supabase.auth.signOut(); });
    el.querySelector('.chiudi-profilo').addEventListener('click', chiudi);
  };
  const chiudi = () => { el.remove(); document.removeEventListener('keydown', tasto); };
  const tasto = (e) => { if (e.key === 'Escape') chiudi(); };
  document.addEventListener('keydown', tasto);
  el.addEventListener('click', (e) => { if (e.target === el) chiudi(); });
  document.body.appendChild(el);
  disegna();
  setTimeout(() => el.querySelector('.chiudi-profilo')?.focus(), 30);
}
