# Ricerca provider per i titoli fiscali via API (piano A)

*Ricerca del 2026-12-26. Nessun provider è stato contattato.*

Obiettivo: trovare un operatore con sistema di biglietteria automatizzata riconosciuto idoneo (carta di attivazione SIAE, trasmissione all'Agenzia delle Entrate) che emetta i titoli di accesso per biglietti venduti e incassati su `busthorror.com`. Il contesto è in [README, "Decisione: titolo fiscale"](README.md#decisione-titolo-fiscale). Scadenza per la scelta: marzo 2027.

Legenda:
- **verificato**: c'è una fonte, linkata;
- **dichiarato**: lo scrive il provider sul suo sito, ma è materiale commerciale;
- **da chiedere**: non si trova, va chiesto al provider.

## In breve

- Nessun provider pubblica una documentazione API aperta per emettere titoli fiscali. Tutti chiedono un contatto commerciale.
- L'unico che scrive in chiaro che **sistemi di terze parti possono vendere ed emettere titoli via web service** è **Boxol Professional (ART4ART srl SB, sistema NTS100)**. Lo stesso sistema, in versioni dedicate, è registrato per **DICE** e **Fever**: vuol dire che ART4ART fornisce già il suo sistema certificato ad altre piattaforme.
- Secondo candidato: **Clappit (Bemils srl, sistema Belive)**, che offre una "private label" sul sito dell'organizzatore. Le API però non sono documentate.
- I marketplace (TicketOne, Vivaticket, TicketSms, DICE, Xceed, Shotgun) vendono sulla loro piattaforma. Nessuno dichiara l'emissione via API per vendite fatte altrove.

## Fonte di base: l'elenco ufficiale dei sistemi idonei

L'Agenzia delle Entrate pubblica l'[elenco dei provvedimenti di idoneità delle apparecchiature per spettacolo e intrattenimento](https://agenziaentrate.gov.it/portale/documents/20143/275176/ELENCO+PROVVEDIMENTI+DI+IDONEITA+2024+08+08.pdf/04f7156e-953b-01f4-3aec-856d26a544c1) (la versione scaricata è **aggiornata all'8 maggio 2026**, malgrado il nome del file). Per ogni sistema dice se è conforme al provvedimento del 27 giugno 2019 e a quali capi.

Chi non compare nell'elenco come titolare (Xceed, Shotgun, Diyticket, Ticketmaster Italia) usa con ogni probabilità il sistema di un altro: va chiesto quale.

Altri titolari nell'elenco, non approfonditi: 3F & Edin (ETES), 18Months (18Tickets), Accesso Italy (SnApp), ALFI (MATCH), Associazione SILB-FIPE (sistema dell'associazione dei locali da ballo), Blunet (TICALO), Club Reservation srl (versione 1.0, luglio 2025), Crea Informatica (WINTIC), Easysoft (EasyTicket), Hexation (Evients), MMM Holding (MTicket), Mida Informatica, MyTickets, Planet srl (Tick@MF, con versioni dedicate "Tickly" e "MIMS"), Secutix, Skidata, Softsolutions, Tixplan (cinema), Trient (Ticket Plus), Zucchetti. **Planet** e **Club Reservation** meritano un secondo giro: Planet perché, come ART4ART, ha versioni dedicate ad altre piattaforme; Club Reservation perché il nome fa pensare al mondo dei locali.

## Tabella comparativa

| Provider (titolare del sistema) | Sistema idoneo | Emette titoli per vendite fatte altrove | Modello di integrazione | Costi | Tempi di attivazione | Documentazione tecnica | Contatti |
|---|---|---|---|---|---|---|---|
| **Boxol Professional** (ART4ART srl SB, P.IVA 03827971205) | **Verificato:** NTS 100 v3.2-3.7 conformi ai Capi II-V; ci sono versioni "3.3 DICE", "3.4/3.7 FEVER", "3.6 The Space" | **Dichiarato sì:** "sistemi di terze parti possono gestire direttamente la vendita di biglietti e abbonamenti", con accesso "tramite web service" ([modulo API](https://pro.boxol.it/it/modulo-api)) | API via web service, e-ticket, controllo accessi, "piattaforme e-commerce personalizzate", "App e WebApp" | da chiedere | da chiedere | Non pubblica: da chiedere | [Modulo "Parla con noi"](https://pro.boxol.it/it#contatto); hello@art4art.it (visto in una pagina di errore, da confermare); Via Meucci 24/i/2, Castel San Pietro Terme (BO) |
| **Clappit** (Bemils srl) | **Verificato:** Belive 5.0-6.1 conformi ai Capi II-V, rinnovati a novembre 2025 | **Dichiarato in parte:** "private label" con la grafica del nostro sito, "la vendita può partire direttamente dalle pagine del tuo sito" ([pagina](https://www.clappit.com/sell-tickets-and-siae-support.html)). API non citate | Private label (pagine loro con la nostra grafica). Integrazioni elencate solo marketing/CRM ([integrazioni](https://www.clappit.com/integration.html)) | Listino a parte, non letto: da chiedere | da chiedere | Non trovata | +39 02 36522969; modulo "write to us"; Cinisello Balsamo (MI) |
| **DICE** | **Verificato:** usa "NTS 100 versione 3.3 DICE" di ART4ART | Non trovato. Vende sull'app DICE | Solo piattaforma propria (da confermare) | da chiedere | da chiedere | Non trovata | da chiedere (sito dice.fm) |
| **Xceed** | Non è nell'elenco come titolare: sistema da chiedere | **Dichiarato in parte:** "biglietteria automatizzata SIAE", "integra il nostro sistema di prenotazione nel tuo sito web" ([business](https://xceed.me/it/business)) | Widget incorporabile, pagina personalizzabile. API non citate | **Dichiarato:** costi di transazione "fino ad un minimo del 3%", avvio gratuito ([pricing](https://xceed.me/it/pricing)); SIAE senza prezzo | da chiedere | Non trovata | Account manager dal sito; [help.xceed.me](https://help.xceed.me/it) |
| **TicketSms** (TicketSms srl) | **Verificato:** Ticketsms 2.1, 3.0, 3.1 conformi ai Capi II-V, rinnovati a ottobre 2025 | Non trovato | Piattaforma propria e app di controllo accessi | da chiedere | da chiedere | Non trovata | info@ticketsms.it, clienti@ticketsms.it (da una segnalazione pubblica, da confermare) |
| **Ciaotickets** (Ciaosystem srl) | **Verificato:** Ciaotickets 1.0-3.0 conformi ai Capi II-V, l'ultima di dicembre 2025 | Non trovato | Piattaforma propria | da chiedere | da chiedere | Non trovata | [Pagina contatti](https://www.ciaotickets.com/contatti) |
| **Liveticket** (Gostec snc) | **Verificato:** LiveTicket 10.0 e "LiveTickt 1.0.0 N" | Non trovato. Vendita su liveticket.it e nei punti vendita | Biglietteria da PC via web, prestampa ([sito](https://www.liveticket.it/index.aspx?Id=8425)) | da chiedere | **Dichiarato:** "attivazione immediata", prova gratuita | Non trovata | +39 0721 862770; info@liveticket.it ([Turismo Roma](https://turismoroma.it/it/node/45600)) |
| **Mailticket** (PGMR Italia srl) | **Verificato:** PERSEO 5.0.5, "sistema integrato di biglietteria, prevendite online e controllo accessi", conforme ai Capi II-V | Non trovato | Circuito di prevendita proprio | da chiedere | da chiedere | Non trovata | da chiedere |
| **Vivaticket** (Vivaticket SpA) | **Verificato:** TMASTER 2.2 (aprile 2026), TLite | Non trovato | Circuito proprio; installazioni su server locali o cloud | da chiedere | da chiedere | Non trovata | ufficiorete@vivaticket.com è solo per i punti vendita ([guida](https://www.aranzulla.it/come-contattare-vivaticket-1534702.html)); canale organizzatori da chiedere |
| **TicketOne** (TicketOne SpA, gruppo CTS Eventim) | **Verificato:** EVAC 3.05, SETA 3.25, eventim.inhouse | Non trovato. Vende "in nome e per conto dell'organizzatore" sul suo circuito | Circuito proprio | da chiedere | da chiedere | Non trovata | [Contatti organizzatori](https://www.ticketone.it/campaign/contatti/) |
| **ticka** | Non trovato con questo nome nell'elenco: da chiedere | Non trovato | Software di biglietteria da installare, con carta SIAE ([pagina](https://www.ticka.it/a-proposito-di-ticka/caratteristiche-biglietterie-automatizzate/175-biglietteria-senza-costi-nascosti.html)) | **Dichiarato:** prezzo unico con software, carta SIAE, installazione e formazione; importi da chiedere | da chiedere | Esiste una pagina "ticka per gli sviluppatori", non letta | Modulo contatti sul sito |
| **Shotgun** | Non è nell'elenco come titolare | Non trovato | Ha una [API organizzatori](https://shotguntheapp.notion.site/Organizer-events-API-e2bb2f2c63fa4caf827a9d4949ae62ae), ma serve a leggere i propri eventi, non a emettere titoli (da confermare: la pagina non si è caricata) | da chiedere | da chiedere | Solo l'API eventi | da chiedere |
| **Diyticket** | Non è nell'elenco come titolare | Non trovato | Non trovato | da chiedere | da chiedere | Non trovata | info@diyticket.cloud (dal sito) |
| **Ticketmaster Italia** | Non è nell'elenco come titolare | Non trovato | Non trovato | da chiedere | da chiedere | Non trovata | da chiedere |

Note sulla tabella:
- "Conforme ai Capi II-V" significa conforme alle parti del [provvedimento AdE del 27 giugno 2019](https://www.studiocerbone.com/modifiche-al-provvedimento-del-direttore-dellagenzia-delle-entrate-n-223774-del-27-giugno-2019-recante-misure-attuative-in-materia-di-vendita-o-qualsiasi-altra-forma-di-collocamento-di-titol/) indicate nell'elenco. Alcuni sistemi lo sono solo per alcuni capi (per esempio SILB-FIPE, Club Reservation). Quale capo serva a noi va chiesto al commercialista.
- Nessuna commissione per biglietto è pubblicata, a parte il "minimo 3%" di Xceed, che non è chiaro se valga anche per la biglietteria SIAE.

## Novità normative da tenere presenti

- **Provvedimento AdE n. 356768 del 25 settembre 2025.** Modifica quello del 2019. Introduce la "lista unica dei titoli di accesso" con il nominativo e vieta di inserirvi altri dati personali. Regola cambio nominativo e rimessa in vendita, che si fanno sul sistema del provider. Fonti: [diritto.it](https://www.diritto.it/biglietti-online-nuove-modalita-identificazione/), [studiocerbone.com](https://www.studiocerbone.com/?p=501093), [edotto](https://edotto.com/articolo/vendita-di-biglietti-online-e-identificazione-degli-utenti-nuove-regole-entrate).
- **Da verificare con il commercialista:** l'obbligo del titolo nominativo nasce per gli spettacoli in impianti con **più di 5.000 spettatori** (legge 232/2016 e legge 145/2018). Se la festa sta sotto quella soglia, il titolo fiscale potrebbe non essere nominativo. Il nostro biglietto resta nominativo comunque, per scelta.
- **Chi è chi.** Nelle regole SIAE l'**organizzatore** è il soggetto d'imposta. Il **titolare del sistema** è chi lo fa funzionare e trasmette i dati ([audizione SIAE 2017](https://agora.ilsole24ore.com/francescoprisco/wp-content/uploads/sites/34/2017/02/SIAE-AUDIZIONE_02.02.2017.pdf)). Il provider ci chiederà quindi i dati fiscali dell'organizzatore: la forma fiscale (vedi [04](../04_Legale_e_Permessi/README.md#1-forma-fiscale-chi-organizza)) va decisa **prima** di firmare.

## Raccomandazione

1. **Contattare per primo Boxol Professional (ART4ART).** È l'unico che dichiara per iscritto la vendita da sistemi di terze parti via web service. Il suo sistema è già fornito in versioni dedicate a DICE e Fever, quindi il modello "piattaforma esterna + sistema certificato ART4ART" esiste già. Il sistema è anche aggiornato e conforme ai Capi II-V.
2. **In parallelo, Clappit (Bemils).** Sistema conforme e rinnovato da poco. Offre la private label: se non c'è un'API vera, potrebbe essere un ripiego (paghiamo da loro, ma con la nostra grafica). Questo però rompe il "nostro sito vende e incassa", quindi va valutato bene.
3. **Secondo giro, se i primi due non vanno:** Planet srl (Tick@MF, con versioni dedicate ad altre piattaforme), Club Reservation srl, TicketSms e Xceed (vicini al mondo dei club).
4. TicketOne, Vivaticket e Mailticket sono pensati per vendere sul loro circuito. Si possono saltare, salvo che offrano un'API per partner (va chiesto solo se gli altri falliscono).

Ordine dei tempi: mandare le email a **gennaio 2027**, raccogliere le offerte entro **febbraio**, decidere entro **marzo**. Altrimenti si va con il piano B.

## Modello di email

> **Oggetto:** Emissione titoli di accesso via API per biglietti venduti sul nostro sito, evento 30/31 ottobre 2027
>
> Buongiorno,
>
> organizziamo una festa di Halloween a pagamento il [30 o 31] ottobre 2027 in [CITTÀ], con una capienza prevista di [N] persone. Vendiamo i biglietti da un sito nostro (`busthorror.com`): il cliente paga con Stripe e riceve un biglietto con QR, in PDF e su Google Wallet.
>
> Cerchiamo un sistema di biglietteria automatizzata idoneo che **emetta il titolo di accesso fiscale a ogni vendita fatta sul nostro sito**, tramite API o web service, senza far passare il cliente dalla vostra piattaforma. Vorremmo sapere:
>
> 1. Potete emettere titoli fiscalmente validi per vendite fatte e incassate su un sito esterno? Con quale sistema e quale versione (provvedimento di idoneità)?
> 2. Come funziona l'integrazione: API REST, web service SOAP, webhook? Avete una documentazione tecnica e un ambiente di test?
> 3. Cosa ci restituisce la chiamata di emissione: sigillo fiscale, numero progressivo, codice da mettere nel QR? Possiamo usare il nostro QR e il nostro PDF, o il titolo deve essere il vostro?
> 4. Come si gestiscono annullamenti, rimborsi e cambio nominativo via API?
> 5. Il controllo accessi va fatto con la vostra app, o possiamo usare il nostro scanner e comunicarvi gli ingressi?
> 6. Chi tiene la carta di attivazione SIAE e chi trasmette i riepiloghi all'Agenzia delle Entrate? Cosa dobbiamo fare noi come organizzatori?
> 7. Gestite anche la vendita in cassa la sera e gli omaggi?
> 8. Costi: commissione per titolo, canoni, costi di attivazione, eventuali minimi.
> 9. Tempi di attivazione e cosa vi serve da parte nostra (dati dell'organizzatore, contratto, documenti).
> 10. Il titolo deve essere nominativo per un evento della nostra capienza? Quali dati del cliente dovete ricevere, e con quale ruolo privacy (titolare autonomo o responsabile del trattamento)?
>
> Ci servirebbe una risposta entro [DATA, es. 15 febbraio 2027], perché dobbiamo chiudere lo sviluppo della biglietteria a marzo.
>
> Grazie,
> [NOME] — [RAGIONE SOCIALE] — [EMAIL CONTATTO] — [TELEFONO]

## Fonti

- [Elenco provvedimenti di idoneità, Agenzia delle Entrate (aggiornato all'8 maggio 2026)](https://agenziaentrate.gov.it/portale/documents/20143/275176/ELENCO+PROVVEDIMENTI+DI+IDONEITA+2024+08+08.pdf/04f7156e-953b-01f4-3aec-856d26a544c1)
- [Boxol Professional, modulo API](https://pro.boxol.it/it/modulo-api) · [titoli personalizzati](https://pro.boxol.it/it/titoli-di-accesso-personalizzati) · [Boxol, chi siamo](https://www.boxol.it/help/hboxol/help.aspx?IDCategoria=70)
- [Clappit, vendita e SIAE](https://www.clappit.com/sell-tickets-and-siae-support.html) · [sistema certificato](https://www.clappit.com/news/siae-certified-ticketing-system.html) · [integrazioni](https://www.clappit.com/integration.html)
- [Xceed business](https://xceed.me/it/business) · [Xceed pricing](https://xceed.me/it/pricing)
- [Liveticket, biglietteria per organizzatori](https://www.liveticket.it/index.aspx?Id=8425) · [Liveticket su Turismo Roma](https://turismoroma.it/it/node/45600)
- [ticka](https://www.ticka.it/a-proposito-di-ticka/caratteristiche-biglietterie-automatizzate/175-biglietteria-senza-costi-nascosti.html)
- [TicketOne, contatti](https://www.ticketone.it/campaign/contatti/)
- [Shotgun, API eventi organizzatori](https://shotguntheapp.notion.site/Organizer-events-API-e2bb2f2c63fa4caf827a9d4949ae62ae)
- [Provvedimento AdE 356768/2025, commento su diritto.it](https://www.diritto.it/biglietti-online-nuove-modalita-identificazione/) · [testo coordinato su studiocerbone.com](https://www.studiocerbone.com/modifiche-al-provvedimento-del-direttore-dellagenzia-delle-entrate-n-223774-del-27-giugno-2019-recante-misure-attuative-in-materia-di-vendita-o-qualsiasi-altra-forma-di-collocamento-di-titol/)
- [Audizione SIAE alla Camera, 2 febbraio 2017](https://agora.ilsole24ore.com/francescoprisco/wp-content/uploads/sites/34/2017/02/SIAE-AUDIZIONE_02.02.2017.pdf)
