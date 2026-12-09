// Badante di Maria – funzione "notifica-evento" (Supabase Edge Function, versione 1.17)
// La chiama il database (script 11_notifiche.sql) appena succede qualcosa, e manda subito la notifica:
//   richiesta  nuova richiesta di ferie o permesso          → titolare e gestore
//   ricevuta   ricevuta dello stipendio firmata              → titolare e gestore
//   orari      orari del mese firmati dalla lavoratrice      → titolare e gestore
//   cedolino   cedolino confermato                           → lavoratrice (nella sua lingua)
//   risposta   richiesta approvata o rifiutata               → lavoratrice (nella sua lingua)
// Segreti della funzione: NOTIFICHE_SEGRETO (lo stesso passato a imposta_notifiche_immediate),
// VAPID_PUBLIC_KEY e VAPID_PRIVATE_KEY (le stesse dei promemoria), facoltativo VAPID_EMAIL.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

const URL_APP = Deno.env.get('APP_URL') || 'https://vale196709.github.io/badante-app/';
const risposta = (dati: unknown, stato = 200) => new Response(JSON.stringify(dati), { status: stato, headers: { 'Content-Type': 'application/json' } });

const MESI: Record<string, string[]> = {
  it: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
  ro: ['ianuarie', 'februarie', 'martie', 'aprilie', 'mai', 'iunie', 'iulie', 'august', 'septembrie', 'octombrie', 'noiembrie', 'decembrie'],
  uk: ['січень', 'лютий', 'березень', 'квітень', 'травень', 'червень', 'липень', 'серпень', 'вересень', 'жовтень', 'листопад', 'грудень'],
  ru: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
// testi per la lavoratrice: {m} mese, {n} netto, {t} tipo, {d} periodo
const LAV: Record<string, Record<string, string>> = {
  it: { cedolino: 'Il cedolino di {m} è pronto', cedolinoTesto: 'Netto {n}. Aprilo e, quando ricevi lo stipendio, firma la ricevuta.', approvata: 'Richiesta approvata', rifiutata: 'Richiesta non approvata', risposta: '{t} {d}', F: 'Ferie', P: 'Permesso' },
  ro: { cedolino: 'Fluturașul pentru {m} este gata', cedolinoTesto: 'Net {n}. Deschide-l și, când primești salariul, semnează chitanța.', approvata: 'Cerere aprobată', rifiutata: 'Cerere respinsă', risposta: '{t} {d}', F: 'Concediu', P: 'Învoire' },
  uk: { cedolino: 'Розрахунковий лист за {m} готовий', cedolinoTesto: 'Чистими {n}. Відкрийте його й, коли отримаєте зарплату, підпишіть квитанцію.', approvata: 'Запит схвалено', rifiutata: 'Запит не схвалено', risposta: '{t} {d}', F: 'Відпустка', P: 'Відгул' },
  ru: { cedolino: 'Расчётный лист за {m} готов', cedolinoTesto: 'Чистыми {n}. Откройте его и, когда получите зарплату, подпишите квитанцию.', approvata: 'Запрос одобрен', rifiutata: 'Запрос не одобрен', risposta: '{t} {d}', F: 'Отпуск', P: 'Отгул' },
  en: { cedolino: 'Your payslip for {m} is ready', cedolinoTesto: 'Net {n}. Open it and, once you are paid, sign the receipt.', approvata: 'Request approved', rifiutata: 'Request not approved', risposta: '{t} {d}', F: 'Holiday', P: 'Leave' },
};
const fmt = (s: string, v: Record<string, string>) => Object.entries(v).reduce((x, [k, val]) => x.replaceAll(`{${k}}`, val), s);
const eur = (n: number) => new Intl.NumberFormat('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' €';
const dataIt = (iso: string) => iso.split('-').reverse().slice(0, 2).map(Number).join('/');
const periodo = (dal: string, al: string) => (dal === al ? dataIt(dal) : `${dataIt(dal)}–${dataIt(al)}`);

Deno.serve(async (req) => {
  try {
    const segreto = Deno.env.get('NOTIFICHE_SEGRETO') || '';
    if (!segreto || req.headers.get('x-badante-segreto') !== segreto) return risposta({ errore: 'Non autorizzato.' }, 401);
    const b = await req.json().catch(() => ({}));
    const { evento, rapporto_id: rid, chi } = b;
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });

    const { data: rap } = await admin.from('rapporti').select('user_id, dati').eq('id', rid).maybeSingle();
    if (!rap) return risposta({ ok: true, motivo: 'rapporto non trovato' });
    const { data: acc } = await admin.from('accessi').select('user_id, ruolo').eq('rapporto_id', rid);
    const nome = rap.dati?.lavoratrice?.nome || 'La lavoratrice';
    const perLavoratrice = evento === 'cedolino' || evento === 'risposta';
    const destinatari = new Set<string>(perLavoratrice
      ? (acc || []).filter((a) => a.ruolo === 'lavoratrice').map((a) => a.user_id)
      : [rap.user_id, ...(acc || []).filter((a) => a.ruolo === 'gestore').map((a) => a.user_id)]);
    if (chi) destinatari.delete(chi); // chi ha fatto la cosa non riceve la notifica
    if (!destinatari.size) return risposta({ ok: true, inviate: 0 });

    // contenuto (in italiano per titolare e gestore; per la lavoratrice nella lingua del telefono)
    let messaggio: (lingua: string) => { title: string; body: string };
    if (evento === 'richiesta' || evento === 'risposta') {
      const { data: r } = await admin.from('richieste').select('tipo, dal, al, ore, stato, risposta').eq('id', b.id).maybeSingle();
      if (!r) return risposta({ ok: true, motivo: 'richiesta non trovata' });
      messaggio = evento === 'richiesta'
        ? () => ({ title: `${r.tipo === 'F' ? 'Ferie' : 'Permesso'} richiesto da ${nome}`, body: `${periodo(r.dal, r.al)}${r.ore ? ` · ${String(r.ore).replace('.', ',')} h` : ''}. Rispondi da Presenze.` })
        : (l) => { const T = LAV[l] || LAV.it; return { title: T[r.stato] || T.approvata, body: fmt(T.risposta, { t: T[r.tipo] || '', d: periodo(r.dal, r.al) }) + (r.risposta ? ` · ${r.risposta}` : '') }; };
    } else {
      const m = Number(b.mese), a = Number(b.anno);
      const mese = (l: string) => `${(MESI[l] || MESI.it)[m - 1]} ${a}`;
      if (evento === 'cedolino') {
        const { data: c } = await admin.from('cedolini').select('risultato').eq('rapporto_id', rid).eq('anno', a).eq('mese', m).maybeSingle();
        const netto = Number(c?.risultato?.netto) || 0;
        messaggio = (l) => { const T = LAV[l] || LAV.it; return { title: fmt(T.cedolino, { m: mese(l) }), body: fmt(T.cedolinoTesto, { n: eur(netto) }) }; };
      } else if (evento === 'ricevuta') {
        messaggio = () => ({ title: `Ricevuta firmata da ${nome}`, body: `Stipendio di ${mese('it')}: ricevuta confermata con la firma.` });
      } else if (evento === 'orari') {
        messaggio = () => ({ title: `Orari di ${mese('it')} firmati`, body: `${nome} ha firmato il riepilogo degli orari: manca la tua firma in Presenze → Orari di lavoro.` });
      } else return risposta({ errore: 'Evento sconosciuto.' }, 400);
    }

    const pub = Deno.env.get('VAPID_PUBLIC_KEY'), priv = Deno.env.get('VAPID_PRIVATE_KEY');
    if (!pub || !priv) return risposta({ errore: 'Mancano i segreti VAPID_PUBLIC_KEY e VAPID_PRIVATE_KEY.' }, 500);
    webpush.setVapidDetails(`mailto:${Deno.env.get('VAPID_EMAIL') || 'noreply@example.com'}`, pub, priv);

    const { data: disp } = await admin.from('notifiche_dispositivi').select('endpoint, chiavi, user_id, lingua').eq('rapporto_id', rid).in('user_id', [...destinatari]);
    let inviate = 0;
    for (const d of disp || []) {
      const lingua = perLavoratrice ? (d.lingua || 'it') : 'it';
      const corpo = JSON.stringify({ ...messaggio(lingua), tag: `${evento}-${rid}-${b.id || `${b.anno}-${b.mese}`}`, url: URL_APP });
      try { await webpush.sendNotification({ endpoint: d.endpoint, keys: d.chiavi }, corpo); inviate++; }
      catch (e) {
        const st = (e as { statusCode?: number }).statusCode;
        if (st === 404 || st === 410) await admin.from('notifiche_dispositivi').delete().eq('endpoint', d.endpoint); // telefono disiscritto
      }
    }
    return risposta({ ok: true, inviate });
  } catch (e) {
    return risposta({ errore: e instanceof Error ? e.message : String(e) }, 500);
  }
});
