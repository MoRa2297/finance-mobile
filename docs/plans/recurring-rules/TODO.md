# Spese ricorrenti: TODO

## ⏳ Emerso (una riga, subito)

- I cinque disegni: approvati, 2026-12-26. https://claude.ai/artifact/X9a8p3HWoVU9HorCPH78js
- API: una ricorrenza mensile crea un movimento ogni giorno. Corretta nella PR 42 dell'API, in bozza.
- I doppioni già creati nel database: decide il dev se e come toglierli.
- API: una ricorrenza tra conti con un conto eliminato ferma anche le ricorrenze dopo.
- API: il primo trasferimento non è collegato alla sua ricorrenza.
- API: la ricorrenza e il suo primo movimento si salvano in due passi. Se il secondo fallisce, il movimento si perde.
- API: modificare un trasferimento ricorrente può lasciare attiva anche la ricorrenza vecchia.
- API: modificare un trasferimento elimina le righe vecchie e poi crea le nuove, in due passi. Se il secondo fallisce, il trasferimento si perde.
- API: un conto bancario usato da un trasferimento non si può eliminare. Misurato il 2026-12-26: l'API risponde 500.
- App: un salvataggio fallito nei tre form non mostra un messaggio.
- App: senza rete, un salvataggio resta in attesa e parte al ritorno della rete. Se la persona riscrive la spesa, ne trova due.
- App: nelle righe di conti e carte il pulsante del menu sta dentro la riga che si tocca, e il lettore di schermo non lo raggiunge. Va messo accanto, come nella riga delle ricorrenze.
- App: il foglio della data accetta il 31 febbraio. Il profilo lo apre con "05", che non è una sua voce.
- App: nell'intestazione, avatar, menu e occhio non hanno un nome per il lettore di schermo.
- App: i tipi di `fromAccount` e `toAccount` promettono colore, banca e tipo di conto, ma l'API non li manda (`RecurrencyRule.ts:22-23`).
- App: la lista delle spese scrive "12.99 €", la Home "12,99 €". Serve un formato solo.
- App: nessun servizio controlla la forma delle risposte dell'API quando arrivano. Riguarda tutti i servizi.
- App: la cornice con il bordo alto arrotondato è ripetuta in più schermate (`categories.tsx`, dettagli e moduli di conti e carte). Serve un componente solo.
- Per T07: guardare su un telefono un importo sopra mille. Node scrive "1900,00 €", senza il punto.
- Per il dev: su Android un campo di testo pieno forse dice solo il contenuto, senza il nome (dedotto dal codice di React Native). Da sentire con TalkBack.
- App: il cerchio colorato con l'icona è copiato in tre righe (spese, categorie, ricorrenti), con tre misure diverse dell'icona. Le misure sono numeri scritti a mano.
- **⏳ Per il dev, decisione:** su iPhone nessun menu dell'app si può usare con VoiceOver. La libreria avvolge tutte le voci in un elemento solo (`CustomActionSheet`, `TouchableWithoutFeedback`; visto sul simulatore). Correzione: togliere `useCustomActionSheet` in `src/app/_layout.tsx:38`, una riga. Costo: su iPhone sette menu prendono l'aspetto di iOS, che è anche più vicino al disegno.
- App: la pagina di un modulo (importo in alto, campi, "Salva") è copiata tra il modulo della carta e quello della ricorrenza.
- App: il rosso di "Elimina" nei menu c'è solo nelle ricorrenze. Potrebbe stare in `useActionSheetStyles`, ma cambia altri tre menu.
- App: un indirizzo di modulo senza `id` valido mostra "Riprova", che non può riuscire. Vale per tutti i moduli.
- App: il modulo delle transazioni usa testi che non esistono in nessuna lingua (`errors.descriptionRequired`, `errors.categoryRequired`, `common:ok`). La persona legge il nome della chiave (dedotto).

## 🅿️ Parcheggiato

- Cambio di conto o di carta di una ricorrenza.
- Rimozione della data di fine: serve un cambio nell'API.
