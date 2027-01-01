// Versioni dell'app e novità principali.
export const VERSIONE = __VERSIONE__;
export const DATA_BUILD = __DATA_BUILD__;

export const NOVITA = [
  { versione: '1.25.0', data: '2027-01-01', voci: [
    'Cedolini confermati senza le tabelle dell\'anno: quando salvi le nuove, la differenza compare come conguaglio nel primo mese non confermato',
    'La conferma del cedolino avvisa se i valori sono provvisori',
    'Scadenze: avvisi in cima, raggruppamento per mese con il totale da pagare, giorni mancanti (ambra entro 10) e importi più in evidenza',
  ] },
  { versione: '1.24.0', data: '2026-12-28', voci: [
    'Impostazioni → Rapporto: nuova scelta «Compilazione del cedolino», «Con orari timbrati» (come prima) o «Da orario contrattuale»',
    'Da orario contrattuale: la lavoratrice non timbra e non riceve avvisi sugli orari, firma solo la ricevuta; tu segni le eccezioni in Presenze e confermi',
    'Gli orari già registrati restano consultabili e stampabili',
  ] },
  { versione: '1.23.0', data: '2026-12-21', voci: [
    'Informativa privacy: dopo la firma della lavoratrice puoi firmare come datore con un tocco, usando la firma salvata in Impostazioni → Rapporto (resta anche «Firma col dito»)',
  ] },
  { versione: '1.22.0', data: '2026-12-21', voci: [
    'Impostazioni → Rapporto → Datore di lavoro: «La tua firma». Carichi la foto o la scansione della firma, l\'app toglie lo sfondo e la mette sopra «Il datore di lavoro» nella lettera di assunzione',
    'La firma è salvata a parte e la legge solo il tuo account: non la vedono la lavoratrice, i familiari o gli altri ruoli, e non è nei backup',
    'Lettera di assunzione: come luogo compare il comune del luogo di lavoro (o del datore) e la data resta in bianco, da scrivere a mano il giorno della firma',
    'Richiede lo script supabase/14_firma.sql, da eseguire una volta in Supabase',
  ] },
  { versione: '1.21.0', data: '2026-12-21', voci: [
    'Impostazioni → Rapporto → Lavoratrice: nuovo campo «Cellulare»',
    'Il Familiare vede il numero oscurato, come codice fiscale e indirizzo: richiede lo script supabase/13_telefono.sql',
  ] },
  { versione: '1.20.1', data: '2026-12-19', voci: [
    'Dopo l\'accesso l\'app si apre su Scadenze invece che sul Riepilogo (la lavoratrice sempre sui suoi cedolini)',
  ] },
  { versione: '1.20.0', data: '2026-12-19', voci: [
    'Informativa privacy con la dichiarazione della lavoratrice: la legge nella sua lingua (italiano, rumeno, ucraino, russo, inglese) e la firma col dito, dal suo telefono o in presenza dal tuo',
    'Resta salvato il testo esatto che ha firmato, con data e accesso usato; puoi aggiungere la tua firma e stamparlo in PDF da Documenti → Contratto',
    'In «Inizio rapporto» il passo della privacy si spunta da solo con la firma; la lavoratrice la trova in «Da fare» e in Documenti',
    'Testo dell\'informativa aggiornato: orari timbrati, firme, accesso dei familiari, copie di sicurezza e fornitori dei servizi',
    'Richiede lo script supabase/12_privacy.sql, da eseguire una volta in Supabase',
  ] },
  { versione: '1.19.1', data: '2026-12-16', voci: [
    'Simulatore: tre righe per la lavoratrice al posto di «Netto medio alla lavoratrice»: «Paga netta mensile» (senza 13ª), «Netta mensile con 13ª» e «Netta mensile con 13ª e TFR», tutte in media su 12 mesi',
    'Il netto è al netto dei soli contributi a suo carico: il datore domestico non trattiene IRPEF',
  ] },
  { versione: '1.19.0', data: '2026-12-10', voci: [
    'Simulatore: la colonna «Ipotesi A» è sostituita da «Se pagasse lei i contributi»: con la stessa spesa di oggi, mostra quanto resterebbe alla lavoratrice se contributi, 13ª e TFR uscissero da quella cifra (solo confronto: per legge i contributi del datore non si possono far pagare a lei)',
    'La colonna non ha caselle: segue paga, ore e livello dell\'Attuale e calcola da sola la paga regolare equivalente',
    '«Ipotesi B» diventa «Ipotesi assunzione» e parte da 8 €/h',
    'Nuova riga «Per lei all\'ora, con 13ª e TFR», per confrontare quanto vale davvero un\'ora di lavoro per la lavoratrice in ogni colonna',
  ] },
  { versione: '1.18.1', data: '2026-12-10', voci: [
    'Impostazioni → Tabelle: nuovo riquadro «Livelli del CCNL» in cima alla pagina, con il pulsante «ⓘ Apri la descrizione dei livelli» e i minimi dell\'anno scelto',
  ] },
  { versione: '1.18.0', data: '2026-12-10', voci: [
    'Nuovo pulsante «ⓘ Cosa vuol dire ogni livello?» sotto la scelta del livello in Impostazioni → Rapporto, in Variazioni e nel Simulatore',
    'Si apre un foglio con gli 8 livelli del CCNL (A–DS): descrizione, profili, minimi dell\'anno e, in fondo, «Da sapere» (mansioni prevalenti, autosufficienza, formazione per il DS, prova, indennità)',
    'Il livello scelto è evidenziato; in Rapporto e Variazioni «Scegli il livello…» lo imposta direttamente nel modulo (va poi salvato)',
  ] },
  { versione: '1.17.2', data: '2026-12-10', voci: [
    'Simulatore: costo annuo, detrazione, risparmio fiscale e aliquota sono nascosti all\'apertura e si vedono con «＋ Mostra costi annui e agevolazioni», per discutere le ipotesi con la lavoratrice senza mostrarli',
    'La stampa del confronto include i costi annui solo se sono aperti',
  ] },
  { versione: '1.17.1', data: '2026-12-10', voci: [
    'Simulatore: le due ipotesi ora confrontano 8 €/h (Ipotesi A) e 9 €/h (Ipotesi B) invece di 9 e 10 €/h',
  ] },
  { versione: '1.17.0', data: '2026-12-09', voci: [
    'Conferme con la grafica dell\'app al posto delle finestre del browser (su iPhone non compare più l\'indirizzo del sito); per la lavoratrice nella sua lingua',
    'Lavoratrice: sul telefono il nuovo pulsante Profilo (l\'omino in alto) raccoglie lingua, testo più grande, notifiche, password ed Esci',
    'Pagina di accesso in italiano, rumeno, ucraino, russo e inglese, con «Password dimenticata?»: arriva un link per sceglierne una nuova',
    'Orari timbrati: «Porta le ore in Presenze» calcola da solo gli straordinari oltre le 40 ore settimanali (+10%, +25%, notturni +50%) e te li mostra prima di inserirli',
    'Notifiche immediate: al titolare e al gestore quando arriva una richiesta o una firma; alla lavoratrice quando il cedolino è pronto o la richiesta ha risposta',
    'Testi piccoli un po\' più grandi (almeno 13 px) per leggere meglio date, note e tabelle',
    'Richiede lo script supabase/11_notifiche.sql e la funzione Supabase «notifica-evento» (passi nel README)',
  ] },
  { versione: '1.16.0', data: '2026-12-09', voci: [
    'Gestione utenti come in Lemmi: in Impostazioni → Accessi il titolare crea l\'utente direttamente dall\'app (email, nome, ruolo, password temporanea), senza passare da Supabase',
    'Per ogni persona: cambio di ruolo, nuova password, Disattiva / Riattiva ed Elimina (con conferma scrivendo l\'email); stato e ultimo accesso in vista',
    'Ognuno può cambiare la propria password: Impostazioni → Sicurezza, Altro → Cambia password o in fondo alla colonna su PC; la lavoratrice in fondo a «I miei cedolini», nella sua lingua',
    'Al primo accesso con una password temporanea l\'app chiede di sceglierne una propria; in Accessi compare «Password temporanea» finché non viene cambiata',
    'Le operazioni sugli utenti vanno nel Registro; eliminare un gestore non cancella più i cedolini che aveva inserito',
    'Richiede lo script supabase/10_utenti.sql e la funzione Supabase «gestisci-utenti» (passi nella pagina Accessi)',
  ] },
  { versione: '1.15.0', data: '2026-12-08', voci: [
    'Nuovi «?» accanto ai titoli dei riquadri, in tutte le pagine: al tocco si apre una spiegazione breve, con «Leggi nella guida» per il capitolo completo',
    'Ci sono per titolare, gestore e familiare e, nella sua lingua, per la lavoratrice',
    'Corretto: nella pagina «I miei cedolini» della lavoratrice il pulsante «Confermo di aver ricevuto» era invisibile (testo bianco su fondo trasparente); anche «Vedi» torna con il suo sfondo',
  ] },
  { versione: '1.14.0', data: '2026-12-06', voci: [
    'La lavoratrice preme «Inizio prestazione» e «Fine prestazione»: l\'orario si registra da solo, con l\'ora del server (senza rete vale quella del telefono e parte appena torna la connessione)',
    'Riepilogo del mese con ore lavorate e previste: la lavoratrice lo corregge fino al 2° giorno lavorativo del mese dopo, titolare e gestore sempre',
    'Il riepilogo si firma col dito da lavoratrice e datore e si stampa in PDF su un foglio A4; correggere un mese firmato annulla le firme',
    'Nuova pagina Presenze → Orari di lavoro, con «Porta le ore in Presenze» per compilare le presenze del mese',
    'Richiede lo script supabase/09_prestazioni.sql, da eseguire una volta in Supabase',
  ] },
  { versione: '1.13.0', data: '2026-11-30', voci: [
    'Nuova Guida dell\'app: capitoli passo passo con esempi, ricerca, e stampa o PDF di un capitolo o di tutta la guida',
    'Il pulsante «?» in alto apre il capitolo della pagina che stai guardando',
    'Guida breve per i familiari e per la lavoratrice, nelle sue 5 lingue (dal «?» può anche rivedere il benvenuto)',
  ] },
  { versione: '1.12.0', data: '2026-11-30', voci: [
    'Regole verificate sul testo del CCNL rinnovato il 28/10/2025',
    'Malattia: i giorni pagati (8, 10 o 15) e la conservazione del posto si contano sui 365 giorni dall\'evento, non più per anno civile (art. 27)',
    'Conviventi: festività cadute di domenica pagate 1/26 in più, o recuperate con un riposo se lo scegli in Impostazioni (art. 16)',
    'Conviventi: per i giorni di ferie si pagano 6,66 € di vitto e alloggio non goduti, salvo che resti in casa (art. 17)',
    'Non conviventi: nuovo tipo di straordinario per le ore dalla 41ª alla 44ª settimanale di giorno, +10% (art. 15)',
    'Variazioni del rapporto all\'INPS: entro 5 giorni dall\'evento, termine obbligatorio',
  ] },
  { versione: '1.11.0', data: '2026-11-30', voci: [
    'Nuovo accesso "Familiare": vede Riepilogo, Report, Presenze, Cose da fare e Scadenze senza poter modificare nulla',
    'Per il familiare il database oscura codici fiscali, indirizzi, luogo e data di nascita, IBAN e codice INPS; niente documenti, archivio e registro',
    'Il familiare può attivare sul suo telefono le notifiche dei promemoria (Altro → Notifiche)',
    'Richiede lo script supabase/08_familiare.sql, da eseguire una volta in Supabase',
  ] },
  { versione: '1.10.0', data: '2026-11-30', voci: [
    'Riepilogo prima dell\'assunzione: costo previsto del primo anno, netto alla lavoratrice, contributi e prima scadenza',
    'Simulatore: detrazione e risparmio fiscale in verde come importi positivi; righe dei totali in evidenza',
    'Su PC Simulatore e Report sono più larghi e la tabella non va più a capo in ogni riga',
    'Documenti: prima dell\'inizio del rapporto, al posto del menu dell\'anno vuoto, si legge da quando saranno disponibili i documenti annuali',
    'Senza rete tutte le pagine si aprono (vengono scaricate in anticipo) e a ogni aggiornamento la memoria dell\'app si svuota dei file vecchi',
  ] },
  { versione: '1.9.5', data: '2026-11-30', voci: [
    'Impostazioni → Rapporto divisa in blocchi che si aprono e si chiudono, ognuno con una riga di riassunto; restano aperti solo quelli da completare',
    'Se al salvataggio c\'è un dato da correggere, l\'app apre il blocco giusto e porta il cursore sul campo',
  ] },
  { versione: '1.9.4', data: '2026-11-30', voci: [
    'Presenze prima dell\'assunzione: anteprima del primo mese con calendario, festività e cedolino stimato (netto, contributi e costo per te)',
  ] },
  { versione: '1.9.3', data: '2026-11-30', voci: [
    'Telefono: il Riepilogo è la prima voce della barra in basso; Documenti si trova in "Altro"',
  ] },
  { versione: '1.9.2', data: '2026-11-30', voci: [
    'Scadenze: la pagina restava bianca quando c\'era da fare la comunicazione di assunzione all\'INPS; ora si apre',
    'Se una pagina non riesce ad aprirsi compare un avviso con "Riprova" invece di una pagina bianca, e l\'errore finisce nel Registro',
  ] },
  { versione: '1.9.1', data: '2026-11-16', voci: [
    'Simulatore con quattro colonne: Attuale, Ipotesi A, Ipotesi B e Convivente, con i campi da modificare dentro la tabella',
    'Simulatore: detrazione del 19%, contributi deducibili, risparmio fiscale stimato e costo annuo dopo le agevolazioni',
    'Conviventi: il valore di vitto e alloggio usato per 13ª e TFR ora è il valore giornaliero × 30, come prevede l\'art. 36 del CCNL (prima × 26)',
    'Rapporto: nuovo campo "Santo patrono" (festività retribuita, CCNL art. 16)',
    'Periodo di prova: l\'app propone 30 giorni per conviventi e livelli D/DS e 8 per gli altri (CCNL art. 12); nei conteggi di fine rapporto durante la prova non c\'è preavviso',
    'Simulatore: pulsante per stampare o salvare in PDF il confronto',
    '"Attuale" è il rapporto non registrato (senza contributi, Cassa Colf, 13ª e TFR); le altre colonne sono rapporti regolari da confrontare',
  ] },
  { versione: '1.9.0', data: '2026-11-02', voci: [
    'Percorso "Inizio rapporto" in Cose da fare e conto alla rovescia nel Riepilogo: tutto si sposta da solo se cambia la data di assunzione',
    'Backup automatico ogni domenica per email, cifrato con una password: si ripristina dall\'app in Impostazioni → Backup',
    'Riepilogo mensile per email il 1° del mese: quanto pagare, costo del mese e scadenze',
    'Prestazione universale: indicata la proroga al 31/12/2027 con ISEE fino a 12.000 € proposta dalla legge di bilancio',
    'Benvenuto per la lavoratrice al primo accesso, nella sua lingua (si rivede col pulsante ?)',
    'Apertura più veloce: le pagine usate di rado si caricano solo quando servono',
    'Schermata di avvio su iPhone senza lampo bianco',
    'Gli errori dell\'app vengono annotati e si vedono in Impostazioni → Registro',
  ] },
  { versione: '1.8.0', data: '2026-11-01', voci: [
    'Scatti di anzianità (4% del minimo ogni due anni, fino a 7): calcolati da soli nei cedolini, con la data del prossimo tra le Scadenze',
    'Saldo dei permessi retribuiti per visite mediche e pratiche personali, anche nella vista della lavoratrice',
    'Abbina l\'estratto conto: carichi il file della banca e l\'app segna come pagati stipendi e contributi INPS',
    'Scadenze dei documenti della persona assistita e promemoria annuale per il rinnovo dell\'ISEE',
    'Registro delle modifiche in Impostazioni: chi ha cambiato cosa e quando',
    'Le ore della lavoratrice restano sul telefono se manca la rete e partono da sole',
    '"Cose da fare" nella barra in basso, con il numero delle cose urgenti anche sull\'icona dell\'app',
    'Report: costo di ogni mese diviso in retribuzione, tredicesima, contributi e TFR',
    'Testo più grande e contrasto alto; stampa pulita di tutte le pagine',
    'Controllo della paga sui nuovi minimi quando inserisci le tabelle dell\'anno',
    'Corretti i conteggi di fine rapporto per conviventi e altri rapporti a paga mensile',
  ] },
  { versione: '1.7.1', data: '2026-10-31', voci: [
    'Simulatore: colonna "Non registrata" per confrontare il costo attuale con un rapporto non dichiarato, con i rischi e le agevolazioni perse',
  ] },
  { versione: '1.7.0', data: '2026-10-30', voci: [
    'Nuova pagina "Cose da fare": il percorso a tappe del mese (presenze, cedolino, pagamento, ricevuta firmata) che si aggiorna da solo',
    'Prossime scadenze con i colori: ambra da fare a breve, rosso in ritardo',
    'Percorsi guidati per ferie, malattia e fine rapporto, con i termini già calcolati',
    'Nel Riepilogo la scheda "Prossima cosa da fare"; per la lavoratrice il riquadro "Da fare"',
  ] },
  { versione: '1.6.1', data: '2026-10-30', voci: [
    'CAP, città e provincia nella residenza di datore e lavoratrice, usati in tutti i documenti',
    'Indicazione "Sviluppata da Valentino"',
  ] },
  { versione: '1.6.0', data: '2026-10-29', voci: [
    'La lavoratrice segna le ore dal suo telefono, il datore le approva e vanno nelle presenze',
    'Lettura delle ricevute dei contributi da PDF o foto, con registrazione del pagamento',
    'Calendario annuale delle ferie con saldo previsto e "Prepara sostituta"',
    'Contratti di sostituzione senza contributo aggiuntivo dei contratti a termine',
    'Verifica delle agevolazioni: Prestazione universale, esonero over 80, detrazione e deduzione',
    'Rendiconto trimestrale della Prestazione universale e link "+ Google Calendar" per ogni scadenza',
  ] },
  { versione: '1.5.1', data: '2026-10-29', voci: [
    'Nuovo ordine del menu: Documenti, Report, Simulatore, Presenze, Riepilogo, Scadenze, Impostazioni',
  ] },
  { versione: '1.5.0', data: '2026-10-29', voci: [
    'Accesso rapido: "Resta collegato" e sblocco con Face ID, Touch ID o impronta',
    'Dati per il bonifico dello stipendio con causale e QR code per l\'app della banca',
    'Budget annuo con avviso nel Riepilogo e nel Report',
    'Pacchetto per commercialista o CAF: contributi deducibili, detrazione del 19% e documenti da portare',
    'Rapporti con paga mensile: convivente, convivente part-time, assistenza e presenza notturna',
    'Minimi 2026 completi per tutti i livelli',
  ] },
  { versione: '1.4.0', data: '2026-10-29', voci: [
    'Nuovo nome: Badante di Maria',
    'Nuovi colori: blu notte e ambra',
    'Report: consuntivo e previsione dell\'anno, composizione dei costi, uscite dei prossimi 90 giorni',
    'Ripristino da backup con anteprima, anche come nuovo rapporto e con i file dell\'archivio',
    'Versione e data di aggiornamento visibili',
  ] },
  { versione: '1.3.0', data: '2026-10-29', voci: [
    'Grafica stile iPhone con barra in basso e colonna laterale su PC',
    'Più rapporti di lavoro, variazioni di paga e orario',
    'Lettere pronte e pratiche INPS guidate',
    'Promemoria via email e notifiche (da configurare)',
  ] },
  { versione: '1.2.0', data: '2026-10-29', voci: [
    'Archivio documenti, registro dei versamenti INPS',
    'Richieste di ferie e permessi, firma col dito, vista lavoratrice in 5 lingue',
    'Tabelle annuali modificabili, backup JSON e CSV',
  ] },
  { versione: '1.1.0', data: '2026-10-29', voci: ['Importi nel formato 1.234,56 €', 'Paga oraria netta nel simulatore'] },
  { versione: '1.0.0', data: '2026-10-29', voci: ['Presenze, cedolini, scadenze, simulatore, documenti, accessi profilati'] },
];

export const dataBuildIt = () => {
  const d = new Date(DATA_BUILD);
  return `${d.toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Rome' })} alle ${d.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' })}`;
};
