// Spiegazioni brevi dei "?" accanto ai riquadri (1.15).
// Ogni voce: t = testo di 1–2 frasi, cap = capitolo della Guida da aprire con "Leggi nella guida".
// Titolare, gestore e familiare leggono i testi in italiano; la lavoratrice nelle sue 5 lingue.
// Quando cambia una funzione va aggiornato anche il fumetto (oltre al capitolo della guida).

export const FUMETTI_GESTIONE = {
  // Riepilogo
  homeAnnoCifre: { cap: 'riepilogo', t: 'Stima del costo dell\'anno prima dell\'assunzione, calcolata con paga, orario e tabelle in vigore.' },
  homeMese: { cap: 'riepilogo', t: 'Il mese in corso: netto da dare alla lavoratrice, quanto costa a te (con contributi, 13ª e TFR) e ore lavorate finora.' },
  homeContatori: { cap: 'ferie', t: 'Ferie, TFR, tredicesima, malattia e permessi maturati fino all\'ultimo cedolino. Si aggiornano da soli a ogni mese.' },
  homeScadenze: { cap: 'scadenze', t: 'Le prossime cose da pagare o comunicare. In rosso quelle già scadute.' },
  homeAnno: { cap: 'report', t: 'Totali dell\'anno: costo per te, netto pagato, contributi INPS e ore. Il dettaglio è in Report.' },
  // Cose da fare
  cfPercorsoMese: { cap: 'cosefare', t: 'I passi di ogni mese, in ordine: presenze → conferma del cedolino → bonifico → ricevuta firmata. Si spuntano da soli quando li fai nell\'app.' },
  cfProssime: { cap: 'scadenze', t: 'Scadenze vicine: in ambra entro 10 giorni, in rosso se scadute.' },
  cfAvvia: { cap: 'cosefare', t: 'Percorsi guidati per ferie, malattia e fine rapporto: ti dicono cosa fare e in che ordine.' },
  cfInizio: { cap: 'assunzione', t: 'Le cose da preparare prima del primo giorno di lavoro, compresa la comunicazione all\'INPS entro il giorno prima.' },
  // Presenze e cedolino
  presCalendario: { cap: 'presenze', t: 'Tocca un giorno per segnare ferie, malattia, permessi, assenze o ore extra. I giorni senza segni valgono come da orario.' },
  presCedolino: { cap: 'presenze', t: 'Calcolato in tempo reale dalle presenze. Quando è giusto premi «Conferma cedolino»: da quel momento resta fisso e la lavoratrice lo vede.' },
  presAnteprima: { cap: 'assunzione', t: 'Prima dell\'assunzione vedi come sarà il primo mese. È solo un\'anteprima: non salva nulla.' },
  presStimato: { cap: 'presenze', t: 'Cedolino stimato del primo mese, con le regole e le tabelle di oggi.' },
  bonifico: { cap: 'pagamento', t: 'Dati pronti per il bonifico dello stipendio. Inquadra il codice QR con l\'app della banca per non riscrivere IBAN e importo.' },
  // Orari di lavoro
  orariRiepilogo: { cap: 'orari', t: 'Ore registrate con Inizio/Fine prestazione. Con gli orari timbrati la lavoratrice corregge fino al 2° giorno lavorativo del mese dopo e a mese finito firma; tu correggi sempre.' },
  orariGiorni: { cap: 'orari', t: 'Tocca un orario per correggerlo. ✎ = corretto a mano (nel PDF resta anche l\'orario originale), ⦸ = timbrato senza rete.' },
  // Ferie
  feriePeriodi: { cap: 'ferie', t: 'Le ferie dell\'anno con il saldo previsto. Da qui puoi anche preparare il rapporto di una sostituta.' },
  richieste: { cap: 'ferie', t: 'Le richieste arrivano dal telefono della lavoratrice. Se approvi, le presenze del mese si aggiornano da sole.' },
  // Scadenze
  scadRecuperare: { cap: 'scadenze', t: 'Scadenze passate non ancora segnate come fatte: completale o segnale fatte.' },
  scadProssime: { cap: 'scadenze', t: 'Le scadenze in arrivo, mese per mese, con il totale da pagare. Ambra: entro 10 giorni. Con «+ Google Calendar» le metti nel tuo calendario.' },
  ricevuta: { cap: 'contributi', t: 'Carica il PDF o una foto della ricevuta pagoPA: l\'app legge importo e data sul dispositivo, senza mandarla a nessuno.' },
  estratto: { cap: 'pagamento', t: 'Carica il CSV o il PDF della banca: l\'app trova stipendi e contributi pagati e te li fa segnare come pagati.' },
  // Documenti
  docPratiche: { cap: 'documenti', t: 'Le pratiche INPS (assunzione, variazioni, contributi, cessazione) con i dati già pronti da copiare sul sito.' },
  docContratto: { cap: 'documenti', t: 'Lettera di assunzione e informativa privacy con i dati del rapporto. L\'informativa si firma anche col dito e resta salvata qui.' },
  docLettere: { cap: 'documenti', t: 'Lettere pronte da stampare e firmare: variazioni, ferie, anticipo TFR, licenziamento, dimissioni.' },
  docAnno: { cap: 'anno', t: 'Documenti annuali: dichiarazione dei compensi per la lavoratrice e pacchetto per il commercialista o il CAF.' },
  docArchivio: { cap: 'documenti', t: 'I file del rapporto (ricevute, certificati). Quelli condivisi li vede anche la lavoratrice.' },
  // Report
  repMese: { cap: 'report', t: 'Quanto costa ogni mese, diviso in retribuzione, tredicesima, contributi e TFR.' },
  repSoldi: { cap: 'report', t: 'Come si divide il costo dell\'anno tra stipendio, contributi e accantonamenti.' },
  repMaturato: { cap: 'report', t: 'Quanto la lavoratrice ha maturato e riceverà più avanti: TFR, 13ª e ferie non godute.' },
  repAgevolazioni: { cap: 'report', t: 'Deduzione dei contributi e detrazione del 19% da usare nella dichiarazione dei redditi di chi paga la lavoratrice.' },
  repUscite: { cap: 'report', t: 'Quello che dovrai pagare nei prossimi 90 giorni: stipendi, contributi, tredicesima.' },
  repComposizione: { cap: 'report', t: 'Costo previsto per l\'anno, diviso per voce.' },
  // Simulatore
  simScenari: { cap: 'simulatore', t: 'Confronta il costo di più ipotesi (paga, ore, livello, convivenza). I numeri si cambiano direttamente nella tabella; costi annui e agevolazioni si aprono con il pulsante ＋.' },
  simFine: { cap: 'fine', t: 'Quanto costerebbe chiudere il rapporto a una certa data: preavviso, ferie non godute, 13ª e TFR.' },
  // Impostazioni → Rapporto
  rapDatore: { cap: 'assunzione', t: 'I tuoi dati come datore di lavoro, per lettere, cedolini e pratiche INPS. Qui carichi anche la tua firma per la lettera di assunzione e l\'informativa privacy: la vede solo il tuo account.' },
  rapLavoratrice: { cap: 'assunzione', t: 'Dati anagrafici e di residenza della lavoratrice, come sul documento d\'identità, e il suo cellulare.' },
  rapContratto: { cap: 'assunzione', t: 'Condizioni di partenza: livello, orario, paga, data di assunzione. I cambi successivi vanno in Variazioni. Sotto il livello, «ⓘ Cosa vuol dire ogni livello?» spiega gli 8 livelli del CCNL.' },
  rapCompilazione: { cap: 'presenze', t: '«Con orari timbrati»: la lavoratrice preme Inizio/Fine prestazione. «Da orario contrattuale»: non timbra, segni solo le eccezioni e confermi; lei firma solo la ricevuta.' },
  rapPagamento: { cap: 'pagamento', t: 'IBAN e intestatario per il bonifico dello stipendio.' },
  rapBudget: { cap: 'report', t: 'Budget annuo e agevolazioni fiscali (detrazione 19%, Prestazione universale): usati dal Report.' },
  rapAssistita: { cap: 'scadenze', t: 'Scadenze dei documenti della persona assistita: compaiono in Scadenze 60 giorni prima.' },
  rapInps: { cap: 'contributi', t: 'Codice del rapporto INPS e dati per la fine del rapporto.' },
  rapSintesi: { cap: 'assunzione', t: 'Riassunto del costo con le tabelle dell\'anno: controlla che paga e ore siano quelle giuste.' },
  // Impostazioni → altre schede
  varOggi: { cap: 'variazioni', t: 'Le condizioni valide oggi, tenendo conto di tutte le variazioni.' },
  varElenco: { cap: 'variazioni', t: 'Cambi di paga, orario o livello, ognuno dal 1° del mese. Vanno comunicati all\'INPS entro 5 giorni.' },
  varNuova: { cap: 'variazioni', t: 'Scegli da quale mese vale il cambio: i cedolini già confermati non cambiano.' },
  tabLivelli: { cap: 'anno', t: 'Descrizione degli 8 livelli del CCNL: mansioni, profili e minimi dell\'anno scelto. Il livello dipende dalle mansioni che la lavoratrice svolge davvero.' },
  tabelle: { cap: 'anno', t: 'Minimi del CCNL e contributi INPS dell\'anno. A gennaio-febbraio aggiungi il nuovo anno con «+ Nuovo anno».' },
  accChi: { cap: 'accessi', t: 'Le persone che entrano nell\'app, il loro ruolo e l\'ultimo accesso. Da qui cambi ruolo, dai una nuova password, disattivi o elimini.' },
  accAggiungi: { cap: 'accessi', t: 'Email, nome, ruolo e password temporanea: l\'utente si crea da qui. Il familiare vede costi e importi ma non dati personali né documenti.' },
  bkScarica: { cap: 'sicurezza', t: 'Salva una copia completa dei dati. Oltre a questa, ogni domenica arriva per email un backup cifrato.' },
  bkRipristina: { cap: 'sicurezza', t: 'Recupera i dati da un file di backup. Per i file .badante serve la password del backup.' },
  promEmail: { cap: 'scadenze', t: 'Promemoria per email ogni mattina, qualche giorno prima di ogni scadenza.' },
  promNotifiche: { cap: 'scadenze', t: 'Notifiche su questo telefono. Vanno attivate dall\'app installata sulla schermata Home.' },
  sicLeggibilita: { cap: 'sicurezza', t: 'Testo più grande e contrasto alto, solo su questo dispositivo.' },
  sicPassword: { cap: 'sicurezza', t: 'Cambia la tua password: prima scrivi quella attuale. Vale su tutti i dispositivi.' },
  sicDispositivo: { cap: 'sicurezza', t: 'Rimani collegato senza riscrivere la password ogni volta.' },
  sicSblocco: { cap: 'sicurezza', t: 'Blocca l\'app con Face ID o impronta: si sblocca solo su questo dispositivo.' },
};

const LAV_IT = {
  privacy: 'Spiega quali dati tuoi usa il datore, perché e chi li vede. Leggila e firmala con il dito: è una presa visione, non rinunci a nulla.',
  daFare: 'Le cose che aspettano te: informativa sui tuoi dati, ricevute da firmare, orari del mese scorso da firmare, giorni senza orari.',
  saldi: 'Ore di ferie e permessi che ti restano e TFR messo da parte. Si aggiornano con ogni cedolino.',
  cedolini: 'Tocca «Vedi» per leggere il cedolino. Quando hai ricevuto lo stipendio premi «Confermo di aver ricevuto» e firma con il dito.',
  timbro: 'Premi quando cominci e quando finisci di lavorare: l\'ora si salva da sola. Senza internet si salva sul telefono e parte dopo.',
  riepilogo: 'Le ore del mese. Se hai dimenticato un pulsante tocca l\'orario per correggerlo. A fine mese firma il riepilogo.',
  nuovaRichiesta: 'Scegli Ferie o Permesso e le date. Il datore risponde qui nell\'app.',
  mieRichieste: 'Le tue richieste con la risposta. Finché è «In attesa» puoi ritirarla con «Ritira».',
  documenti: 'I documenti che il datore condivide con te. Tocca un nome per aprirlo.',
};
const LAV_RO = {
  privacy: 'Explică ce date ale tale folosește angajatorul, de ce și cine le vede. Citește și semnează cu degetul: confirmi doar că ai citit, nu renunți la nimic.',
  daFare: 'Lucrurile care te așteaptă: informarea despre datele tale, chitanțe de semnat, orele lunii trecute de semnat, zile fără orar.',
  saldi: 'Orele de concediu și de învoire care îți rămân și TFR-ul pus deoparte. Se actualizează cu fiecare fluturaș.',
  cedolini: 'Atinge «Vezi» ca să citești fluturașul. Când ai primit salariul, apasă «Confirm că am primit» și semnează cu degetul.',
  timbro: 'Apasă când începi și când termini lucrul: ora se salvează singură. Fără internet se salvează pe telefon și pleacă mai târziu.',
  riepilogo: 'Orele lunii. Dacă ai uitat un buton, atinge orarul ca să-l corectezi. La sfârșitul lunii semnează rezumatul.',
  nuovaRichiesta: 'Alege Concediu sau Învoire și datele. Angajatorul îți răspunde aici, în aplicație.',
  mieRichieste: 'Cererile tale cu răspunsul. Cât timp e «În așteptare» o poți retrage cu «Retrage».',
  documenti: 'Documentele pe care angajatorul le partajează cu tine. Atinge un nume ca să-l deschizi.',
};
const LAV_UK = {
  privacy: 'Пояснює, які ваші дані використовує роботодавець, навіщо й хто їх бачить. Прочитайте й підпишіть пальцем: це лише ознайомлення, ви ні від чого не відмовляєтеся.',
  daFare: 'Що чекає на вас: повідомлення про ваші дані, квитанції на підпис, час минулого місяця на підпис, дні без записів.',
  saldi: 'Години відпустки й відгулів, що залишилися, та накопичений TFR. Оновлюються з кожним розрахунковим листом.',
  cedolini: 'Торкніться «Переглянути», щоб прочитати розрахунковий лист. Коли отримаєте зарплату, натисніть «Підтверджую, що отримала» й підпишіть пальцем.',
  timbro: 'Натискайте, коли починаєте й коли закінчуєте роботу: час зберігається сам. Без інтернету він зберігається на телефоні й надсилається пізніше.',
  riepilogo: 'Години за місяць. Якщо забули натиснути кнопку, торкніться запису, щоб виправити. Наприкінці місяця підпишіть підсумок.',
  nuovaRichiesta: 'Виберіть відпустку чи відгул і дати. Роботодавець відповість тут, у застосунку.',
  mieRichieste: 'Ваші запити з відповіддю. Поки запит «Очікує», його можна відкликати кнопкою «Відкликати».',
  documenti: 'Документи, якими з вами поділився роботодавець. Торкніться назви, щоб відкрити.',
};
const LAV_RU = {
  privacy: 'Объясняет, какие ваши данные использует работодатель, зачем и кто их видит. Прочитайте и подпишите пальцем: это лишь ознакомление, вы ни от чего не отказываетесь.',
  daFare: 'Что ждёт вас: уведомление о ваших данных, квитанции на подпись, время прошлого месяца на подпись, дни без записей.',
  saldi: 'Оставшиеся часы отпуска и отгулов и накопленный TFR. Обновляются с каждым расчётным листом.',
  cedolini: 'Нажмите «Посмотреть», чтобы прочитать расчётный лист. Когда получите зарплату, нажмите «Подтверждаю получение» и распишитесь пальцем.',
  timbro: 'Нажимайте, когда начинаете и когда заканчиваете работу: время сохраняется само. Без интернета оно сохраняется на телефоне и отправляется позже.',
  riepilogo: 'Часы за месяц. Если забыли нажать кнопку, нажмите на запись, чтобы исправить. В конце месяца подпишите сводку.',
  nuovaRichiesta: 'Выберите отпуск или отгул и даты. Работодатель ответит здесь, в приложении.',
  mieRichieste: 'Ваши запросы с ответом. Пока запрос «Ожидает», его можно отозвать кнопкой «Отозвать».',
  documenti: 'Документы, которыми с вами поделился работодатель. Нажмите на название, чтобы открыть.',
};
const LAV_EN = {
  privacy: 'Explains which of your data the employer uses, why and who sees it. Read it and sign with your finger: it only confirms you read it, you give nothing up.',
  daFare: 'Things waiting for you: the notice about your data, receipts to sign, last month\'s times to sign, days without times.',
  saldi: 'Holiday and leave hours you have left and the TFR set aside. They update with every payslip.',
  cedolini: 'Tap «View» to read the payslip. When you have received your pay, press «I confirm I received» and sign with your finger.',
  timbro: 'Press when you start and when you finish work: the time is saved by itself. Without internet it is saved on the phone and sent later.',
  riepilogo: 'Your hours this month. If you forgot a button, tap the time to correct it. At the end of the month sign the summary.',
  nuovaRichiesta: 'Choose Holiday or Leave and the dates. Your employer answers here in the app.',
  mieRichieste: 'Your requests with the answer. While it is «Pending» you can withdraw it with «Withdraw».',
  documenti: 'Documents your employer shares with you. Tap a name to open it.',
};
// capitolo della guida della lavoratrice per ogni fumetto
const CAP_LAV = { daFare: 'lav-firma', saldi: 'lav-firma', cedolini: 'lav-firma', timbro: 'lav-ore', riepilogo: 'lav-ore', nuovaRichiesta: 'lav-ferie', mieRichieste: 'lav-ferie', documenti: 'lav-app', privacy: 'lav-app' };
const conCap = (testi) => Object.fromEntries(Object.entries(testi).map(([k, t]) => [k, { t, cap: CAP_LAV[k] }]));

export const FUMETTI_LAVORATRICE = { it: conCap(LAV_IT), ro: conCap(LAV_RO), uk: conCap(LAV_UK), ru: conCap(LAV_RU), en: conCap(LAV_EN) };

// «Da orario contrattuale»: in «Da fare» non ci sono voci sugli orari
const DA_FARE_CONTRATTO = {
  it: 'Le cose che aspettano te: informativa sui tuoi dati e ricevute da firmare.',
  ro: 'Lucrurile care te așteaptă: informarea despre datele tale și chitanțe de semnat.',
  uk: 'Що чекає на вас: повідомлення про ваші дані та квитанції на підпис.',
  ru: 'Что ждёт вас: уведомление о ваших данных и квитанции на подпись.',
  en: 'Things waiting for you: the notice about your data and receipts to sign.',
};

/** Il fumetto per una chiave, nel ruolo e nella lingua correnti. */
export function fumetto(chiave, ruolo, lingua = 'it', { timbri = true } = {}) {
  if (ruolo === 'lavoratrice' && !timbri && chiave === 'daFare') return { t: DA_FARE_CONTRATTO[lingua] || DA_FARE_CONTRATTO.it, cap: CAP_LAV.daFare };
  if (ruolo === 'lavoratrice') return (FUMETTI_LAVORATRICE[lingua] || FUMETTI_LAVORATRICE.it)[chiave] || FUMETTI_LAVORATRICE.it[chiave] || null;
  return FUMETTI_GESTIONE[chiave] || null;
}
