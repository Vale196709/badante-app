// Lettura e scrittura dei dati sul cloud (Supabase). Le regole di accesso stanno nel database.
import { supabase } from './supabase.js';

const ok = ({ data, error }) => { if (error) throw error; return data; };

/** Accetta gli inviti per la propria email e restituisce i rapporti visibili con il ruolo. */
export async function caricaContesto(user) {
  try { await supabase.rpc('accetta_inviti'); } catch { /* funzione non ancora installata */ }
  const rapporti = ok(await supabase.from('rapporti').select('id, user_id, dati, contatori, updated_at').order('created_at'));
  const out = [];
  for (const r of rapporti) {
    let ruolo = 'titolare';
    if (r.user_id !== user.id) {
      const acc = ok(await supabase.from('accessi').select('ruolo').eq('rapporto_id', r.id).eq('user_id', user.id).maybeSingle());
      ruolo = acc?.ruolo ?? 'lettore';
    }
    out.push({ ...r, ruolo });
  }
  // rapporti seguiti come familiare: arrivano con i dati personali oscurati (script 08)
  try {
    const { data, error } = await supabase.rpc('rapporti_familiare');
    if (!error) for (const r of data || []) if (!out.some((x) => x.id === r.id)) out.push({ ...r, ruolo: 'familiare' });
  } catch { /* script 08 non ancora eseguito */ }
  return out;
}

export async function salvaRapporto(id, dati) {
  const q = id
    ? supabase.from('rapporti').update({ dati }).eq('id', id)
    : supabase.from('rapporti').insert({ dati });
  return ok(await q.select('id, user_id, dati, contatori, updated_at').single());
}

// ---------- Cedolini ----------
export async function caricaCedolini(rapportoId) {
  return ok(await supabase.from('cedolini')
    .select('*')
    .eq('rapporto_id', rapportoId).order('anno').order('mese'));
}

export async function salvaCedolino(rapportoId, { anno, mese, presenze, risultato, stato, pagato_at = null }) {
  return ok(await supabase.from('cedolini')
    .upsert({ rapporto_id: rapportoId, anno, mese, presenze, risultato, stato, pagato_at }, { onConflict: 'rapporto_id,anno,mese' })
    .select('id, anno, mese, presenze, risultato, stato, pagato_at, ricevuta_at, ricevuta_da, updated_at').single());
}

export async function firmaRicevuta(cedolinoId) {
  return ok(await supabase.rpc('firma_ricevuta', { cid: cedolinoId }));
}

// ---------- Scadenze ----------
export async function caricaScadenzeFatte(rapportoId) {
  try {
    return new Set(ok(await supabase.from('scadenze_fatte').select('chiave').eq('rapporto_id', rapportoId)).map((r) => r.chiave));
  } catch { return new Set(); }
}

export async function segnaScadenza(rapportoId, chiave, fatta) {
  if (fatta) ok(await supabase.from('scadenze_fatte').upsert({ rapporto_id: rapportoId, chiave }));
  else ok(await supabase.from('scadenze_fatte').delete().eq('rapporto_id', rapportoId).eq('chiave', chiave));
}

// ---------- Accessi ----------
export async function caricaAccessi(rapportoId) {
  const accessi = ok(await supabase.from('accessi').select('user_id, email, ruolo, created_at').eq('rapporto_id', rapportoId).order('created_at'));
  const inviti = ok(await supabase.from('inviti').select('id, email, ruolo, created_at').eq('rapporto_id', rapportoId).order('created_at'));
  return { accessi, inviti };
}

export async function creaInvito(rapportoId, email, ruolo) {
  return ok(await supabase.from('inviti').upsert({ rapporto_id: rapportoId, email: email.trim().toLowerCase(), ruolo }, { onConflict: 'rapporto_id,email' }).select().single());
}

export async function eliminaInvito(id) {
  ok(await supabase.from('inviti').delete().eq('id', id));
}

export async function eliminaAccesso(rapportoId, userId) {
  ok(await supabase.from('accessi').delete().eq('rapporto_id', rapportoId).eq('user_id', userId));
}

// ---------- Tabelle annuali personalizzate ----------
const facoltativo = async (promessa, vuoto) => {
  try { return ok(await promessa); } catch (e) {
    if (/does not exist|schema cache|Could not find/i.test(e.message)) return vuoto; // script 03 non ancora eseguito
    throw e;
  }
};

export async function caricaTabelle(rapportoId) {
  const righe = await facoltativo(supabase.from('tabelle_annuali').select('anno, dati, updated_at').eq('rapporto_id', rapportoId), []);
  return Object.fromEntries(righe.map((r) => [r.anno, r.dati]));
}
export async function salvaTabelle(rapportoId, anno, dati) {
  ok(await supabase.from('tabelle_annuali').upsert({ rapporto_id: rapportoId, anno, dati, updated_at: new Date().toISOString() }));
}
export async function eliminaTabelle(rapportoId, anno) {
  ok(await supabase.from('tabelle_annuali').delete().eq('rapporto_id', rapportoId).eq('anno', anno));
}

// ---------- Versamenti INPS ----------
export async function caricaVersamenti(rapportoId) {
  return facoltativo(supabase.from('versamenti').select('anno, trimestre, data_pagamento, importo, nota').eq('rapporto_id', rapportoId), []);
}
export async function salvaVersamento(rapportoId, v) {
  ok(await supabase.from('versamenti').upsert({ rapporto_id: rapportoId, ...v }));
}
export async function eliminaVersamento(rapportoId, anno, trimestre) {
  ok(await supabase.from('versamenti').delete().eq('rapporto_id', rapportoId).eq('anno', anno).eq('trimestre', trimestre));
}

// ---------- Archivio documenti ----------
export async function caricaDocumenti(rapportoId) {
  return facoltativo(supabase.from('documenti').select('*').eq('rapporto_id', rapportoId).order('created_at', { ascending: false }), []);
}
export async function caricaFile(rapportoId, file, { categoria, visibile, nome }) {
  const pulito = file.name.normalize('NFD').replace(/[^\w.-]+/g, '_').slice(-80);
  const percorso = `${rapportoId}/${crypto.randomUUID()}-${pulito}`;
  ok(await supabase.storage.from('documenti').upload(percorso, file, { contentType: file.type || 'application/octet-stream' }));
  try {
    ok(await supabase.from('documenti').insert({
      rapporto_id: rapportoId, nome: nome || file.name, categoria, percorso,
      dimensione: file.size, tipo_file: file.type, visibile_lavoratrice: !!visibile,
      caricato_da: (await supabase.auth.getUser()).data.user?.email,
    }));
  } catch (e) {
    await supabase.storage.from('documenti').remove([percorso]);
    throw e;
  }
}
export async function linkFile(percorso) {
  const { data, error } = await supabase.storage.from('documenti').createSignedUrl(percorso, 300);
  if (error) throw error;
  return data.signedUrl;
}
export async function aggiornaDocumento(id, campi) {
  ok(await supabase.from('documenti').update(campi).eq('id', id));
}
export async function eliminaDocumento(doc) {
  ok(await supabase.storage.from('documenti').remove([doc.percorso]));
  ok(await supabase.from('documenti').delete().eq('id', doc.id));
}

// ---------- Richieste ferie e permessi ----------
export async function caricaRichieste(rapportoId) {
  return facoltativo(supabase.from('richieste').select('*').eq('rapporto_id', rapportoId).order('dal', { ascending: false }), []);
}
export async function creaRichiesta(rapportoId, r) {
  ok(await supabase.from('richieste').insert({ rapporto_id: rapportoId, ...r }));
}
export async function decidiRichiesta(id, stato, risposta, email) {
  ok(await supabase.from('richieste').update({ stato, risposta: risposta || null, deciso_da: email, deciso_at: new Date().toISOString() }).eq('id', id));
}
export async function ritiraRichiesta(id) {
  ok(await supabase.from('richieste').delete().eq('id', id));
}

// ---------- Ore segnate dalla lavoratrice ----------
export async function caricaOreSegnate(rapportoId) {
  return facoltativo(supabase.from('ore_segnate').select('*').eq('rapporto_id', rapportoId).order('data', { ascending: false }), []);
}
/** righe: [{ data, ore, extra, extra_tipo, nota }] */
export async function segnaOre(rapportoId, righe) {
  ok(await supabase.from('ore_segnate').upsert(righe.map((r) => ({ rapporto_id: rapportoId, stato: 'in attesa', deciso_da: null, deciso_at: null, updated_at: new Date().toISOString(), ...r }))));
}
export async function togliOre(rapportoId, data) {
  ok(await supabase.from('ore_segnate').delete().eq('rapporto_id', rapportoId).eq('data', data));
}
export async function decidiOre(rapportoId, date, stato, email) {
  ok(await supabase.from('ore_segnate').update({ stato, deciso_da: email, deciso_at: new Date().toISOString() }).eq('rapporto_id', rapportoId).in('data', date));
}

// ---------- Orari di lavoro con Inizio / Fine prestazione (script 09) ----------
export async function caricaPrestazioni(rapportoId) {
  return facoltativo(supabase.from('prestazioni').select('*').eq('rapporto_id', rapportoId).order('inizio', { ascending: false }).limit(2000), []);
}
export async function caricaFirmeOrari(rapportoId) {
  return facoltativo(supabase.from('prestazioni_firme').select('*').eq('rapporto_id', rapportoId), []);
}
/** azione 'inizio' o 'fine'; quando = ora del telefono, solo per un clic fatto senza rete */
export async function timbra(rapportoId, azione, quando = null) {
  return ok(await supabase.rpc('timbra', { rid: rapportoId, azione, quando }));
}
/** Nuovo turno o correzione: { id?, inizio, fine, nota } */
export async function salvaPrestazione(rapportoId, { id, inizio, fine, nota }) {
  const campi = { inizio, fine: fine || null, nota: nota || null };
  const q = id
    ? supabase.from('prestazioni').update(campi).eq('id', id)
    : supabase.from('prestazioni').insert({ rapporto_id: rapportoId, ...campi });
  const righe = ok(await q.select());
  // con le regole del database una modifica non permessa non dà errore ma non tocca nessuna riga
  if (!righe?.length) throw new Error('Modifica non permessa: il mese è chiuso');
  return righe[0];
}
export async function eliminaPrestazione(id) {
  const righe = ok(await supabase.from('prestazioni').delete().eq('id', id).select('id'));
  if (!righe?.length) throw new Error('Modifica non permessa: il mese è chiuso');
}
export async function firmaOrari(rapportoId, anno, mese, firmaPng) {
  return ok(await supabase.rpc('firma_prestazioni', { rid: rapportoId, a: anno, m: mese, firma: firmaPng }));
}
export async function annullaFirmeOrari(rapportoId, anno, mese) {
  ok(await supabase.from('prestazioni_firme').delete().eq('rapporto_id', rapportoId).eq('anno', anno).eq('mese', mese));
}

// ---------- Informativa privacy firmata (script 12) ----------
/** Firme dell'informativa; null se lo script 12 non è ancora stato eseguito. */
export async function caricaPrivacy(rapportoId) {
  return facoltativo(supabase.from('privacy_firme').select('*').eq('rapporto_id', rapportoId).order('versione', { ascending: false }), null);
}
/** parte: 'lavoratrice' (con il testo letto) o 'datore' */
export async function firmaPrivacy(rapportoId, versione, testo, parte, firmaPng) {
  return ok(await supabase.rpc('firma_privacy', { rid: rapportoId, ver: versione, doc: testo, parte, firma: firmaPng }));
}
export async function annullaPrivacy(rapportoId, versione) {
  const righe = ok(await supabase.from('privacy_firme').delete().eq('rapporto_id', rapportoId).eq('versione', versione).select('versione'));
  if (!righe?.length) throw new Error('Solo il titolare può annullare le firme');
}

// ---------- Firma grafica ----------
export async function firmaRicevutaConFirma(cedolinoId, firmaPng) {
  return ok(await supabase.rpc('firma_ricevuta', { cid: cedolinoId, firma: firmaPng || null }));
}

// ---------- Backup ----------
const aBase64 = (blob) => new Promise((ok_, ko) => {
  const r = new FileReader();
  r.onload = () => ok_(String(r.result).split(',')[1]);
  r.onerror = () => ko(r.error);
  r.readAsDataURL(blob);
});
const daBase64 = (b64, tipo) => {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: tipo || 'application/octet-stream' });
};

/** Esporta tutti i dati del rapporto; con includiFile anche il contenuto dei file dell'archivio. */
export async function esportaTutto(rapporto, { includiFile = false, versioneApp = '', avanzamento = () => {} } = {}) {
  const id = rapporto.id;
  const [cedolini, fatte, tabelle, versamenti, richieste, documenti, promemoria, ore, prestazioni, firmeOrari, privacy] = await Promise.all([
    caricaCedolini(id),
    facoltativo(supabase.from('scadenze_fatte').select('chiave, fatto_at, nota').eq('rapporto_id', id), []),
    facoltativo(supabase.from('tabelle_annuali').select('anno, dati').eq('rapporto_id', id), []),
    caricaVersamenti(id),
    caricaRichieste(id),
    caricaDocumenti(id),
    caricaPromemoria(id),
    caricaOreSegnate(id),
    caricaPrestazioni(id),
    caricaFirmeOrari(id),
    caricaPrivacy(id),
  ]);
  const docs = [];
  for (const [i, { id: _i, rapporto_id: _r, ...x }] of documenti.entries()) {
    const voce = { ...x };
    if (includiFile) {
      avanzamento(`File ${i + 1} di ${documenti.length}…`);
      const { data, error } = await supabase.storage.from('documenti').download(x.percorso);
      if (!error && data) voce.contenuto = await aBase64(data);
    }
    docs.push(voce);
  }
  return {
    formato: 'badante-backup',
    versione: 2,
    versioneApp,
    esportato_il: new Date().toISOString(),
    rapporto: { dati: rapporto.dati, contatori: rapporto.contatori ?? {} },
    cedolini: cedolini.map(({ id: _i, rapporto_id: _r, user_id: _u, ...c }) => c),
    scadenze_fatte: fatte,
    tabelle_annuali: tabelle,
    versamenti,
    richieste: richieste.map(({ id: _i, rapporto_id: _r, ...x }) => x),
    ore_segnate: ore.map(({ rapporto_id: _r, ...x }) => x),
    prestazioni: prestazioni.map(({ rapporto_id: _r, ...x }) => x),
    prestazioni_firme: firmeOrari.map(({ rapporto_id: _r, ...x }) => x),
    privacy_firme: (privacy || []).map(({ rapporto_id: _r, ...x }) => x),
    documenti: docs,
    promemoria: promemoria ? { attivo: promemoria.attivo, email: promemoria.email, giorni_anticipo: promemoria.giorni_anticipo } : null,
    fileInclusi: includiFile,
  };
}

/** Riepilogo leggibile di un file di backup, prima del ripristino. */
export function descriviBackup(b) {
  if (b?.formato !== 'badante-backup') throw new Error('Il file non è un backup di questa app.');
  return {
    data: b.esportato_il,
    versioneApp: b.versioneApp || '',
    lavoratrice: b.rapporto?.dati?.lavoratrice?.nome || 'senza nome',
    assunzione: b.rapporto?.dati?.dataAssunzione,
    cedolini: b.cedolini?.length ?? 0,
    documenti: b.documenti?.length ?? 0,
    conFile: (b.documenti || []).filter((d) => d.contenuto).length,
    versamenti: b.versamenti?.length ?? 0,
    richieste: b.richieste?.length ?? 0,
  };
}

/**
 * Ripristina un backup.
 * @param rapportoId id del rapporto da sostituire, oppure null per creare un nuovo rapporto
 */
export async function importaTutto(rapportoId, b, { avanzamento = () => {} } = {}) {
  descriviBackup(b);
  avanzamento('Dati del rapporto…');
  const rapporto = await salvaRapporto(rapportoId, b.rapporto.dati);
  const id = rapporto.id;
  const conId = (arr) => (arr || []).map((x) => ({ ...x, rapporto_id: id }));
  if (b.cedolini?.length) {
    avanzamento('Cedolini…');
    ok(await supabase.from('cedolini').upsert(conId(b.cedolini).map(({ id: _i, user_id: _u, ricevuta_at, ricevuta_da, ricevuta_firma, updated_at, created_at, ...c }) => c), { onConflict: 'rapporto_id,anno,mese' }));
  }
  if (b.scadenze_fatte?.length) ok(await supabase.from('scadenze_fatte').upsert(conId(b.scadenze_fatte)));
  if (b.tabelle_annuali?.length) ok(await supabase.from('tabelle_annuali').upsert(conId(b.tabelle_annuali)));
  if (b.versamenti?.length) ok(await supabase.from('versamenti').upsert(conId(b.versamenti)));
  if (b.ore_segnate?.length) await facoltativo(supabase.from('ore_segnate').upsert(conId(b.ore_segnate)), null);
  // orari timbrati: tornano come orari scritti a mano (le firme del mese vanno ripetute)
  if (b.prestazioni?.length) {
    avanzamento('Orari di lavoro…');
    await facoltativo(supabase.from('prestazioni').upsert(conId(b.prestazioni).filter((x) => x.fine)
      .map(({ id: pid, inizio, fine, nota }) => ({ id: pid, rapporto_id: id, inizio, fine, nota }))), null);
  }
  if (b.promemoria) await facoltativo(supabase.from('promemoria').upsert({ rapporto_id: id, ...b.promemoria }), null);
  if (b.richieste?.length && !rapportoId) {
    // solo su un rapporto nuovo, per non duplicare le richieste esistenti
    await facoltativo(supabase.from('richieste').insert(conId(b.richieste).map(({ created_at, ...r }) => r)), null);
  }
  let fileRipristinati = 0;
  const esistenti = rapportoId ? await caricaDocumenti(id) : [];
  for (const [i, d] of (b.documenti || []).entries()) {
    if (!d.contenuto) continue;
    if (esistenti.some((e) => e.nome === d.nome && e.dimensione === d.dimensione)) continue; // già presente
    avanzamento(`File ${i + 1} di ${b.documenti.length}…`);
    const nomeFile = d.percorso.split('/').pop().replace(/^[0-9a-f-]{36}-/, '');
    const file = new File([daBase64(d.contenuto, d.tipo_file)], nomeFile, { type: d.tipo_file || 'application/octet-stream' });
    await caricaFile(id, file, { categoria: d.categoria, visibile: d.visibile_lavoratrice, nome: d.nome });
    fileRipristinati++;
  }
  return { rapporto, fileRipristinati };
}

// ---------- Promemoria e notifiche ----------
export async function caricaPromemoria(rapportoId) {
  const r = await facoltativo(supabase.from('promemoria').select('*').eq('rapporto_id', rapportoId).maybeSingle(), null);
  return r;
}
export async function salvaPromemoria(rapportoId, p) {
  ok(await supabase.from('promemoria').upsert({ rapporto_id: rapportoId, ...p, updated_at: new Date().toISOString() }));
}
export async function caricaDispositivi(rapportoId) {
  return facoltativo(supabase.from('notifiche_dispositivi').select('endpoint, email, dispositivo, created_at, user_id').eq('rapporto_id', rapportoId), []);
}
export async function iscriviDispositivo(rapportoId, sub, dispositivo, lingua = 'it') {
  const j = sub.toJSON();
  await supabase.from('notifiche_dispositivi').delete().eq('endpoint', j.endpoint);
  const riga = { endpoint: j.endpoint, rapporto_id: rapportoId, chiavi: j.keys, dispositivo };
  const r = await supabase.from('notifiche_dispositivi').insert({ ...riga, lingua });
  // senza lo script 11 la colonna "lingua" non c'è ancora: si iscrive lo stesso
  if (r.error && /lingua/.test(r.error.message)) ok(await supabase.from('notifiche_dispositivi').insert(riga));
  else ok(r);
}
export async function togliDispositivo(endpoint) {
  ok(await supabase.from('notifiche_dispositivi').delete().eq('endpoint', endpoint));
}

// ---------- Registro delle modifiche (script 06) ----------
/** Ultime modifiche del rapporto; lancia un errore se lo script 06 non è stato eseguito. */
export async function caricaRegistro(rapportoId, { prima = null, quante = 100 } = {}) {
  let q = supabase.from('registro').select('id, quando, chi, tabella, azione, oggetto, campi, dettaglio')
    .eq('rapporto_id', rapportoId).order('quando', { ascending: false }).limit(quante);
  if (prima) q = q.lt('quando', prima);
  return ok(await q);
}
