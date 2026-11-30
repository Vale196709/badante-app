// Guida breve per la lavoratrice, nelle 5 lingue della sua vista (it, ro, uk, ru, en).
// Il rumeno dà sempre del tu; i nomi dei pulsanti sono quelli dell'app in ogni lingua.
import { passi, punti, nota, b } from './aiuti.js';

const it = [
  { id: 'lav-app', titolo: 'L\'app in breve', sezioni: ['lavoratrice', 'info'], html: `
    <p>Con questa app ricevi i cedolini, segni le ore e chiedi ferie e permessi. In alto puoi scegliere la lingua e ingrandire il testo con ${b('A+')}.</p>
    ${punti(`${b('I miei cedolini')}: stipendi del mese, ferie e TFR.`, `${b('Le mie ore')}: le ore lavorate ogni giorno.`, `${b('Ferie e permessi')}: le tue richieste.`, `${b('Documenti')}: i documenti che il datore condivide con te.`)}` },
  { id: 'lav-ore', titolo: 'Segnare le ore', sezioni: ['lavOre'], html: `
    ${passi(`Apri ${b('Le mie ore')}.`, `Per ogni giorno scrivi le ore lavorate (sono già proposte quelle dell'orario).`, `Premi ${b('Invia le ore')}: il datore le approva e il cedolino si prepara da solo.`)}
    ${nota('Senza internet le ore restano salvate sul telefono e partono da sole quando torna la connessione.')}` },
  { id: 'lav-ferie', titolo: 'Chiedere ferie e permessi', sezioni: ['lavRichieste'], html: `
    ${passi(`Apri ${b('Ferie e permessi')} e tocca ${b('Nuova richiesta')}.`, `Scegli Ferie o Permesso, le date e, per un permesso breve, le ore.`, `Premi ${b('Invia richiesta')}: la risposta arriva nell'app.`)}
    <p>I permessi retribuiti servono per visite mediche e pratiche personali, anche per il permesso di soggiorno. Il saldo è in ${b('I miei cedolini')}.</p>` },
  { id: 'lav-firma', titolo: 'Cedolino e firma', sezioni: ['lavoratrice'], html: `
    ${passi(`A fine mese apri ${b('I miei cedolini')} e tocca ${b('Vedi')} per controllare il cedolino.`, `Quando hai ricevuto lo stipendio tocca ${b('Firma')}, firma con il dito e conferma.`)}
    ${nota('Il cedolino ufficiale è in italiano; accanto a ogni voce trovi la traduzione nella tua lingua.')}` },
];

const ro = [
  { id: 'lav-app', titolo: 'Aplicația pe scurt', sezioni: ['lavoratrice', 'info'], html: `
    <p>Cu această aplicație primești fluturașii, notezi orele și ceri concediu sau învoiri. Sus poți alege limba și poți mări textul cu ${b('A+')}.</p>
    ${punti(`${b('Fluturașii mei')}: salariile lunii, concediul și TFR.`, `${b('Orele mele')}: orele lucrate în fiecare zi.`, `${b('Concedii și învoiri')}: cererile tale.`, `${b('Documente')}: documentele pe care angajatorul le partajează cu tine.`)}` },
  { id: 'lav-ore', titolo: 'Notează orele', sezioni: ['lavOre'], html: `
    ${passi(`Deschide ${b('Orele mele')}.`, `Pentru fiecare zi scrie orele lucrate (cele din program sunt deja propuse).`, `Apasă ${b('Trimite orele')}: angajatorul le aprobă și fluturașul se pregătește singur.`)}
    ${nota('Fără internet, orele rămân salvate pe telefon și se trimit automat când revine conexiunea.')}` },
  { id: 'lav-ferie', titolo: 'Cere concediu sau învoire', sezioni: ['lavRichieste'], html: `
    ${passi(`Deschide ${b('Concedii și învoiri')} și atinge ${b('Cerere nouă')}.`, `Alege Concediu sau Învoire, datele și, pentru o învoire scurtă, orele.`, `Apasă ${b('Trimite cererea')}: răspunsul vine în aplicație.`)}
    <p>Învoirile plătite sunt pentru vizite medicale și acte personale, inclusiv pentru permisul de ședere. Câte ore îți rămân vezi în ${b('Fluturașii mei')}.</p>` },
  { id: 'lav-firma', titolo: 'Fluturașul și semnătura', sezioni: ['lavoratrice'], html: `
    ${passi(`La sfârșitul lunii deschide ${b('Fluturașii mei')} și atinge ${b('Vezi')} ca să verifici fluturașul.`, `După ce ai primit salariul atinge ${b('Semnează')}, semnează cu degetul și confirmă.`)}
    ${nota('Fluturașul oficial este în italiană; lângă fiecare rând găsești traducerea în limba ta.')}` },
];

const uk = [
  { id: 'lav-app', titolo: 'Коротко про застосунок', sezioni: ['lavoratrice', 'info'], html: `
    <p>У цьому застосунку ви отримуєте розрахункові листи, відмічаєте години й просите відпустку чи відгул. Угорі можна вибрати мову та збільшити текст кнопкою ${b('A+')}.</p>
    ${punti(`${b('Мої розрахункові листи')}: зарплата за місяць, відпустка і TFR.`, `${b('Мої години')}: відпрацьовані години щодня.`, `${b('Відпустки та відгули')}: ваші запити.`, `${b('Документи')}: документи, якими з вами поділився роботодавець.`)}` },
  { id: 'lav-ore', titolo: 'Як відмічати години', sezioni: ['lavOre'], html: `
    ${passi(`Відкрийте ${b('Мої години')}.`, `Для кожного дня впишіть відпрацьовані години (години за графіком уже запропоновано).`, `Натисніть ${b('Надіслати години')}: роботодавець їх затвердить, і розрахунковий лист підготується сам.`)}
    ${nota('Без інтернету години зберігаються в телефоні й надсилаються самі, щойно з\'явиться зв\'язок.')}` },
  { id: 'lav-ferie', titolo: 'Як попросити відпустку чи відгул', sezioni: ['lavRichieste'], html: `
    ${passi(`Відкрийте ${b('Відпустки та відгули')} і торкніться ${b('Новий запит')}.`, `Виберіть відпустку або відгул, дати та, для короткого відгулу, години.`, `Натисніть ${b('Надіслати запит')}: відповідь прийде в застосунку.`)}
    <p>Оплачувані відгули — для візитів до лікаря та особистих справ, зокрема для дозволу на проживання. Залишок видно в ${b('Мої розрахункові листи')}.</p>` },
  { id: 'lav-firma', titolo: 'Розрахунковий лист і підпис', sezioni: ['lavoratrice'], html: `
    ${passi(`Наприкінці місяця відкрийте ${b('Мої розрахункові листи')} і торкніться ${b('Переглянути')}, щоб перевірити лист.`, `Коли отримаєте зарплату, торкніться ${b('Підписати')}, підпишіть пальцем і підтвердьте.`)}
    ${nota('Офіційний розрахунковий лист — італійською; поруч із кожним рядком є переклад вашою мовою.')}` },
];

const ru = [
  { id: 'lav-app', titolo: 'Коротко о приложении', sezioni: ['lavoratrice', 'info'], html: `
    <p>В этом приложении вы получаете расчётные листы, отмечаете часы и просите отпуск или отгул. Вверху можно выбрать язык и увеличить текст кнопкой ${b('A+')}.</p>
    ${punti(`${b('Мои расчётные листы')}: зарплата за месяц, отпуск и TFR.`, `${b('Мои часы')}: отработанные часы за каждый день.`, `${b('Отпуска и отгулы')}: ваши запросы.`, `${b('Документы')}: документы, которыми с вами поделился работодатель.`)}` },
  { id: 'lav-ore', titolo: 'Как отмечать часы', sezioni: ['lavOre'], html: `
    ${passi(`Откройте ${b('Мои часы')}.`, `Для каждого дня впишите отработанные часы (часы по графику уже предложены).`, `Нажмите ${b('Отправить часы')}: работодатель их утвердит, и расчётный лист подготовится сам.`)}
    ${nota('Без интернета часы сохраняются в телефоне и отправляются сами, как только появится связь.')}` },
  { id: 'lav-ferie', titolo: 'Как попросить отпуск или отгул', sezioni: ['lavRichieste'], html: `
    ${passi(`Откройте ${b('Отпуска и отгулы')} и нажмите ${b('Новый запрос')}.`, `Выберите отпуск или отгул, даты и, для короткого отгула, часы.`, `Нажмите ${b('Отправить запрос')}: ответ придёт в приложении.`)}
    <p>Оплачиваемые отгулы — для визитов к врачу и личных дел, в том числе для вида на жительство. Остаток виден в ${b('Мои расчётные листы')}.</p>` },
  { id: 'lav-firma', titolo: 'Расчётный лист и подпись', sezioni: ['lavoratrice'], html: `
    ${passi(`В конце месяца откройте ${b('Мои расчётные листы')} и нажмите ${b('Посмотреть')}, чтобы проверить лист.`, `Когда получите зарплату, нажмите ${b('Подписать')}, распишитесь пальцем и подтвердите.`)}
    ${nota('Официальный расчётный лист — на итальянском; рядом с каждой строкой есть перевод на ваш язык.')}` },
];

const en = [
  { id: 'lav-app', titolo: 'The app in short', sezioni: ['lavoratrice', 'info'], html: `
    <p>With this app you receive your payslips, record your hours and ask for holidays or leave. At the top you can choose the language and make the text bigger with ${b('A+')}.</p>
    ${punti(`${b('My payslips')}: monthly pay, holidays and TFR.`, `${b('My hours')}: the hours you work each day.`, `${b('Holidays and leave')}: your requests.`, `${b('Documents')}: documents your employer shares with you.`)}` },
  { id: 'lav-ore', titolo: 'Recording your hours', sezioni: ['lavOre'], html: `
    ${passi(`Open ${b('My hours')}.`, `For each day write the hours you worked (your scheduled hours are already filled in).`, `Press ${b('Send hours')}: your employer approves them and the payslip is prepared automatically.`)}
    ${nota('Without internet the hours stay saved on your phone and are sent automatically when the connection comes back.')}` },
  { id: 'lav-ferie', titolo: 'Asking for holidays or leave', sezioni: ['lavRichieste'], html: `
    ${passi(`Open ${b('Holidays and leave')} and tap ${b('New request')}.`, `Choose holiday or leave, the dates and, for a short leave, the hours.`, `Press ${b('Send request')}: the answer arrives in the app.`)}
    <p>Paid leave is for medical visits and personal matters, including your residence permit. Your balance is in ${b('My payslips')}.</p>` },
  { id: 'lav-firma', titolo: 'Payslip and signature', sezioni: ['lavoratrice'], html: `
    ${passi(`At the end of the month open ${b('My payslips')} and tap ${b('View')} to check the payslip.`, `When you have received your pay tap ${b('Sign')}, sign with your finger and confirm.`)}
    ${nota('The official payslip is in Italian; next to each line you will find the translation into your language.')}` },
];

export const CAPITOLI_LAVORATRICE = { it, ro, uk, ru, en };
