# Spese ricorrenti: i compiti

[Architettura](00-architecture.md) = il perché · questo file = i compiti ·
[Struttura](00-STRUCTURE.md) = il che cosa. Se dicono cose diverse, si riallineano qui.
[I cinque disegni approvati](https://claude.ai/artifact/X9a8p3HWoVU9HorCPH78js).

**Sette compiti in tre gruppi.** Ogni gruppo si chiude con due letture del codice.

Stati: 🔲 da pianificare · 📝 pianificato · 🚧 in corso · ✅ fatto · ⏸️ rimandato

## Prima dei gruppi

| Compito | Dipende da | Stato | Decisione chiave |
| --- | --- | --- | --- |
| S01 · Provare l'API vera | PR 42 dell'API | ✅ | Misurato il 2026-12-26, tabella nella struttura |

## Gruppo 1: le basi

| Compito | Dipende da | Stato | Decisione chiave |
| --- | --- | --- | --- |
| T01 · Spostare in un posto comune date, foglio della data e aspetto per tipo | niente | ✅ | Nessun comportamento cambia. I test esistenti restano verdi. Entra anche la conversione della data del profilo |
| T02 · Leggere, modificare ed eliminare una ricorrenza: tipi, chiamate, store | niente | ✅ | Senza rete l'errore arriva subito. Conti, carte, categorie e movimenti nuovi aggiornano le ricorrenze |

## Gruppo 2: la lista

| Compito | Dipende da | Stato | Decisione chiave |
| --- | --- | --- | --- |
| T03 · Nomi per il lettore di schermo nei pezzi condivisi, e testi mancanti "Salva" e "Fatto" | niente | ✅ | "Riprova" si raggiunge da solo. Il pulsante del menu riceve un nome |
| T04 · La lista: riga nel menu, due schede, righe, caricamento, errore, vuoto | T01, T02, T03 | ✅ | Un caricamento fallito non è mai una lista vuota. Nasce solo l'indirizzo della lista. La riga non ha ancora azioni |
| T05 · Pausa, riattivazione ed eliminazione dal menu della riga | T04 | ✅ | Conferma solo per eliminare. Il pulsante del menu nasce qui, accanto alla riga e non dentro. Se la lista non si ricarica, un avviso |

## Gruppo 3: il modulo

| Compito | Dipende da | Stato | Decisione chiave |
| --- | --- | --- | --- |
| T06 · Il modulo di modifica: sei campi, riquadro in sola lettura, controlli, salvataggio | T05 | 📝 | I tre controlli che l'API non fa stanno qui. L'indirizzo del modulo, il tocco sulla riga e "Modifica" nascono qui |
| T07 · Prova su un simulatore con l'API vera, e confronto con i disegni | T06, PR 42 dell'API | 🔲 | La fa `screen-checker`. VoiceOver resta una prova del dev sul suo telefono |

## Ordine di esecuzione

S01 → T01 → T02 → T03 → T04 → T05 → T06 → T07

## Stato

**2026-12-26.** Architettura e struttura approvate dal dev. S01 è fatto. L'elenco dei
compiti è approvato dal dev, modo `tutto`: il lavoro va avanti fino alla PR in bozza. Il ramo parte da `fix/money-and-session` (PR 26), e la PR
della feature si apre alla fine.
