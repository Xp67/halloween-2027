# La fuga di Zucco

Il primo gioco del sito: un runner a tema Halloween, grafica 16 bit a 320×180. Zucco, un festaiolo adulto con la testa di zucca e una lanterna, scappa di notte da un cimitero, e la notte si fa sempre più nera. Il genere è quello del dinosauro di Chrome, ma personaggio, grafica e nome sono nostri, come chiede il [README della sezione](../../README.md).

## Provarlo

```sh
npm install   # scarica pixelfx da GitHub
npm start     # http://localhost:5177
npm test      # logica di gioco, compresi i bot che misurano la durata delle partite
```

## Regole

| | |
|---|---|
| Comandi | Salto (tenere premuto per saltare più in alto), scivolata, in aria la scivolata fa scendere prima |
| Salto | Un tocco rapido fa sempre un salto vero: 36 px nella corsa, abbastanza per il piano di sopra nel duello. Premuto in volo vale per 200 ms dopo il rilascio, o finché il tasto resta giù, e parte appena Zucco tocca terra |
| Tastiera | Spazio, freccia su, W per saltare; freccia giù, S per scivolare; Esc o P per la pausa |
| Telefono | A destra Salta sopra Scivola, a sinistra la Mazza, che c'è solo nel duello. Toccare il gioco fa saltare |
| Vita bassa | Con una vita o meno i bordi dello schermo pulsano di rosso come un battito, più forte sotto mezza vita. Con il movimento ridotto restano rossi senza pulsare |
| Vite | 3. Ogni colpo fa esplodere l'ostacolo e dà 1,5 secondi di invulnerabilità. Nel duello col boss si perdono a frazioni: 1/4 per un lancio, 1/2 per una manata |
| Punti | 1 ogni 12 px percorsi, 10 per caramella, 100 per ostacolo rotto con la luna piena, che compaiono sul punto del colpo. Tutti passano dal moltiplicatore |
| Luna piena | Con 20 caramelle, per 6 secondi: Zucco rompe tutto, più veloce, punti raddoppiati, e il buio sparisce. Ogni ostacolo rotto di fila alza di una nota il suono del colpo |
| Moltiplicatore | Parte da ×1,00 e non scende mai sotto. +0,01 per ogni caramella presa, +0,10 per ogni homerun del duello, −0,10 per ogni caramella saltata, −0,30 per ogni vita persa, in proporzione per le frazioni di vita. Vale per i punti che arrivano da quel momento: quelli già fatti restano |
| Tre lune di fila | Tre lune piene senza perdere vite: se manca una vita torna, con tutte le vite sono 1.000 punti, moltiplicati. Il conto riparte da zero dopo il premio o dopo un colpo |
| Buio | Negli stage pari dal quarto: per circa 14 secondi si vede bene solo nel cerchio della lanterna |

## Stage

Ogni stage dura 20 secondi e va 32 px/s più veloce del precedente, senza limite: nessuna partita può durare per sempre. Al cambio c'è una tregua di 1,3 secondi senza ostacoli nuovi.

| Stage | Velocità | Ostacoli nuovi | Atmosfera |
|---|---|---|---|
| 1 | 135 | Lapidi, croci | Tramonto |
| 2 | 167 | Recinto, pipistrelli | Notte |
| 3 | 199 | Ragni, mani di zombie | Notte |
| 4 | 231 | Demone evocato, fantasmi | Luna di sangue, primo buio |
| 5 | 263 | Lapidi doppie, lapide con pipistrello sopra | Prime mani nere |
| 6 | 295 | Ragni doppi | Abisso |
| 7 | 327 | | La vista avanza, arriva l'orda |
| 8 e oltre | +32 | | L'orda cresce, le mani diventano più furiose |

Il fondo si scurisce di continuo fino allo stage 7, ma gli ostacoli no: hanno un bordo chiaro e lo sfondo non contiene mai sagome che sembrano ostacoli.

Con un bot che sbaglia come una persona la durata mediana è di circa 150 secondi, fino allo stage 8. Va confermata con persone vere: dallo stage 7 in poi si vede anche meno lontano.

### Il finale

Alla fine del decimo stage (200 secondi) gli ostacoli finiscono: mani e orda si ritirano, la musica si spegne e Zucco rallenta fino a camminare verso una casa con il cartello «Festa Halloween» e il logo GetInvolved. Si frena solo con l'ultimo ostacolo alle spalle, perché a passo d'uomo non si potrebbe più saltarlo. Davanti alla casa Zucco si ferma: silenzio, una prima scossa, poi il terremoto cresce a ondate per oltre tre secondi con sassi, polvere e luci che saltano. Al culmine la terra si ferma, la casa resta al buio e il Padrone delle Mani gli salta davanti, l'atterraggio spinge indietro Zucco e gli fa arrivare davanti una mazza da baseball. Zucco la prende, la visuale si allarga, compaiono due piattaforme e il gioco diventa un duello.

- Il boss ha 10 vite ed è circondato dalle sue mille mani. Una si protende alla quota giusta con il colpo in pugno e lo scaglia in linea retta: così si vede dove arriverà
- Solo i pipistrelli gli fanno male: arrivano all'altezza delle piattaforme e, colpiti con la mazza, tornano indietro ed esplodono su di lui. Vanno guadagnati con due homerun: da lì il boss lancia solo pipistrelli finché uno non torna indietro, poi il conto riparte da zero. Se ne servissero altri due dopo ogni pipistrello mancato, restando a terra si farebbero homerun all'infinito
- Ossa, teschi e zucche marce si possono colpire e volano fuori con la scritta HOMERUUUNNN!!!: 100 punti e +0,10 al moltiplicatore, che vale dal colpo dopo. Un lancio che arriva addosso toglie 1/4 di vita a Zucco: sotto le zucchette compare una tacca per ogni quarto
- Più vite perde il boss, più i lanci sono veloci e frequenti: da 270 a 390 px/s, con una pausa da 0,95 a 0,5 secondi oltre ai 0,45 di preavviso. Non rallentano più, anche se il boss si cura
- Ogni colpo che Zucco subisce ridà una vita al boss, fino a 10. I 500 punti del colpo al boss si prendono solo quando scende sotto il suo minimo: farsi colpire apposta per ricolpirlo non frutta nulla. Lo stesso per i fuoricampo: pagano due per ogni vita vera tolta al boss, e ogni vita che si riprende colpendo Zucco ne lascia due senza punti né moltiplicatore, in qualunque ordine arrivino colpo e fuoricampo. Senza questa regola (fino alla versione 4) farsi colpire apposta rendeva +0,20 contro −0,075, e un bot che lo sfruttava per 28 minuti arrivava a 494.000 punti contro i 217.000 di una partita perfetta
- **Lo swing** fa un giro intero: dalla spalla scende dietro Zucco, è orizzontale al contatto e risale sopra la spalla. Il colpo vale dalla pressione del tasto: al contatto la posa salta alla mazza orizzontale e tutto si ferma per qualche fotogramma, 4 su un pipistrello e 7 su un fuoricampo. Uno swing prende tutto quello che ha a tiro, e il tasto premuto a fine ricarica non si perde
- **Tre fasi:** 10-7, 6-4 e 3-1 vite. A ogni cambio il boss si sporge verso Zucco e ruggisce per 1,5 secondi, e intanto non attacca. Si sale soltanto: se il boss si cura la fase non scende
- **Angelo Azzurro:** lo preparano dietro il boss uno scheletro e uno zombie, sul bordo destro. In prima fase lo scheletro versa le bottiglie nella boccia, che si riempie man mano che il boss perde vite; in seconda lo zombie mescola. Entrando in terza fase, finito il ruggito, il boss prende il calice e lo vuota: 2,8 secondi senza attacchi, poi +5 vite, una volta sola. Quelle vite pagano di nuovo i 500 punti
- **Mani ai bordi:** 6 a sinistra in prima fase, poi 14 e 26 da tutti i lati dello schermo, con il buio che si stringe. Sono solo grafica e non arrivano mai a Zucco
- **La manata:** dalla seconda fase una mano nera esce dal bordo destro. La corsia lampeggia di rosso per 1 secondo, 0,8 in terza fase, poi la mano la attraversa tutta, si chiude a pugno e torna indietro. Nel 70% dei casi mira il piano di Zucco. Toglie 1/2 vita e non si para con la mazza: bisogna cambiare piano. Tra una manata e la successiva passano 3,5-5,5 secondi in seconda fase e 1,5-3,5 in terza: circa una ogni 6-8 secondi e una ogni 4-6, contando la manata stessa. In terza fase, 4 volte su 10, le mani sono due su corsie diverse: la terza corsia resta sempre libera
- **Lo scambio:** in terza fase un pipistrello rimandato su due va a segno, l'altro il boss lo ribatte. Il campo si svuota: i lanci in volo si dissolvono, le manate si ritirano senza colpire, Elef aspetta e niente parte finché lo scambio dura. Lo schermo si spegne tranne la corsia del pipistrello, la musica resta col solo battito e in alto compare il conto dei colpi, ognuno un tono più acuto del precedente. Il boss ribatte il primo arrivo sempre, poi all'80%, 60%, 40%, 20%, poi mai: in media 2,5 volte, al massimo 5. Ogni ribattuta va più veloce, da 300 a 440 px/s. Quando non ce la fa perde 2 vite, con la scritta DOPPIO COLPO!. Se il pipistrello prende Zucco è un colpo come gli altri (1/4 di vita, il boss si cura); se Zucco cambia piano lo schiva e lo scambio finisce senza danni. Dopo, i lanci ripartono entro 1 secondo
- **Elef:** ogni tanto si affaccia dal colmo del tetto e lancia una vita su una delle due piattaforme. La vita resta 3 secondi, con una barretta che si consuma, e negli ultimi lampeggia. Ridà una vita intera, fino a 3; con tutte le vite vale 250 punti. Compare la prima volta dopo 7 secondi, poi ogni lancio allunga la pausa di 6 secondi: se arrivasse sempre, chi sbaglia molto non cadrebbe mai e il boss che si cura non morirebbe mai
- Battuto il boss la partita finisce con la vittoria: 5.000 punti, 1.000 per ogni vita rimasta e un premio se è stato rapido. Così anche chi vince resta in classifica
- Poi parte la cinematica (`src/cinematica.js`, 26 secondi, si salta con un tocco): Zucco entra in casa, l'orda sta ballando alla festa, al bancone ordina un negroni sbagliato allo scheletro barista, beve e augura buona festa mentre l'inquadratura si chiude su di lui. Si chiude con «GetInvolved ti augura un buon Halloween!». È solo racconto: il punteggio è già definitivo

Nel duello la vista torna tutta a sinistra e Zucco sta a 56 px dal bordo: a destra del boss resta il posto per gli scagnozzi.

Comandi: salto per salire, giù per scendere di un piano, tasto X o freccia destra per la mazza. Su telefono compare il tasto Mazza.

Per provare il finale senza giocare 200 secondi: aggiungere `?boss=1` all'indirizzo, oppure scrivere il codice `PADRONE` nel pannello «?» (costante `CODICE_BOSS` in `src/gioco.js`; vale fino a quando si ricarica la pagina, anche per Rigioca). Queste partite non salvano il record, non propongono la classifica e il risultato resta segnato come prova: il server le rifiuterebbe comunque, perché rigioca da capo.

### Mani nere e orda

Sono **solo grafica**: `sim.js` non le conosce, non tolgono vite e si fermano sempre prima di toccare Zucco. Vivono in `render.js`. L'unica mano che colpisce è la manata del duello, che ha le sue regole in `boss.js`.

- **Mani:** dallo stage 5 escono da un muro d'ombra sul lato sinistro, 3 in più a ogni stage. Puntano tutte a Zucco, ma si allungano davvero solo quelle alla sua altezza: le esterne restano corte. Agitazione e voracità crescono a ogni stage. Con meno vite si avvicinano
- **Vista:** dallo stage 7 Zucco scorre 44 px in avanti sullo schermo. Si sposta solo il disegno: le regole restano uguali, ma si vedono gli ostacoli con meno anticipo
- **Orda:** dallo stage 7 alle spalle di Zucco corrono scheletri, zombie, lupi e diavoletti, con teschi infuocati, occhi e pipistrelli in aria. Fanno a gara a chi lo prende: scattano, si sorpassano, escono dal bordo sinistro e rientrano

## Struttura

| File | Cosa fa |
|---|---|
| `src/sim.js` | Regole del gioco. Niente DOM: gira anche in Node |
| `src/boss.js` | Regole del finale: la scena e il duello |
| `src/cinematica.js` | La scena dopo la vittoria |
| `src/render.js` | Disegna cielo, parallasse, sprite, mani, orda e HUD |
| `src/gioco.js` | `avviaGioco(elemento, { seme, alTermine, classifica })`: monta il gioco in qualunque pagina, restituisce la funzione per smontarlo |
| `src/classifica.js` | Il modulo per il nome e l'elenco dei migliori |
| `src/sito.js` | `opzioniSito()`: sulle pagine del sito, con `window.GiochiSDK`, partite, seme e classifica vengono dal server. Senza SDK ritorna `null` |
| `server/` | La classifica di prova: rigioca la partita e salva nome e punti |
| `src/effetti.js` | Tutti gli effetti pixelfx |
| `src/audio.js` | Musica ed effetti sonori, generati dal browser: nessun file audio |
| `src/sprite.js` | Carica gli sprite nel formato SpriteForge |
| `src/sprite-provvisori.js` | Sprite provvisori, disegnati in codice |

## Classifica di prova

Solo per questa versione: sul sito il nome verrà dal profilo. Quando una partita batte il record personale, quello salvato nel browser, il gioco chiede un nome. Da quel momento solo il tasto Rigioca rinuncia: un tocco sullo schermo non fa perdere il record. Il tasto con la corona mostra i primi dieci in qualunque momento, e chi sta più in basso vede comunque la sua posizione.

- Il server non si fida del punteggio: rigioca la partita con lo stesso `sim.js`, e 12 minuti di gioco costano una decina di millisecondi
- Vale il punteggio migliore di ogni nome, maiuscole e minuscole non contano. La stessa partita entra una volta sola
- Chiunque può usare un nome già preso, se fa più punti: senza profili non c'è modo di distinguerli
- I nomi non sono filtrati. Sono mostrati come testo, quindi non possono iniettare nulla, ma una parolaccia resta finché non la si toglie a mano
- `npm start` serve anche la classifica, con i dati in `.dati/classifica.json`
- Online è il container `classifica`: lo raggiunge solo nginx su `/api/classifica`, e se si ferma il gioco continua a funzionare senza classifica

I dati stanno nel volume `zucco_classifica` e restano anche dopo `docker compose up -d --build`. Per togliere un nome, dalla cartella del gioco sul server:

```sh
docker compose exec classifica node -e '
  const fs = require("fs"), f = process.env.FILE_CLASSIFICA;
  fs.writeFileSync(f, JSON.stringify(JSON.parse(fs.readFileSync(f)).filter((v) => v.nome !== "Nome da togliere")));
'
docker compose restart classifica
```

Per azzerarla: `docker compose exec classifica rm /dati/classifica.json`, poi lo stesso `restart`. Alzando `VERSIONE` le partite già in classifica restano, ma i punteggi con regole diverse non sono confrontabili: conviene azzerarla.

## Per passare al sito

Il sito è busthorror.com (repo GetInvolved): l'app Django `giochi` apre le partite, dà il seme, riceve il risultato, lo **rigioca con una copia di `sim.js`** e tiene la classifica dei nickname. Le API e l'SDK del browser (`window.GiochiSDK`) sono descritti nel suo `docs/API_GIOCHI.md`.

**Pronto.** `src/sito.js` collega il gioco al sito, e `index.html` lo usa da solo:

```js
avviaGioco(elemento, opzioniSito() ?? { classifica: classificaDiProva("/api/classifica") });
```

- Se nella pagina c'è `window.GiochiSDK`, prima di ogni partita (Rigioca compreso) il gioco usa una partita aperta sul server con `GiochiSDK.avviaPartita("zucco")` e il suo seme. La partita si apre in anticipo: la prima al caricamento, la successiva appena ne comincia una, così Rigioca non aspetta la rete. Una partita pronta da più di 10 minuti si rinnova, perché il token scade dopo 31 minuti dall'apertura.
- A fine partita `inviaRisultato` manda punteggio, durata (`tick / 60`), caramelle e `dati`: tutto `risultato(s)`, con seed e input, quello che serve al server per rigiocarla.
- La classifica (tasto con la corona e record personale) è quella del sito, con nickname e punti. Il nome non si chiede più: il modulo non compare e al record si vede subito la classifica con l'esito del server.
- Le partite di prova (`?boss=1`, codice `PADRONE`) non si inviano e non consumano la partita aperta: `avviaGioco` passa `seme({ prova })`.
- Senza accesso o senza nickname si gioca lo stesso, con un seme locale e fuori classifica. Sotto il punteggio e nella classifica compare l'invito ad accedere o a scegliere il nickname. Lo stesso se il server non ha ancora risposto quando si preme Gioca, o se rifiuta il risultato: si vede il motivo, il gioco non si blocca mai.
- Senza `GiochiSDK`, come su zucco.getinvolvd.com, tutto resta com'è con la classifica di prova di `server/`. `server/` e il servizio `classifica` di `docker-compose.yml` restano finché il gioco non è spostato sul sito.
- Nel backend la copia delle regole sta in `backend/giochi/verificatori/zucco/regole/` e si aggiorna con `aggiorna.mjs` (vedi `AGGIORNA.md` lì). **A ogni modifica alle regole** (`VERSIONE` di `sim.js`) va ricopiata e va alzata `versione_regole` del gioco `zucco`, e i due vanno pubblicati insieme.

**Manca, e va deciso: dove stanno i file del gioco sul sito.** Cioè come arrivano nell'immagine di GetInvolved e su quale percorso. Un vincolo c'è: la pagina del gioco deve stare **sulla stessa origine** del sito (busthorror.com), perché `giochi-sdk.js` legge l'accesso dal `localStorage` del sito. Un `<iframe>` da zucco.getinvolvd.com non lo vedrebbe. Due possibilità:

| | Opzione A: copia nel repo GetInvolved | Opzione B: presi da questo repo durante il build |
|---|---|---|
| Come | Uno script come quello delle regole copia `index.html`, `stile.css`, `src/`, `assets/` e `pixelfx/src` in una cartella di GetInvolved (es. `client/public/giochi/zucco/`, o una cartella servita da Django). Il gioco risponde su `busthorror.com/giochi/zucco/`, con `<script src="/static/giochi/giochi-sdk.js">` prima del modulo | Una fase del `Dockerfile` di GetInvolved scarica questo repo a un commit fissato (come oggi `pixelfx` nel nostro `Dockerfile`), calcola l'impronta e mette i file nell'immagine sotto `/giochi/zucco/` |
| Pro | Niente accessi nuovi nel build; quello che va online si vede nel repo del sito; si prova in locale col resto | Una sola copia dei file; il commit fissato dice esattamente che versione è online |
| Contro | Due copie da tenere allineate (come per `sim.js`); il repo del sito cresce di sprite e moduli | Il build deve poter leggere questo repo (se è privato serve un token tra i segreti del build); un aggiornamento del gioco richiede comunque un commit nel repo del sito per spostare il commit fissato |
| Da fare in entrambe | Servire i file con l'impronta nel percorso (`/v/<impronta>/`, vedi «Cache»): Cloudflare tiene in cache del browser `.js` e `.css` per 4 ore. Togliere dalla pagina del sito la classifica di prova (basta che ci sia `GiochiSDK`). Verificare che la pagina non venga presa dal routing del client React | |

Nessuna delle due è implementata.

## Audio

Musica ed effetti nascono nel browser, quindi non ci sono file né licenze. Partono dal primo tocco su Gioca, perché i browser non fanno partire l'audio da soli. Si toglie con il tasto M o con la nota sul pannello.

La musica è un tema unico, nostro, arrangiato come una marcetta macabra che saltella (`suonaPassoCarnevale`): basso oom-pah, campane, xilofono e note che rimbalzano. A ogni stage accelera e si riempie; oltre il nono resta sull'ultima voce. In `src/audio.js` ci sono anche due arrangiamenti alternativi, limpido e cupo (`suonaPasso`), che il gioco oggi non usa.

Il duello ha un tema suo (`suonaPassoBoss`): lo stesso motivo della fuga, in re minore, su un basso che spinge a gruppi di tre, con organo e rintocchi di campana. Attacca appena Zucco prende la mazza e sparisce quando il boss muore. Segue le fasi del boss: a 6 vite accelera e si sdoppia, a 3 sale di un semitono e la cassa raddoppia. Il cambio arriva sempre a fine frase, così non ci sono strappi.

Gli effetti durano meno di mezzo secondo e hanno un posto nello spazio: `luogo()` in `src/audio.js` li mette a destra o a sinistra di Zucco, e quello che è lontano arriva più piccolo, più sordo e con più riverbero. Si sente meglio in cuffia.

| Momento | Effetto |
|---|---|
| Salto, atterraggio, scivolata | Soffio, tonfo e strusciata di terra |
| Mano di zombie | Colpo secco di terra, con le zolle che ricadono |
| Demone | Il cerchio di rune si accende, poi schianto, terreno che cede e ringhio |
| Passaggi | Ostacoli, pipistrelli, fantasmi e ragni passano da destra a sinistra |
| Caramelle | Due note, che salgono se le prendi di fila |
| Colpo, ultimo colpo, ostacolo rotto | Esplosione, schianto di zucca, pietra che si spacca |
| Orda | Ringhi alle spalle, a sinistra, dallo stage 7 |

## Sprite: SpriteForge

Oggi tutti gli sprite sono provvisori, ma hanno già il formato JSON di [SpriteForge](https://spriteforge.tech/docs) (`palette`, `grid`, `frames`). Per sostituirne uno:

1. Salvare il risultato in `assets/sprite/<nome>.json`
2. Aggiungere il nome in `assets/sprite/elenco.json`, per esempio `["lapide", "fantasma"]`

Il codice non cambia: le collisioni non dipendono dalle misure del disegno. Gli sprite a terra poggiano sul suolo con il bordo inferiore. Il bordo chiaro degli ostacoli e quello rosso dell'orda si aggiungono da soli.

| Nome | Fotogrammi | Misure | Soggetto |
|---|---|---|---|
| `zucco_corsa` | 6 | 28×31 | Adulto con testa di zucca intagliata e illuminata, mantello viola, lanterna in mano, corre verso destra |
| `zucco_sale` / `zucco_scende` | 1 + 1 | 28×31 | Lo stesso, in salto: gambe raccolte / gambe distese |
| `zucco_scivola` | 2 | 32×19 | Lo stesso, in scivolata bassa, mantello all'indietro |
| `zucco_ko` | 1 | 14×13 | Solo la testa di zucca a terra, spenta |
| `vita` / `vita_persa` | 1 + 1 | 9×8 | Zucchetta accesa / zucchetta grigia spenta, per l'HUD |
| `lapide` | 1 | 17×23 | Lapide arrotondata, crepata, con muschio alla base |
| `croce` | 1 | 15×33 | Croce di pietra alta su un basamento |
| `recinto` | 1 | 38×20 | Tratto di cancellata di ferro arrugginita |
| `mano` | 1 | 14×26 | Mano di zombie verde con manica strappata, che esce da terra |
| `monticello` | 1 | 20×5 | Mucchietto di terra smossa |
| `pipistrello` | 4 | 22×10 | Pipistrello viola con occhi rossi, ciclo di volo |
| `fantasma` | 4 | 20×25 | Fantasma bianco azzurro, orlo ondulato |
| `ragno` | 2 | 14×7 | Ragno viola visto di fronte, zampe che si muovono |
| `caramella_rosa` / `_verde` / `_gialla` | 2 ciascuna | 13×9 | Caramella incartata, con un bagliore |
| `orda_scheletro` | 4 | 18×27 | Scheletro che corre verso destra, braccia protese |
| `orda_zombie` | 4 | 20×27 | Zombie che corre verso destra, braccia protese |
| `orda_lupo` | 4 | 31×20 | Lupo mannaro al galoppo verso destra, occhi rossi |
| `orda_diavoletto` | 4 | 19×20 | Diavoletto rosso con forcone, salta verso destra |
| `boss_volto` | 3 | 64×64 | Maschera nera cornuta con riflesso rosso: ferma, ruggito, colpita |
| `boss_mano` | 3 | 48×48 | Mano nera gigante: aperta, artiglio, pugno |
| `mazza` | 1 | 30×8 | Mazza da baseball di legno |
| `mazza_in_mano` | 18 | 68×68 | La mazza che ruota attorno alla mano, una posa per ogni tick dello swing (`ANGOLI_SWING` in `costanti.js`) |
| `elef` | 4 | 22×19 | Omino con cappello da festa e camicia lilla, guarda a sinistra: braccia giù, carica, lancia, saluta |
| `scagnozzo_scheletro` | 2 | 22×27 | Scheletro fermo con un braccio teso: basso, poi alzato a versare. Guarda a destra |
| `scagnozzo_zombie` | 2 | 22×27 | Zombie fermo a braccia tese, che mescola. Guarda a destra: il gioco lo specchia |
| `angelo_azzurro` | 3 | 11×11 | Calice da cocktail con drink azzurro e fetta di limone: pieno, a metà, vuoto |
| `piattaforma` | 1 | 60×9 | Lastra di pietra sospesa, con muschio |
| `lancio_osso` / `_teschio` / `_zucca` | 1 ciascuno | 16×8, 8×7, 14×13 | Quello che il boss lancia oltre ai pipistrelli |

Gli ostacoli vanno tenuti chiari: quello che uccide deve leggersi sul fondo scuro. Il demone non è in elenco perché lo disegna pixelfx.

## Effetti: pixelfx

[pixelfx](https://github.com/patch-gg/pixelfx) (licenza MIT) è installato da GitHub. Il commit è fissato in `package-lock.json` e nel `Dockerfile`: se cambia, va aggiornato in tutti e due.

| Momento | Effetto |
|---|---|
| Caramella presa | `impacts/hit-spark` |
| Ostacolo rotto con la luna piena | `impacts/blunt-hit` |
| Colpo | `explosions/small-explosion`, attaccata al terreno: scivola dietro Zucco senza coprire la strada |
| Ultimo colpo | `explosions/cartoon-pow` con la scritta «AHI!» |
| Inizio luna piena | `arcane/mana-burst` in oro |
| Luna piena | `status/haste` con la sagoma di Zucco, solo la parte frontale |
| Demone | `spawn/summon-rise`, con il tempo sincronizzato su `sim.js` |
| Orda in volo | `critters/flying-skull`, `critters/eyeball`, `critters/bat` |
| Boss | `impacts/ground-slam` all'atterraggio, `explosions/small-explosion` sui colpi, `shadow/dark-explosion` alla morte |
| Sfondo | `weather/fog`, `weather/shooting-stars` |

- La scia della luna piena è fatta in `effetti.js`, con la grafica di `status/haste`: ogni immagine sta dove Zucco è passato davvero, quindi se salta quelle dietro restano a terra
- `weather/falling-leaves` e `weather/fireflies` non si possono usare: dipingono uno sfondo pieno sopra la scena
- La polvere di salto e atterraggio è fatta a mano: pixelfx non ha niente di così piccolo
- Per aggiungere un effetto va aggiunta una riga anche alla mappa degli import in `index.html`

## Pubblicazione

Provvisoriamente il gioco sta su **https://zucco.getinvolvd.com**: un container di file statici sul server di ELEFIX, con l'etichetta di Caddy come le istanze, e accanto il piccolo container della classifica. Il tunnel manda già `*.getinvolvd.com` a Caddy, quindi su Cloudflare non serve fare nulla. Finché il container non gira, quell'indirizzo mostra ELEFIX.

Prima volta, sul server:

```sh
sudo mkdir -p /opt/halloween-2027 && sudo chown $USER /opt/halloween-2027
git clone --branch feat/gioco-zucco https://github.com/Xp67/halloween-2027.git /opt/halloween-2027
cd /opt/halloween-2027/14_Giochi_e_Community/giochi/zucco
docker compose up -d --build
docker compose ps
```

Aggiornamento:

```sh
cd /opt/halloween-2027/14_Giochi_e_Community/giochi/zucco
git pull
docker compose up -d --build
```

Per toglierlo: `docker compose down`. Per cambiare nome: etichetta `caddy` in `docker-compose.yml`, senza usare il nome di un'istanza ELEFIX.

**Cache.** Cloudflare fa tenere al browser i `.js` e i `.css` per 4 ore anche se nginx risponde `no-cache`: dopo un aggiornamento chi aveva già giocato si ritrovava i moduli vecchi, e un ricaricamento normale non bastava. Per questo nel container la pagina carica moduli, stile e sprite da `/v/<impronta>/`, dove l'impronta è l'md5 di `src`, `assets` e `stile.css` calcolato nel `Dockerfile`: ogni versione ha percorsi nuovi, che nginx serve con cache lunga. La pagina invece non va mai in cache. In locale (`npm start`) i percorsi restano quelli normali.

## Anti-imbroglio

La partita è deterministica: con lo stesso seed e gli stessi input il risultato è identico. `alTermine` riceve seed, input e punteggio, e `rigioca(seed, input)` rifà la partita da zero. Il server può quindi ricalcolare il punteggio invece di fidarsi del numero che arriva. Effetti, mani e orda non entrano nel calcolo.

- Il seed va dato dal server con la sessione di gioco, tramite l'opzione `seme` di `avviaGioco`: sul sito lo fa `src/sito.js`
- Il backend del sito è in Python: rigioca la partita con un piccolo processo Node e una copia di `sim.js`, come la classifica di prova (dove però il seed lo sceglie ancora il browser). Se Node manca la partita resta valida ma non verificata
- Il rigioco smaschera i punteggi inventati, non i bot che giocano davvero: per quelli restano i controlli manuali sui primi in classifica
- Ogni modifica alle regole deve alzare `VERSIONE` in `sim.js`: le partite vecchie non si rigiocano con regole nuove
