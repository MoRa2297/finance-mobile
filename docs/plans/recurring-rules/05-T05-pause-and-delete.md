# T05 · Pausa, riattivazione ed eliminazione dal menu della riga

**Stato:** 📝 pianificato · **Approvato:** 2026-12-26, elenco dei compiti in modo `tutto` ·
**Ordine:** dopo T04, prima di T06 · **Dipende da:** T04

[Architettura](00-architecture.md) · [Struttura](00-STRUCTURE.md) · [Compiti](00-INDEX.md)

## Obiettivo

**Dal pulsante "…" di una riga, una persona mette in pausa, riattiva o elimina una ricorrenza.**
Solo l'eliminazione chiede una conferma. Ogni errore si vede, uno alla volta.

## Che cosa entra

- [ ] Il pulsante "…" accanto alla riga, con un nome per il lettore di schermo.
- [ ] Il menu: "Metti in pausa" o "Riattiva", "Elimina", "Annulla".
- [ ] La finestra di conferma dell'eliminazione, con il suo errore.
- [ ] L'avviso di una pausa fallita, e l'avviso di una lista non aggiornata.
- [ ] I testi nelle due lingue.

## Decisioni già chiuse

| Decisione | Dove |
| --- | --- |
| La pausa non chiede conferma, l'eliminazione sì | Architettura, tabella delle decisioni |
| I movimenti già creati restano, e il testo lo dice | Architettura, Eliminazione |
| La riga e il pulsante stanno uno accanto all'altro | Struttura, Schermo |
| Un 404 in eliminazione vale come "eliminata". In pausa dà un avviso | Struttura, Errori |
| Durante una scrittura i menu di tutte le righe sono spenti | Struttura, Errori |
| La lista si rilegge da sola dopo ogni scrittura, anche fallita | `recurring.mutations.ts:31`, `:45` |

## Che cosa c'è già, e si usa

| Serve | Pezzo del repo | Prova |
| --- | --- | --- |
| Il menu | `showActionSheetWithOptions` e `useActionSheetStyles` | `useCategoriesScreen.ts`, `handleOptionsPress` |
| La conferma e l'avviso di una pausa fallita | `Alert`. Il rosso è la prop `destructive` | `Alert.tsx:8-17` |
| L'errore dentro la conferma, e l'attesa | Il testo cambia, e il pulsante dice "Caricamento in corso..." | `settings.tsx`, eliminazione dell'account |
| L'avviso con "Riprova" sopra le righe | `EmptyData`, variante `inline`, senza icona | `EmptyData.tsx` |
| Il pulsante "…" | `OptionsButton`, con il nome di T03 | `OptionsButton.tsx` |

Nessun componente nuovo e nessuna libreria nuova.

## I disegni

Studiati "2. Il menu di una riga" e "4. La conferma".

| Punto | Disegno | Piano |
| --- | --- | --- |
| Nome della ricorrenza in cima al menu | C'è | All'inizio della riga, come le voci: al centro, sopra voci a sinistra, stona (visto sul simulatore). Il colore va dato: quello della libreria è scuro su scuro |
| Voci del menu al centro | C'è | Diverso: stanno all'inizio della riga, come negli altri menu dell'app (visto sul simulatore) |
| "Metti in pausa", "Elimina" in rosso, "Annulla" | C'è | Uguale. Il rosso è `red`, il colore dell'app |
| "Modifica" nel menu | C'è | Manca qui: nasce in T06 |
| Linee tra le voci, "Annulla" in un riquadro a parte | C'è | Diverso: un riquadro solo, come gli altri menu dell'app |
| Titolo e testo della conferma | C'è | Uguali |
| Pulsanti della conferma uno sopra l'altro, "Elimina" pieno | C'è | Diverso: uno accanto all'altro, come le altre conferme dell'app |
| "Azioni per Affitto", il nome del pulsante "…" | C'è | Uguale |
| "Riattiva", attesa, errori e avvisi | Manca | I pezzi della tabella sopra |

## File

```
src/
├── app/(auth)/recurring-rules/index.tsx            cambiato   conferma e avviso della pausa
├── components/
│   ├── screens/settings/recurringRules/
│   │   ├── RecurringRuleCard/RecurringRuleCard.tsx    cambiato   il pulsante accanto alla riga
│   │   └── RecurringRuleList/RecurringRuleList.tsx    cambiato   azioni, e avviso della lista
│   └── ui/OptionsButton/OptionsButton.tsx          cambiato   prop facoltativa `disabled`
├── hooks/screens/recurringRules/
│   └── useRecurringRulesScreen.ts                  cambiato   menu, scritture, errori
├── i18n/{it,en}/recurringRulesPage.json            cambiati
└── test/
    ├── fake-api.ts                                 cambiato   una risposta può aspettare
    └── recurring-rules-screen.test.tsx             cambiato
```

### La riga

L'elemento `accessible` di T04 resta intero e diventa il primo di due elementi affiancati.

```tsx
<View style={styles.row}>
  <View accessible style={styles.container}>{/* come in T04 */}</View>
  <OptionsButton
    onPress={() => onOptionsPress(rule)}
    disabled={areOptionsDisabled}
    accessibilityLabel={t('recurringRulesPage:optionsLabel', {
      description: rule.description,
    })}
  />
</View>
```

- **Le misure passano a `row`:** `flexDirection: 'row'`, `alignItems: 'center'`, il margine laterale
  di 16 (`HORIZONTAL_PADDING`) e lo spazio di 16 prima del pulsante. `container` perde il margine
  laterale e riceve `flex: 1`. Così il pulsante sta a 16 dal bordo.
- **Il pulsante è largo 28, e si tocca su 48** (`hitSlop`, `OptionsButton.tsx`). Il disegno ne
  chiede 44.
- La riga riceve due props nuove: `onOptionsPress` e `areOptionsDisabled`.
- Con `disabled`, `OptionsButton` si vede al 50% e non risponde. `Pressable` dice da solo al lettore
  di schermo che è spento (`Pressable.js:229`, React Native).

### La logica, `useRecurringRulesScreen.ts`

Dopo la revisione l'eliminazione sta in un hook suo, `useRecurringRuleDeletion.ts`. La pausa non ha un
controllo sul doppio tocco: durante una scrittura i pulsanti "…" sono spenti. Una scheda vuota che
si sta aggiornando mostra l'attesa, non "Nessuna ricorrenza". "404 = non esiste più" è una funzione
sola, `isNotFoundError` in `utils/api-error.ts`.

Si aggiunge a quella di T04. Gli errori si leggono dalle scritture e dalla lista: non servono
stati in più.

```ts
type TUpdateFailure = 'notFound' | 'failed';

const getUpdateFailure = (error: unknown): TUpdateFailure | null => {
  if (!error) return null;
  return getStatusCode(error) === 404 ? 'notFound' : 'failed';
};

// dentro l'hook
const updateRule = useUpdateRecurringRule();
const deleteRule = useDeleteRecurringRule();
const [ruleToDelete, setRuleToDelete] =
  useState<RecurringRuleWithRelations | null>(null);

const isWriting = updateRule.isPending || deleteRule.isPending;
const updateFailure = getUpdateFailure(updateRule.error);
const hasDeleteFailed = deleteRule.isError;

// Without a network the reload waits, and gives no error.
const hasReloadFailed = rulesQuery.isRefetchError || rulesQuery.isPaused;
// One message at a time: an open window comes first.
const shouldShowOutdatedNotice =
  hasReloadFailed && !updateFailure && !ruleToDelete;

const handlePauseToggle = (rule: RecurringRuleWithRelations) => {
  updateRule.mutate({ id: rule.id, payload: { isActive: !rule.isActive } });
};

const closeDeleteConfirmation = () => {
  setRuleToDelete(null);
  deleteRule.reset();
};

const handleDeleteConfirm = () => {
  if (!ruleToDelete || isWriting) return;
  deleteRule.mutate(ruleToDelete.id, {
    onSuccess: closeDeleteConfirmation,
    onError: error => {
      if (getStatusCode(error) === 404) closeDeleteConfirmation();
    },
  });
};

const handleDeleteCancel = () => {
  if (isWriting) return;
  closeDeleteConfirmation();
};

const handleUpdateFailureClose = () => updateRule.reset();
const handleRetry = () => rulesQuery.refetch();
```

L'hook restituisce i valori di T04, e in più:

| Valore | A che cosa serve |
| --- | --- |
| `ruleToDelete`, `hasDeleteFailed` | La conferma, e il suo testo di errore |
| `isDeleting`, cioè `deleteRule.isPending` | "Caricamento in corso..." nella conferma |
| `updateFailure` | L'avviso di una pausa fallita |
| `isWriting` | Spegne i pulsanti "…" |
| `shouldShowOutdatedNotice` | L'avviso della lista |
| `isReloading`, cioè `rulesQuery.isFetching` | L'attesa sul pulsante "Riprova" dell'avviso |
| `handleOptionsPress`, `handleDeleteConfirm`, `handleDeleteCancel`, `handleUpdateFailureClose` | Le azioni |
| `handleRetry` | I due "Riprova". Sostituisce `handleRetryLoad` di T04 |

- `handleOptionsPress(rule)` apre il menu con il nome della ricorrenza come titolo. La prima voce
  chiama `handlePauseToggle`, la seconda `setRuleToDelete`.
- Alle opzioni comuni si aggiungono `titleTextStyle`, con `textHint`, e
  `destructiveColor`, con `red`.
- **"Annulla" non chiude durante l'eliminazione.** Se chiudesse, un errore arrivato dopo non
  avrebbe un posto dove farsi vedere.
- **Un solo `handleRetry` basta.** La schermata ha una lettura sola, e `refetch()` vale con i dati e
  senza. `refetchMissing` esce dall'hook: salta una lista che ha già i dati (`load-state.ts`).

### La schermata e la lista

- **`index.tsx`** monta due `Alert`, solo quando servono: uno con `ruleToDelete`, uno con
  `updateFailure`. Così, mentre una finestra si chiude, non si legge un testo vuoto.
- **`RecurringRuleList`** riceve `onOptionsPress`, `areOptionsDisabled`, `shouldShowOutdatedNotice`,
  `isReloading` e `onRetry`. `renderRule` entra nel componente, perché passa le prime due alla riga.
- L'avviso della lista è il primo elemento di `ListHeaderComponent`, sopra l'avviso delle 100 righe.
- Se la lista è vuota e l'avviso si vede, il testo "Nessuna ricorrenza" non si mostra: la lista può
  essere vecchia.

## I testi

Le chiavi stanno in `recurringRulesPage.json`.

| Chiave | Italiano | Inglese |
| --- | --- | --- |
| `optionsLabel` | Azioni per {{description}} | Actions for {{description}} |
| `actions.pause` | Metti in pausa | Pause |
| `actions.resume` | Riattiva | Resume |
| `deleteConfirmation.title` | Eliminare “{{description}}”? | Delete “{{description}}”? |
| `deleteConfirmation.subtitle` | Non creerà più movimenti. Quelli già creati restano. | It will not create more transactions. The ones already created stay. |
| `deleteConfirmation.failed` | La ricorrenza non è stata eliminata. Controlla la connessione, poi riprova. | The recurring item was not deleted. Check your connection, then try again. |
| `updateFailure.failed.title` | Ricorrenza non aggiornata | The recurring item was not updated |
| `updateFailure.failed.subtitle` | Controlla la connessione, poi riprova. | Check your connection, then try again. |
| `updateFailure.notFound.title` | Questa ricorrenza non esiste più | This recurring item no longer exists |
| `updateFailure.notFound.subtitle` | È già stata eliminata. | It was already deleted. |
| `closeAlert` | Capito | Got it |
| `outdatedList.title` | Lista non aggiornata | The list is not up to date |

"Elimina", "Annulla", "Riprova", "Caricamento in corso..." e "Controlla la connessione, poi
riprova." sotto "Lista non aggiornata" sono testi che `common.json` ha già.

## Errori

| Riga della struttura | Che cosa fa questo compito |
| --- | --- |
| La pausa non riesce | `Alert` con "Capito". La riga resta |
| L'eliminazione non riesce | Il testo della conferma diventa l'errore. La finestra resta aperta, e "Elimina" riprova |
| 404 in pausa | `Alert`: "Questa ricorrenza non esiste più". La lista si rilegge |
| 404 in eliminazione | La finestra si chiude, senza avvisi. La lista si rilegge |
| L'azione riesce, ma la lista non si ricarica | "Lista non aggiornata" sopra le righe vecchie, con "Riprova" |
| Manca la rete | La scrittura fallisce subito, e vale come le prime due righe |
| Doppio tocco | Parte una scrittura sola, tranne nel caso qui sotto |

**Resta un intervallo di un disegno dello schermo.** `isWriting` si accende al disegno dopo il tocco.
Due tocchi prima di quel momento mandano due scritture, senza danni. La seconda eliminazione riceve un
404, che vale come eliminata. La seconda pausa scrive lo stesso stato.

**Se falliscono la scrittura e la rilettura, si vede prima solo l'errore della scrittura.** Quando
la persona chiude la finestra, compare "Lista non aggiornata", perché la lista può essere vecchia davvero.

L'avviso della lista vale per ogni aggiornamento fallito, anche senza una scrittura. T04 lo lascia
a questo compito.

## Test

Tutti nella schermata, `src/test/recurring-rules-screen.test.tsx`, con la rete finta di T04. **Il primo
da scrivere è quello della pausa:** prova anche la sostituzione del menu.

| Comportamento | Rottura che lo fa fallire |
| --- | --- |
| "Pause" sposta la riga in Paused, e "Resume" la riporta in Active. Due casi | `isActive` fisso |
| Il pulsante "Actions for Rent" è fuori dall'elemento che legge la riga | Rimetterlo dentro |
| "Delete" nel menu non elimina: mostra la conferma, che dice che i movimenti restano. "Cancel" lascia la riga, e nessuna scrittura parte | Eliminare senza conferma |
| Dopo la conferma la finestra si chiude e la riga sparisce | Togliere `onSuccess` |
| Se l'eliminazione fallisce, l'errore è nella finestra, che resta aperta. Un secondo "Delete" riesce | Chiudere la finestra dopo ogni errore |
| Dopo un'eliminazione fallita e annullata, la conferma di un'altra riga non mostra l'errore vecchio | Togliere `reset` |
| Un'eliminazione che risponde 404 chiude la finestra senza errore, e la riga sparisce | Togliere il caso 404 |
| **Una pausa che risponde 404 dice che la ricorrenza non esiste più, e rilegge la lista: la riga sparisce** | `onSuccess` al posto di `onSettled` in `useUpdateRecurringRule` |
| Una pausa fallita mostra l'avviso, e la riga resta. "Got it" lo chiude | Togliere l'`Alert` |
| Un secondo tocco durante l'eliminazione non manda una seconda scrittura. Il test tiene ferma la risposta, aspetta "Loading...", tocca di nuovo e conta una scrittura | Togliere `isWriting` da `handleDeleteConfirm` |
| Durante una pausa i pulsanti "…" di tutte le righe sono spenti. Alla fine si riaccendono | Non passare `areOptionsDisabled` |
| "Cancel" durante l'eliminazione non chiude la finestra | Togliere il controllo in `handleDeleteCancel` |
| Se l'azione riesce e la lista non si rilegge, le righe restano con l'avviso. "Retry" mostra la lista nuova | `refetchMissing` in "Retry" |
| Se falliscono scrittura e rilettura si legge solo il primo avviso. Dopo la chiusura si legge il secondo. Tre casi: pausa con errore 500, pausa senza rete, eliminazione con errore 500 | Togliere `!updateFailure`, `isPaused` o `!ruleToDelete`, uno per caso |
| Una scheda vuota che non si aggiorna non dice "No recurring items" | Mostrare sempre `EmptyData` |
| L'aspetto | Nessun test: lo guarda `screen-checker` in T07 |

Come si scrivono:

- **Il menu si sostituisce, il resto è vero.** `jest.spyOn(ActionSheetIOS,
  'showActionSheetWithOptions')` sceglie la voce con il testo dato, e fallisce se la voce non c'è.
  `RecurrenceSelector.test.tsx` fa già così con il foglio della frequenza.
- **`AppProviders` non cambia.** Nei test usa il menu di iOS (`app-providers.tsx:30`). Il menu
  dell'app ha un'animazione vera e ignora i tocchi finché non finisce (`CustomActionSheet.tsx`,
  `_onSelect`): i test aspetterebbero un tempo reale.
- **`fake-api.ts` cambia in una riga:** `await respond(request)`. Così un test tiene ferma la
  risposta e guarda l'attesa.

`onlineManager.setOnline(true)` torna in `afterEach`. Ogni test si vede fallire una volta.

## Accettazione

- [ ] Pausa e riattivazione partono dal menu, senza conferma. La riga cambia scheda.
- [ ] Nessuna ricorrenza si elimina senza la conferma.
- [ ] Un errore non sparisce da solo, e non se ne vedono mai due insieme.
- [ ] Quando lo schermo mostra l'attesa, un tocco non fa partire un'altra scrittura.
- [ ] Una ricorrenza che non esiste più esce dalla lista.
- [ ] Il menu non contiene "Modifica".
- [ ] Le due lingue hanno le stesse chiavi.
- [ ] `pnpm typecheck`, `pnpm lint:check`, `pnpm format:check` e `pnpm test` sono verdi.

## Scelte fatte senza il dev

| Scelta | Perché | L'alternativa e il suo costo |
| --- | --- | --- |
| La conferma è l'`Alert` di oggi, con i pulsanti affiancati | È uguale alle altre conferme dell'app | I pulsanti del disegno: un componente nuovo, oppure cambiano tutte le conferme |
| Il menu è quello di oggi, in un riquadro solo | È uguale agli altri menu | "Annulla" separato: la libreria non lo fa, serve un foglio nuovo |
| "Lista non aggiornata" sta sopra le righe, non in una finestra | La lista vecchia resta leggibile, e l'avviso sparisce da solo quando la lista si aggiorna | Una finestra: copre la lista, e serve ricordare se è già stata chiusa |
| Dopo un doppio errore, il secondo avviso arriva alla chiusura del primo | La lista può essere vecchia, e un errore non si nasconde | Non mostrarlo: un avviso in meno, ma la lista sembra aggiornata |
| Un testo solo per pausa e riattivazione fallite | La persona sa quale azione ha appena scelto | Due testi: quattro frasi in più |
| "Annulla" non risponde durante l'eliminazione | L'eliminazione dell'account fa già così | Chiudere: un errore dopo non si vede. Costo della scelta: si aspetta fino a 10 secondi (`api-client.ts`, `timeout`) |
| "Lista non aggiornata" compare dopo l'ultimo tentativo dell'app: due tentativi in più, dopo 1 e 2 secondi, ognuno fino a 10 secondi (`queryClient.ts`, `api-client.ts`). Senza rete compare subito | Un avviso al primo errore comparirebbe e sparirebbe | Al primo errore: più presto, ma lampeggia. Costo della scelta: fino a 33 secondi con la lista vecchia e senza avviso |
| Una pausa che fallisce dopo l'uscita dalla schermata non dà un avviso | L'avviso vive nella schermata. Al ritorno la lista mostra lo stato vero | Un avviso per tutta l'app: un pezzo nuovo |
| Il doppio tocco si ferma con `isWriting`, non con una lettura diretta della libreria | È semplice, e il caso che resta non fa danni | Leggere la libreria nell'hook: chiude l'intervallo, con un secondo controllo da capire |
| I test stanno tutti nella schermata. `useRecurringRulesScreen.test.tsx` non nasce | Menu, finestra e avvisi si provano dove si vedono | Il file dell'hook, che T04 nomina ancora: proverebbe i valori dell'hook, non lo schermo |

## Aperto

Niente blocca il compito.

## Che cosa cambia dopo negli stessi file

- **T06** aggiunge "Modifica" come prima voce del menu, quindi gli indici delle altre si spostano.
  Aggiunge anche il tocco sull'elemento che legge la riga.
- Pulsante, conferma, avvisi e blocco del doppio tocco restano.

## Per T07

- Il menu e la conferma su un telefono, con un nome lungo. I test non vedono il menu vero.
- Con VoiceOver e TalkBack, la prova del dev: il pulsante "…" si raggiunge, e l'errore nella
  conferma si sente. Il testo cambia senza un annuncio (dedotto da `Alert.tsx`).

## Fuori da questo compito

- "Modifica" e il modulo: T06.
- `Alert` e il menu nel resto dell'app.
- Togliere la riga prima della risposta dell'API. Per un momento la riga vecchia resta visibile, come
  dice T02. Una seconda eliminazione risponde 404 e chiude la finestra.

## Ipotesi da ricontrollare prima del codice (2026-12-26)

- Il codice di T04 è in correzione. Il piano conta su `RecurringRuleList`, `totalRules`, `rulesQuery` e
  sull'elemento `accessible` della riga.
- La sostituzione di `ActionSheetIOS` nei test non è provata (dedotto da `index.ios.tsx` della
  libreria del menu).
- Una modifica con 404 significa che manca la ricorrenza: la pausa manda solo `isActive`
  (`recurring.service.ts`, `updateRecurringRule`, repo dell'API; letto, non misurato).
