// Funzioni pure della gestione utenti (1.16), provate in test/v116.test.js.

export function spiegaErrore(msg, stato) {
  if (stato === 404 || /failed to send|fetch|NetworkError|Load failed/i.test(msg)) {
    return 'La funzione «gestisci-utenti» non risulta pubblicata su Supabase (vedi i passi in fondo a questa pagina).';
  }
  return msg;
}

// Password temporanea: 12 caratteri senza quelli che si confondono (0/O, 1/l/I).
const LETTERE = 'abcdefghijkmnpqrstuvwxyz';
const MAIUSCOLE = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const CIFRE = '23456789';
const TUTTI = LETTERE + MAIUSCOLE + CIFRE;

export function generaPassword(lunghezza = 12, casuale = (n) => crypto.getRandomValues(new Uint32Array(n))) {
  const r = casuale(lunghezza * 2);
  const scelti = [LETTERE[r[0] % LETTERE.length], MAIUSCOLE[r[1] % MAIUSCOLE.length], CIFRE[r[2] % CIFRE.length]];
  for (let i = 3; i < lunghezza; i++) scelti.push(TUTTI[r[i] % TUTTI.length]);
  // mescola (Fisher–Yates) con la seconda metà dei numeri casuali
  for (let i = scelti.length - 1; i > 0; i--) {
    const j = r[lunghezza + i] % (i + 1);
    [scelti[i], scelti[j]] = [scelti[j], scelti[i]];
  }
  return scelti.join('');
}

export const emailValida = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || '').trim());

/** Stato mostrato accanto all'utente. */
export function statoUtente(u) {
  if (u.disattivato) return { testo: 'Disattivato', classe: 'off' };
  if (!u.ultimo_accesso) return { testo: 'Mai entrato', classe: 'attesa' };
  return { testo: 'Attivo', classe: 'on' };
}
