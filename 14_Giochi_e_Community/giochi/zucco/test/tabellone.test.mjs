// Il tabellone (classifica.js) senza browser: un DOM finto con quel poco che usa.

import assert from "node:assert/strict";
import { test } from "node:test";

import { creaTabellone } from "../src/classifica.js";

class Elemento {
  constructor() {
    this.hidden = true;
    this.textContent = "";
    this.className = "";
    this.attributi = {};
    this.figli = [];
    this.ascoltatori = {};
    this.classList = { toggle: () => {} };
  }
  setAttribute(k, v) {
    this.attributi[k] = v;
  }
  addEventListener(tipo, fn) {
    (this.ascoltatori[tipo] ??= []).push(fn);
  }
  replaceChildren(...figli) {
    this.figli = figli;
  }
  append(...figli) {
    this.figli.push(...figli);
  }
  focus() {}
}

globalThis.document ??= { createElement: () => new Elemento() };
globalThis.matchMedia ??= () => ({ matches: false });

function tabellone(classifica) {
  const elementi = {};
  const trova = (classe) => (elementi[classe] ??= new Elemento());
  const t = creaTabellone(trova, classifica, { attesa: 0, alMostra: () => {}, dopoSalvato: () => {} });
  return { t, el: elementi };
}

const aspetta = () => new Promise((r) => setTimeout(r, 0));
const testi = (elenco) => elenco.figli.map((riga) => riga.figli.map((c) => c.textContent).join(" "));

test("la classifica di prova chiede il nome al record, come prima", () => {
  const salvati = [];
  const { t, el } = tabellone({ leggi: async () => ({ voci: [], tua: null }), salva: async (...a) => salvati.push(a) });
  t.proponi({ seed: 1, punteggio: 10 });
  assert.equal(el.nome.hidden, false);
  assert.equal(t.inAttesa, true);
  assert.equal(salvati.length, 0, "si salva solo quando arriva il nome");
});

test("sul sito il record non chiede il nome: mostra la classifica con il risultato inviato", async () => {
  const salvati = [];
  const classifica = {
    nomeDalProfilo: true,
    leggi: async () => ({ voci: [], tua: null }),
    salva: async (nome, risultato) => {
      salvati.push([nome, risultato.seed]);
      return { voci: [{ posizione: 1, nome: "Zucchino", punti: 12345 }], tua: { posizione: 1, nome: "Zucchino", punti: 12345 }, avviso: "Nuovo record in classifica!" };
    },
  };
  const { t, el } = tabellone(classifica);
  t.proponi({ seed: 7, punteggio: 12345 });
  assert.equal(el.nome.hidden, true);
  assert.equal(t.inAttesa, false, "un tocco sullo schermo può far ripartire subito");
  assert.equal(el.classifica.hidden, false);
  assert.equal(el.avviso.textContent, "Salvo il punteggio...");
  await aspetta();
  assert.deepEqual(salvati, [[null, 7]]);
  assert.deepEqual(testi(el.elenco), ["1. Zucchino 12.345"]);
  assert.equal(el.avviso.textContent, "Nuovo record in classifica!");
});

test("l'avviso della classifica compare sotto l'elenco, l'errore al posto dell'elenco", async () => {
  let risposta = { voci: [{ posizione: 1, nome: "Lanterna Viola", punti: 5 }], tua: null, avviso: "Accedi a busthorror.com per entrare in classifica." };
  const classifica = { nomeDalProfilo: true, leggi: async () => risposta, salva: async () => risposta };
  const { el } = tabellone(classifica);
  el.tabella.ascoltatori.click[0]();
  await aspetta();
  assert.deepEqual(testi(el.elenco), ["1. Lanterna Viola 5"]);
  assert.equal(el.avviso.textContent, "Accedi a busthorror.com per entrare in classifica.");

  risposta = { voci: [], tua: null };
  el.tabella.ascoltatori.click[0](); // chiude
  el.tabella.ascoltatori.click[0](); // riapre
  await aspetta();
  assert.equal(el.avviso.textContent, "Ancora nessuno: il primo posto è libero.");

  classifica.leggi = async () => {
    throw new Error("Classifica non raggiungibile, riprova tra poco.");
  };
  el.tabella.ascoltatori.click[0]();
  el.tabella.ascoltatori.click[0]();
  await aspetta();
  assert.equal(el.elenco.hidden, true);
  assert.equal(el.avviso.textContent, "Classifica non raggiungibile, riprova tra poco.");
});
