// Guida per chi gestisce il rapporto (titolare e gestore; il "Sola lettura" la vede uguale).
// Ogni capitolo indica le sezioni dell'app a cui si riferisce: il "?" di quella pagina apre il capitolo.
// Gli esempi usano il rapporto tipo: livello B, non convivente, 15 ore (lun–ven 3 ore), 9 €/h, tabelle 2026.
import { passi, punti, esempio, evita, nota, b, via } from './aiuti.js';

export const CAPITOLI_GESTIONE = [
  {
    id: 'inizio',
    titolo: 'Primi passi',
    sezioni: ['info'],
    html: `
      <p>Badante di Maria tiene insieme tutto il rapporto di lavoro domestico: presenze, cedolini, pagamenti, contributi INPS, scadenze e documenti. I calcoli seguono il CCNL del lavoro domestico (rinnovo del 28/10/2025) e le tabelle INPS dell'anno.</p>
      <h3>Installare l'app</h3>
      ${passi(
        `<strong>iPhone</strong>: apri l'indirizzo dell'app in Safari, tocca ${b('Condividi')} e poi ${b('Aggiungi alla schermata Home')}. Da quel momento aprila dall'icona: solo così funzionano le notifiche.`,
        `<strong>PC</strong>: apri l'indirizzo in Chrome o Edge e usa l'icona di installazione nella barra degli indirizzi. Va bene anche usarla come normale sito.`,
        `Accedi con email e password. Se lasci spuntato ${b('Resta collegato su questo dispositivo')} non dovrai rientrare ogni volta.`,
      )}
      <h3>Come è organizzata</h3>
      ${punti(
        `Sul <strong>telefono</strong> la barra in basso ha ${b('Riepilogo')}, ${b('Report')}, ${b('Presenze')}, ${b('Cose da fare')} e ${b('Altro')}. In ${b('Altro')} trovi Documenti, Simulatore, Scadenze, Impostazioni e questa Guida.`,
        `Sul <strong>PC</strong> tutte le voci sono nella colonna a sinistra.`,
        `Il pulsante ${b('?')} in alto apre il capitolo della guida dedicato alla pagina che stai guardando.`,
        `Il piccolo ${b('?')} accanto al titolo di un riquadro apre una spiegazione di una o due righe; da lì ${b('Leggi nella guida')} porta al capitolo completo.`,
        `Il pallino rosso su ${b('Cose da fare')} conta le cose urgenti; lo stesso numero compare sull'icona dell'app.`,
      )}
      ${nota('I dati stanno sul cloud (Supabase, in Europa) e si vedono uguali da telefono e PC. Ogni domenica arriva per email un backup cifrato.')}`,
  },
  {
    id: 'assunzione',
    titolo: 'Prima dell\'assunzione',
    sezioni: ['impostazioni', 'cosefare'],
    html: `
      <p>Prima del primo giorno di lavoro servono i dati del rapporto e alcune pratiche. L'app ti guida con il percorso <strong>Inizio rapporto</strong> in ${b('Cose da fare')}.</p>
      <h3>1. Inserisci i dati del rapporto</h3>
      ${passi(
        `Apri ${via('Impostazioni', 'Rapporto')}. La pagina è divisa in blocchi: restano aperti quelli da completare, segnati da un pallino ambra.`,
        `Compila <strong>Datore di lavoro</strong> e <strong>Lavoratrice</strong>: nome, codice fiscale (l'app lo controlla), residenza.`,
        `In <strong>Contratto all'assunzione</strong> scegli tipo di rapporto, livello, paga oraria, data di assunzione e ore per ogni giorno. L'app propone i giorni di prova previsti dal CCNL. Se non sai quale livello scegliere, premi ${b('ⓘ Cosa vuol dire ogni livello?')} sotto il menu (la stessa descrizione è anche in ${via('Impostazioni', 'Tabelle')}): si apre la descrizione degli 8 livelli con i minimi, e ${b('Scegli il livello…')} lo mette nel modulo.`,
        `In <strong>Compilazione del cedolino</strong> scegli ${b('Con orari timbrati')} (la lavoratrice preme Inizio e Fine prestazione) o ${b('Da orario contrattuale')} (non timbra: segni solo le eccezioni e confermi). Si può cambiare in qualsiasi momento.`,
        `In <strong>Pagamento dello stipendio</strong> scegli Bonifico e inserisci l'IBAN della lavoratrice: servirà per il QR del bonifico.`,
        `Premi ${b('Salva')}. Sotto, il riquadro <strong>In sintesi</strong> mostra minimo del livello, contributi e costo medio mensile.`,
      )}
      ${esempio('Esempio', `<p>Livello B, non convivente, lunedì–venerdì 3 ore (15 ore a settimana), 9 €/h, assunzione 1/1/2027. Il minimo del livello B è 7,01 €/h, quindi 9 € va bene. Contributi INPS: 1,92 € l'ora, di cui 0,48 € a carico della lavoratrice. Costo medio per te: circa 777 € al mese.</p>`)}
      <h3>2. Segui il percorso Inizio rapporto</h3>
      ${passi(
        `Apri ${b('Cose da fare')}: in cima c'è il percorso a tappe con il conto alla rovescia.`,
        `${b('Stampa la lettera')} di assunzione, firmatela in due copie e premi ${b('Segna fatto')}.`,
        `Apri l'<strong>Informativa privacy</strong>: la lavoratrice la legge nella sua lingua e la firma col dito, dal suo telefono o dal tuo. Poi ${b('Firma come datore di lavoro')}. Il passo si spunta da solo.`,
        `Comunica l'assunzione all'INPS <strong>entro le 24 del giorno prima</strong> dell'inizio: ${b('Guida INPS')} ti mostra i dati da inserire (serve lo SPID).`,
        `Quando arriva la ricevuta INPS, inserisci il <strong>codice rapporto</strong> in ${via('Impostazioni', 'Rapporto', 'INPS e fine rapporto')}.`,
        `Se vuoi che la lavoratrice usi l'app, invitala da ${via('Impostazioni', 'Accessi')} (vedi il capitolo «Accessi»).`,
      )}
      ${evita('Da evitare',
        'Comunicare l\'assunzione all\'INPS dopo l\'inizio del lavoro: il termine è il giorno prima, anche se festivo.',
        'Iniziare senza lettera firmata: il periodo di prova vale solo se è scritto.',
      )}
      ${nota('Se la data di assunzione slitta, cambiala in Impostazioni → Rapporto: percorso, scadenze e promemoria si spostano da soli.')}`,
  },
  {
    id: 'riepilogo',
    titolo: 'Il Riepilogo',
    sezioni: ['home'],
    html: `
      <p>È la pagina che si apre per prima. Ti dice a colpo d'occhio cosa succede questo mese.</p>
      ${punti(
        `<strong>Prima dell'assunzione</strong>: conto alla rovescia, prossimo passo da fare e la scheda «in cifre» con il costo previsto del primo anno.`,
        `<strong>Avvisi</strong> in alto: mesi non pagati, tabelle dell'anno mancanti, budget superato, ore o richieste della lavoratrice da approvare. Toccali per andare alla pagina giusta.`,
        `<strong>Prossima cosa da fare</strong>: il passo successivo del mese (presenze, conferma, bonifico, ricevuta).`,
        `<strong>Il mese</strong>: netto alla lavoratrice, costo per te, ore lavorate e il pulsante ${b('Apri presenze e cedolino')}.`,
        `<strong>Contatori</strong>: ferie residue, TFR accantonato, 13ª maturata, giorni di malattia e permessi retribuiti dell'anno.`,
        `<strong>Scadenze</strong> vicine e costi dell'anno.`,
      )}`,
  },
  {
    id: 'cosefare',
    titolo: 'Cose da fare',
    sezioni: ['cosefare'],
    html: `
      <p>Trasforma il mese in un percorso a tappe, così non dimentichi nulla:</p>
      ${passi(
        `<strong>Presenze del mese</strong>: controlla ore, ferie e assenze.`,
        `<strong>Conferma il cedolino</strong> entro fine mese.`,
        `<strong>Paga lo stipendio</strong> con il bonifico.`,
        `<strong>Ricevuta firmata</strong>: la lavoratrice firma nell'app, oppure su carta (in quel caso tocca ${b('firmata su carta')}).`,
      )}
      <p>Le tappe si aggiornano da sole in base ai dati: verde fatto, ambra da fare, rosso in ritardo. Sotto trovi le prossime scadenze (ambra entro 10 giorni, rosso se scadute) e i percorsi guidati per <strong>Ferie</strong>, <strong>Malattia</strong> e <strong>Fine rapporto</strong>.</p>
      ${nota('Il percorso segue il primo mese non ancora pagato: se resti indietro, ti riporta lì finché non è chiuso.')}`,
  },
  {
    id: 'presenze',
    titolo: 'Presenze e cedolino del mese',
    sezioni: ['mesi'],
    html: `
      <p>Ogni mese ha un calendario precompilato con l'orario programmato e il cedolino calcolato in tempo reale. Gli stati sono: <strong>Da preparare → Bozza → Confermato → Pagato</strong>.</p>
      <h3>Compilazione del cedolino</h3>
      <p>Si sceglie in ${via('Impostazioni', 'Rapporto', 'Compilazione del cedolino')}.</p>
      ${punti(
        `${b('Con orari timbrati')} (scelta di partenza): la lavoratrice registra inizio e fine, tu li porti in Presenze dalla pagina Orari di lavoro.`,
        `${b('Da orario contrattuale')}: la lavoratrice non vede i pulsanti né gli avvisi sugli orari e firma solo la ricevuta. Il mese parte dall'orario previsto: segni assenze, ferie, malattia e straordinari, poi ${b('Conferma cedolino')}. ${b('Porta le ore in Presenze')} non c'è; gli orari già registrati restano.`,
      )}
      <h3>Segnare le presenze</h3>
      ${passi(
        `Apri ${b('Presenze')} e tocca il mese.`,
        `Tocca un giorno per cambiarlo: ${b('Lavorato')} (con le ore), ${b('Ferie')}, ${b('Malattia')}, ${b('Permesso retribuito')}, ${b('Assenza non retribuita')} o ${b('Riposo')}.`,
        `Le ore in più rispetto all'orario, fino a 40 a settimana, sono pagate a tariffa normale. Per lo straordinario usa il campo ${b('Straordinario')} e scegli il tipo: diurno +25%, notturno +50%, oppure dalla 41ª alla 44ª ora settimanale +10%. Domeniche e festività lavorate sono maggiorate del 60% da sole.`,
        `Premi ${b('Salva bozza')} se vuoi tornarci, poi ${b('Conferma cedolino')} quando il mese è giusto. Il cedolino confermato non si ricalcola più. Se mancavano le tabelle dell'anno, dopo averle salvate la differenza compare come <strong>conguaglio</strong> nel primo cedolino non ancora confermato.`,
      )}
      ${esempio('Esempio: gennaio 2027', `<p>Il 1° e il 6 gennaio sono festivi: non si lavora ma si pagano lo stesso (1/6 dell'orario settimanale = 2,5 ore ciascuno). Restano 19 giorni lavorativi × 3 ore = 57 ore.</p>
        <p>Lordo 513 € (57 h × 9 €) + 45 € di festività = <strong>558 €</strong>; trattenute INPS e Cassa Colf 31 €; <strong>netto 527 €</strong>. Il mese ti costa 741,04 € tra stipendio, contributi, 13ª e TFR che maturano.</p>`)}
      <h3>Ore segnate dalla lavoratrice e richieste</h3>
      ${punti(
        `Se la lavoratrice segna le ore dal suo telefono, in cima a ${b('Presenze')} compare <strong>Ore segnate da…</strong>: controlla e premi ${b('Approva tutte')} (o ${b('Rifiuta')} il singolo giorno). Le ore diventano presenze in bozza, senza toccare ferie o malattia.`,
        `Le richieste di ferie e permessi compaiono in <strong>Richieste di ferie e permessi</strong>: ${b('Approva')} le segna da sola nel calendario.`,
      )}
      ${evita('Da evitare',
        'Confermare il cedolino prima di aver controllato le ore della lavoratrice.',
        'Modificare un mese già pagato: se proprio serve, usa ' + b('Riapri per modifiche') + ' e ricorda che i mesi successivi si ricalcolano.',
      )}`,
  },
  {
    id: 'orari',
    titolo: 'Orari di lavoro della lavoratrice',
    sezioni: ['orari'],
    html: `
      ${nota(`Questo capitolo vale con ${b('Con orari timbrati')}. Con ${b('Da orario contrattuale')} la lavoratrice non timbra: la pagina serve a consultare e stampare gli orari già registrati.`)}
      <p>Nella sua app la lavoratrice preme ${b('Inizio prestazione')} quando comincia e ${b('Fine prestazione')} quando finisce: l'ora la prende il server, non il telefono. Tu trovi tutto in ${via('Presenze', 'Orari di lavoro')}.</p>
      ${passi(
        `Scegli il mese: vedi ore lavorate, ore previste dall'orario e gli orari giorno per giorno. Un orario corretto a mano è segnato con ✎ (nel PDF resta anche l'ora presa dal pulsante); ⦸ vuol dire timbrato senza rete, con l'ora del telefono.`,
        `Tocca un orario per correggerlo o + per aggiungerne uno. Tu puoi farlo sempre; la lavoratrice solo fino al <strong>2° giorno lavorativo del mese dopo</strong> (lunedì–venerdì, escluse festività e santo patrono) e finché non ha firmato.`,
        `A mese finito la lavoratrice firma il riepilogo nella sua app; tu premi ${b('Firma come datore')} e firmi col dito.`,
        `${b('Stampa / PDF')} prepara il prospetto del mese su un foglio A4, con le due firme.`,
        `${b('Porta le ore in Presenze')} scrive le ore di ogni giorno nelle presenze del mese (il cedolino resta in bozza). I giorni senza orari restano come da orario: controllali. Nei rapporti a ore, le ore oltre le 40 settimanali diventano straordinari da sole: dalla 41ª alla 44ª di giorno +10%, poi +25%, di notte (22–6) +50%; domeniche e festività restano +60%. Prima di inserirle l'app te le mostra; per i conviventi gli straordinari si segnano a mano.`,
      )}
      ${esempio('Esempio', `<p>Gli orari di gennaio 2027 si possono correggere fino a martedì 2 febbraio. Gli orari di dicembre 2026 fino a martedì 5 gennaio, perché il 1° è Capodanno e il 2 e 3 cadono di sabato e domenica.</p>`)}
      ${nota('Se correggi un orario di un mese già firmato, le firme si annullano da sole e vanno ripetute. Richiede lo script supabase/09_prestazioni.sql.')}`,
  },
  {
    id: 'pagamento',
    titolo: 'Pagare lo stipendio',
    sezioni: ['mesi', 'home'],
    html: `
      ${passi(
        `Nel mese confermato premi ${b('Dati per il bonifico')}: trovi IBAN, importo netto e causale da copiare, e un <strong>QR</strong> che molte app bancarie leggono direttamente.`,
        `Fai il bonifico entro la fine del mese (o la data concordata).`,
        `Torna nel mese, scegli la data e premi ${b('Segna come pagato')}.`,
        `La lavoratrice firma la ricevuta con il dito nella sua app. Se preferite la carta, stampa il cedolino con ${b('Stampa / PDF')}, fatelo firmare e segnalo come <strong>firmato su carta</strong> in Cose da fare.`,
      )}
      <h3>Abbina l'estratto conto</h3>
      <p>Invece di segnare a mano ogni pagamento puoi usare ${b('Abbina estratto conto')} in ${b('Presenze')}: scegli il file CSV o PDF della banca, l'app trova i bonifici degli stipendi e i pagamenti INPS, tu spunti quelli giusti e premi ${b('Segna come pagati')}. Il file viene letto solo sul tuo dispositivo.</p>
      ${nota('Paga sempre con bonifico o strumenti tracciabili: con i contanti si perde la detrazione del 19%.')}`,
  },
  {
    id: 'contributi',
    titolo: 'Contributi INPS ogni trimestre',
    sezioni: ['scadenze'],
    html: `
      <p>I contributi si pagano quattro volte l'anno, dal 1° al 10 del mese dopo il trimestre: <strong>aprile, luglio, ottobre e gennaio</strong>. L'app somma da sola i contributi dei tre mesi e mette la scadenza con l'importo.</p>
      ${passi(
        `Apri ${b('Scadenze')}: trovi <strong>Contributi INPS … trimestre</strong> con l'importo da versare.`,
        `Paga con l'avviso pagoPA dal Portale dei pagamenti INPS (servono il codice fiscale del datore e il codice rapporto). In ${via('Documenti', 'Pratiche INPS guidate', 'Pagamento dei contributi')} ci sono i dati da inserire.`,
        `Registra il pagamento: puoi scriverlo nel riquadro sotto la scadenza (${b('Registra pagamento')}) oppure usare ${b('Leggi una ricevuta')} e scegliere il PDF o la foto della ricevuta: l'app legge importo e data.`,
      )}
      ${esempio('Esempio: primo trimestre 2027', `<p>Gennaio 122,76 € + febbraio 118,80 € + marzo 135,63 € = <strong>377,19 €</strong> da pagare entro il 10 aprile 2027. Comprende anche la quota della lavoratrice (91,44 € di INPS più la sua parte di Cassa Colf), che le hai già trattenuto in busta paga: non è una spesa in più.</p>`)}
      ${evita('Da evitare',
        'Pagare in ritardo: l\'INPS applica sanzioni e interessi.',
        'Dimenticare la Cassa Colf: è già compresa nell\'importo calcolato (codice F2).',
      )}`,
  },
  {
    id: 'ferie',
    titolo: 'Ferie, permessi e malattia',
    sezioni: ['ferie', 'mesi'],
    html: `
      <h3>Ferie</h3>
      ${punti(
        `Spettano 26 giorni lavorativi l'anno, da contare su una settimana di 6 giorni. Nei rapporti a ore l'app le conta in ore.`,
        `${via('Presenze', 'Ferie dell\'anno')} mostra il calendario dell'anno e il saldo previsto. Per ogni periodo puoi premere ${b('Prepara sostituta')}: crea un rapporto a termine già compilato per chi la sostituisce.`,
        `Nei giorni di ferie tocca il giorno e scegli ${b('Ferie')}.`,
      )}
      <h3>Permessi retribuiti</h3>
      <p>Per visite mediche documentate, pratiche personali e del permesso di soggiorno spettano 12 ore l'anno con almeno 30 ore settimanali, in proporzione sotto le 30. Nell'esempio, con 15 ore, sono 6 ore l'anno. Il saldo è nel Riepilogo.</p>
      <h3>Malattia</h3>
      ${punti(
        `La lavoratrice ti comunica il numero del certificato medico.`,
        `Segna i giorni come ${b('Malattia')}: i primi 3 giorni sono pagati al 50%, dal 4° al 100%.`,
        `I giorni pagati sono 8, 10 o 15 secondo l'anzianità (fino a 6 mesi, fino a 2 anni, oltre) e si contano sugli ultimi 365 giorni. Oltre, l'assenza è giustificata ma non pagata: l'app lo segnala.`,
        `Il posto si conserva per 10, 45 o 180 giorni secondo l'anzianità. Se la malattia si allunga, l'app ti avvisa: prima di qualsiasi decisione parla con un consulente.`,
      )}
      ${nota('Il percorso guidato «Malattia» in Cose da fare riassume i passi.')}`,
  },
  {
    id: 'scadenze',
    titolo: 'Scadenze e promemoria',
    sezioni: ['scadenze', 'impostazioni'],
    html: `
      <p>In cima a ${b('Scadenze')} compaiono gli avvisi sul rapporto. Le scadenze in arrivo sono raggruppate per mese, con il totale da pagare; l'etichetta dice tra quanti giorni scadono, in ambra entro 10.</p>
      <p>${b('Scadenze')} raccoglie tutto ciò che ha una data: stipendi, contributi, tredicesima (si paga con lo stipendio di dicembre), dichiarazione dei compensi, aggiornamento delle tabelle, fine della prova, scatti di anzianità, documenti della persona assistita.</p>
      ${punti(
        `Spunta la casella quando una scadenza è fatta. Stipendi e contributi si spuntano da soli quando li segni come pagati.`,
        `${b('+ Google Calendar')} aggiunge una scadenza al tuo calendario; ${b('Aggiungi al calendario')} le scarica tutte in un file .ics.`,
      )}
      <h3>Promemoria per email e sul telefono</h3>
      ${passi(
        `Apri ${via('Impostazioni', 'Promemoria')}, spunta ${b('Promemoria attivi')}, scrivi i destinatari e quanti giorni prima avvisare, poi ${b('Salva')}.`,
        `Dal telefono (app installata) premi ${b('Attiva le notifiche')} e prova con ${b('Invia una notifica di prova')}.`,
      )}
      <p>Ogni mattina l'app controlla le scadenze e avvisa qualche giorno prima, il giorno prima e il giorno stesso; il lunedì ricorda quelle scadute. Il 1° del mese arriva anche il riepilogo per email.</p>
      <p>Con le stesse notifiche attive arrivano anche <strong>subito</strong> gli avvisi di quello che fa la lavoratrice: una richiesta di ferie o permesso, la ricevuta dello stipendio firmata, gli orari del mese firmati. Lei, se le attiva dal suo Profilo, riceve solo il cedolino pronto e le risposte alle richieste.</p>`,
  },
  {
    id: 'documenti',
    titolo: 'Documenti',
    sezioni: ['documenti'],
    html: `
      <p>Ogni documento si apre in anteprima; ${b('Stampa / PDF')} lo stampa o lo salva in PDF (su iPhone: ${b('Condividi')} → ${b('Salva su File')}).</p>
      ${punti(
        `<strong>Pratiche INPS guidate</strong>: assunzione, variazione, contributi, cessazione, con i dati da copiare nel sito INPS.`,
        `<strong>Contratto</strong>: lettera di assunzione e informativa privacy. L'informativa contiene la dichiarazione della lavoratrice: si firma nell'app, resta salvata col testo firmato e si stampa in PDF. La firma vale come presa visione, non come consenso, che nel rapporto di lavoro non serve.`,
        `<strong>Lettere pronte</strong>: licenziamento, dimissioni, anticipo TFR, accordo ferie, variazione, proroga, trasformazione.`,
        `<strong>Ogni anno</strong>: dichiarazione dei compensi per la lavoratrice (entro febbraio), prospetto costi, <strong>Pacchetto per commercialista o CAF</strong> con contributi deducibili e detrazione del 19%, prospetto TFR.`,
        `<strong>Archivio file</strong>: carica ricevute, certificati, copia dei documenti (fino a 10 MB). Con ${b('Visibile anche alla lavoratrice')} il file compare anche a lei.`,
      )}
      ${nota('Se mancano dati, in cima compare l\'elenco di cosa inserire in Impostazioni → Rapporto per avere documenti completi.')}`,
  },
  {
    id: 'report',
    titolo: 'Report, budget e agevolazioni',
    sezioni: ['report'],
    html: `
      ${punti(
        `<strong>Costo previsto</strong> dell'anno: mesi già fatti più quelli stimati con l'orario programmato. Se imposti un budget in ${via('Impostazioni', 'Rapporto', 'Budget e agevolazioni fiscali')} vedi quanto ne hai usato.`,
        `<strong>Costo mese per mese</strong> e <strong>Dove vanno i soldi</strong>: retribuzione, tredicesima, contributi, TFR.`,
        `<strong>Maturato verso la lavoratrice</strong>: TFR, ferie non godute e 13ª che pagherai più avanti, utile per accantonarli.`,
        `<strong>Agevolazioni fiscali</strong>: contributi deducibili (fino a 1.549,37 € l'anno) e detrazione del 19% (fino a 2.100 € di spesa, se l'assistito non è autosufficiente e il reddito non supera 40.000 €).`,
        `<strong>Uscite dei prossimi 90 giorni</strong>.`,
      )}
      ${esempio('Esempio', '<p>Per il 2027 il rapporto tipo costa circa 9.466 € l\'anno; la lavoratrice riceve circa 7.326 € netti; i contributi sono circa 1.568 €.</p>')}`,
  },
  {
    id: 'simulatore',
    titolo: 'Simulatore',
    sezioni: ['simulatore'],
    html: `
      <p>Serve a decidere prima di cambiare: confronta fino a quattro ipotesi (paga, ore, livello, tipo di rapporto) e mostra costo mensile, annuo e dopo le agevolazioni fiscali.</p>
      ${passi(
        `Modifica le caselle nella parte alta della tabella: i risultati si aggiornano subito.`,
        `Premi ${b('＋ Mostra costi annui e agevolazioni')} per vedere costo annuo, detrazione, risparmio fiscale e l'aliquota marginale (IRPEF più addizionali): all'apertura della pagina sono nascosti, così puoi discutere le ipotesi con la lavoratrice senza mostrarli.`,
        `${b('Stampa o salva in PDF il confronto')} per conservarlo o mostrarlo in famiglia.`,
      )}
      <p>La colonna <strong>Attuale</strong> rappresenta un rapporto non registrato: sotto la tabella trovi cosa si rischia (arretrati, sanzioni, nessuna copertura INAIL) e cosa si perde (deduzioni, detrazione, Prestazione universale).</p>
      <p>La colonna <strong>Se pagasse lei i contributi</strong> non si modifica: prende paga, ore e livello dell'Attuale e mostra quanto resterebbe alla lavoratrice se, con la stessa spesa, contributi, 13ª e TFR uscissero da quella cifra. Serve solo a confrontare, perché per legge i contributi del datore non si possono far pagare a lei. <strong>Ipotesi assunzione</strong> parte da 8 €/h e si modifica come le altre.</p>
      <p>La riga <strong>Per lei all'ora, con 13ª e TFR</strong> dice quanto vale per la lavoratrice un'ora di lavoro in ogni colonna.</p>
      <p>Tre righe dicono quanto riceve la lavoratrice al mese: <strong>Paga netta mensile</strong> (lo stipendio del mese, senza 13ª), <strong>Netta mensile con 13ª</strong> (la 13ª divisa su 12 mesi) e <strong>Netta mensile con 13ª e TFR</strong> (anche il TFR che matura ogni mese, che però lei riceve a fine rapporto). Il netto toglie solo i contributi a suo carico: le tasse, se dovute, le paga lei con la dichiarazione dei redditi.</p>
      ${esempio('Esempio', '<p>Con 9 €/h non registrati per 15 ore a settimana spendi 585 € al mese. Con la stessa spesa in regola la paga sarebbe 6,60 €/h lordi: alla lavoratrice resterebbero 6,15 € netti l\'ora, 7,23 € con 13ª e TFR, invece dei 9 € di oggi.</p>')}
      <h3>Conteggi di fine rapporto</h3>
      <p>In fondo al Simulatore scegli una data e il motivo: l'app calcola preavviso, ferie non godute, ratei di 13ª e TFR, senza modificare nessun dato.</p>`,
  },
  {
    id: 'variazioni',
    titolo: 'Cambiare paga, orario o livello',
    sezioni: ['impostazioni'],
    html: `
      ${passi(
        `Apri ${via('Impostazioni', 'Variazioni')} e compila <strong>Nuova variazione</strong>: data di decorrenza (dal 1° del mese), nuova paga, orario o livello.`,
        `Premi ${b('Aggiungi variazione')}: i cedolini dal mese indicato useranno le nuove condizioni; quelli prima restano invariati.`,
        `Comunica la variazione all'INPS <strong>entro 5 giorni</strong>: la scadenza compare da sola e in ${via('Documenti', 'Pratiche INPS guidate')} trovi i dati.`,
        `Stampa la ${b('Comunicazione di variazione')} in Lettere pronte e fatela firmare.`,
      )}
      ${evita('Da evitare', 'Cambiare la paga direttamente nei dati del contratto: si perderebbe lo storico e i mesi passati verrebbero ricalcolati.')}`,
  },
  {
    id: 'accessi',
    titolo: 'Accessi: lavoratrice, familiari, gestore',
    sezioni: ['impostazioni'],
    html: `
      <p>Ogni persona entra con la sua email e vede solo ciò che il suo ruolo consente.</p>
      ${punti(
        `<strong>Lavoratrice</strong>: vede i suoi cedolini confermati e firma la ricevuta, segna le ore (con gli orari timbrati), chiede ferie e permessi, vede i documenti condivisi. L'app è in italiano, rumeno, ucraino, russo e inglese.`,
        `<strong>Familiare</strong>: vede Riepilogo, Report, Presenze, Cose da fare e Scadenze senza modificare nulla e senza i dati personali (codici fiscali, indirizzi, IBAN). Può ricevere le notifiche.`,
        `<strong>Gestore</strong>: un familiare o un consulente che inserisce presenze e conferma cedolini al posto tuo; non gestisce gli accessi.`,
        `<strong>Sola lettura</strong>: vede tutto; è il ruolo dell'utente automatico dei promemoria. Non darlo ai familiari.`,
      )}
      <h3>Creare un utente</h3>
      ${passi(
        `Apri ${via('Impostazioni', 'Accessi')} e, in ${b('Nuovo utente')}, scrivi l'email e, se vuoi, il nome (es. «Muoara»).`,
        `Scegli il ruolo. La password temporanea è già pronta: ${b('Genera')} ne crea un'altra.`,
        `Premi ${b('Crea utente')} e conferma. Compaiono email e password: ${b('Copia')} le copia insieme all'indirizzo dell'app, da mandare alla persona.`,
      )}
      ${nota('La password si vede una volta sola. Al primo accesso l\'app chiede alla persona di sceglierne una sua (finché non lo fa, accanto al nome vedi «Password temporanea»). Se la perde, usa ' + b('Nuova password') + '.')}
      <h3>Gestire chi ha già accesso</h3>
      ${punti(
        `<strong>Ruolo</strong>: cambialo dal menu accanto alla persona; vale dal suo prossimo accesso.`,
        `<strong>Nuova password</strong>: la vecchia smette di funzionare e l'app ti mostra quella nuova.`,
        `<strong>Disattiva</strong>: la persona non entra più, ma resta tutto; ${b('Riattiva')} le ridà l'accesso com'era. Usalo per esempio durante una sostituzione.`,
        `<strong>Elimina</strong>: toglie l'utente per sempre; per sicurezza ti chiede di scrivere la sua email. Cedolini, orari e firme restano.`,
        `Accanto a ogni persona vedi lo stato (Attivo, Mai entrato, Disattivato) e l'ultimo accesso. Ogni operazione va nel ${b('Registro')}.`,
      )}
      ${evita('Da evitare', 'Eliminare la lavoratrice a fine rapporto se potrebbe servirle rivedere cedolini o firme: meglio ' + b('Disattiva') + '.')}
      ${nota('La prima volta va attivata su Supabase: script ' + '<code>10_utenti.sql</code>' + ' e funzione «gestisci-utenti» (passi in fondo alla pagina Accessi).')}`,
  },
  {
    id: 'sicurezza',
    titolo: 'Backup, sicurezza e registro',
    sezioni: ['impostazioni'],
    html: `
      ${punti(
        `<strong>Backup automatico</strong>: ogni domenica arriva per email un file .badante cifrato con la tua password di backup. Conservalo.`,
        `<strong>Backup a mano</strong>: ${via('Impostazioni', 'Backup')} → ${b('Backup completo')}; ${b('Cedolini per Excel')} scarica un CSV.`,
        `<strong>Ripristino</strong>: nella stessa pagina scegli il file; vedi un'anteprima e decidi se sostituire il rapporto o crearne uno nuovo.`,
        `<strong>Password</strong>: la cambi in ${via('Impostazioni', 'Sicurezza')} (sul telefono anche da ${b('Altro')} → ${b('Cambia password')}); ti chiede prima quella attuale.`,
        `<strong>Sicurezza</strong>: in ${via('Impostazioni', 'Sicurezza')} puoi attivare lo sblocco con Face ID o impronta su questo dispositivo, scegliere se restare collegato e ingrandire il testo.`,
        `<strong>Registro</strong>: chi ha modificato cosa e quando, più gli errori dell'app, conservati 90 giorni.`,
      )}
      ${evita('Da evitare', 'Perdere la password del backup: senza, il file non si può aprire.')}`,
  },
  {
    id: 'anno',
    titolo: 'Ogni inizio anno',
    sezioni: ['impostazioni', 'documenti'],
    html: `
      ${passi(
        `<strong>Gennaio–febbraio</strong>: escono i nuovi minimi del CCNL e i contributi INPS. Inseriscili in ${via('Impostazioni', 'Tabelle')} → ${b('+ Nuovo anno')} e premi ${b('Salva tabelle')}. L'app controlla che la paga non sia sotto il nuovo minimo. Finché mancano, i calcoli usano i valori dell'anno prima e lo segnalano.`,
        `<strong>Entro il 10 gennaio</strong>: contributi del 4° trimestre.`,
        `<strong>Entro febbraio</strong>: consegna alla lavoratrice la <strong>dichiarazione dei compensi</strong> dell'anno prima (${via('Documenti', 'Ogni anno')}).`,
        `<strong>Per il 730</strong>: dai al CAF o al commercialista il <strong>Pacchetto per commercialista o CAF</strong>.`,
        `<strong>Se usi la Prestazione universale o l'ISEE</strong>: rinnova l'ISEE a gennaio.`,
      )}`,
  },
  {
    id: 'fine',
    titolo: 'Fine del rapporto',
    sezioni: ['simulatore', 'documenti'],
    html: `
      ${passi(
        `Calcola le spettanze nel ${b('Simulatore')} → <strong>Conteggi di fine rapporto</strong>.`,
        `Prepara la lettera giusta in ${via('Documenti', 'Lettere pronte')} (licenziamento con preavviso o presa d'atto delle dimissioni).`,
        `Inserisci la <strong>data di cessazione</strong> in ${via('Impostazioni', 'Rapporto', 'INPS e fine rapporto')}: i calcoli si fermano lì.`,
        `Comunica la cessazione all'INPS <strong>entro 5 giorni</strong>.`,
        `Paga ultimo stipendio, ferie non godute, ratei di 13ª, TFR ed eventuale preavviso; consegna la dichiarazione dei compensi.`,
      )}
      <p>Il percorso guidato «Fine rapporto» in ${b('Cose da fare')} ti accompagna passo passo.</p>
      ${nota('Preavviso: con almeno 25 ore settimanali 15 giorni (30 oltre 5 anni); sotto le 25 ore 8 giorni (15 oltre 2 anni); per le dimissioni la metà. Durante la prova non serve.')}`,
  },
  {
    id: 'domande',
    titolo: 'Domande frequenti',
    sezioni: ['altro'],
    html: `
      <h3>La data di assunzione è cambiata</h3>
      <p>Cambiala in ${via('Impostazioni', 'Rapporto')}: percorso, scadenze e promemoria si spostano da soli. Gli eventi già messi su Google Calendar vanno spostati a mano.</p>
      <h3>Ho confermato un cedolino sbagliato</h3>
      <p>Apri il mese e premi ${b('Riapri per modifiche')}, correggi e conferma di nuovo. Se era già pagato, la differenza va saldata con lo stipendio successivo.</p>
      <h3>Il telefono non riceve le notifiche</h3>
      <p>Su iPhone l'app deve essere aggiunta alla schermata Home e aperta da lì. Poi ${via('Impostazioni', 'Promemoria')} → ${b('Attiva le notifiche')}.</p>
      <h3>L'app dice «Tabelle non ancora inserite»</h3>
      <p>All'inizio dell'anno i nuovi minimi non sono ancora usciti: i calcoli usano quelli dell'anno prima. Vedi il capitolo «Ogni inizio anno».</p>
      <h3>Posso usarla senza rete?</h3>
      <p>Sì, le pagine si aprono anche offline con gli ultimi dati scaricati; per salvare modifiche serve la connessione.</p>`,
  },
];
