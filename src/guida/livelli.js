// Livelli di inquadramento del CCNL lavoro domestico (art. 9; classificazione confermata
// dal rinnovo del 28/10/2025). Testi riassunti in parole semplici: per i casi dubbi vale il CCNL.

export const LIVELLI_CCNL = [
  {
    codice: 'A',
    nome: 'Livello A',
    breve: 'Lavori semplici, senza esperienza, sotto il controllo del datore',
    descr: 'Mansioni esecutive svolte sotto il diretto controllo del datore di lavoro, senza bisogno di esperienza specifica. Non comprende l\'assistenza alle persone.',
    profili: [
      'Addetto alle sole pulizie della casa',
      'Addetto alla sola lavanderia',
      'Aiuto in cucina',
      'Cura di stalla, cavalli e animali domestici',
      'Pulizia e annaffiatura delle aree verdi',
      'Operaio comune per lavori di fatica e piccola manutenzione',
    ],
  },
  {
    codice: 'AS',
    nome: 'Livello A super',
    breve: 'Solo compagnia a un adulto autosufficiente',
    descr: 'Tiene compagnia a persone adulte autosufficienti e non fa nient\'altro: niente pulizie, cucina o cure alla persona. Se si aggiungono altre mansioni il livello sale.',
    profili: ['Addetto alla compagnia'],
  },
  {
    codice: 'B',
    nome: 'Livello B',
    breve: 'Colf che sa fare il proprio lavoro: pulizie, bucato, stiro, cucina semplice',
    descr: 'Mansioni svolte con specifica competenza, anche se esecutive. È il livello tipico della colf che si occupa della casa in modo completo, senza assistere persone.',
    profili: [
      'Collaboratore familiare generico polifunzionale (pulizie, riordino, bucato, stiro, pasti semplici)',
      'Custode di abitazione privata',
      'Addetto alla stireria',
      'Cameriere: servizio di tavola e di camera',
      'Giardiniere',
      'Operaio qualificato: manutenzione anche complessa',
      'Autista dei veicoli di famiglia',
      'Riassetto delle camere e prima colazione per gli ospiti',
    ],
  },
  {
    codice: 'BS',
    nome: 'Livello B super',
    breve: 'Assistenza a persone autosufficienti, baby sitter',
    descr: 'Assiste persone autosufficienti (per esempio un anziano che si cura da solo ma ha bisogno di aiuto e presenza) oppure bambini. Può occuparsi anche dei pasti e della pulizia della casa dell\'assistito.',
    profili: [
      'Assistente familiare di persone autosufficienti',
      'Baby sitter',
    ],
  },
  {
    codice: 'C',
    nome: 'Livello C',
    breve: 'Cuoco: conoscenze tecniche e piena autonomia',
    descr: 'Ha conoscenze teoriche e tecniche di base del mestiere e lavora in piena autonomia e responsabilità.',
    profili: ['Cuoco: prepara i pasti, cura la cucina e fa la spesa delle materie prime'],
  },
  {
    codice: 'CS',
    nome: 'Livello C super',
    breve: 'Assistenza a persone non autosufficienti, senza diploma specifico',
    descr: 'Assiste persone non autosufficienti senza avere una formazione specifica certificata. Può occuparsi anche dei pasti e della pulizia della casa dell\'assistito.',
    profili: ['Assistente familiare di persone non autosufficienti (non formato)'],
  },
  {
    codice: 'D',
    nome: 'Livello D',
    breve: 'Ruoli di responsabilità e coordinamento',
    descr: 'Requisiti professionali elevati, responsabilità, autonomia decisionale e/o coordinamento di altri lavoratori.',
    profili: [
      'Amministratore dei beni di famiglia',
      'Maggiordomo o governante: gestisce e coordina i servizi della casa',
      'Capo cuoco',
      'Capo giardiniere',
      'Istitutore: istruzione o educazione dei familiari',
    ],
  },
  {
    codice: 'DS',
    nome: 'Livello D super',
    breve: 'Assistenza a non autosufficienti con formazione, direttore di casa',
    descr: 'Come il D, ma con la formazione specifica per l\'assistenza o con la direzione dell\'intera casa.',
    profili: [
      'Assistente familiare di persone non autosufficienti formato (diploma o corso di almeno 500 ore)',
      'Direttore di casa',
      'Assistente educatore formato: interventi educativi e riabilitativi per persone con disabilità psichica o disturbi dell\'apprendimento o relazionali',
    ],
  },
];

/** Regole generali dell'art. 9 e collegate, per il riquadro "Da sapere". */
export const NOTE_LIVELLI = [
  'Con mansioni miste vale il livello delle mansioni <strong>prevalenti</strong>, cioè quelle che occupano la maggior parte del tempo.',
  '<strong>Autosufficiente</strong> è chi riesce a compiere da solo le attività principali di cura della propria persona e di vita di relazione. Se serve aiuto per lavarsi, vestirsi, alimentarsi o spostarsi, la persona è non autosufficiente: assistenza a livello CS o DS.',
  'La <strong>formazione</strong> per il DS è un diploma specifico (anche estero, se equipollente) o un corso di almeno 500 ore. La lavoratrice la comunica per iscritto e ne consegna copia, anche a rapporto già iniziato: da quel momento spetta il DS.',
  'Periodo di <strong>prova</strong>: 30 giorni di lavoro effettivo per i livelli D e DS e per tutti i conviventi, 8 giorni per gli altri.',
  'Livelli D e DS conviventi: al minimo si aggiunge l\'<strong>indennità di funzione</strong> (già compresa nei minimi mostrati qui).',
  'CS e DS che assistono <strong>più di una persona</strong> non autosufficiente: spetta un\'indennità mensile in più (Tabella I del CCNL), che l\'app non calcola.',
  'B, BS e CS con certificazione di qualità <strong>UNI 11766:2019</strong> valida: indennità di 30 € al mese dal 2026, che l\'app non calcola.',
  'Assistenza notturna solo per BS, CS e DS; convivenza part-time solo per B, BS e C.',
];
