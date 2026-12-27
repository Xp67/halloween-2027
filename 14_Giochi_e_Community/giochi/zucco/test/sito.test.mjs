// Il gioco sulle pagine del sito, con un GiochiSDK finto che fa quello che fa il server di GetInvolved:
// apre le partite con un seme suo, rigioca quelle che arrivano con sim.js e tiene la classifica dei nickname.

import assert from "node:assert/strict";
import { test } from "node:test";

import { INVITO_ACCESSO, INVITO_NICKNAME, RINNOVA_DOPO_MS, opzioniSito } from "../src/sito.js";
import { IN, creaPartita, passo, punteggio, rigioca, risultato } from "../src/sim.js";

class Errore extends Error {
  constructor(messaggio, stato, codice) {
    super(messaggio);
    this.stato = stato;
    this.codice = codice;
  }
}

/** Un server finto: semi in sequenza, rigioco delle partite, classifica in memoria. */
function sdkFinto({ accesso = true, nickname = "Zucchino", rifiuta = null } = {}) {
  const sdk = {
    aperte: [],
    inviate: [],
    voci: [],
    prossimoSeme: 1000,
    haAccesso: () => accesso,
    async avviaPartita(slug) {
      assert.equal(slug, "zucco");
      if (!accesso) throw new Errore("Accedi per giocare in classifica.", 401, "http_401");
      if (!nickname) throw new Errore("Scegli prima un nickname.", 409, "nickname_mancante");
      const partita = { partita: sdk.aperte.length + 1, token: `t${sdk.aperte.length + 1}`, seme: sdk.prossimoSeme++, scade_il: "2027-10-31T22:00:00Z" };
      sdk.aperte.push(partita);
      return partita;
    },
    async inviaRisultato(partita, corpo) {
      sdk.inviate.push({ partita, corpo });
      if (rifiuta) throw new Errore(rifiuta, 422, "rigioco");
      const s = rigioca(partita.seme, corpo.dati.input);
      if (corpo.dati.seed !== partita.seme || punteggio(s) !== corpo.punteggio) throw new Errore("La partita rigiocata dal server non torna.", 422, "rigioco");
      const record = !sdk.voci[0] || corpo.punteggio > sdk.voci[0].punteggio;
      if (record) sdk.voci = [{ posizione: 1, nickname, punteggio: corpo.punteggio }];
      return { stato: "valida", punteggio: punteggio(s), verificata: true, record_personale: record };
    },
    async classifica(slug, { n }) {
      assert.deepEqual([slug, n], ["zucco", 10]);
      return { voci: sdk.voci, tua: accesso && nickname ? (sdk.voci[0] ?? null) : null };
    },
  };
  return sdk;
}

/** Le opzioni del sito con un orologio e un timer che le prove muovono a mano. */
function sito(sdk, altro = {}) {
  const tempo = { ora: 0, controlli: [] };
  const opzioni = opzioniSito({ sdk, ora: () => tempo.ora, ogni: (fn) => tempo.controlli.push(fn), ...altro });
  return { opzioni, tempo };
}

/** Una partita vera, giocata con il seme che dà `seme()` come fa avviaGioco. */
function gioca(seme, { prova = false, ritmo = 40 } = {}) {
  const s = creaPartita(seme({ prova }), () => {}, { daSecondo: prova ? 199 : 0 });
  while (!s.finita) {
    const k = s.tick % ritmo;
    passo(s, k === 0 ? [IN.SALTO_GIU] : k === 12 ? [IN.SALTO_SU] : []);
  }
  // Come arriva al server: passato da JSON.
  return JSON.parse(JSON.stringify(risultato(s)));
}

test("senza GiochiSDK il gioco resta com'è", () => {
  assert.equal(opzioniSito({ sdk: undefined }), null);
  assert.equal(opzioniSito({ sdk: {} }), null);
  assert.equal(opzioniSito(), null);
});

test("ogni partita usa il seme del server e il risultato arriva con quello che serve a rigiocarla", async () => {
  const sdk = sdkFinto();
  const { opzioni } = sito(sdk);
  await opzioni.pronta();
  assert.equal(sdk.aperte.length, 1, "la prima partita si apre subito, prima di Gioca");

  const r = gioca(opzioni.seme);
  assert.equal(r.seed, 1000);
  assert.equal(sdk.aperte.length, 2, "intanto si apre già quella per Rigioca");
  opzioni.alTermine(r);
  const tabella = await opzioni.classifica.salva(null, r);

  const [{ partita, corpo }] = sdk.inviate;
  assert.equal(partita.token, "t1");
  assert.deepEqual(
    { punteggio: corpo.punteggio, durata: corpo.durata, caramelle: corpo.caramelle },
    { punteggio: r.punteggio, durata: r.tick / 60, caramelle: r.caramelle },
  );
  assert.deepEqual(corpo.dati, r);
  assert.ok(corpo.dati.input.length > 0);
  assert.deepEqual(tabella.voci, [{ posizione: 1, nome: "Zucchino", punti: r.punteggio }]);
  assert.deepEqual(tabella.tua, { posizione: 1, nome: "Zucchino", punti: r.punteggio });
  assert.equal(tabella.avviso, "Nuovo record in classifica!");
});

test("anche Rigioca chiede una partita nuova al server", async () => {
  const sdk = sdkFinto();
  const { opzioni } = sito(sdk);
  await opzioni.pronta();
  const semi = [];
  for (let i = 0; i < 3; i++) {
    const r = gioca(opzioni.seme);
    semi.push(r.seed);
    opzioni.alTermine(r);
    await opzioni.pronta();
  }
  assert.deepEqual(semi, [1000, 1001, 1002]);
  assert.deepEqual(
    sdk.inviate.map((i) => i.partita.token),
    ["t1", "t2", "t3"],
  );
});

test("il tabellone può chiedere l'esito prima che la partita sia inviata", async () => {
  // In avviaGioco il record propone la classifica prima di chiamare alTermine.
  const sdk = sdkFinto();
  const { opzioni } = sito(sdk);
  await opzioni.pronta();
  const r = gioca(opzioni.seme);
  const tabella = opzioni.classifica.salva(null, r);
  opzioni.alTermine(r);
  assert.equal((await tabella).voci[0].punti, r.punteggio);
});

test("le partite di prova non si inviano e non consumano la partita del server", async () => {
  const sdk = sdkFinto();
  const { opzioni } = sito(sdk);
  await opzioni.pronta();
  const r = gioca(opzioni.seme, { prova: true });
  assert.equal(r.prova, true);
  opzioni.alTermine(r);
  await opzioni.pronta();
  assert.equal(sdk.inviate.length, 0);
  assert.equal(sdk.aperte.length, 1);
  assert.equal(gioca(opzioni.seme).seed, 1000, "la partita pronta resta per la prossima vera");
});

test("senza accesso si gioca lo stesso, senza inviare nulla, con l'invito ad accedere", async () => {
  const sdk = sdkFinto({ accesso: false, nickname: null });
  const finiti = [];
  const { opzioni } = sito(sdk, { alTermine: (r) => finiti.push(r) });
  await opzioni.pronta();
  const r = gioca(opzioni.seme);
  assert.ok(Number.isInteger(r.seed));
  opzioni.alTermine(r);
  assert.equal(finiti.length, 1, "alTermine di chi monta il gioco riceve comunque il risultato");
  assert.deepEqual([sdk.aperte.length, sdk.inviate.length], [0, 0]);
  assert.equal(opzioni.classifica.nota(), INVITO_ACCESSO);
  assert.equal((await opzioni.classifica.leggi()).avviso, INVITO_ACCESSO);
  const tabella = await opzioni.classifica.salva(null, r);
  assert.equal(tabella.avviso, INVITO_ACCESSO);
  assert.deepEqual(tabella.voci, []);
});

test("senza nickname si gioca lo stesso e compare l'invito a sceglierlo", async () => {
  const sdk = sdkFinto({ nickname: null });
  const { opzioni } = sito(sdk);
  await opzioni.pronta();
  const r = gioca(opzioni.seme);
  opzioni.alTermine(r);
  assert.equal(sdk.inviate.length, 0);
  assert.equal(opzioni.classifica.nota(), INVITO_NICKNAME);
  assert.equal((await opzioni.classifica.salva(null, r)).avviso, INVITO_NICKNAME);
});

test("un rifiuto del server si vede nella classifica, il gioco va avanti", async () => {
  const sdk = sdkFinto({ rifiuta: "La partita rigiocata dal server non torna." });
  const risposte = [];
  const { opzioni } = sito(sdk, { alRisultato: (e) => risposte.push(e) });
  await opzioni.pronta();
  const avvisi = [];
  const avviso = console.warn;
  console.warn = (...a) => avvisi.push(a);
  try {
    const r = gioca(opzioni.seme);
    opzioni.alTermine(r);
    assert.equal((await opzioni.classifica.salva(null, r)).avviso, "La partita rigiocata dal server non torna.");
  } finally {
    console.warn = avviso;
  }
  assert.deepEqual(risposte, [{ errore: "La partita rigiocata dal server non torna." }]);
  assert.equal(avvisi.length, 1);
  assert.equal(opzioni.classifica.nota(), "", "non è un problema di accesso");
});

test("un punteggio truccato prima dell'invio il server lo scopre rigiocando", async () => {
  const sdk = sdkFinto();
  const risposte = [];
  const { opzioni } = sito(sdk, { alRisultato: (e) => risposte.push(e) });
  await opzioni.pronta();
  const r = gioca(opzioni.seme);
  const avviso = console.warn;
  console.warn = () => {};
  try {
    opzioni.alTermine({ ...r, punteggio: r.punteggio + 1000 });
    await opzioni.classifica.salva(null, r);
  } finally {
    console.warn = avviso;
  }
  assert.equal(risposte[0].errore, "La partita rigiocata dal server non torna.");
});

test("se la partita del server non è pronta si gioca con un seme locale, fuori classifica", async () => {
  const sdk = sdkFinto();
  let sblocca;
  sdk.avviaPartita = () => new Promise((r) => (sblocca = r));
  const { opzioni } = sito(sdk);
  const r = gioca(opzioni.seme);
  opzioni.alTermine(r);
  assert.equal(sdk.inviate.length, 0);
  assert.match((await opzioni.classifica.salva(null, r)).avviso, /non è in classifica/);
  sblocca({ partita: 9, token: "t9", seme: 77 });
  await opzioni.pronta();
  assert.equal(gioca(opzioni.seme).seed, 77);
});

test("una partita pronta da troppo tempo si rinnova, prima che il token scada", async () => {
  const sdk = sdkFinto();
  const { opzioni, tempo } = sito(sdk);
  await opzioni.pronta();
  const [controlla] = tempo.controlli;

  tempo.ora = RINNOVA_DOPO_MS - 1;
  controlla();
  await opzioni.pronta();
  assert.equal(sdk.aperte.length, 1);

  tempo.ora = RINNOVA_DOPO_MS + 1;
  controlla();
  await opzioni.pronta();
  assert.equal(sdk.aperte.length, 2);
  assert.equal(gioca(opzioni.seme).seed, 1001);
});

test("con la pagina nascosta non si rinnova nulla", async () => {
  const sdk = sdkFinto();
  const { opzioni, tempo } = sito(sdk, { visibile: () => false });
  await opzioni.pronta();
  tempo.ora = RINNOVA_DOPO_MS * 3;
  tempo.controlli[0]();
  await opzioni.pronta();
  assert.equal(sdk.aperte.length, 1);
});

test("la classifica del sito arriva con nickname e punti", async () => {
  const sdk = sdkFinto();
  sdk.voci = [
    { posizione: 1, nickname: "Lanterna Viola", punteggio: 201330 },
    { posizione: 2, nickname: "Zucchino", punteggio: 40210 },
  ];
  sdk.classifica = async () => ({ voci: sdk.voci, tua: sdk.voci[1] });
  const { opzioni } = sito(sdk);
  const tabella = await opzioni.classifica.leggi();
  assert.deepEqual(tabella, {
    voci: [
      { posizione: 1, nome: "Lanterna Viola", punti: 201330 },
      { posizione: 2, nome: "Zucchino", punti: 40210 },
    ],
    tua: { posizione: 2, nome: "Zucchino", punti: 40210 },
    avviso: "",
  });
  assert.equal(opzioni.classifica.nomeDalProfilo, true);
});

test("classifica irraggiungibile: un errore con il messaggio, che il tabellone mostra", async () => {
  const sdk = sdkFinto();
  sdk.classifica = async () => {
    throw new Errore("Troppe richieste: riprova tra poco.", 429, "http_429");
  };
  const { opzioni } = sito(sdk);
  await assert.rejects(opzioni.classifica.leggi(), { message: "Troppe richieste: riprova tra poco." });
});
