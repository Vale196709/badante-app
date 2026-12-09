// Notifiche push su questo dispositivo (spostate qui dalla 1.17, usate anche dal profilo della lavoratrice).
import { iscriviDispositivo, togliDispositivo } from './dati.js';
import { linguaCorrente } from '../i18n.js';

const CHIAVE_PUBBLICA = import.meta.env.VITE_VAPID_PUBLIC_KEY;
const daBase64 = (s) => {
  const p = '='.repeat((4 - (s.length % 4)) % 4);
  const b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from([...b].map((c) => c.charCodeAt(0)));
};
export const nomeDispositivo = () => {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return 'iPhone';
  if (/iPad/.test(ua)) return 'iPad';
  if (/Android/.test(ua)) return 'Android';
  if (/Mac/.test(ua)) return 'Mac';
  if (/Windows/.test(ua)) return 'PC Windows';
  return 'Dispositivo';
};
export const installata = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export const iOS = () => /iPhone|iPad/.test(navigator.userAgent);

export async function iscrizioneCorrente() {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return null;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = reg ? await reg.pushManager.getSubscription() : null;
  // iscrizione fatta con una chiave diversa (chiave delle notifiche rigenerata): non vale più
  const chiave = sub?.options?.applicationServerKey;
  if (sub && chiave && CHIAVE_PUBBLICA) {
    const a = new Uint8Array(chiave), b = daBase64(CHIAVE_PUBBLICA);
    if (a.length !== b.length || a.some((x, i) => x !== b[i])) {
      try { await togliDispositivo(sub.endpoint); } catch { /* già tolto */ }
      await sub.unsubscribe();
      return null;
    }
  }
  return sub;
}


export const notificheSupportate = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!CHIAVE_PUBBLICA;

/** Chiede il permesso e iscrive il dispositivo al rapporto. Restituisce false se l'utente non concede il permesso. */
export async function attivaNotifiche(rapportoId) {
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') return false;
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: daBase64(CHIAVE_PUBBLICA) });
  await iscriviDispositivo(rapportoId, sub, nomeDispositivo(), linguaCorrente());
  return true;
}

export async function disattivaNotifiche() {
  const sub = await iscrizioneCorrente();
  if (sub) { await togliDispositivo(sub.endpoint); await sub.unsubscribe(); }
}
