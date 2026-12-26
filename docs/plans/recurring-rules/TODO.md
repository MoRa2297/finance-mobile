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
- Per T05: un test prova che una pausa con risposta 404 rilegge la lista. T02 lo fa, ma senza test.

## 🅿️ Parcheggiato

- Cambio di conto o di carta di una ricorrenza.
- Rimozione della data di fine: serve un cambio nell'API.
