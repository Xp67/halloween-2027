# 15 · Sito e Infrastruttura

Dove e come gira il sito della festa (biglietti, PR, giochi). Roadmap grafica: [roadmap-sito.html](roadmap-sito.html).

## Decisione

*Decisa il 2026-12-26.*

- Il sito è **GetInvolved** (`github.com/Xp67/GetInvolved`), che diventa un **prodotto a catalogo ELEFIX**, come Airlance.
- **Un solo evento per sito** (precisato il 2026-12-27). GetInvolved era nata come vetrina dove chiunque creava e pubblicava eventi. La stiamo riconvertendo: ogni istanza vende i biglietti di un solo evento, la festa del 31 ottobre 2027, e ha parti che esistono solo lì (giochi con classifiche, programma PR, pagine e grafica della festa). Gli eventi li crea solo l'admin.
- **Vetrina allestibile** (decisa il 2026-12-27). Un evento alla volta, prodotto da noi. Ogni evento ha il suo allestimento (colori e immagini) e la vetrina, cioè il sito pubblico, prende quello dell'evento mostrato. Nel pannello gli admin creano gli eventi e scelgono quale va in vetrina; il prossimo allestimento si prepara e si vede in anteprima senza toccare quello online. In lavoro sul branch GetInvolved `feat/vetrina-evento`.
- **`busthorror.com` è un'istanza ELEFIX.** Ha un container con l'immagine di GetInvolved, Postgres e Redis suoi, un volume per gli upload e il dominio personalizzato collegato da ELEFIX.
- Dominio, HTTPS, backup del database e aggiornamenti li gestisce ELEFIX. Riferimenti tecnici:
  - `docs/ELEFIX.md` nel repo GetInvolved;
  - `docs/PRODUCT_INTEGRATION_GUIDE.md` e `docs/RUNTIME_CONTRACT.md` nel repo ELEFIX.
- **Google Wallet è un add-on ELEFIX** (`docs/ADDON_GOOGLE_WALLET.md` nel repo ELEFIX). La chiave Google sta in ELEFIX, non nel sito. L'Issuer è già approvato.
- Il piano precedente, del 2026-11-04 (sito a parte con tunnel Cloudflare suo e deploy a `git pull`), è in [archivio](archivio/2026-11-04-piano-tunnel-dedicato.md).

## Schema

```
Visitatore ──HTTPS──▶ Cloudflare ──tunnel ELEFIX──▶ Caddy (ELEFIX) ──▶ container dell'istanza
                                                                         gunicorn + run_scheduler
                                                                         ├─ /            sito pubblico (client)
                                                                         ├─ /gestione/   pannello organizzatore (admin)
                                                                         ├─ /api/...     API: biglietteria, giochi, utenti
                                                                         ├─ /admin/      admin Django
                                                                         └─ /media/      upload (volume)
                                                                                │
                                                                     Postgres + Redis dell'istanza

Pagamenti  browser ──▶ Stripe Payment Element (account Connect dell'organizzatore)
           sito ──▶ broker pagamenti ELEFIX ──esito firmato──▶ /api/v1/payments/internal/payment-update/
Email      coda del sito ──▶ broker email ELEFIX (massimo 30 al minuto per istanza)
Wallet     sito ──▶ add-on Google Wallet di ELEFIX ──▶ Google
```

I biglietti si emettono solo quando arriva l'esito firmato del pagamento, mai al ritorno dalla pagina di pagamento.

## Domini

| | Valore | Note |
|---|---|---|
| Sito della festa | `busthorror.com` | Dominio personalizzato "BYO": si collega dalla pagina dell'istanza ELEFIX, che mostra il CNAME da creare e lo verifica. Per `www` serve un secondo record o un redirect |
| Staging | una seconda istanza ELEFIX, es. slug `busthorror-staging` | Pagamenti in modalità test, email solo agli indirizzi in `STAGING_EMAIL_ALLOWLIST` |
| Giochi | `busthorror.com/giochi/...` | Prendono il posto di `zucco.getinvolvd.com` ed `escape.getinvolvd.com` |

- **Da non usare:** `getinvolvd.com` e `www.getinvolvd.com`, che sono il sito vetrina di ELEFIX.
- Le email partono dal broker email di ELEFIX. Se il mittente deve essere un indirizzo `@busthorror.com`, va configurato lì: da verificare.

## Stack

*Decisa il 2026-12-26.* Si tiene GetInvolved e lo si sistema, niente riscritture.

| Parte | Scelta |
|---|---|
| Backend | Django + DRF + PostgreSQL 16; gunicorn 3 worker × 4 thread più un processo per i job pianificati, nello stesso container |
| Area "app" (acquisto, i miei biglietti, PR, scanner, pannello) | React + Vite + TypeScript, Material UI |
| Pagine pubbliche (home, evento, giochi) | Stessa SPA. Il tema horror con CSS nostro è **ancora da fare** |
| Anteprime social | Django serve `index.html` con titolo, descrizione e immagine Open Graph giusti per ogni pagina pubblica |
| Pagamenti | Stripe Connect tramite ELEFIX: PaymentIntent e Payment Element nel browser. In locale ci sono chiavi Stripe di test proprie |
| Email con PDF | Coda nel database e job ogni 30 secondi che invia tramite il broker ELEFIX, al massimo 25 email al minuto. Niente Celery |
| Titolo fiscale | Modulo a parte: piano A con provider via API, piano B (predefinito) con "titolo battuto" nello scanner. Il nostro biglietto vale sempre da solo |
| Giochi | HTML5 Canvas statico; classifiche e obiettivo di comunità come API Django |
| Monitoraggio | Log ed eventi di ELEFIX; Sentry facoltativo per le eccezioni |
| Infrastruttura | Istanza ELEFIX (manifest `elefix.yaml`, Dockerfile unico) |

Scartati:
- Next.js o un altro rendering lato server: vorrebbe dire riscrivere il frontend e aggiungere un server Node;
- il passaggio da JWT a sessioni, per ora: funziona, se ne riparla dopo.

## Stato del lavoro

*Aggiornato al 2026-12-26.* Tutto il lavoro sta su branch con PR da aprire verso `main`. Su `main` non è stato unito ancora niente.

| Repo | Branch | Contenuto |
|---|---|---|
| GetInvolved | **`integrazione/busthorror`** | **Tutti i branch qui sotto uniti e rivisti.** 304 test del backend (più 117 di concorrenza), 49 + 42 del sito, 14 + 4 del pannello, build verdi. È il branch da cui aprire la PR verso `main` |
| GetInvolved | `chore/pulizia` | Smette di tracciare `db.sqlite3`, `staticfiles` e `test-results`; tolto lo script con una password in chiaro |
| GetInvolved | `feat/elefix-prodotto` | Manifest ELEFIX, Dockerfile unico, impostazioni di produzione, `/gestione/`, anteprime social, job in un processo dedicato |
| GetInvolved | `feat/biglietteria-stripe` | Ordini, pagamenti tramite ELEFIX, coda email, PDF, titolo fiscale, API dello scanner, rimborsi, client Wallet, statistiche |
| GetInvolved | `feat/client-acquisto` | Acquisto dal sito con Payment Element, pagina d'ordine, i miei biglietti, pulsante Wallet, cattura del link PR |
| GetInvolved | `feat/admin-biglietteria` | Scanner offline a schermo intero, ordini e rimborsi, vendite, collegamento Stripe tramite ELEFIX |
| GetInvolved | `feat/programma-pr` | Codici e link dei PR, sconti, provvigioni con storno, area PR nel sito, gestione nel pannello |
| GetInvolved | `feat/giochi-classifiche` | Partite con token firmato, controlli anti-imbroglio, classifiche, cesto della comunità, SDK per i giochi |
| GetInvolved | `feat/giochi-verifica-zucco` | Il server rigioca le partite di Zucco con `sim.js` |
| ELEFIX | `feat/addon-google-wallet` | Add-on Google Wallet (v0.61.0), 32 test |
| Halloween 2027 | `feat/zucco-sito` | Zucco usa partite e classifiche del sito quando gira lì; su `zucco.getinvolvd.com` resta tutto com'è |

Nell'integrazione la revisione ha corretto:
- biglietti emessi anche con un pagamento inferiore al totale;
- tentativi di login senza limiti;
- posti bloccabili con molti ordini non pagati;
- esiti di pagamento persi se il processo si ferma a metà;
- PDF di biglietti annullati ancora scaricabili;
- formule nel CSV dei pagamenti PR;
- classifica PR che mostrava gli eventi in bozza.

I problemi minori ancora da valutare sono in `docs/ELEFIX.md` di GetInvolved, sezione "Noti, da valutare".

La copia di GetInvolved in `C:\Users\marco\GetInvolved` era ferma al 19 dicembre 2025 (`f7f7a71a`), molto indietro rispetto a GitHub. La biglietteria di novembre, scritta su quella base, è salvata nel commit locale `25aceb94` del branch `feature/biglietteria` ed è stata portata sui branch qui sopra. I 19 branch vecchi (codex, jules) già contenuti in `main` sono stati cancellati da GitHub.

## Il picco di vendite

Il momento critico è l'apertura dell'early bird: molti accessi in pochi minuti.

- Cloudflare tiene in cache i file del sito (`/assets/`, immutabili), quindi al server arrivano soprattutto le chiamate API.
- I posti si prenotano per 30 minuti con un blocco sul database: non si vende oltre la capienza.
- **Email:** il broker ELEFIX ne accetta al massimo 30 al minuto. Con 500 ordini nei primi minuti, le email dei biglietti partono nell'arco di circa 20 minuti. Nel frattempo i biglietti sono già visibili nella pagina dell'ordine e in "I miei biglietti".
- Test di carico su **staging** a luglio 2027 (es. con k6 o Locust), controllando che ELEFIX resti reattivo: la macchina è la stessa.
- I test di concorrenza della biglietteria vanno rilanciati su PostgreSQL: finora sono stati provati solo su SQLite.
- **Niente aggiornamenti dell'istanza** nelle 24 ore prima dell'apertura delle vendite e nella settimana della festa.

## La sera della festa

- Lo scanner funziona anche **offline**: se cade la connessione nel locale, l'ingresso continua e i check-in si sincronizzano quando torna la rete.
- Prima di aprire le porte, aprire lo scanner su tutti i telefoni con rete buona, così scaricano l'elenco dei biglietti.
- Piano B del titolo fiscale: a ogni ingresso si batte lo scontrino e lo scanner segna "titolo battuto". A fine serata gli scontrini devono tornare con gli ingressi.
- Chi ha accesso a ELEFIX deve essere raggiungibile durante la serata.

## Checklist

- [x] Dominio: `busthorror.com` (2026-12-26)
- [x] Stack decisa (2026-12-26)
- [x] Titolo fiscale: piano A o B (2026-12-26)
- [x] Repo GetInvolved: base scelta (`origin/main`), file generati non più tracciati, branch vecchi cancellati
- [x] Prodotto ELEFIX, biglietteria, giochi e add-on Wallet sui loro branch
- [x] Interfaccia d'acquisto, pannello organizzatore (scanner, rimborsi, vendite, collegamento Stripe) e programma PR
- [x] Chi può creare eventi: solo gli admin (2026-12-27). Il ruolo `Base` di chi si registra non ha più `events.create`, `events.edit_own` e `events.delete_own` (GetInvolved `578ef106`, migrazione `api` 0018)
- [ ] Vetrina allestibile per evento ed evento in vetrina scelto dal pannello (`feat/vetrina-evento`), che converte anche i resti della vetrina multi-evento: la home elenca gli eventi pubblici invece di essere la pagina della festa, l'onboarding chiede la città "per consigliarti eventi vicino a te", `/event/:id` e `/api/event/public/` ragionano ancora su più eventi. Elenco nel README di GetInvolved
- [ ] Decidere dove stanno i file dei giochi sul sito (proposte nel README di Zucco)
- [ ] PR verso `main` riviste e unite: GetInvolved da `integrazione/busthorror`, ELEFIX da `feat/addon-google-wallet`, repo della festa da `docs/sito-busthorror` e `feat/zucco-sito`
- [ ] **Cambiare la password che era in chiaro in `backend/test_jwt.py`**: è nella cronologia del repo su GitHub
- [ ] Prima build Docker provata (non ancora fatta: Docker era spento)
- [ ] Prodotto `getinvolved` creato a catalogo su ELEFIX e prima versione con tag
- [ ] Istanza di staging, poi istanza `busthorror`
- [ ] `busthorror.com` collegato all'istanza, `www` compreso
- [ ] Account Stripe dell'organizzatore collegato tramite ELEFIX
- [ ] Add-on Wallet: service account Google, variabili in ELEFIX, add-on attivato sull'istanza, primo pass di prova
- [ ] Provider SIAE scelto entro marzo 2027, oppure piano B confermato ([ricerca](../05_Biglietteria/ricerca-provider-titoli-api.md))
- [ ] Test di concorrenza rilanciati su PostgreSQL
- [ ] Tema horror delle pagine pubbliche
- [x] Zucco pronto per le classifiche del sito, con verifica lato server
- [ ] Giochi pubblicati su `busthorror.com/giochi/`
- [ ] Test di carico su staging (luglio 2027)
