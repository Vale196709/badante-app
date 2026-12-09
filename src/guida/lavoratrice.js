// Guida breve per la lavoratrice, nelle 5 lingue della sua vista (it, ro, uk, ru, en).
// Il rumeno dà sempre del tu; i nomi dei pulsanti sono quelli dell'app in ogni lingua.
import { passi, punti, nota, b } from './aiuti.js';

const it = [
  { id: 'lav-app', titolo: 'L\'app in breve', sezioni: ['lavoratrice', 'info'], html: `
    <p>Con questa app ricevi i cedolini, segni le ore e chiedi ferie e permessi. In alto puoi scegliere la lingua e ingrandire il testo con ${b('A+')}. Il piccolo ${b('?')} accanto a un titolo spiega in breve cosa fare. Per cambiare la password tocca ${b('Cambia la password')} in fondo a «I miei cedolini».</p>
    ${punti(`${b('I miei cedolini')}: stipendi del mese, ferie e TFR.`, `${b('Le mie ore')}: inizio e fine del lavoro, con il riepilogo del mese.`, `${b('Ferie e permessi')}: le tue richieste.`, `${b('Documenti')}: i documenti che il datore condivide con te.`)}` },
  { id: 'lav-ore', titolo: 'Segnare inizio e fine del lavoro', sezioni: ['lavOre'], html: `
    ${passi(`Quando cominci apri ${b('Le mie ore')} e premi ${b('Inizio prestazione')}: l'ora si registra da sola.`, `Quando finisci premi ${b('Fine prestazione')}.`, `Sotto trovi il ${b('Riepilogo del mese')}: se hai dimenticato un pulsante tocca l'orario per correggerlo, oppure ${b('Aggiungi un orario')}.`, `A mese finito premi ${b('Firma il riepilogo')} e firma con il dito.`)}
    <p>Puoi correggere gli orari di un mese fino al 2° giorno lavorativo del mese dopo e finché non hai firmato. Poi solo il datore può cambiarli. Con ${b('Stampa / PDF')} hai il riepilogo da stampare.</p>
    ${nota('Senza internet l\'orario resta salvato sul telefono e parte da solo quando torna la connessione.')}` },
  { id: 'lav-ferie', titolo: 'Chiedere ferie e permessi', sezioni: ['lavRichieste'], html: `
    ${passi(`Apri ${b('Ferie e permessi')} e tocca ${b('Nuova richiesta')}.`, `Scegli Ferie o Permesso, le date e, per un permesso breve, le ore.`, `Premi ${b('Invia richiesta')}: la risposta arriva nell'app.`)}
    <p>I permessi retribuiti servono per visite mediche e pratiche personali, anche per il permesso di soggiorno. Il saldo è in ${b('I miei cedolini')}.</p>` },
  { id: 'lav-firma', titolo: 'Cedolino e firma', sezioni: ['lavoratrice'], html: `
    ${passi(`A fine mese apri ${b('I miei cedolini')} e tocca ${b('Vedi')} per controllare il cedolino.`, `Quando hai ricevuto lo stipendio tocca ${b('Firma')}, firma con il dito e conferma.`)}
    ${nota('Il cedolino ufficiale è in italiano; accanto a ogni voce trovi la traduzione nella tua lingua.')}` },
];

const ro = [
  { id: 'lav-app', titolo: 'Aplicația pe scurt', sezioni: ['lavoratrice', 'info'], html: `
    <p>Cu această aplicație primești fluturașii, notezi orele și ceri concediu sau învoiri. Sus poți alege limba și poți mări textul cu ${b('A+')}. Micul ${b('?')} de lângă un titlu îți explică pe scurt ce ai de făcut. Ca să schimbi parola, atinge ${b('Schimbă parola')} jos, în „Fluturașii mei”.</p>
    ${punti(`${b('Fluturașii mei')}: salariile lunii, concediul și TFR.`, `${b('Orele mele')}: orele lucrate în fiecare zi.`, `${b('Concedii și învoiri')}: cererile tale.`, `${b('Documente')}: documentele pe care angajatorul le partajează cu tine.`)}` },
  { id: 'lav-ore', titolo: 'Notează începutul și sfârșitul lucrului', sezioni: ['lavOre'], html: `
    ${passi(`Când începi, deschide ${b('Orele mele')} și apasă ${b('Început de lucru')}: ora se înregistrează singură.`, `Când termini, apasă ${b('Sfârșit de lucru')}.`, `Dedesubt găsești ${b('Rezumatul lunii')}: dacă ai uitat un buton, atinge orarul ca să-l corectezi sau apasă ${b('Adaugă un orar')}.`, `La sfârșitul lunii apasă ${b('Semnează rezumatul')} și semnează cu degetul.`)}
    <p>Poți corecta orele unei luni până în a 2-a zi lucrătoare a lunii următoare și cât timp nu ai semnat. După aceea doar angajatorul le poate schimba. Cu ${b('Tipărește / PDF')} ai rezumatul de tipărit.</p>
    ${nota('Fără internet, ora rămâne salvată pe telefon și se trimite singură când revine conexiunea.')}` },
  { id: 'lav-ferie', titolo: 'Cere concediu sau învoire', sezioni: ['lavRichieste'], html: `
    ${passi(`Deschide ${b('Concedii și învoiri')} și atinge ${b('Cerere nouă')}.`, `Alege Concediu sau Învoire, datele și, pentru o învoire scurtă, orele.`, `Apasă ${b('Trimite cererea')}: răspunsul vine în aplicație.`)}
    <p>Învoirile plătite sunt pentru vizite medicale și acte personale, inclusiv pentru permisul de ședere. Câte ore îți rămân vezi în ${b('Fluturașii mei')}.</p>` },
  { id: 'lav-firma', titolo: 'Fluturașul și semnătura', sezioni: ['lavoratrice'], html: `
    ${passi(`La sfârșitul lunii deschide ${b('Fluturașii mei')} și atinge ${b('Vezi')} ca să verifici fluturașul.`, `După ce ai primit salariul atinge ${b('Semnează')}, semnează cu degetul și confirmă.`)}
    ${nota('Fluturașul oficial este în italiană; lângă fiecare rând găsești traducerea în limba ta.')}` },
];

const uk = [
  { id: 'lav-app', titolo: 'Коротко про застосунок', sezioni: ['lavoratrice', 'info'], html: `
    <p>У цьому застосунку ви отримуєте розрахункові листи, відмічаєте години й просите відпустку чи відгул. Угорі можна вибрати мову та збільшити текст кнопкою ${b('A+')}. Маленький ${b('?')} біля заголовка коротко пояснює, що робити. Щоб змінити пароль, торкніться ${b('Змінити пароль')} унизу сторінки «Мої розрахункові листи».</p>
    ${punti(`${b('Мої розрахункові листи')}: зарплата за місяць, відпустка і TFR.`, `${b('Мої години')}: відпрацьовані години щодня.`, `${b('Відпустки та відгули')}: ваші запити.`, `${b('Документи')}: документи, якими з вами поділився роботодавець.`)}` },
  { id: 'lav-ore', titolo: 'Як відмічати початок і кінець роботи', sezioni: ['lavOre'], html: `
    ${passi(`Коли починаєте, відкрийте ${b('Мої години')} і натисніть ${b('Початок роботи')}: час запишеться сам.`, `Коли закінчуєте, натисніть ${b('Кінець роботи')}.`, `Нижче є ${b('Підсумок місяця')}: якщо ви забули натиснути кнопку, торкніться запису, щоб виправити його, або натисніть ${b('Додати запис')}.`, `Наприкінці місяця натисніть ${b('Підписати підсумок')} і підпишіть пальцем.`)}
    <p>Виправляти час за місяць можна до 2-го робочого дня наступного місяця і доки ви не підписали. Потім змінити його може лише роботодавець. Кнопка ${b('Друк / PDF')} дає підсумок для друку.</p>
    ${nota('Без інтернету час зберігається на телефоні й надсилається сам, коли з\'явиться зв\'язок.')}` },
  { id: 'lav-ferie', titolo: 'Як попросити відпустку чи відгул', sezioni: ['lavRichieste'], html: `
    ${passi(`Відкрийте ${b('Відпустки та відгули')} і торкніться ${b('Новий запит')}.`, `Виберіть відпустку або відгул, дати та, для короткого відгулу, години.`, `Натисніть ${b('Надіслати запит')}: відповідь прийде в застосунку.`)}
    <p>Оплачувані відгули — для візитів до лікаря та особистих справ, зокрема для дозволу на проживання. Залишок видно в ${b('Мої розрахункові листи')}.</p>` },
  { id: 'lav-firma', titolo: 'Розрахунковий лист і підпис', sezioni: ['lavoratrice'], html: `
    ${passi(`Наприкінці місяця відкрийте ${b('Мої розрахункові листи')} і торкніться ${b('Переглянути')}, щоб перевірити лист.`, `Коли отримаєте зарплату, торкніться ${b('Підписати')}, підпишіть пальцем і підтвердьте.`)}
    ${nota('Офіційний розрахунковий лист — італійською; поруч із кожним рядком є переклад вашою мовою.')}` },
];

const ru = [
  { id: 'lav-app', titolo: 'Коротко о приложении', sezioni: ['lavoratrice', 'info'], html: `
    <p>В этом приложении вы получаете расчётные листы, отмечаете часы и просите отпуск или отгул. Вверху можно выбрать язык и увеличить текст кнопкой ${b('A+')}. Маленький ${b('?')} рядом с заголовком кратко объясняет, что делать. Чтобы сменить пароль, нажмите ${b('Сменить пароль')} внизу страницы «Мои расчётные листы».</p>
    ${punti(`${b('Мои расчётные листы')}: зарплата за месяц, отпуск и TFR.`, `${b('Мои часы')}: отработанные часы за каждый день.`, `${b('Отпуска и отгулы')}: ваши запросы.`, `${b('Документы')}: документы, которыми с вами поделился работодатель.`)}` },
  { id: 'lav-ore', titolo: 'Как отмечать начало и конец работы', sezioni: ['lavOre'], html: `
    ${passi(`Когда начинаете, откройте ${b('Мои часы')} и нажмите ${b('Начало работы')}: время запишется само.`, `Когда заканчиваете, нажмите ${b('Конец работы')}.`, `Ниже есть ${b('Сводка за месяц')}: если вы забыли нажать кнопку, нажмите на запись, чтобы исправить её, или нажмите ${b('Добавить запись')}.`, `В конце месяца нажмите ${b('Подписать сводку')} и подпишите пальцем.`)}
    <p>Исправлять время за месяц можно до 2-го рабочего дня следующего месяца и пока вы не подписали. Потом изменить его может только работодатель. Кнопка ${b('Печать / PDF')} даёт сводку для печати.</p>
    ${nota('Без интернета время сохраняется на телефоне и отправляется само, когда появится связь.')}` },
  { id: 'lav-ferie', titolo: 'Как попросить отпуск или отгул', sezioni: ['lavRichieste'], html: `
    ${passi(`Откройте ${b('Отпуска и отгулы')} и нажмите ${b('Новый запрос')}.`, `Выберите отпуск или отгул, даты и, для короткого отгула, часы.`, `Нажмите ${b('Отправить запрос')}: ответ придёт в приложении.`)}
    <p>Оплачиваемые отгулы — для визитов к врачу и личных дел, в том числе для вида на жительство. Остаток виден в ${b('Мои расчётные листы')}.</p>` },
  { id: 'lav-firma', titolo: 'Расчётный лист и подпись', sezioni: ['lavoratrice'], html: `
    ${passi(`В конце месяца откройте ${b('Мои расчётные листы')} и нажмите ${b('Посмотреть')}, чтобы проверить лист.`, `Когда получите зарплату, нажмите ${b('Подписать')}, распишитесь пальцем и подтвердите.`)}
    ${nota('Официальный расчётный лист — на итальянском; рядом с каждой строкой есть перевод на ваш язык.')}` },
];

const en = [
  { id: 'lav-app', titolo: 'The app in short', sezioni: ['lavoratrice', 'info'], html: `
    <p>With this app you receive your payslips, record your hours and ask for holidays or leave. At the top you can choose the language and make the text bigger with ${b('A+')}. The small ${b('?')} next to a title briefly explains what to do. To change your password, tap ${b('Change password')} at the bottom of "My payslips".</p>
    ${punti(`${b('My payslips')}: monthly pay, holidays and TFR.`, `${b('My hours')}: when you start and finish work, with the monthly summary.`, `${b('Holidays and leave')}: your requests.`, `${b('Documents')}: documents your employer shares with you.`)}` },
  { id: 'lav-ore', titolo: 'Recording when you start and finish', sezioni: ['lavOre'], html: `
    ${passi(`When you start, open ${b('My hours')} and press ${b('Start work')}: the time is recorded automatically.`, `When you finish, press ${b('Finish work')}.`, `Below you find the ${b('Monthly summary')}: if you forgot a button, tap the time to correct it, or press ${b('Add a time')}.`, `When the month is over press ${b('Sign the summary')} and sign with your finger.`)}
    <p>You can correct a month's times until the 2nd working day of the next month, as long as you have not signed. After that only your employer can change them. ${b('Print / PDF')} gives you the summary to print.</p>
    ${nota('Without internet the time stays saved on your phone and is sent automatically when the connection comes back.')}` },
  { id: 'lav-ferie', titolo: 'Asking for holidays or leave', sezioni: ['lavRichieste'], html: `
    ${passi(`Open ${b('Holidays and leave')} and tap ${b('New request')}.`, `Choose holiday or leave, the dates and, for a short leave, the hours.`, `Press ${b('Send request')}: the answer arrives in the app.`)}
    <p>Paid leave is for medical visits and personal matters, including your residence permit. Your balance is in ${b('My payslips')}.</p>` },
  { id: 'lav-firma', titolo: 'Payslip and signature', sezioni: ['lavoratrice'], html: `
    ${passi(`At the end of the month open ${b('My payslips')} and tap ${b('View')} to check the payslip.`, `When you have received your pay tap ${b('Sign')}, sign with your finger and confirm.`)}
    ${nota('The official payslip is in Italian; next to each line you will find the translation into your language.')}` },
];

export const CAPITOLI_LAVORATRICE = { it, ro, uk, ru, en };
