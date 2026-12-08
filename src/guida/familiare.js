// Guida breve per il ruolo Familiare (sola lettura, senza dati personali).
import { passi, punti, nota, b, via } from './aiuti.js';

export const CAPITOLI_FAMILIARE = [
  {
    id: 'fam-cosa',
    titolo: 'Cosa vedi',
    sezioni: ['home', 'report', 'mesi', 'cosefare', 'scadenze', 'altro', 'info'],
    html: `
      <p>Hai un accesso da <strong>familiare</strong>: puoi seguire il rapporto di lavoro senza modificare nulla. Codici fiscali, indirizzi, IBAN e documenti restano riservati a chi gestisce il rapporto.</p>
      ${punti(
        `${b('Riepilogo')}: come va il mese, avvisi, ferie e TFR maturati, prossime scadenze.`,
        `${b('Report')}: quanto costa il rapporto nell'anno e dove vanno i soldi (stipendio, contributi, tredicesima, TFR).`,
        `${b('Presenze')}: il calendario di ogni mese con giorni lavorati, ferie e malattia, e il cedolino.`,
        `${b('Cose da fare')}: a che punto è il mese (presenze, conferma, pagamento, ricevuta firmata).`,
        `${b('Scadenze')} (in ${b('Altro')} sul telefono): stipendi, contributi INPS, tredicesima e pratiche.`,
      )}
      <p>Il piccolo ${b('?')} accanto al titolo di un riquadro spiega in breve cosa mostra.</p>
      ${nota('Se noti qualcosa che non torna, avvisa chi gestisce il rapporto: tu vedi i dati ma non puoi cambiarli.')}`,
  },
  {
    id: 'fam-notifiche',
    titolo: 'Ricevere i promemoria',
    sezioni: ['notifiche'],
    html: `
      ${passi(
        `Su iPhone aggiungi prima l'app alla schermata Home: in Safari ${b('Condividi')} → ${b('Aggiungi alla schermata Home')}, poi aprila dall'icona.`,
        `Vai in ${via('Altro', 'Notifiche')} e premi ${b('Attiva le notifiche')}; consenti le notifiche quando il telefono lo chiede.`,
        `Prova con ${b('Invia una notifica di prova')}.`,
      )}
      <p>Riceverai gli avvisi qualche giorno prima delle scadenze, il giorno prima e il giorno stesso. Per riceverli anche per email chiedi al titolare di aggiungere il tuo indirizzo tra i destinatari.</p>`,
  },
];
