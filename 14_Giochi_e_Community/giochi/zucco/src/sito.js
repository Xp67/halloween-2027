// Il gioco sulle pagine del sito (busthorror.com): se c'è window.GiochiSDK le partite le apre il server,
// che dà il seme, riceve il risultato, lo rigioca con lo stesso sim.js e tiene la classifica dei nickname.
// Senza GiochiSDK `opzioniSito()` ritorna null e il gioco resta com'è, con la classifica di prova di server/.
//
//   avviaGioco(elemento, opzioniSito() ?? { classifica: classificaDiProva("/api/classifica") });
//
// API del sito: docs/API_GIOCHI.md del repo GetInvolved.

export const SLUG = "zucco";
// Il token di una partita vale durata_max_s del gioco (30 minuti) più 60 secondi da quando il server la apre:
// una partita pronta da più di 10 minuti si rinnova, così resta tempo per giocarla tutta.
export const RINNOVA_DOPO_MS = 10 * 60 * 1000;
const CONTROLLO_MS = 60 * 1000;
const VOCI = 10;

export const INVITO_ACCESSO = "Accedi a busthorror.com per entrare in classifica.";
export const INVITO_NICKNAME = "Scegli un nickname nel tuo profilo per entrare in classifica.";
const NON_PRONTA = "Questa partita non è in classifica: il server non ha risposto in tempo.";
const NON_RAGGIUNGIBILE = "Classifica non raggiungibile, riprova tra poco.";

const semeLocale = () => crypto.getRandomValues(new Uint32Array(1))[0];

function messaggioDi(errore) {
  if (errore?.codice === "nickname_mancante") return INVITO_NICKNAME;
  if (errore?.stato === 401) return INVITO_ACCESSO;
  return errore?.message || NON_RAGGIUNGIBILE;
}

const inChiaro = (v) => v && { posizione: v.posizione, nome: v.nickname, punti: v.punteggio };

/**
 * Le opzioni di `avviaGioco` per giocare in classifica sul sito, o null se nella pagina non c'è GiochiSDK.
 * `sdk`, `ora`, `ogni` e `visibile` servono alle prove; `alTermine` riceve comunque ogni risultato.
 * `alRisultato(esito, risultato)`: la risposta del server a ogni partita inviata, `esito.errore` se è andata male.
 */
export function opzioniSito({
  sdk = globalThis.GiochiSDK,
  slug = SLUG,
  ora = () => Date.now(),
  ogni = (fn, ms) => setInterval(fn, ms),
  visibile = () => typeof document === "undefined" || !document.hidden,
  alTermine = () => {},
  alRisultato = () => {},
} = {}) {
  if (!sdk || typeof sdk.avviaPartita !== "function") return null;

  let pronta = null; // la partita aperta sul server per il prossimo «Gioca», con il suo seme
  let preparando = null;
  let motivo = null; // perché non c'è una partita pronta: invito ad accedere, nickname, errore
  let inCorso = null; // la partita del server che si sta giocando; null se il seme è locale
  const invii = new Map(); // seed → l'esito dell'invio, che il tabellone aspetta

  function prepara() {
    if (preparando) return preparando;
    if (!sdk.haAccesso()) {
      pronta = null;
      motivo = INVITO_ACCESSO;
      return Promise.resolve();
    }
    preparando = sdk
      .avviaPartita(slug)
      .then(
        (partita) => {
          pronta = { ...partita, aperta_il: ora() };
          motivo = null;
        },
        (errore) => {
          pronta = null;
          motivo = messaggioDi(errore);
        },
      )
      .finally(() => {
        preparando = null;
      });
    return preparando;
  }

  /** L'esito dell'invio di una partita: lo chiedono sia alTermine sia il tabellone, in qualunque ordine. */
  function attesa(seed) {
    if (!invii.has(seed)) {
      let risolvi;
      const promessa = new Promise((r) => (risolvi = r));
      invii.set(seed, { promessa, risolvi });
      // Ne basta qualcuna: il tabellone chiede solo quella appena finita.
      if (invii.size > 20) invii.delete(invii.keys().next().value);
    }
    return invii.get(seed);
  }

  function seme({ prova = false } = {}) {
    // Le partite di prova (?boss=1, codice PADRONE) non vanno in classifica: non consumano la partita pronta.
    if (prova) {
      inCorso = null;
      return semeLocale();
    }
    if (pronta) {
      inCorso = pronta;
      pronta = null;
      prepara(); // la prossima, per Rigioca: così è pronta quando questa finisce
      return inCorso.seme;
    }
    inCorso = null;
    prepara();
    return semeLocale();
  }

  function termina(risultato) {
    const partita = inCorso;
    inCorso = null;
    const voce = attesa(risultato.seed);
    if (risultato.prova) {
      voce.risolvi({ errore: "Partita di prova: fuori classifica." });
    } else if (!partita || partita.seme !== risultato.seed) {
      voce.risolvi({ errore: motivo ?? NON_PRONTA });
    } else {
      const invio = sdk
        .inviaRisultato(partita, {
          punteggio: risultato.punteggio,
          durata: risultato.tick / 60,
          caramelle: risultato.caramelle,
          // Seed e input: il server rigioca la partita con lo stesso sim.js.
          dati: risultato,
        })
        .then(
          (esito) => ({ esito }),
          (errore) => {
            console.warn("Zucco: risultato non accettato dal sito.", errore);
            return { errore: messaggioDi(errore) };
          },
        );
      voce.risolvi(invio);
      invio.then((e) => alRisultato(e, risultato));
    }
    alTermine(risultato);
  }

  async function leggi() {
    let dati;
    try {
      dati = await sdk.classifica(slug, { n: VOCI });
    } catch (errore) {
      throw new Error(errore?.message || NON_RAGGIUNGIBILE);
    }
    const avviso = !sdk.haAccesso() ? INVITO_ACCESSO : motivo === INVITO_NICKNAME ? INVITO_NICKNAME : "";
    return { voci: (dati?.voci ?? []).map(inChiaro), tua: inChiaro(dati?.tua) ?? null, avviso };
  }

  /** Il nome viene dal profilo: `salva` aspetta l'invio fatto a fine partita e ridà la classifica. */
  async function salva(_nome, risultato) {
    const { esito, errore } = await attesa(risultato.seed).promessa;
    const tabella = await leggi();
    if (errore) return { ...tabella, avviso: errore };
    if (esito?.record_personale) return { ...tabella, avviso: tabella.avviso || "Nuovo record in classifica!" };
    return tabella;
  }

  /** Una riga sotto il punteggio di fine partita, se non è entrata in classifica per colpa dell'accesso. */
  const nota = () => (motivo === INVITO_ACCESSO || motivo === INVITO_NICKNAME ? motivo : "");

  prepara();
  // Una partita pronta da troppo tempo si rinnova; senza accesso si riprova, magari intanto è stato fatto.
  ogni(() => {
    if (inCorso || preparando || !visibile()) return;
    if (pronta && ora() - pronta.aperta_il < RINNOVA_DOPO_MS) return;
    if (!pronta && !sdk.haAccesso()) return;
    pronta = null;
    prepara();
  }, CONTROLLO_MS);

  return {
    seme,
    alTermine: termina,
    classifica: { leggi, salva, nota, nomeDalProfilo: true },
    /** Per le prove: aspetta che la partita successiva sia pronta. */
    pronta: () => preparando ?? Promise.resolve(),
  };
}
