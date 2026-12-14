# Memento Elite Restaurant · V19

Edizione del 14 dicembre 2026. La galleria della villa si apre in `/#galleria`. Il percorso prosegue tra i piatti della casa e le etichette di `/#cantina`. Il brindisi si vede in `/#eventi`, il libro della villa in `/#ospiti` e i contatti di Studio Memento in `/#contatti`.

## Avvio e pubblicazione

Usa Node 22.12 o una versione più recente compatibile con Vite 7 e npm. Dalla cartella che contiene `package.json` esegui i comandi seguenti.

```sh
npm ci
npm run dev
```

Per controllare la build di produzione in locale usa i comandi seguenti.

```sh
npm run build
npm run preview
```

Su Vercel seleziona il progetto estratto, il preset Vite, il comando `npm run build` e la directory di output `dist`. Per un hosting statico puoi servire direttamente il contenuto di `dist` alla radice del dominio. Apri l’indirizzo HTTP del server per visualizzare correttamente le risorse.

## Prima di rendere pubblico il sito

- La demo usa i dati di Studio Memento in `data/studio.ts` per menù, footer, email, telefono e mappa. Il numero dello studio è +39 328 5454 661. Gli orari in questa versione sono da lunedì a venerdì dalle 14.00 alle 18.00.
- Il pulsante Prenota apre la sezione contatti della demo. Imposta `VITE_SALA_PHONE` in formato internazionale con il segno + per attivare la chiamata alla sala. Il pulsante di Eventi privati segue la stessa impostazione.
- Per le anteprime social configura `VITE_SITE_URL` con il dominio completo. In locale puoi usare `.env.local`. Su Vercel configura le variabili del progetto e rilancia la build.
- Per adattare la demo a un ristorante aggiorna la directory e l’invito finale in `App.tsx`, le schede in `components/Studio.tsx` e i riferimenti dello studio in `data/studio.ts`.
- Storia, testimonianze e immagini della casa sono materiale di un concept. Verifica gli elementi da usare a fini commerciali, i profili social e il materiale autorizzato per il libro degli ospiti.

## Come funziona il racconto

Una sedia portata da casa lega la vendemmia di Ada ed Emilia alla prima cena di Matteo. La sua curva ritorna nei filari, intorno alla ceramica e nella volta della cantina. Il colore di partenza del foglio è il vaniglia `#F6EAD3`. Testi e linee usano inchiostro noce `#462B1D` e rame `#84522D`. Il verde appartiene alla ceramica, ai filari e alle fotografie della sala.

### Gesti e scorrimento

Il telefono gestisce lo scorrimento verticale, l’inerzia e lo zoom a due dita. Sul portatile il movimento orizzontale a due dita seleziona un elemento per gesto. La pagina mantiene la risposta nativa del trackpad e usa Lenis per gli scatti della rotella. Su dispositivi ibridi con schermo tattile resta attivo lo scorrimento nativo.

- Nella galleria e sul bancone trascina la fila di foto. Puoi invertire il gesto anche mentre la foto si sta assestando.
- Nella carta scorri sui nomi per cambiare categoria e sul piatto per passare alla portata successiva o precedente. Il gesto laterale mantiene la posizione verticale della pagina.
- In cantina scorri sul calice per cambiare un vino alla volta. Un trascinamento lungo sulla fila delle bottiglie copre più etichette.
- Negli eventi scorri sull’ovale per cambiare scena. Negli ospiti scorri sulla foto o sulla citazione. Quando le miniature superano lo spazio disponibile, la fascia scorre liberamente e il timer resta in pausa durante il movimento.

La direzione, la soglia e il rilascio sono gestiti da `lib/gestures.ts`. I collegamenti con le viste si trovano in `lib/useSwipe.ts`. Esegui `node tools/check-gestures.mjs` per simulare movimenti, inversioni, inerzia e annullamenti. Per la verifica su dispositivi fisici prova anche il cambio di orientamento, lo zoom a due dita e un trascinamento diagonale iniziato su un pulsante.

### Dalla villa alla cucina

La firma entra in alto a sinistra mentre le rondini attraversano i filari. Nell’album della villa la scelta della foto è manuale. Seguono le date della casa e la sedia che si disegna fra loro. Le dimensioni reali di ogni capitolo governano lo scorrimento. Le cornici si formano attorno alle singole fotografie e lasciano visibile il foglio continuo.

La vite in `lib/botany.ts` cresce in funzione dello scroll. In `components/ui/Signature.tsx` i due tratti partono dai margini e seguono il piede della nuova apertura. Quando si sfoglia l’album, le estremità seguono la posizione e la larghezza delle due foto che si passano il centro della scena.

Ogni fotografia resta montata con la propria immagine e il proprio profilo esterno in `components/ui/AlbumRim.tsx`. La finestra della foto e i tratti di bronzo e oro usano le stesse misure. Gli angoli superiori si curvano fino a formare l’arco mentre il riflesso percorre il bordo. In `components/House.tsx` la distanza del trascinamento determina la posizione della striscia. Al rilascio, la velocità finale e lo smorzamento guidano il ritorno al centro. Anche il passaggio dall’ultima foto alla prima segue questa regola. Con il movimento ridotto la scelta si applica subito.

In `components/ChefStory.tsx` la fotografia principale è `public/media/brigata.webp` (1942 × 809) con una variante larga 1080 pixel. La fascia sul legno riunisce orto, assaggio, brodo filtrato, acetosella, servizio e gubana. Le sei immagini in `moments` usano la cornice `PrintOutline`. La loro posizione segue il tratto fra il 19% e il 92% del passaggio della sezione. Il movimento copre 2,72 foto su desktop e 4,65 su schermi fino a 845 pixel. Trascinamento e frecce della tastiera spostano la fascia senza bloccare la pagina. Con movimento ridotto resta il controllo manuale.

In `styles/memoirs.css` il bordo superiore della fascia è al 72,4% del fotogramma. Su telefono il rivestimento in legno prosegue sotto il gruppo per mostrare due fotografie leggibili alla volta. Se cambia la foto principale verifica la posizione del ripiano su entrambe le larghezze. Alla fine della sequenza i due cucchiai introducono l’assaggio e la prova del piatto alla finestra. I vecchi collegamenti `#chef` e `#ricordo-1` fino a `#ricordo-3` portano a `#team`.

### Le cinque portate

`lib/tasting.ts` misura la posizione e il diametro delle ceramiche. Sei tratti collegano i piatti fra loro e alle estremità del percorso. Cinque seguono i bordi esterni e altri cinque lasciano una traccia più chiara sul lato opposto. In `studies` regola `arrive` e `leave` per gli angoli di ingresso e uscita, `depth` per la dimensione del segno, `swing` per la curvatura del raccordo ed `echo` per l’estensione della seconda traccia.

In `components/MenuJourney.tsx` l’avanzamento è la distanza verticale già percorsa nel menù, misurata al 79,4% dell’altezza dello schermo e divisa per l’altezza del percorso. I valori nella tabella indicano i centri delle cinque portate. Poco prima del centro, la ceramica emerge al 64% della misura finale, raggiunge il 101,4% e si posa al 100%. Si raddrizza di 21° e ruota di 13° in direzione alternata. Il nome risale di 32 pixel, seguito dalla descrizione e dall’abbinamento.

| Progresso | Posizione | Portata | Vino abbinato | Tinta |
| --- | --- | --- | --- | --- |
| 10% | Sinistra | Capesante alla piastra | Brut Cuvée | Ocra |
| 30% | Destra | Risotto alla Ribolla Gialla | Ronco delle Cime | Oro paglierino |
| 50% | Sinistra | Trota alla brace | Ronco delle Cime | Rame |
| 70% | Destra | Sella di cervo al ginepro | Schioppettino di Cialla | Rosso vino |
| 90% | Sinistra | Gubana tiepida | Ramandolo | Miele |

I cinque file originali `public/media/piatto-*.webp` restano al centro di ogni composizione. Le fotografie ravvicinate in `public/media/menu` restano a disposizione in archivio. Ombre di contatto e riflessi si regolano in `styles/journey.css`. La preferenza di sistema per il movimento ridotto sospende la rotazione automatica e mostra subito tutte le portate e il disegno completo. Nel menù di carta usa le frecce destra e sinistra per cambiare categoria e le frecce su e giù per cambiare piatto quando un nome ha il focus.

### Sostituzione delle foto della carta

Le venti immagini in `public/media/carta` misurano 1260 × 540 pixel. Per ogni identificativo la tabella `rims` in `components/ui/PlatePrint.tsx` descrive centro orizzontale, centro verticale e i due raggi in pixel. La maschera lascia opaca la ceramica fino al bordo e sfuma la tovaglia esterna. L’ombra viene proiettata sulla pagina dopo il caricamento della fotografia.

Quando cambi una fotografia, verifica il profilo del nuovo piatto, la corrispondenza dell’identificativo e le due traduzioni. Controlla la stessa voce da un collegamento diretto, dal menù di navigazione e cambiando categoria. `node tools/check-content.mjs` controlla file e abbinamenti.

### La carta

Nella degustazione il nome del vino è stampato sotto ciascuna portata. `components/FullMenu.tsx` impagina invece venti piatti in quattro categorie. Sul foglio a sinistra stanno i nomi e gli ingredienti, su quello di fronte il piatto intero. I piccoli rombi ai lati del nome indicano la scelta. Sul telefono si legge una sola pagina e gli ingredienti si trovano sotto il piatto scelto. Scorri di lato sui nomi per voltare la pagina o sulla foto per cambiare piatto. La pagina in movimento resta esclusa dalla navigazione da tastiera.

In `components/FullMenu.tsx` la copertina, il profilo di `PrintOutline`, il dorso e i fogli appartengono allo stesso piano prospettico. Durante lo scroll il libro ruota come un oggetto unico. Soltanto durante il cambio di categoria un foglio si volta sul dorso in 610 ms. In `styles/menu.css` i filetti seguono le pagine tramite `--ink-mount`. Titoli, piatti e categorie riprendono la luce dell’oro definita in `styles/gilding.css`. Il segno sotto la categoria attiva usa `--ink-rule`. Per verificare l’allineamento, controlla l’angolo superiore destro quando la carta occupa un terzo della finestra, poi sfoglia le quattro categorie.

Il riflesso della pagina destra in `styles/atelier.css` segue il puntatore e lo scorrimento. Il centro della luce cambia posizione nello spazio del foglio intero. I riflessi sulle fotografie della sala hanno una sola estensione e il loro spostamento rimane fra gli estremi della superficie.

### Il vino nel calice

La prima bottiglia è lo Schioppettino di Cialla. `lib/etching.ts` ricava la densità del tratteggio da `public/media/art/incisione.webp` e la usa come trasparenza dell’inchiostro. La carta visibile fra i tratti appartiene alla pagina. Le volte, i tralci e le botti restano ai lati del calice. Una linea di rame si posa sotto il piede. Per ciascuna dimensione la stampa si calcola una volta. Su telefono i due margini si restringono attorno alla scena centrale.

La composizione si regola in `styles/cellar.css`. Alle proporzioni desktop ordinarie la scena occupa il 73% dell’altezza utile e il disegno misura 1,32 volte quella quota in larghezza. Alle proporzioni verticali, durante la pausa tra due servizi la camera avanza del 18,5%. Il perno si trova a 713 unità su 800, in corrispondenza del piede. Quando il collo si abbassa il campo si allarga per lasciare spazio al fondo della bottiglia. Il titolo del vino entra insieme al piede del calice.

In `components/WineFan.tsx` il primo servizio comincia al 32,5% del passaggio della scena. Lo scroll avvia il gesto indicato in tabella per i vini fermi. La sua durata rimane indipendente dalla velocità di scorrimento. Il lavoro si interrompe se il calice esce dallo schermo o la pagina passa in secondo piano. Con la preferenza di movimento ridotto il calice appare già servito e il gesto si può avviare manualmente.

| Tempo | Movimento |
| --- | --- |
| 0–1,48 s | La base lascia il piano, il collo si avvicina al calice fermo e la bottiglia si inclina. |
| 1,48–3,69 s | Il getto parte dal lato inferiore dell’apertura. La curva tiene conto della gravità e del tempo di caduta. Il livello sale secondo il volume della coppa. |
| 3,69–4,12 s | Il collo si solleva e ruota. Il flusso si restringe, si stacca dal labbro e finisce di cadere. |
| 4,12–5,65 s | La superficie si assesta e la bottiglia riguadagna l’appoggio sul banco. |

Per il Brut Cuvée la bottiglia versa il primo 30% tra 1,48 e 2,61 secondi. Il collo risale per interrompere il flusso. Il secondo passaggio va da 3,55 a 6,12 secondi e l’intero gesto dura 7,80 secondi. Questi tempi sono scelte di animazione. In entrambi i servizi il calice rimane verticale sul piano.

`lib/service.ts` definisce le misure di collo, apertura e fondo per le otto etichette. La geometria ha un riferimento di 1200 × 800 unità. Il flusso nasce dalla stessa rotazione che muove il collo. Per sostituire una bottiglia prepara un WebP con trasparenza di 540 × 1400 pixel e verifica il profilo in `sizes`. Controlla che la base tocchi l’ombra e che il filo nasca dal bordo inferiore.

`lib/refraction.ts` collega le due immagini al programma WebGL 2 di `lib/crystal.frag`. La superficie del vetro rifrange la luce del foglio e i tratti laterali. Il frammento finale usa il colore premoltiplicato per la copertura. Dove la copertura è nulla, i quattro canali hanno valore zero. Il vino si colora secondo lo spessore attraversato dalla luce. L’onda si attenua dopo l’ultima goccia. Sotto i due appoggi rimangono ombre morbide. Su dispositivi privi di accelerazione adeguata, `lib/decanter.ts` usa le stesse traiettorie con un calice vuoto e cinque materiali WebP ricavati dallo shader. In questa modalità i riflessi della carta sono precalcolati.

In `lib/crystal.frag` la funzione `bowl` raccorda il profilo al bordo ellittico della bocca e al polo della coppa. Il bordo interno segue la curvatura anche dove il fondo diventa orizzontale. La funzione `shoulder` comprime l’intensità dei riflessi a partire da 0,79 e conserva le proporzioni tra i canali. I materiali di riserva in `public/media/art/vetro-*.webp` sono stati ricalcolati per la stessa luce.

Le frecce ai lati del calice e della bottiglia passano all’etichetta precedente o successiva. In `styles/cellar.css` i controlli seguono i margini della testata e mantengono un’area attiva di almeno 44 pixel. Usa le miniature, lo scorrimento orizzontale o i tasti freccia, Home e Fine per cambiare vino. Tocca la scena per ripetere il servizio.

### Eventi, ospiti e sala

La sezione si apre sul brindisi. Le altre due scelte mostrano l’arrivo e il servizio alla finestra. Il filmato è un’animazione silenziosa di cinque secondi a 30 fotogrammi al secondo. La sala e gli ospiti sono una fotografia di fondo. Due mani sorreggono i calici per lo stelo. Lo shader calcola le superfici di vetro e vino, i riflessi, le bollicine e l’oscillazione del liquido. I movimenti delle mani sono coordinati con quelli dei calici.

| Tempo | Gesto e luce |
| --- | --- |
| 0–0,6 s | Le candele illuminano la tavola. I calici cominciano a salire ad altezze diverse. |
| 0,6–2,16 s | Il fuoco passa al primo piano. Ciascuna mano accompagna lo stelo con la propria inclinazione. |
| 2,16–3,54 s | Le coppe si toccano e si separano. Il livello del vino si assesta con oscillazioni sempre più piccole. |
| 3,54–5 s | Le coppe scendono fuori campo. La luce e l’inquadratura ritrovano la fase iniziale. |

`components/Evening.tsx` riproduce il video in linea quando l’ovale è visibile e ferma il decoder quando cambia la scheda, il documento è nascosto o la sezione esce dallo schermo. Il comando nella parte bassa alterna pausa e riproduzione. Chi preferisce il movimento ridotto vede prima il fotogramma WebP e può avviare il video.

Il file pronto all’uso è `public/media/serata.mp4`, affiancato dalla copertina WebP. In `tools/serata` si trovano `sala.webp`, `gesto.webp`, lo shader e il programma di rendering. Per produrre di nuovo video e copertina servono Python con ModernGL, un contesto OpenGL 3.3 con EGL e FFmpeg con libx264 e libwebp. Dalla radice del progetto esegui il comando seguente.

```sh
python tools/serata/render.py
```

Per gli ospiti, il punto di vista è quello del commensale. Il bricco entra dall’alto, la forchetta ha appena staccato un boccone di gubana e nel vetro della finestra si riflette la coppia. Le nove immagini generate sono in `public/media/ospiti-*.webp`, con miniature in `public/media/dettagli`. In `components/Guestbook.tsx` ogni miniatura seleziona una foto e la relativa citazione. Si può scorrere lateralmente o usare la tastiera.

In `components/Guestbook.tsx` il valore `intervalMs` imposta un intervallo di 5.000 ms. Il timer riparte dopo ogni scelta manuale e si ferma durante il gesto, fuori vista, a menù aperto e con la scheda nascosta. Il pulsante accanto alle miniature consente di sospendere o riavviare la sequenza. Con movimento ridotto la sequenza attende l’avvio manuale. Le nove citazioni di `data/guests.json` appartengono al libro immaginario della villa. Per sostituirle con recensioni autentiche inserisci il testo autorizzato in entrambe le lingue, aggiorna le immagini e imposta `example` su `false` per le voci sostituite.

Il menù e il footer usano `components/Directory.tsx` per l’indice, gli orari, la mappa di Maniago e i contatti dello studio. I tre collegamenti in `components/Studio.tsx` si aprono dalle incisioni di Facebook, Instagram e Google Maps.

Su telefono la losanga incisa in `lib/lettering.ts` separa i collegamenti del menù. La firma, il cerchio della lingua attiva e le tre pennellate per aprire il menù conservano la stessa finitura. Le spaziature in `styles/gilding.css` lasciano posto ai tratti che escono dalla linea di base, fra cui la p di «privati» e la g di «Design».

Il footer in `App.tsx` riprende la firma, le colline e il volo della sera. Sotto il divisore dorato, la parola «contattaci» apre un messaggio indirizzato allo studio con l’oggetto già compilato. La firma e il collegamento in fondo riportano all’inizio.

### Come regolare il fondo continuo

In `lib/daylight.ts` ogni riga di `studies` associa un elemento della pagina, la quota al suo interno da 0 a 1 e tre colori. Il primo è il fondo, gli altri due sono le luci laterali. I 18 punti si adattano alle dimensioni reali della pagina. Se sposti una sezione, mantieni i riferimenti nello stesso ordine del documento. Per un nuovo piatto personalizza la riga del suo identificativo.

Ogni riga del canvas usa la posizione dello scroll e interpola le due luci vicine con una curva morbida. Una sola superficie opaca, larga o alta al massimo 102 pixel, viene ingrandita dietro il foglio. Le due ombre del fogliame vengono sfumate una volta e proiettate su questa superficie. La grana a risoluzione piena rimane separata. La funzione `density` contiene le zone più scure vicino ai bordi. A parità di vino e dimensioni, risalendo fino allo stesso punto si ritrova la stessa luce.

In cantina `components/WineFan.tsx` cambia `data-vintage` quando cambia la famiglia. In `vintages` si regolano le bollicine dorate, i bianchi paglierini, il macerato ambrato, i rossi dai riflessi di rame e il dolce color miele. Il passaggio dura 810 millisecondi. Se si sfoglia rapidamente, la variazione successiva parte dal colore già visibile. Per vedere la differenza, passa da L’Adelchi al Refosco e poi al Ramandolo.

In `components/ui/Atelier.tsx` e `styles/atelier.css` si regolano il pulviscolo, i riflessi e la scia del cursore. Con il mouse le superfici contrassegnate da `data-lustre` seguono la posizione del puntatore. La scia di rame si estingue in 635 millisecondi e si ferma. Il tocco resta libero per lo scroll e lo swipe. Con movimento ridotto si fermano la scia e i movimenti ambientali, le illustrazioni sono già composte e il cambio di luce del vino è immediato.

### Riflessi e incisioni

Il colore parte dagli inchiostri definiti in `lib/pigment.ts`. In `lib/gilding.ts` la stessa gamma diventa una finitura dorata. Sui titoli resta una zona di riflesso permanente. Durante l’ingresso un secondo riflesso si sposta sulle lettere. Le lettere animate degli anni e del titolo del menù condividono la stessa sorgente di luce. Le scritte più piccole, come i nomi delle portate sulla carta, hanno luci più strette. Un tratto sottile sotto la categoria attiva guida la lettura della carta.

In `lib/social.ts` ogni simbolo ha un profilo, un’incisione a tratteggio e un bordo che riprende la pressione del pennello. I rametti seguono la curvatura del cerchio. In `lib/impression.ts` la forma completa viene preparata una volta per misura. Durante lo scroll il disegno si scopre nel verso di ciascuna curva. Al di fuori della zona di lettura la copia di lavoro viene liberata.

### Scorrimento e immagini

- In `styles/globals.css` la sfocatura graduale sui bordi superiore e inferiore usa quattro livelli su desktop e due su schermi piccoli o con puntatore poco preciso. Ogni livello sfuma a zero. Il colore dello sfondo rimane inalterato. Il contrasto sui passaggi scuri si regola sui singoli elementi della testata.
- `lib/timeline.ts` condivide un’unica lettura della posizione tra gli elementi di scena. Un secondo evento alla stessa altezza viene ignorato. Su touch la posizione delle scene si basa sull’altezza stabile della copertina in `svh`, così la comparsa delle barre del browser lascia fermo il riferimento delle animazioni. I tratti della degustazione possono anticipare la preparazione del colore quando il browser è libero.
- Nei browser compatibili `lib/nature.worker.ts` calcola foglie, ali, calici e miniature in parallelo. Ogni superficie tiene solo l’ultima richiesta in attesa. Quando il browser non supporta questa modalità, il disegno conserva la stessa geometria e viene eseguito nella pagina.
- Tutte le immagini raster in `public` sono WebP. La galleria seleziona il formato in base alle proporzioni dello schermo e mantiene la scelta anche durante il cambio foto. In `public/media/dettagli` si trovano le miniature e le varianti più piccole.
- Usa `node tools/check-content.mjs` per verificare il contenitore WebP, le immagini collegate, gli abbinamenti e le traduzioni. Il solo filmato della demo è il brindisi di Eventi privati.

## Riferimenti rapidi

- I collegamenti `/#galleria`, `/#villa`, `/#team`, `/#menu`, `/#piatto-trota`, `/carta/`, `/#carta-mandarino-alloro`, `/#cantina`, `/#eventi`, `/#ospiti`, `/#studio` e `/#contatti` aprono i rispettivi punti della pagina. Usa `/?lang=en#menu` per la degustazione in inglese.
- `data/content.json` contiene il materiale della casa, della cucina e della carta. In `lib/locale.ts` trovi i testi inglesi e le funzioni di traduzione.
- React 19, TypeScript, Vite, Tailwind CSS 4 e la struttura shadcn sono configurati. `components.json` punta a `components/ui` e a `styles/globals.css`. Le animazioni usano Framer Motion, Lenis, WebGL 2, Canvas 2D, SVG e CSS. La navigazione e la galleria funzionano senza chiavi demo o script di terzi.
- Outfit è incluso come font variabile locale. La firma e i caratteri dei titoli provengono dal progetto originale. La licenza di Outfit è in `licenses/Outfit-OFL.txt`.
