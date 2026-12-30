# Badante di Maria – gestione del lavoro domestico (CCNL)

Web app installabile su PC e iPhone per gestire un rapporto di lavoro domestico non convivente:
presenze, cedolini, costi, contributi, scadenze, documenti e accessi profilati.

Online: https://vale196709.github.io/badante-app/

## Funzioni
- **Report**: consuntivo e previsione dell'anno, composizione dei costi, maturato verso la lavoratrice, uscite dei prossimi 90 giorni, anche per più rapporti; stampa.
- **Riepilogo**: mese corrente, contatori (ferie, TFR, 13ª, malattia), scadenze, avvisi, costi dell'anno.
- **Presenze e cedolini**: calendario giorno per giorno (lavorato, ferie, malattia, permessi, assenze,
  ore extra e straordinari), cedolino calcolato in tempo reale, bozza → confermato → pagato, stampa/PDF.
- **Scadenze**: contributi INPS trimestrali con importo, stipendi, 13ª, dichiarazione annuale,
  aggiornamenti tabelle, fine prova, documenti; esportazione nel calendario (.ics).
- **Simulatore**: confronto di tre scenari di costo e conteggi di fine rapporto (preavviso, ferie, 13ª, TFR).
- **Documenti**: lettera di assunzione, informativa privacy firmata nell'app dalla lavoratrice (5 lingue, testo firmato conservato), dichiarazione annuale dei compensi,
  prospetto costi con contributi deducibili, prospetto TFR, conteggi di cessazione.
- **Archivio**: file del rapporto (ricevute pagoPA, certificati, documenti) su Supabase Storage, condivisibili con la lavoratrice.
- **Versamenti INPS**: registrazione dei pagamenti trimestrali, confronto con il dovuto, deduzione calcolata sul pagato.
- **Richieste di ferie e permessi**: la lavoratrice chiede, titolare o gestore approvano e le presenze si aggiornano.
- **Backup e ripristino**: copia completa anche con i file dell'archivio; ripristino con anteprima, nel rapporto attuale o come nuovo.
- **Impostazioni**: dati del rapporto, tabelle annuali modificabili (minimi CCNL, contributi INPS, Cassa Colf,
  inflazione per il TFR), accessi, backup (JSON completo, CSV per Excel, ripristino).
- **Accessi**: titolare, gestore (familiare/consulente), familiare (dalla 1.11: vede costi, cedolini, presenze e scadenze
  in sola lettura, senza codici fiscali, indirizzi, IBAN e documenti, che il database oscura; può ricevere le notifiche),
  sola lettura (vede tutto: è il ruolo dell'utente automatico dei promemoria), lavoratrice (vede i suoi cedolini
  confermati, firma la ricevuta col dito, chiede ferie e permessi, vede i documenti condivisi;
  interfaccia in italiano, română, українська, русский, English).
- **Variazioni**: paga, orario e livello che cambiano nel tempo, con decorrenza dal primo del mese.
- **Più rapporti**: per esempio una sostituta durante le ferie, ognuno con i suoi cedolini.
- **Lettere pronte**: licenziamento, dimissioni, anticipo TFR, accordo ferie, variazione, proroga, trasformazione.
- **Pratiche INPS guidate**: assunzione, variazione, contributi trimestrali, cessazione, con i dati da inserire.
- **Promemoria**: email (Gmail) e notifiche sul telefono ogni mattina, da GitHub Actions (`scripts/promemoria.mjs`).
- **Tipi di rapporto**: a ore, convivente (tempo pieno e part-time), assistenza e presenza notturna, con paga mensile.
- **Bonifico**: dati pronti e QR code EPC per pagare lo stipendio; budget annuo con avviso.
- **Ore segnate dalla lavoratrice**: le inserisce dal suo telefono, titolare o gestore le approvano e vanno nelle presenze.
- **Lettura ricevute**: PDF (pdf.js) o foto (Tesseract, eseguito sul dispositivo con i file in `public/ocr`, copiati da `scripts/copia-ocr.mjs`).
- **Calendario ferie** dell'anno con saldo previsto e preparazione del rapporto della sostituta.
- **Agevolazioni**: deduzione dei contributi, detrazione 19%, Prestazione universale (con rendiconto trimestrale), esonero over 80.
- **Pacchetto per commercialista o CAF** con i dati per il 730.
- **Sicurezza**: "resta collegato" e sblocco locale con Face ID / impronta (WebAuthn).
- **Keep-alive**: un'attività GitHub due volte a settimana tiene attivo il progetto Supabase gratuito.

## Versioni
La versione è in `package.json` e le novità in `src/novita.js`; versione e data di aggiornamento compaiono in Altro → Informazioni.

## Struttura
- `src/engine/` motore di calcolo (tabelle annuali, cedolino, presenze, catena mensile, scadenze,
  riepilogo annuo, cessazione) – coperto da test (`npm test`).
- `src/ui/` schermate; `src/lib/` accesso a Supabase.
- `supabase/` script SQL da eseguire nel SQL Editor, in ordine, da 01 a 14 (05 = ore segnate dalla lavoratrice, 06 = registro delle modifiche, 07 = registro degli errori, 08 = ruolo Familiare, 09 = orari di lavoro, 10 = utenti, 11 = notifiche immediate, 12 = informativa privacy firmata, 13 = cellulare, 14 = firma del datore). Scelte e regole: `docs/DECISIONI.md`.

## Aggiornamento annuale
A inizio anno, in Impostazioni → Tabelle annuali: "+ Nuovo anno", aggiornare minimi CCNL e contributi INPS
dalla circolare, salvare. Inserire anche il dato ISTAT di dicembre dell'anno chiuso per la rivalutazione del TFR. Senza tabelle l'app usa l'ultimo anno disponibile
e lo segnala.

## Sviluppo
    npm install
    npm test
    npm run dev

`test/regressione.test.js` ricalcola mese per mese tre rapporti tipo e li confronta con
`test/riferimento/regressione.json`: se una modifica cambia anche un centesimo il test fallisce.
Quando il cambiamento è voluto: `AGGIORNA_RIFERIMENTO=1 npm test`, poi controllare `git diff`.

## Gestione utenti: configurazione una tantum (1.16)
1. SQL Editor di Supabase: eseguire `supabase/10_utenti.sql`.
2. Edge Functions → Deploy a new function → Via Editor: nome `gestisci-utenti`, contenuto di
   `supabase/functions/gestisci-utenti/index.ts`, Deploy.
3. Nelle impostazioni della funzione togliere "Verify JWT with legacy secret": il token dell'utente
   lo verifica la funzione, che poi controlla che chi chiama sia il titolare del rapporto.
Da quel momento Impostazioni → Accessi crea, modifica, disattiva ed elimina gli utenti (come in Lemmi).

## Notifiche immediate e «Password dimenticata?»: configurazione una tantum (1.17)
1. Supabase → Database → Extensions: attivare **pg_net** (lo script prova a farlo da solo).
2. SQL Editor: eseguire `supabase/11_notifiche.sql`.
3. Edge Functions → Deploy a new function → Via Editor: nome `notifica-evento`, contenuto di
   `supabase/functions/notifica-evento/index.ts`, Deploy; togliere "Verify JWT with legacy secret"
   (la chiama il database con un segreto proprio).
4. Edge Functions → Secrets: `NOTIFICHE_SEGRETO` (una frase lunga a piacere), `VAPID_PUBLIC_KEY`
   (quella di `.env.production`), `VAPID_PRIVATE_KEY` (la stessa del segreto GitHub), facoltativo `VAPID_EMAIL`.
5. SQL Editor, una volta: `select public.imposta_notifiche_immediate('https://<progetto>.supabase.co/functions/v1/notifica-evento', '<NOTIFICHE_SEGRETO>');`
6. «Password dimenticata?»: Authentication → URL Configuration → Site URL e Redirect URLs devono contenere
   `https://vale196709.github.io/badante-app/`. Con l'invio email gratuito di Supabase i messaggi sono pochi all'ora:
   se non arrivano, il titolare dà una nuova password da Impostazioni → Accessi.

## Promemoria: configurazione una tantum
1. Crea un utente per i promemoria con il ruolo "Sola lettura" (Impostazioni → Accessi → Nuovo utente; prima della 1.16: in Supabase con Auto Confirm e invito).
2. In GitHub → Settings → Secrets and variables → Actions crea:
   `PROMEMORIA_EMAIL`, `PROMEMORIA_PASSWORD` (l'utente del punto 1),
   `GMAIL_USER`, `GMAIL_APP_PASSWORD` (password per le app di Google),
   `VAPID_PRIVATE_KEY` (chiave privata delle notifiche).
3. In Impostazioni → Promemoria attiva gli invii e, sul telefono, le notifiche.

## Backup automatico settimanale
L'attività "Backup settimanale" (ogni domenica) esporta i dati con l'utente "Sola lettura", li cifra
(AES-256-GCM, chiave dalla password con PBKDF2) e li manda per email come file `.badante`.
Segreti in più: `BACKUP_PASSWORD` (almeno 10 caratteri, da conservare: senza non si apre il backup)
e, facoltativo, `BACKUP_EMAIL` (destinatario; altrimenti `GMAIL_USER`).
Ripristino: app → Impostazioni → Backup → Ripristina da un backup → scegliere il file e inserire la password.
