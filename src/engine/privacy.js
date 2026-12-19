// Informativa privacy e dichiarazione di presa visione della lavoratrice (1.20).
// Testo in 5 lingue: quello italiano è il testo valido, gli altri sono la traduzione.
// Se il contenuto cambia va cambiata anche VERSIONE_PRIVACY: l'app chiede di nuovo la firma
// e le dichiarazioni già firmate restano salvate con il testo di allora.
// La firma attesta la presa visione, non un consenso: nel lavoro la base giuridica è il contratto e la legge.

export const VERSIONE_PRIVACY = '2026-12';
export const LINGUE_PRIVACY = ['it', 'ro', 'uk', 'ru', 'en'];

const TESTI = {
  it: {
    titolo: 'Informativa sul trattamento dei dati personali',
    meta: 'Art. 13 del Regolamento (UE) 2016/679 (GDPR)',
    titolare: 'Titolare del trattamento', interessata: 'Interessata',
    punti: [
      ['Finalità', 'I dati servono a gestire il rapporto di lavoro domestico: presenze e orari, retribuzione e prospetti paga, ferie, permessi e malattia, adempimenti verso INPS e Cas.Sa.Colf, certificazioni dei compensi.'],
      ['Base giuridica', 'Esecuzione del contratto di lavoro e obblighi di legge (art. 6, par. 1, lett. b e c del GDPR). I dati sulla salute, come i certificati di malattia, sono trattati per gli obblighi in materia di diritto del lavoro (art. 9, par. 2, lett. b). Per questi trattamenti non serve il consenso.'],
      ['Dati trattati', 'Dati anagrafici e di contatto, codice fiscale, documento di identità e, se previsto, di soggiorno, coordinate di pagamento, retribuzioni, assenze e certificati di malattia, orari di inizio e fine del lavoro, email di accesso all\'app e firme apposte nell\'app. L\'app non rileva la posizione.'],
      ['Modalità', 'Su carta e con l\'app «Badante di Maria», protetta da credenziali personali. I dati sono conservati su server nell\'Unione Europea; ogni settimana ne viene fatta una copia di sicurezza cifrata. Non ci sono decisioni automatizzate né profilazione.'],
      ['Chi può vedere i dati', 'Il datore di lavoro e le persone a cui dà accesso all\'app: chi lo aiuta nella gestione e i familiari, che vedono presenze e importi ma non codice fiscale, indirizzo, IBAN e documenti. Inoltre INPS, INAIL, Cas.Sa.Colf, consulenti del lavoro, CAF o patronati incaricati e le autorità, quando la legge lo richiede. I dati non sono diffusi.'],
      ['Fornitori dei servizi informatici', 'L\'app usa fornitori di archiviazione, email e notifiche (Supabase, GitHub, Google, Apple). Alcuni hanno sede fuori dall\'Unione Europea: un eventuale trasferimento avviene con le garanzie previste dagli artt. 44 e seguenti del GDPR.'],
      ['Conservazione', 'Per la durata del rapporto e per i 10 anni successivi alla sua fine, salvo termini diversi previsti dalla legge.'],
      ['Conferimento', 'I dati richiesti dalla legge e dal contratto sono necessari: senza non è possibile instaurare e gestire il rapporto. L\'uso dell\'app da parte della lavoratrice è facoltativo.'],
      ['Diritti', 'L\'interessata può chiedere al titolare accesso, rettifica, cancellazione nei limiti di legge, limitazione e portabilità dei dati, opporsi al trattamento nei casi previsti e presentare reclamo al Garante per la protezione dei dati personali (www.garanteprivacy.it).'],
    ],
    dichTitolo: 'Dichiarazione della lavoratrice',
    dichIntro: 'La sottoscritta {nome} dichiara:',
    dich: [
      'di aver ricevuto e letto questa informativa, anche nella traduzione nella propria lingua quando disponibile;',
      'di aver capito quali dati sono trattati, perché, per quanto tempo e chi può vederli;',
      'di poterne avere una copia in qualsiasi momento;',
      'che comunicherà al datore di lavoro le variazioni dei propri dati.',
    ],
    dichNota: 'La firma attesta la presa visione: non è un consenso e non comporta la rinuncia ad alcun diritto.',
  },
  ro: {
    titolo: 'Informare privind prelucrarea datelor personale',
    meta: 'Art. 13 din Regulamentul (UE) 2016/679 (GDPR)',
    titolare: 'Operatorul de date (angajatorul)', interessata: 'Persoana vizată',
    punti: [
      ['Scopuri', 'Datele servesc la gestionarea raportului de muncă la domiciliu: prezență și ore de lucru, salariu și fluturași, concedii, învoiri și boală, obligații față de INPS și Cas.Sa.Colf, adeverințe de venit.'],
      ['Temei juridic', 'Executarea contractului de muncă și obligații legale (art. 6 alin. 1 lit. b și c din GDPR). Datele despre sănătate, precum certificatele medicale, sunt prelucrate pentru obligațiile din dreptul muncii (art. 9 alin. 2 lit. b). Pentru aceste prelucrări nu este nevoie de consimțământ.'],
      ['Datele prelucrate', 'Date de identificare și de contact, cod fiscal, act de identitate și, dacă este cazul, permis de ședere, date de plată, salarii, absențe și certificate medicale, orele de început și de sfârșit ale lucrului, emailul de acces în aplicație și semnăturile făcute în aplicație. Aplicația nu înregistrează locația.'],
      ['Modalități', 'Pe hârtie și cu aplicația «Badante di Maria», protejată cu date de acces personale. Datele sunt păstrate pe servere din Uniunea Europeană; în fiecare săptămână se face o copie de siguranță criptată. Nu există decizii automate și nici creare de profiluri.'],
      ['Cine poate vedea datele', 'Angajatorul și persoanele cărora le dă acces în aplicație: cine îl ajută la gestionare și membrii familiei, care văd prezența și sumele, dar nu codul fiscal, adresa, IBAN-ul și documentele. De asemenea INPS, INAIL, Cas.Sa.Colf, consultanți de muncă, CAF sau patronate împuternicite și autoritățile, când legea o cere. Datele nu sunt făcute publice.'],
      ['Furnizorii de servicii informatice', 'Aplicația folosește furnizori pentru stocare, email și notificări (Supabase, GitHub, Google, Apple). Unii au sediul în afara Uniunii Europene: un eventual transfer se face cu garanțiile prevăzute la art. 44 și următoarele din GDPR.'],
      ['Păstrarea datelor', 'Pe durata raportului de muncă și 10 ani după încheierea lui, dacă legea nu prevede alte termene.'],
      ['Furnizarea datelor', 'Datele cerute de lege și de contract sunt necesare: fără ele raportul de muncă nu poate începe și nu poate fi gestionat. Folosirea aplicației de către lucrătoare este opțională.'],
      ['Drepturi', 'Persoana vizată poate cere angajatorului accesul la date, rectificarea, ștergerea în limitele legii, restricționarea și portabilitatea, se poate opune prelucrării în cazurile prevăzute și poate depune plângere la autoritatea italiană Garante per la protezione dei dati personali (www.garanteprivacy.it).'],
    ],
    dichTitolo: 'Declarația lucrătoarei',
    dichIntro: 'Subsemnata {nome} declar:',
    dich: [
      'că am primit și am citit această informare, inclusiv traducerea în limba mea când este disponibilă;',
      'că am înțeles ce date sunt prelucrate, de ce, cât timp și cine le poate vedea;',
      'că pot avea oricând o copie;',
      'că voi comunica angajatorului modificările datelor mele.',
    ],
    dichNota: 'Semnătura confirmă că am luat cunoștință: nu este un consimțământ și nu înseamnă renunțarea la vreun drept.',
  },
  uk: {
    titolo: 'Повідомлення про обробку персональних даних',
    meta: 'Ст. 13 Регламенту (ЄС) 2016/679 (GDPR)',
    titolare: 'Контролер даних (роботодавець)', interessata: 'Суб\'єкт даних',
    punti: [
      ['Мета', 'Дані потрібні для ведення трудових відносин у домашньому господарстві: облік робочого часу, зарплата й розрахункові листи, відпустки, відгули та лікарняні, обов\'язки перед INPS і Cas.Sa.Colf, довідки про виплати.'],
      ['Правова підстава', 'Виконання трудового договору та вимог закону (ст. 6, п. 1, літ. b і c GDPR). Дані про здоров\'я, як-от лікарняні, обробляються для виконання обов\'язків у сфері трудового права (ст. 9, п. 2, літ. b). Згода на таку обробку не потрібна.'],
      ['Які дані', 'Особисті й контактні дані, податковий код, посвідчення особи та, якщо потрібно, дозвіл на проживання, платіжні реквізити, виплати, відсутності й лікарняні, час початку й кінця роботи, email для входу в застосунок і підписи, зроблені в застосунку. Застосунок не визначає місцезнаходження.'],
      ['Як обробляються', 'На папері та в застосунку «Badante di Maria», захищеному особистими даними для входу. Дані зберігаються на серверах у Європейському Союзі; щотижня робиться зашифрована резервна копія. Автоматизованих рішень і профілювання немає.'],
      ['Хто може бачити дані', 'Роботодавець і люди, яким він дає доступ до застосунку: ті, хто допомагає йому з веденням справ, і родичі, які бачать робочий час і суми, але не податковий код, адресу, IBAN і документи. Також INPS, INAIL, Cas.Sa.Colf, уповноважені консультанти з праці, CAF чи патронати та органи влади, коли цього вимагає закон. Дані не оприлюднюються.'],
      ['Постачальники ІТ-послуг', 'Застосунок користується послугами зберігання даних, пошти та сповіщень (Supabase, GitHub, Google, Apple). Деякі компанії розташовані за межами Європейського Союзу: можлива передача даних відбувається з гарантіями, передбаченими ст. 44 і наступними GDPR.'],
      ['Строк зберігання', 'Протягом трудових відносин і 10 років після їх завершення, якщо закон не встановлює інших строків.'],
      ['Надання даних', 'Дані, яких вимагають закон і договір, необхідні: без них неможливо почати й вести трудові відносини. Користуватися застосунком працівниця не зобов\'язана.'],
      ['Права', 'Суб\'єкт даних може вимагати від роботодавця доступу до даних, виправлення, видалення в межах закону, обмеження обробки та перенесення даних, заперечувати проти обробки у передбачених випадках і подати скаргу до італійського органу Garante per la protezione dei dati personali (www.garanteprivacy.it).'],
    ],
    dichTitolo: 'Заява працівниці',
    dichIntro: 'Я, {nome}, заявляю, що:',
    dich: [
      'отримала й прочитала це повідомлення, зокрема переклад моєю мовою, якщо він є;',
      'зрозуміла, які дані обробляються, навіщо, як довго і хто може їх бачити;',
      'можу будь-коли отримати копію;',
      'повідомлятиму роботодавця про зміни моїх даних.',
    ],
    dichNota: 'Підпис підтверджує ознайомлення: це не згода і не відмова від будь-яких прав.',
  },
  ru: {
    titolo: 'Уведомление об обработке персональных данных',
    meta: 'Ст. 13 Регламента (ЕС) 2016/679 (GDPR)',
    titolare: 'Контролёр данных (работодатель)', interessata: 'Субъект данных',
    punti: [
      ['Цели', 'Данные нужны для ведения трудовых отношений в домашнем хозяйстве: учёт рабочего времени, зарплата и расчётные листы, отпуска, отгулы и больничные, обязательства перед INPS и Cas.Sa.Colf, справки о выплатах.'],
      ['Правовое основание', 'Исполнение трудового договора и требований закона (ст. 6, п. 1, лит. b и c GDPR). Данные о здоровье, например больничные, обрабатываются для выполнения обязанностей в области трудового права (ст. 9, п. 2, лит. b). Согласие на такую обработку не требуется.'],
      ['Какие данные', 'Личные и контактные данные, налоговый код, удостоверение личности и, если нужно, вид на жительство, платёжные реквизиты, выплаты, отсутствия и больничные, время начала и конца работы, email для входа в приложение и подписи, сделанные в приложении. Приложение не определяет местоположение.'],
      ['Как обрабатываются', 'На бумаге и в приложении «Badante di Maria», защищённом личными данными для входа. Данные хранятся на серверах в Европейском Союзе; каждую неделю создаётся зашифрованная резервная копия. Автоматизированных решений и профилирования нет.'],
      ['Кто может видеть данные', 'Работодатель и люди, которым он даёт доступ к приложению: те, кто помогает ему вести дела, и родственники, которые видят рабочее время и суммы, но не налоговый код, адрес, IBAN и документы. Также INPS, INAIL, Cas.Sa.Colf, уполномоченные консультанты по труду, CAF или патронаты и органы власти, когда этого требует закон. Данные не публикуются.'],
      ['Поставщики ИТ-услуг', 'Приложение пользуется услугами хранения данных, почты и уведомлений (Supabase, GitHub, Google, Apple). Некоторые компании находятся за пределами Европейского Союза: возможная передача данных происходит с гарантиями, предусмотренными ст. 44 и следующими GDPR.'],
      ['Срок хранения', 'В течение трудовых отношений и 10 лет после их окончания, если закон не устанавливает других сроков.'],
      ['Предоставление данных', 'Данные, которых требуют закон и договор, необходимы: без них невозможно начать и вести трудовые отношения. Пользоваться приложением работница не обязана.'],
      ['Права', 'Субъект данных может потребовать от работодателя доступа к данным, исправления, удаления в пределах закона, ограничения обработки и переноса данных, возражать против обработки в предусмотренных случаях и подать жалобу в итальянский орган Garante per la protezione dei dati personali (www.garanteprivacy.it).'],
    ],
    dichTitolo: 'Заявление работницы',
    dichIntro: 'Я, {nome}, заявляю, что:',
    dich: [
      'получила и прочитала это уведомление, в том числе перевод на мой язык, если он есть;',
      'поняла, какие данные обрабатываются, зачем, как долго и кто может их видеть;',
      'могу в любое время получить копию;',
      'буду сообщать работодателю об изменениях моих данных.',
    ],
    dichNota: 'Подпись подтверждает ознакомление: это не согласие и не отказ от каких-либо прав.',
  },
  en: {
    titolo: 'Personal data processing notice',
    meta: 'Art. 13 of Regulation (EU) 2016/679 (GDPR)',
    titolare: 'Data controller (the employer)', interessata: 'Data subject',
    punti: [
      ['Purposes', 'The data is used to manage the domestic work relationship: attendance and working times, pay and payslips, holidays, leave and sickness, obligations towards INPS and Cas.Sa.Colf, and pay certificates.'],
      ['Legal basis', 'Performance of the employment contract and legal obligations (Art. 6(1)(b) and (c) GDPR). Health data, such as sick notes, is processed to meet employment law obligations (Art. 9(2)(b)). Consent is not needed for this processing.'],
      ['Data processed', 'Personal and contact details, tax code, identity document and, where required, residence permit, payment details, pay, absences and sick notes, start and finish times of work, the email used to access the app and signatures made in the app. The app does not track location.'],
      ['How it is processed', 'On paper and with the «Badante di Maria» app, protected by personal login details. Data is stored on servers in the European Union; an encrypted backup copy is made every week. There are no automated decisions and no profiling.'],
      ['Who can see the data', 'The employer and the people given access to the app: those who help with management, and family members, who see attendance and amounts but not the tax code, address, IBAN or documents. Also INPS, INAIL, Cas.Sa.Colf, appointed employment consultants, CAF or patronato offices, and the authorities when the law requires it. The data is not made public.'],
      ['IT service providers', 'The app uses providers for storage, email and notifications (Supabase, GitHub, Google, Apple). Some are based outside the European Union: any transfer takes place with the safeguards set out in Art. 44 and following of the GDPR.'],
      ['Retention', 'For the duration of the employment and for 10 years after it ends, unless the law sets other periods.'],
      ['Providing the data', 'The data required by law and by the contract is necessary: without it the employment cannot start or be managed. Use of the app by the worker is optional.'],
      ['Rights', 'The data subject can ask the employer for access, correction, erasure within the limits of the law, restriction and portability, can object to processing where provided for, and can lodge a complaint with the Italian authority, Garante per la protezione dei dati personali (www.garanteprivacy.it).'],
    ],
    dichTitolo: 'Worker\'s declaration',
    dichIntro: 'I, {nome}, declare that:',
    dich: [
      'I have received and read this notice, including the translation into my language where available;',
      'I have understood which data is processed, why, for how long and who can see it;',
      'I can have a copy at any time;',
      'I will tell my employer about any changes to my data.',
    ],
    dichNota: 'The signature confirms that I have read the notice: it is not consent and does not waive any right.',
  },
};

const indirizzo = (p = {}) => {
  const localita = [p.cap, p.citta].filter(Boolean).join(' ') + (p.provincia ? ` (${p.provincia})` : '');
  return [p.indirizzo, localita.trim()].filter(Boolean).join(', ');
};

/** Testo completo in una lingua, compilato con i dati del rapporto. */
export function testoPrivacy(d, lingua = 'it') {
  const x = TESTI[lingua] || TESTI.it;
  const { dichIntro, ...resto } = x;
  const cf = d.datore?.cf ? `C.F. ${d.datore.cf}` : '';
  return {
    ...resto,
    titolareDati: [d.datore?.nome, cf, indirizzo(d.datore)].filter(Boolean).join(', '),
    interessataDati: [d.lavoratrice?.nome, d.lavoratrice?.cf ? `C.F. ${d.lavoratrice.cf}` : ''].filter(Boolean).join(', '),
    dichIntro: dichIntro.replace('{nome}', () => d.lavoratrice?.nome || '______________________'),
  };
}

/** Quello che si salva con la firma: il testo italiano e la traduzione letta da chi firma. */
export function documentoPrivacy(d, lingua = 'it') {
  const l = LINGUE_PRIVACY.includes(lingua) ? lingua : 'it';
  return { lingua: l, it: testoPrivacy(d, 'it'), trad: l === 'it' ? null : testoPrivacy(d, l) };
}

/** Riga delle firme per il testo attuale (null se non c'è ancora). */
export const privacyAttuale = (righe) => (righe || []).find((r) => r.versione === VERSIONE_PRIVACY) || null;
export const privacyFirmata = (righe) => !!privacyAttuale(righe)?.lavoratrice_at;
