// Badante di Maria – funzione "gestisci-utenti" (Supabase Edge Function, versione 1.16)
// Come "crea-utente" e "gestisci-utente" di Lemmi, ma in una sola funzione.
// La può usare solo il titolare del rapporto. Azioni:
//   crea       nuovo utente di accesso (email già confermata, password temporanea) + accesso al rapporto
//   password   nuova password temporanea
//   disattiva  blocca l'accesso (resta tutto: si può riattivare)
//   riattiva   toglie il blocco
//   elimina    toglie l'accesso al rapporto e l'utente di accesso (non si annulla)
// Non tocca i dati del rapporto: cedolini, orari e firme restano (script 10_utenti.sql).
// La chiave segreta (service_role) resta qui, su Supabase, e non arriva mai nel sito.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const RUOLI = ['gestore', 'familiare', 'lettore', 'lavoratrice'];
const AZIONI = ['crea', 'password', 'disattiva', 'riattiva', 'elimina'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const risposta = (dati: unknown, stato = 200) =>
  new Response(JSON.stringify(dati), { status: stato, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return risposta({ errore: 'Metodo non ammesso.' }, 405);
  try {
    const chiave = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, chiave, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // 1. chi chiama: il token dell'utente collegato all'app
    const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    if (!token || token === chiave) return risposta({ errore: 'Accesso richiesto.' }, 401);
    const { data: io, error: eIo } = await admin.auth.getUser(token);
    if (eIo || !io?.user) return risposta({ errore: 'Accesso non riconosciuto: esci e rientra nell’app.' }, 401);
    const chi = io.user;

    // 2. script 10 eseguito?
    const { error: ePronto } = await admin.rpc('utenti_pronto');
    if (ePronto) return risposta({ errore: 'Esegui prima lo script supabase/10_utenti.sql nel SQL Editor di Supabase.' }, 412);

    // 3. che cosa e su quale rapporto: deve essere un rapporto di chi chiama
    const b = await req.json().catch(() => ({}));
    const azione = String(b.azione || '');
    const rapportoId = String(b.rapporto_id || '');
    if (!AZIONI.includes(azione)) return risposta({ errore: 'Azione non valida.' }, 400);
    if (!UUID.test(rapportoId)) return risposta({ errore: 'Rapporto non valido.' }, 400);
    const { data: rap } = await admin.from('rapporti').select('id').eq('id', rapportoId).eq('user_id', chi.id).maybeSingle();
    if (!rap) return risposta({ errore: 'Solo il titolare del rapporto può gestire gli utenti.' }, 403);

    const annota = (oggetto: string, dettaglio: Record<string, unknown>) =>
      admin.from('registro').insert({ rapporto_id: rapportoId, chi: chi.email, tabella: 'utenti', azione: 'UPDATE', oggetto, dettaglio });

    // ---------- crea ----------
    if (azione === 'crea') {
      const email = String(b.email || '').trim().toLowerCase();
      const nome = String(b.nome || '').trim().slice(0, 80);
      const ruolo = String(b.ruolo || '');
      const password = String(b.password || '');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return risposta({ errore: 'Email non valida.' }, 400);
      if (email === (chi.email || '').toLowerCase()) return risposta({ errore: 'Sei già il titolare.' }, 400);
      if (!RUOLI.includes(ruolo)) return risposta({ errore: 'Ruolo non valido.' }, 400);
      if (password.length < 8) return risposta({ errore: 'La password deve avere almeno 8 caratteri.' }, 400);

      const { data: nuovo, error: eNuovo } = await admin.auth.admin.createUser({
        email, password, email_confirm: true, user_metadata: { ...(nome ? { nome } : {}), cambia_password: true }, // al primo accesso l'app chiede di cambiarla
      });
      if (eNuovo || !nuovo?.user) {
        const msg = eNuovo?.message || 'errore';
        return risposta({ errore: /already|registered|exists/i.test(msg) ? 'Esiste già un utente con questa email.' : 'Utente non creato: ' + msg }, 400);
      }
      const { error: eAcc } = await admin.from('accessi').insert({ rapporto_id: rapportoId, user_id: nuovo.user.id, email, ruolo });
      if (eAcc) {
        await admin.auth.admin.deleteUser(nuovo.user.id); // niente utenti a metà
        return risposta({ errore: 'Accesso non salvato: ' + eAcc.message }, 500);
      }
      await admin.from('inviti').delete().eq('rapporto_id', rapportoId).ilike('email', email); // eventuale vecchio invito
      await annota(email, { operazione: 'creato', ruolo });
      return risposta({ ok: true, user_id: nuovo.user.id, email });
    }

    // ---------- azioni su un utente esistente ----------
    const userId = String(b.user_id || '');
    if (!UUID.test(userId)) return risposta({ errore: 'Utente non valido.' }, 400);
    if (userId === chi.id) return risposta({ errore: 'Non puoi agire sul tuo stesso utente.' }, 400);
    const { data: acc } = await admin.from('accessi').select('email, ruolo').eq('rapporto_id', rapportoId).eq('user_id', userId).maybeSingle();
    if (!acc) return risposta({ errore: 'Questa persona non ha accesso al rapporto.' }, 404);

    // un utente che è anche titolare di un rapporto, o che vede rapporti di altri titolari, non si tocca da qui
    const { count: propri } = await admin.from('rapporti').select('id', { count: 'exact', head: true }).eq('user_id', userId);
    const { data: altri } = await admin.from('accessi').select('rapporto_id, rapporti!inner(user_id)').eq('user_id', userId).neq('rapporto_id', rapportoId);
    const diAltri = (altri || []).some((x: any) => x.rapporti?.user_id !== chi.id);
    if ((propri || 0) > 0 || diAltri) {
      if (azione === 'elimina') {
        // si toglie solo l'accesso a questo rapporto
        const { error } = await admin.from('accessi').delete().eq('rapporto_id', rapportoId).eq('user_id', userId);
        if (error) return risposta({ errore: 'Accesso non tolto: ' + error.message }, 500);
        await annota(acc.email, { operazione: 'accesso tolto', ruolo: acc.ruolo });
        return risposta({ ok: true, solo_accesso: true });
      }
      return risposta({ errore: 'Questo utente usa l’app anche per altri rapporti: la password e il blocco li gestisce lui stesso o l’altro titolare.' }, 409);
    }

    if (azione === 'password') {
      const password = String(b.password || '');
      if (password.length < 8) return risposta({ errore: 'La password deve avere almeno 8 caratteri.' }, 400);
      const { data: dati } = await admin.auth.admin.getUserById(userId);
      const meta = { ...(dati?.user?.user_metadata || {}), cambia_password: true }; // al prossimo accesso l'app chiede di cambiarla
      const { error } = await admin.auth.admin.updateUserById(userId, { password, user_metadata: meta });
      if (error) return risposta({ errore: 'Password non cambiata: ' + error.message }, 500);
      await annota(acc.email, { operazione: 'password reimpostata' });
      return risposta({ ok: true });
    }

    if (azione === 'disattiva' || azione === 'riattiva') {
      // disattivazione = blocco dell'accesso per circa 100 anni
      const { error } = await admin.auth.admin.updateUserById(userId, { ban_duration: azione === 'disattiva' ? '876000h' : 'none' });
      if (error) return risposta({ errore: 'Operazione non riuscita: ' + error.message }, 500);
      await annota(acc.email, { operazione: azione === 'disattiva' ? 'disattivato' : 'riattivato' });
      return risposta({ ok: true });
    }

    // elimina
    const { error: eDel } = await admin.auth.admin.deleteUser(userId); // l'accesso cade a cascata
    if (eDel) return risposta({ errore: 'Utente non eliminato: ' + eDel.message }, 500);
    await annota(acc.email, { operazione: 'eliminato', ruolo: acc.ruolo }); // email letta prima dell'eliminazione
    return risposta({ ok: true });
  } catch (e) {
    return risposta({ errore: 'Errore imprevisto: ' + (e instanceof Error ? e.message : String(e)) }, 500);
  }
});
