# Spese ricorrenti: architettura

**Nessun codice finché il piano non è approvato.**

## Che cos'è

Una schermata che mostra tutte le ricorrenze: affitto, abbonamenti, stipendio.
Da lì una persona mette in pausa una ricorrenza, la modifica o la elimina.

Oggi l'app crea una ricorrenza insieme a un movimento. Poi non ha un elenco dove
ritrovarla: frequenza e data di fine si vedono solo aprendo quel movimento. L'API sa
già leggere, cambiare ed eliminare una ricorrenza, con i limiti scritti sotto.

**Quanto costa:** una riga nel menu, due schermate, le chiamate all'API, i testi
nelle due lingue e i test.

## Il flusso

```mermaid
flowchart TD
  M[Impostazioni, Generale] --> L[Lista delle ricorrenze]
  L -->|scheda Attive o In pausa| L
  L -->|tocco, o Modifica| F[Modulo di modifica]
  L -->|Metti in pausa o Riattiva| P[API: cambia lo stato]
  L -->|Elimina| C{Conferma}
  C -->|sì| D[API: elimina]
  C -->|no| L
  F -->|Salva| S[API: aggiorna]
  P --> R[La lista si aggiorna]
  D --> R
  S --> R
```

## Le decisioni

| Decisione | Che cosa significa | Stato |
| --- | --- | --- |
| Punto di ingresso | Una riga nuova in Impostazioni, Generale | Approvata, 2026-12-26 |
| Lista | Due schede, Attive e In pausa, con entrate, uscite e trasferimenti | Approvata, 2026-12-26 |
| Pausa | Un'azione nel menu della riga, senza conferma | Approvata, 2026-12-26 |
| Modifica | Importo, descrizione, categoria, frequenza, data di fine, nota | Approvata, 2026-12-26 |
| Eliminazione | Con conferma; i movimenti già creati restano | Approvata, 2026-12-26 |
| Errori | Ogni errore si vede, con un modo per riprovare | Approvata, 2026-12-26 |
| Test | Jest per Expo e React Native Testing Library | Approvata, 2026-12-26 |
| Riattivazione | L'API salta il periodo di pausa, senza avvisi nell'app | Approvata, 2026-12-26 |
| Data di fine di una ricorrenza terminata | L'API salta il periodo tra la vecchia fine e oggi | Approvata, 2026-12-26 |
| Errore di generazione nell'API | Si corregge prima, in una PR separata | Approvata, 2026-12-26 |

### Punto di ingresso

**La schermata si apre da una riga in Impostazioni, Generale.** Lì ci sono già
categorie, conti e carte, che sono dati dello stesso tipo
(`src/hooks/screens/settings/useSettingsScreen.ts`).

### Lista

**La lista ha due schede, Attive e In pausa, come la schermata delle categorie.**

- L'app chiede 100 righe, il massimo dell'API (`filter-recurring-rule.dto.ts`, repo
  dell'API). Se ce ne sono di più, un avviso lo dice.
- Ogni riga mostra descrizione, importo, frequenza, e categoria o conti.
- Una ricorrenza con la data di fine passata resta in Attive, con l'etichetta
  "Terminata". L'API non cambia il suo stato.
- Una ricorrenza con il conto o la categoria eliminati lo dice nella riga. Si può
  mettere in pausa, eliminare o modificare. Se manca la categoria, il modulo ne chiede una.
- La lista si aggiorna anche quando nasce una ricorrenza da un movimento.

### Pausa

**La pausa cambia solo lo stato della ricorrenza.** Il server ignora le ricorrenze
in pausa quando crea i movimenti (`recurring.service.ts`, repo dell'API).

### Modifica

**Si modificano sei campi, in una schermata separata.** Il tipo, la data di inizio,
il conto e la carta si vedono e non si cambiano.

- **Categoria:** c'è solo per entrate e uscite. I trasferimenti non ne hanno.
- **Controlli:** importo maggiore di zero, descrizione presente, data di fine non prima
  dell'inizio. L'API non ne fa nessuno (misurato).
- **Libreria:** Formik, come negli altri moduli dell'app.

| Limite | Causa |
| --- | --- |
| I conti di un trasferimento non si cambiano | L'API rifiuta quei campi in modifica |
| Una data di fine si sposta, ma non si toglie | L'API ignora il valore vuoto |

Il modulo delle transazioni non si riusa: dipende da un movimento esistente e crea
movimenti. I suoi campi di base, in `components/ui/`, si riusano.

### Eliminazione

**L'eliminazione chiede una conferma. I movimenti già creati restano.** Il database
toglie solo il loro collegamento alla ricorrenza (migrazione `init`, repo dell'API).
Quei movimenti continuano a mostrare l'etichetta "Ricorrente".

### Errori

**Un caricamento fallito mostra un messaggio e "Riprova", mai una lista vuota.** Una
modifica fallita mostra un avviso, e i dati scritti nel modulo restano.

### Accessibilità

**Ogni azione ha un nome per il lettore di schermo, e la scheda scelta si sente.** Le
schede condivise oggi non dicono quale è scelta (`SliderBar.tsx:44-53`).

### Prova sul server vero

**Il primo compito prova l'API vera in locale.** Crea, genera, mette in pausa, riattiva
e modifica una ricorrenza. Serve Docker acceso. Il resto si costruisce dopo.

### Senza rete

**Senza rete la lista mostra un errore e "Riprova", mai una rotella infinita.** Senza
rete la richiesta resta ferma e non dà un errore: la schermata deve leggere anche
`isPaused` (TanStack Query 5.97).

### Test

**Si usa Jest per Expo con React Native Testing Library.** Gli strumenti arrivano
prima, con il ramo `fix/money-and-session`. Questa feature parte dopo quel ramo.

### Correzioni nell'API

**L'API si corregge prima, in una PR separata.** Ramo `fix/recurring-generation`, nel
repo dell'API.

| Prima | Dopo la correzione |
| --- | --- |
| Una ricorrenza mensile crea un movimento ogni giorno | Crea un movimento solo nei suoi giorni, contati dalla data di inizio |
| Il primo movimento è doppio | La ricorrenza sa che il primo esiste già |
| Dopo una pausa arrivano anche i mesi saltati | Il periodo di pausa si salta, quindi l'app non mostra avvisi |

I doppioni già creati restano nel database. Decide il dev se e come toglierli.

## Fuori da questa feature

- La creazione di una ricorrenza senza un movimento.
- Il cambio di conto o di carta.
- Le notifiche prima di una scadenza.

## Che cosa non è verificato

- La schermata su un simulatore con l'API vera: è il compito T07.
- VoiceOver su un telefono: lo prova il dev.
