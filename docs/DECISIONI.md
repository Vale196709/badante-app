# Decisioni e regole di calcolo (aggiornato alla 1.25.0)

Documento senza dati personali: il repository è pubblico. La storia versione per versione è in [NOVITA.md](NOVITA.md).

## Architettura
- Web app installabile (PWA) per PC e iPhone, senza App Store né abbonamenti; tema chiaro/scuro.
- GitHub Pages pubblica a ogni push su `main`. Dati e accessi su Supabase (piano gratuito, UE), registrazioni chiuse.
- `src/engine` calcoli, `src/ui` schermate, `src/lib` accesso ai dati, `src/guida` guida e fumetti «?».
- `supabase/` script 01–14, da eseguire in ordine nel SQL Editor; funzioni `gestisci-utenti` e `notifica-evento`.
- Attività GitHub: pubblicazione, keep-alive Supabase, promemoria giornalieri, backup settimanale cifrato (AES-256-GCM).
- Modo di lavorare: ramo, test e build, pull request, merge.

## Ruoli
- Titolare: tutto, compresa la gestione utenti (solo lui).
- Gestore: gestione del rapporto.
- Familiare: sola lettura di costi, presenze, scadenze e orari; dati identificativi oscurati dal database.
- Sola lettura: utente automatico di promemoria e backup; vede tutto, non va dato ai familiari.
- Lavoratrice: cedolini e ricevute, orari, ferie e permessi, documenti condivisi; it/ro/uk/ru/en.

## Scelte principali
- Dopo l'accesso si apre Scadenze; la lavoratrice vede i suoi cedolini.
- Compilazione del cedolino (1.24): «Con orari timbrati» (predefinita, anche per i rapporti già salvati) o «Da orario contrattuale» (niente timbri né avvisi; firma solo la ricevuta; gli orari registrati restano). Campo `compilazioneCedolino`, funzione `usaTimbri()`.
- Orari timbrati: ora del server (senza rete quella del telefono, fino a 3 giorni). La lavoratrice corregge fino al 2° giorno lavorativo del mese dopo e finché non firma. Una modifica a un mese firmato cancella le firme. Regole applicate dal database (RLS).
- Privacy: informativa art. 13 GDPR con presa visione, non consenso. Firma prima la lavoratrice, poi il datore. Se cambia il contenuto va aggiornata `VERSIONE_PRIVACY`.
- Firma del datore: tabella `firme_utente`, leggibile solo dal proprietario, esclusa dai backup.
- I cedolini confermati sono congelati; le bozze si ricalcolano.
- Conguaglio (1.25): se un cedolino è stato confermato senza le tabelle dell'anno, la differenza va nel primo mese non confermato; i contributi restano nel trimestre di origine (`src/engine/conguaglio.js`).

## Regole di calcolo (CCNL, valori 2026)
- Mese intero fisso; mesi parziali e assenze a 1/26. Oraria equivalente = mensile × 12 / 52 / ore settimanali.
- Ferie 26 giorni/anno. Festività: 1/6 dell'orario settimanale nei rapporti a ore. TFR = /13,5, rivalutazione 1,5% + 75% ISTAT.
- Straordinari +25/+50/+60%; non conviventi dalla 41ª alla 44ª ora (6–22) +10%.
- Malattia: 8/10/15 giorni pagati (primi 3 al 50%), comporto 10/45/180, sui 365 giorni dall'evento.
- Scatti: 4% del minimo per biennio, massimo 7, non assorbibili.
- Permessi retribuiti: conviventi 16 h (part-time 12); non conviventi 12 h da 30 h/sett., in proporzione sotto.
- Preavviso: da 25 h/sett. 15 giorni (30 oltre 5 anni); sotto, 8 (15 oltre 2 anni); dimissioni la metà.
- Contributi INPS: fascia su paga + 1/12 di 13ª (+ vitto e alloggio per conviventi). Cassa Colf 0,06 €/h (0,02 lavoratrice).
- Conviventi: 13ª e TFR includono 6,66 × 30 di vitto e alloggio.
- INPS: assunzione entro le 24 del giorno prima; variazioni e cessazione entro 5 giorni.
- Agevolazioni: deduzione contributi fino a 1.549,37 €; detrazione 19% su massimo 2.100 € (reddito fino a 40.000 €).
- Le tabelle annuali sono in `src/engine/tabelle.js` e in Impostazioni → Tabelle.

## Manutenzione
- Gennaio–febbraio: tabelle del nuovo anno (minimi, contributi, ISTAT).
- Prestazione universale: verificare la proroga nella legge di bilancio 2027 (`REGOLE_CCNL.prestazioneUniversale`).
- Se cambia una funzione: aggiornare guida, fumetto «?», novità e questo documento.

## Punti aperti
- Festività nel giorno di riposo diverso dalla domenica; vitto e alloggio in malattia; malattia oncologica.
- Indennità CS/DS con più assistiti e UNI 11766: non calcolate.
- Ricevute pagoPA ed estratti conto PDF: da provare con documenti reali.

## Verifiche
`npm test` (149 test). I risultati in `test/riferimento` si rigenerano solo per cambi voluti.
