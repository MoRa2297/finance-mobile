# T06 · Il modulo di modifica di una ricorrenza

**Stato:** 📝 pianificato · **Approvato:** 2026-12-26, elenco dei compiti in modo `tutto` ·
**Ordine:** dopo T05, prima di T07 · **Dipende da:** T05

[Architettura](00-architecture.md) · [Struttura](00-STRUCTURE.md) · [Compiti](00-INDEX.md)

## Obiettivo

**Una persona tocca una riga, o sceglie "Modifica" nel menu, e cambia una ricorrenza.** I campi
che l'API non lascia cambiare si vedono in un riquadro in sola lettura. Se il salvataggio
fallisce, i dati scritti restano.

## Che cosa entra

- [ ] L'indirizzo del modulo, il tocco sulla riga e la voce "Modifica".
- [ ] Sei campi: importo, descrizione, categoria, frequenza, data di fine, nota.
- [ ] Il riquadro "Non si possono cambiare".
- [ ] I tre controlli che l'API non fa, e la categoria obbligatoria.
- [ ] Il salvataggio, con i suoi errori.
- [ ] I testi nelle due lingue.

## Decisioni già chiuse

| Decisione | Dove |
| --- | --- |
| Si cambiano sei campi. Un trasferimento non ha la categoria | Architettura, Modifica |
| La data di fine si sposta, ma non si toglie | Architettura, tabella dei limiti |
| Una categoria eliminata va scelta di nuovo | Architettura, Lista |
| Un conto eliminato si legge "Conto eliminato" | Struttura, `FixedRuleDetails` |
| Senza rete il salvataggio fallisce subito | `recurring.mutations.ts`, `FAIL_WITHOUT_NETWORK` |
| Il dettaglio non resta in memoria | `recurring.queries.ts`, `gcTime: 0` |
| Formik, come negli altri moduli | Architettura, Modifica |

## Che cosa c'è già, e si usa

| Serve | Pezzo del repo |
| --- | --- |
| Cornice, caricamento, errore, "non esiste più" | `FormFrame`, `LoadStatus`, `getLoadState` |
| L'aspetto della pagina | Quello di `bank-card-form.tsx`: importo in alto, campi, "Salva" in basso |
| I campi | `InputIconField`, `SelectInput`, `DateInputField` |
| L'importo | `amountSchema`, `parseAmount`, `toAmountText` (`utils/amount.ts`) |
| Le date | `parseDateToDisplay`, `toIsoDate` (`utils/date.ts`) |
| I fogli di scelta | `select-category-sheet`, `select-frequency-sheet`, `pickDate` |
| L'avviso | `Alert` |

`RecurrenceSelector` non si usa. Ha l'interruttore "Ricorrente", che qui non ha senso e che
cancella frequenza e data di fine (`RecurrenceSelector.tsx`, `handleToggle`).

## I disegni

Studiati "3. La modifica" e "2. Il menu di una riga".

| Punto | Disegno | Piano |
| --- | --- | --- |
| "Annulla", titolo "Modifica", importo in alto con la sua etichetta | C'è | Uguale |
| Ordine dei campi, riquadro sotto i campi, "Salva" in fondo | C'è | Uguale |
| "Modifica" come prima voce del menu | C'è | Uguale |
| Conto e carta tutti e due nel riquadro, "Nessuna" senza carta | C'è | Uguale |
| Il nome sopra ogni campo pieno | C'è | **Diverso:** si vede solo il valore, con l'icona. Il nome si vede a campo vuoto, e il lettore di schermo lo dice sempre |
| Importo "12,99", grande | C'è | **Diverso:** "12.99", nella misura degli altri moduli. La virgola si può scrivere |
| "Salva" largo come la pagina | C'è | **Diverso:** largo il 60%, come negli altri moduli |
| Un trasferimento | Manca | Niente categoria. Nel riquadro: "Dal conto" e "Al conto" |
| Categoria o conto eliminati | Manca | Campo vuoto; "Conto eliminato" |
| Caricamento, errori, attesa | Manca | I pezzi della tabella sopra |

## File

```
src/
├── app/(auth)/
│   ├── _layout.tsx                                 cambiato   "recurring-rules/recurring-rule-form"
│   └── recurring-rules/
│       ├── index.tsx                               cambiato   passa il tocco alla lista
│       └── recurring-rule-form.tsx                 nuovo      caricamento, poi il modulo
├── components/
│   ├── screens/settings/
│   │   ├── index.ts                                cambiato
│   │   └── recurringRules/
│   │       ├── index.ts                            cambiato
│   │       ├── RecurringRuleList/RecurringRuleList.tsx   cambiato   passa il tocco alla riga
│   │       ├── RecurringRuleCard/RecurringRuleCard.tsx   cambiato   la riga si tocca
│   │       ├── RecurringRuleForm/                  nuovo      intestazione, sei campi, "Salva", avviso
│   │       └── FixedRuleDetails/                   nuovo      il riquadro in sola lettura
│   ├── sheets/DatePickerSheet/pick-date.ts         cambiato   `pickEndDate`
│   └── ui/RecurrenceSelector/RecurrenceSelector.tsx   cambiato   usa `pickEndDate`
├── config/constants.ts                             cambiato   `RECURRING_RULE_FORM`
├── hooks/screens/recurringRules/
│   ├── index.ts                                    cambiato
│   ├── useRecurringRulesScreen.ts                  cambiato   tocco, "Modifica"
│   ├── useRecurringRuleFormScreen.ts               nuovo      legge la ricorrenza
│   ├── useRecurringRuleForm.ts                     nuovo      controlli e salvataggio
│   ├── useRecurringRuleForm.test.tsx               nuovo
│   ├── recurring-rule-form-values.ts               nuovo      dalla ricorrenza ai campi, e ritorno
│   ├── recurring-rule-form-schema.ts               nuovo      i controlli, e il primo errore
│   └── update-failure.ts                           nuovo      il tipo di errore, da T05
├── i18n/{it,en}/recurringRulesPage.json            cambiati
└── test/
    ├── build-recurring-rule.ts                     nuovo      `buildRule`, dal test della lista
    ├── recurring-rules-app.tsx                     nuovo      monta lista e modulo, dal test della lista
    ├── recurring-rule-form.test.tsx                nuovo
    ├── recurring-rules-screen.test.tsx             cambiato   usa i due file comuni
    └── session-routes.test.tsx                     cambiato   un indirizzo in più
```

I due componenti nuovi hanno anche `index.ts`.

### L'apertura

```ts
const openForm = (rule: RecurringRuleWithRelations) =>
  router.push({
    pathname: ROUTES.RECURRING_RULE_FORM,
    params: { id: rule.id },
  });

const handleRulePress = (rule: RecurringRuleWithRelations) => {
  if (isWriting) return;
  openForm(rule);
};
```

- `ROUTES.RECURRING_RULE_FORM` vale `'/(auth)/recurring-rules/recurring-rule-form'`.
- Nella riga, il `View accessible` diventa un `Pressable` con ruolo `button`. Resta un solo elemento
  per il lettore di schermo, e il pulsante "…" resta accanto.
- "Modifica" (`common:edit`) è la prima voce del menu. Le altre si spostano: pausa 1, elimina 2,
  annulla 3. `destructiveButtonIndex` diventa 2.
- Durante una pausa o un'eliminazione (`isWriting`, di T05) il tocco non apre niente: il modulo
  leggerebbe dati che stanno cambiando.
- Come in T05, il tocco passa dalla lista alla riga con una prop: `onRulePress`, poi `onPress`.

### La schermata del modulo

**Il modulo compare solo quando la ricorrenza è arrivata, e la riceve come prop.** I campi partono
da quei dati una volta sola. Una rilettura successiva, per esempio al ritorno della rete, non può
quindi cancellare ciò che la persona ha scritto: `enableReinitialize` resta spento (formik, effetto
su `initialValues`).

```tsx
return (
  <FormFrame>
    {loadState !== 'ready' && (
      <>
        <Header
          left={{ type: 'back', variant: 'text', text: t('common:cancel') }}
          center={{ type: 'title', title: t('common:edit') }}
        />
        <LoadStatus state={loadState} onRetry={handleRetryLoad} />
      </>
    )}
    {rule && <RecurringRuleForm rule={rule} />}
  </FormFrame>
);
```

- `useRecurringRuleFormScreen` legge `id` dall'indirizzo, chiama `useRecurringRule(Number(id))` e dà
  `rule`, `loadState` e `handleRetryLoad`.
- L'intestazione del modulo pronto sta dentro `RecurringRuleForm`. Così "Annulla" legge `isSaving` dal
  salvataggio di questo modulo. Un altro salvataggio in attesa della rete non lo blocca.

### I valori, `recurring-rule-form-values.ts`

```ts
export interface IRecurringRuleFormValues {
  amount: string;
  description: string;
  category: Pick<Category, 'id' | 'name'> | null;
  frequency: Frequency;
  endDate: string | null;
  note: string;
}

export const toFormValues = (
  rule: RecurringRuleWithRelations,
): IRecurringRuleFormValues => ({
  amount: toAmountText(rule.amount),
  description: rule.description,
  category: rule.category && {
    id: rule.category.id,
    name: rule.category.name,
  },
  frequency: rule.frequency,
  endDate: rule.endDate && parseDateToDisplay(rule.endDate),
  note: rule.note,
});

export const toUpdatePayload = (
  values: IRecurringRuleFormValues,
): UpdateRecurringRulePayload => ({
  amount: parseAmount(values.amount),
  description: values.description.trim(),
  categoryId: values.category?.id,
  frequency: values.frequency,
  endDate: values.endDate ? toIsoDate(values.endDate) : undefined,
  note: values.note,
});
```

- Un valore `undefined` non parte nella richiesta. Un trasferimento non manda quindi la categoria.
- **La nota parte com'è.** Nell'API è una colonna obbligatoria, con `''` come valore di base
  (`schema.prisma:192`). Una nota vuota si salva, e una nota `null` darebbe 500 (misurato).

### I controlli, `recurring-rule-form-schema.ts`

```ts
export const buildRecurringRuleFormSchema = ({ startDate, isCategoryRequired, t }: {
  startDate: string;
  isCategoryRequired: boolean;
  t: TFunction;
}) => Yup.object({ amount, description, category, endDate });

/** The first error, from the top of the form. */
export const getFirstError = (
  errors: FormikErrors<IRecurringRuleFormValues>,
): string | undefined => {
  const field = CHECKED_FIELDS.find(name => errors[name]);
  return field && errors[field];
};
```

- `CHECKED_FIELDS` è l'ordine del modulo: `amount`, `description`, `category`, `endDate`.
- L'importo usa `amountSchema` con `.moreThan(0)`, come il modulo delle transazioni.
- La data di fine può essere uguale all'inizio. Si confrontano i giorni:
  `toIsoDate(endDate).slice(0, 10) >= startDate.slice(0, 10)`.

### La logica, `useRecurringRuleForm.ts`

```ts
// `null` for a transfer, which has no category.
const categoryType = rule.type === 'TRANSFER' ? null : rule.type;
const hasCategory = categoryType !== null;
const isSaving = updateRule.isPending;

// Two fast taps must not close the list too.
const closeForm = () => {
  if (isClosedRef.current) return;
  isClosedRef.current = true;
  router.back();
};

const saveRule = (values: IRecurringRuleFormValues) =>
  updateRule.mutate(
    { id: rule.id, payload: toUpdatePayload(values) },
    { onSuccess: closeForm },
  );

const handleSubmit = async () => {
  if (isSaving) return;

  const firstError = getFirstError(await formik.validateForm());
  if (firstError) {
    setValidationError(firstError);
    return;
  }
  if (!formik.dirty) {
    closeForm();
    return;
  }
  saveRule(formik.values);
};

const handleCancel = () => {
  if (isSaving) return;
  closeForm();
};

const handleOpenCategorySheet = async () => {
  if (!categoryType) return;
  const result = await SheetManager.show('select-category-sheet', {
    payload: { type: categoryType },
  });
  if (!result?.item) return;
  const { id, name } = result.item;
  formik.setFieldValue('category', { id, name });
};

const updateFailure = getUpdateFailure(updateRule.error);
const failureReason =
  updateFailure && t(`recurringRulesPage:form.saveFailure.${updateFailure}`);
const alertReason = validationError ?? failureReason;

const handleAlertClose = () => {
  setValidationError(null);
  updateRule.reset();
};
```

- **"È un trasferimento" si calcola una volta sola**, in `categoryType`. Restringe anche il tipo,
  senza `as`. `isCreateableType` non va bene: riceve l'enum `TransactionFormTypes`, e la ricorrenza ha
  un'unione di nomi (`Transaction.ts:7`, `:11`). `hasCategory` mostra il campo e lo rende obbligatorio.
- **I controlli girano una volta sola per salvataggio.** `handleSubmit` chiama `saveRule` direttamente.
  `formik.submitForm()` li ripeterebbe. `useFormik` chiede comunque `onSubmit`: riceve `saveRule`.
- **Senza modifiche "Salva" chiude il modulo, e non parte nessuna richiesta.** I controlli vengono
  prima: una categoria che manca si chiede anche se la persona non ha cambiato altro.
- **`onSuccess` sta in `mutate`, non dopo `mutateAsync`.** Se la persona è già uscita con il gesto
  "indietro", la libreria non lo chiama (`mutationObserver.ts`, `hasListeners`). Con `mutateAsync` si
  chiuderebbe anche la lista.
- **Il doppio tocco si ferma con `isSaving`**, il modo di T05. Spegne anche i campi e "Salva". Resta
  lo stesso intervallo di T05, un disegno dello schermo: due tocchi più vicini mandano due volte gli
  stessi dati. Il modulo si chiude comunque una volta sola.
- **L'`Alert` si monta solo con `alertReason`**, come in T05.

### Due pezzi che si spostano

**Sono calcoli che esistono già, e qui servono la seconda volta.** Il comportamento non cambia.

| Pezzo | Da | A |
| --- | --- | --- |
| `getUpdateFailure` | T05, `useRecurringRulesScreen.ts` | `update-failure.ts`, con il tipo `TUpdateFailure`. Il nome non cambia |
| Data proposta e anni del foglio della data di fine | `RecurrenceSelector.tsx`, `handleOpenEndDatePicker` | `pickEndDate(currentEndDate)`, in `pick-date.ts` |

### Il riquadro, `FixedRuleDetails.tsx`

Riceve `rule`. Ogni riga è un solo elemento per il lettore di schermo: "Conto, Principale".

| Tipo | Righe |
| --- | --- |
| Entrata, uscita | Tipo, Inizio, Conto, Carta |
| Trasferimento | Tipo, Inizio, Dal conto, Al conto |

- Un conto che manca si legge "Conto eliminato", con il testo di T04 (`missing.account`).
- Nel trasferimento i due conti si leggono uno per uno: se ne manca uno, l'altro resta visibile.
- Una carta eliminata si legge "Nessuna". Non si può distinguere, perché la carta è facoltativa (T04).

## I testi

Le chiavi stanno in `recurringRulesPage.json`, sotto `form`.

| Chiave | Italiano | Inglese |
| --- | --- | --- |
| `amount` | Importo, in euro | Amount, in euros |
| `description` | Descrizione | Description |
| `category` | Categoria | Category |
| `endDate` | Data di fine | End date |
| `note` | Nota | Note |
| `fixed.title` | Non si possono cambiare | These cannot be changed |
| `fixed.type` | Tipo | Type |
| `fixed.transfer` | Trasferimento | Transfer |
| `fixed.startDate` | Inizio | Start |
| `fixed.account` | Conto | Account |
| `fixed.card` | Carta | Card |
| `fixed.noCard` | Nessuna | None |
| `fixed.fromAccount` | Dal conto | From account |
| `fixed.toAccount` | Al conto | To account |
| `errors.description` | Scrivi una descrizione. | Enter a description. |
| `errors.category` | Scegli una categoria. | Choose a category. |
| `errors.endDate` | La data di fine non può venire prima dell'inizio. | The end date cannot be before the start. |
| `notSaved` | Ricorrenza non salvata | The recurring item was not saved |
| `saveFailure.failed` | Controlla la connessione, poi riprova. | Check your connection, then try again. |
| `saveFailure.notFound` | La ricorrenza o la sua categoria non esiste più. Scegli un'altra categoria, o torna alla lista. | The recurring item or its category no longer exists. Choose another category, or go back to the list. |

- Testi che ci sono già: "Modifica", "Annulla", "Salva" (`common`), "Frequenza"
  (`transactionPage:recurrence.frequencyPlaceholder`), "Entrata" e "Uscita" (`transactionPage:income`,
  `transactionPage:expense`), i due errori dell'importo
  (`transactionPage:errors.moneyRequired`, `validation:amount`).
- Il trasferimento ha un testo nuovo: `transactionPage:transfer` in italiano dice "Trasferisci".
- `closeAlert` di T05 ("Capito", "Got it") chiude anche questo avviso.
- Il titolo dell'avviso è sempre `notSaved`. Sotto c'è il motivo.

## Errori

| Riga della struttura | Che cosa fa questo compito |
| --- | --- |
| Il modulo si apre su una ricorrenza eliminata | `LoadStatus`: "Questo elemento non esiste più" |
| La ricorrenza non si carica, o manca la rete | `LoadStatus` con "Riprova" |
| Un campo non è valido | Avviso con il primo errore. Niente parte |
| Manca la categoria, perché è stata eliminata | Campo vuoto. "Salva" la chiede |
| Il salvataggio non riesce, o manca la rete | Avviso `failed`. I dati scritti restano, e "Salva" riprova |
| 404 al salvataggio | Avviso `notFound`. Il modulo resta aperto, con i suoi dati |
| Doppio tocco su "Salva" | Durante l'attesa parte una richiesta sola. Il modulo si chiude una volta sola |
| Salvata, ma la lista non si rilegge | "Lista non aggiornata", di T05 |

L'API risponde 404 in due casi, e li distingue solo nella frase in inglese: "Category with id … not
found" e "Recurring rule with id … not found" (misurato). L'app non legge quella frase, che può
cambiare. Il testo nomina quindi tutte e due.

## Test

"Hook" è `useRecurringRuleForm.test.tsx`. "Schermata" è `src/test/recurring-rule-form.test.tsx`. **Il
primo da scrivere è il ritorno alla lista:** prova anche il montaggio dei due indirizzi.

| Comportamento | Test | Rottura che lo fa fallire |
| --- | --- | --- |
| Un salvataggio manda i sei campi e nessun campo fisso, con "12,50" come 12.5 e la data come giorno UTC | Hook, corpo della richiesta scritto a mano | Mandare anche `type`, o la data nell'ora del telefono |
| Un trasferimento senza data di fine si salva senza categoria e senza data | Hook | Chiedere sempre la categoria |
| Importo 0, importo -5, descrizione di soli spazi, categoria assente, fine prima dell'inizio: ognuno dà il suo motivo, e niente parte | Hook, cinque casi | Togliere il controllo del caso |
| Una fine uguale all'inizio si salva | Hook | `>` al posto di `>=` |
| "Salva" senza modifiche chiude e non manda niente | Hook | Togliere `dirty` |
| Due "Salva" senza modifiche, subito uno dopo l'altro, tornano indietro una volta sola | Hook | Togliere `isClosedRef` |
| Dopo un errore 500, o senza rete, i dati scritti restano e il modulo non si chiude. Un secondo "Salva" riesce e chiude. Due casi | Hook | Chiudere dopo ogni risposta |
| Un 404 dice che la ricorrenza o la categoria non esiste più. Il modulo resta aperto con i dati scritti | Hook | Togliere il caso 404, o chiudere dopo ogni risposta |
| Un secondo "Salva" durante il salvataggio non manda una seconda richiesta | Hook, con la risposta ferma | Togliere `isSaving` da `handleSubmit` |
| Se la persona esce durante il salvataggio, il successo non torna indietro un'altra volta | Hook, `unmount` con la risposta ferma | `mutateAsync` seguito da `router.back()` |
| Un foglio chiuso senza scelta lascia categoria, frequenza e data | Hook, tre casi | Scrivere il risultato senza guardarlo |
| La ricorrenza riletta con altri dati non cancella ciò che è scritto | Hook, `rerender` con un'altra `rule` | Accendere `enableReinitialize` |
| Il tocco sulla riga, e "Edit" nel menu, aprono il modulo di quella ricorrenza. Due casi | Schermata, con due ricorrenze | Un `id` sbagliato, o gli indici del menu |
| Dopo il salvataggio si torna alla lista. Prova il ritorno, non l'aggiornamento: nel test la lista si monta di nuovo, e quello lo prova T02 | Schermata | Togliere `onSuccess` |
| Una spesa senza conto e senza categoria dice "Account deleted", e "Save" chiede la categoria. "Got it" chiude l'avviso | Schermata | Togliere il testo, o l'`Alert` |
| Un trasferimento mostra i due conti, uno per riga, e non mostra la categoria | Schermata | Scambiare i conti, o mostrare sempre il campo |
| Un modulo su una ricorrenza eliminata dice che non esiste più. Con un errore 500 offre "Retry" | Schermata, due casi | Mostrare il modulo senza dati |
| "Cancel" durante il salvataggio non chiude | Schermata, con la risposta ferma | Togliere il controllo in `handleCancel` |
| Durante una pausa il tocco sulla riga non apre il modulo | Schermata | Togliere il controllo in `handleRulePress` |
| Il dettaglio non resta in memoria | Nessuno nuovo: `recurring.mutations.test.tsx` lo prova | |
| La data proposta quando non c'è una fine | Nessuno: è un valore comodo, non una garanzia | |
| L'aspetto | Nessuno: lo guarda `screen-checker` in T07 | |

Come si scrivono:

- L'hook riceve la ricorrenza come argomento, quindi il suo test non aspetta un caricamento.
  `expo-router` si sostituisce come in `useBankCardForm.test.tsx`, con un `back` che si conta.
- **I pezzi comuni si spostano dal test della lista, senza copie.** `recurring-rules-app.tsx` prende
  `openScreenAt`, `serveRules`, `getSpokenElement` e la scelta di una voce del menu, di T05. Aggiunge
  l'indirizzo del modulo e le risposte a `/recurring/:id`.
- `buildRule` ha un file suo e riceve `startDate` e `note`. Il test dell'hook sostituisce
  `expo-router`, quindi non può importare il file che monta le schermate.
- Ogni test si vede fallire una volta. `onlineManager.setOnline(true)` torna in `afterEach`.

## Accettazione

- [ ] Il modulo si apre dalla riga e dal menu, sulla ricorrenza giusta.
- [ ] Tipo, inizio, conti e carta si leggono, e non si toccano.
- [ ] Nessun importo zero o negativo, nessuna descrizione vuota e nessuna fine prima dell'inizio arriva all'API.
- [ ] Il modulo non offre di togliere la data di fine.
- [ ] Un salvataggio fallito non cancella niente di ciò che è scritto.
- [ ] Un salvataggio senza modifiche non manda niente.
- [ ] Il foglio della data di fine nel modulo delle transazioni è uguale a prima.
- [ ] Pausa ed eliminazione funzionano come in T05.
- [ ] Le due lingue hanno le stesse chiavi.
- [ ] `pnpm typecheck`, `pnpm lint:check`, `pnpm format:check` e `pnpm test` sono verdi.

## Scelte fatte senza il dev

| Scelta | Perché | L'alternativa e il suo costo |
| --- | --- | --- |
| I campi pieni non mostrano il nome sopra il valore | Sono i campi di tutti i moduli, e l'architettura chiede di riusarli | Il nome del disegno: una prop nuova in tre componenti comuni. Costo della scelta: descrizione e nota piene si riconoscono solo dall'icona |
| "Salva" senza modifiche chiude il modulo | La persona ha finito, e non c'è niente da mandare | "Salva" spento: non spiega perché, e non direbbe che manca la categoria |
| Si mandano sempre tutti i campi modificabili | È il modo degli altri moduli | Solo i campi cambiati: serve un confronto campo per campo. Costo della scelta: se la categoria è stata eliminata nel frattempo, fallisce anche il cambio della nota |
| "Annulla" non risponde durante il salvataggio | T05 fa già così: un errore arrivato dopo non si vedrebbe | Chiudere subito: la modifica potrebbe salvarsi lo stesso. Il gesto "indietro" del telefono chiude comunque, e un errore dopo non si vede |
| "Annulla" non chiede conferma se ci sono modifiche | Gli altri moduli fanno così | Una conferma: una finestra e tre testi in più |
| Un testo solo per il 404 | L'API dice che cosa manca solo in una frase in inglese | Leggere la frase: due testi, che si rompono se l'API la cambia. Costo della scelta: in un trasferimento il testo nomina una categoria che non c'è |
| Una data di fine scelta per errore non si toglie prima del salvataggio | L'API non sa togliere una data, e il modulo non offre un gesto per farlo | Un pulsante che riporta il campo al valore salvato: un pezzo nuovo. Costo della scelta: "Annulla" è l'unica uscita, e perde anche le altre modifiche |
| Una fine nel passato si accetta | È un modo di chiudere una ricorrenza, e l'architettura chiede solo "non prima dell'inizio" | Rifiutarla: un controllo che nessuno ha chiesto |
| Il modulo riceve la ricorrenza già caricata, in un componente suo | Una rilettura non cancella i dati scritti, e nessun valore finto serve durante il caricamento | Il modo di `useBankCardForm`, con `enableReinitialize`: due file in meno, ma una rilettura può cancellare ciò che è scritto |

## Aperto

Niente blocca il compito.

## Per T07

- Il modulo su uno schermo piccolo, con la tastiera aperta e con una nota lunga.
- Se descrizione e nota piene si riconoscono senza il nome.
- Un doppio tocco veloce su una riga può aprire due moduli (dedotto: `router.push` parte due volte).
- Con l'API vera: un 404 dopo l'eliminazione della categoria, e una ricorrenza terminata riaperta.

## Fuori da questo compito

- Cambiare conto, carta, tipo o data di inizio. Togliere la data di fine.
- La cornice arrotondata ripetuta e il 31 febbraio nel foglio della data: sono nel [TODO](TODO.md).
- I testi che mancano nel modulo delle transazioni. Il codice cerca, per esempio,
  `errors.descriptionRequired` e `common:ok`, che non ci sono in nessuna lingua: la persona legge il
  nome della chiave (dedotto dai file dei testi). Questo modulo usa testi suoi.

## Ipotesi da ricontrollare prima del codice (2026-12-26)

- T05 è in scrittura, e nel codice non c'è ancora. Questo piano conta sulla sua versione corretta: `isWriting`, `getUpdateFailure`,
  `closeAlert`, l'ordine del menu e `fake-api.ts` che aspetta una risposta.
- I nomi di T04 sono letti nel codice finito: `RecurringRuleList`, `getFrequencyTextKey`,
  `DISPLAY_DATE_FORMAT`.
- Il ritorno dal modulo alla lista con `renderRouter` non è provato.
