# Spese ricorrenti: struttura

**Approvata dal dev, 2026-12-26.** Le ragioni sono in
[00-architecture.md](00-architecture.md). Il ramo parte da `fix/money-and-session`:
la feature usa i suoi file per il caricamento, gli importi e i test.

**In breve:** una lista, un modulo, le loro chiamate e i test. Alcuni pezzi privati di altri
moduli si spostano in un posto comune, senza cambiare comportamento. Nessuna libreria nuova.

## L'albero

```
src/
├── app/(auth)/
│   ├── _layout.tsx                                  cambiato
│   └── recurring-rules/
│       ├── index.tsx                                nuovo   la lista
│       └── recurring-rule-form.tsx                  nuovo   il modulo
├── components/
│   ├── common/EmptyData.tsx                         cambiato
│   ├── screens/expenses/ExpenseCard/ExpenseCard.helpers.ts   cambiato
│   ├── screens/home/BalanceSummary/BalanceSummary.helpers.ts   cambiato: usa `formatEuro`
│   ├── screens/settings/
│   │   ├── index.ts                                 cambiato
│   │   └── recurringRules/
│   │       ├── index.ts                             nuovo
│   │       ├── RecurringRuleCard/                   nuovo   una riga della lista
│   │       │   ├── index.ts
│   │       │   ├── RecurringRuleCard.tsx
│   │       │   ├── RecurringRuleCard.helpers.ts
│   │       │   └── RecurringRuleCard.helpers.test.ts
│   │       ├── RecurringRuleList/                   nuovo   le righe, gli avvisi e il testo della lista vuota
│   │       │   ├── index.ts
│   │       │   └── RecurringRuleList.tsx
│   │       ├── RecurringRuleForm/                   nuovo   intestazione, sei campi, "Salva", avviso
│   │       │   ├── index.ts
│   │       │   └── RecurringRuleForm.tsx
│   │       └── FixedRuleDetails/                    nuovo   il riquadro "Non si possono cambiare"
│   │           ├── index.ts
│   │           └── FixedRuleDetails.tsx
│   ├── sheets/DatePickerSheet/pick-date.ts          nuovo   apre il foglio e dà la data
│   ├── sheets/SelectFrequencySheet/SelectFrequencySheet.tsx   cambiato: usa `getFrequencyTextKey`
│   └── ui/
│       ├── DateInputField/DateInputField.tsx        cambiato
│       ├── Header/Header.tsx                        cambiato
│       ├── OptionsButton/OptionsButton.tsx          cambiato
│       ├── RecurrenceSelector/RecurrenceSelector.tsx   cambiato
│       ├── SelectInput/SelectInput.tsx              cambiato
│       └── SliderBar/SliderBar.tsx                  cambiato
├── config/constants.ts                              cambiato
├── hooks/screens/
│   ├── profile/useProfileScreen.ts                  cambiato: usa la conversione comune
│   ├── settings/useSettingsScreen.ts                cambiato
│   ├── transaction/                                 cambiati: helpers.ts, useTransactionForm.ts,
│   │                                                useTransactionMutations.ts
│   └── recurringRules/
│       ├── index.ts                                 nuovo
│       ├── useRecurringRulesScreen.ts               nuovo
│       ├── useRecurringRuleDeletion.ts              nuovo
│       ├── useRecurringRuleFormScreen.ts            nuovo
│       ├── useRecurringRuleForm.ts                  nuovo
│       ├── useRecurringRuleForm.test.tsx            nuovo
│       ├── recurring-rule-form-values.ts            nuovo
│       ├── recurring-rule-form-schema.ts            nuovo
│       └── update-failure.ts                        nuovo
├── i18n/
│   ├── index.ts                                     cambiato
│   ├── {it,en}/recurringRulesPage.json              nuovi
│   └── {it,en}/{common,settingsPage}.json           cambiati
├── services/recurring.service.ts                    cambiato
├── stores/
│   ├── recurring/
│   │   ├── index.ts                                 nuovo
│   │   ├── recurring.keys.ts                        cambiato
│   │   ├── recurring.queries.ts                     nuovo
│   │   ├── recurring.mutations.ts                   cambiato
│   │   └── recurring.mutations.test.tsx             nuovo
│   ├── {bank-account,card,category}/*.mutations.ts  cambiati
│   └── transaction/
│       ├── transaction.mutations.ts                 cambiato
│       └── transaction.mutations.test.tsx           cambiato
├── test/
│   ├── fake-api.ts                                  cambiato: una risposta può aspettare
│   ├── build-recurring-rule.ts                      nuovo   una ricorrenza finta per i test
│   ├── recurring-rules-app.tsx                      nuovo   monta lista e modulo nei test
│   ├── recurring-rules-screen.test.tsx              nuovo
│   ├── recurring-rule-form.test.tsx                 nuovo
│   └── session-routes.test.tsx                      cambiato: due indirizzi in più
├── types/
│   ├── RecurrencyRule.ts                            cambiato
│   └── index.ts                                     cambiato: esporta il tipo nuovo
└── utils/
    ├── amount.ts                                    cambiato: `formatEuro`
    ├── amount.test.ts                               cambiato
    ├── date.ts                                      cambiato
    ├── frequency-text-key.ts                             nuovo   la chiave del testo di una frequenza
    └── transaction-type-look.ts                     nuovo   colore, segno e icona per tipo
```

## Che cosa fa ogni file

### Dati

| File | Responsabilità | Esporta |
| --- | --- | --- |
| `RecurrencyRule.ts` | Aggiunge il tipo con categoria, conto e carta, come li manda la lista | `RecurringRuleWithRelations` |
| `recurring.service.ts` | Le quattro chiamate: lista, dettaglio, modifica, eliminazione. Il tipo della modifica perde i campi che l'API rifiuta o che la schermata non cambia | `recurringService`, `UpdateRecurringRulePayload` |
| `recurring.keys.ts` | Aggiunge la chiave della lista per stato e quella dell'eliminazione | `recurringKeys` |
| `recurring.queries.ts` | Legge una scheda della lista, e una ricorrenza. Il dettaglio non resta in memoria, così una ricorrenza eliminata non si riapre | `useRecurringRules({ isActive })`, `useRecurringRule(id)` |
| `recurring.mutations.ts` | Modifica ed elimina. Poi aggiorna le ricorrenze, anche dopo un errore | `useUpdateRecurringRule`, `useDeleteRecurringRule` |
| `transaction.mutations.ts` | Dopo la creazione di un movimento o di un trasferimento aggiorna anche le ricorrenze | invariato |
| `*.mutations.ts` di conti, carte e categorie | Dopo un'eliminazione o una modifica aggiornano anche le ricorrenze, che mostrano quei nomi | invariato |

### Logica

| File | Responsabilità | Esporta |
| --- | --- | --- |
| `RecurringRuleCard.helpers.ts` | Che cosa mostra la riga: è terminata, che cosa manca, la categoria o i due conti. Il giorno di oggi arriva come parametro | `isRuleEnded`, `isAccountMissing`, `isCategoryMissing`, `getCategoryOrAccountsText` |
| `transaction-type-look.ts` | Colore, segno e icona generica di entrate, uscite e trasferimenti. Sceglie anche icona e sfondo da tipo e categoria. Oggi è privato di `ExpenseCard` | `TRANSACTION_TYPE_LOOKS`, `getTransactionIcon` |
| `amount.ts` | Scrive un importo in euro con due decimali. Oggi il calcolo è privato della Home | `formatEuro` |
| `frequency-text-key.ts` | Dà la chiave del testo di una frequenza. Oggi lo stesso calcolo è in due file | `getFrequencyTextKey` |
| `date.ts` | Riceve il formato della data e la conversione per l'API, oggi copiati in più file | `DISPLAY_DATE_FORMAT`, `toIsoDate` |
| `pick-date.ts` | Apre il foglio della data. Per la data di fine sceglie anche la data proposta e gli anni, oggi privati di `RecurrenceSelector` | `pickDate`, `pickEndDate` |
| `useRecurringRulesScreen.ts` | Scheda scelta, menu della riga, pausa, errori | `useRecurringRulesScreen` |
| `useRecurringRuleDeletion.ts` | Conferma, eliminazione e il suo errore | `useRecurringRuleDeletion` |
| `useRecurringRuleFormScreen.ts` | Legge `id` dall'indirizzo e carica la ricorrenza | `useRecurringRuleFormScreen` |
| `useRecurringRuleForm.ts` | Riceve la ricorrenza. Controlla, salva, chiude, apre i fogli di scelta | `useRecurringRuleForm` |
| `recurring-rule-form-values.ts` | Dalla ricorrenza ai campi, e dai campi ai dati da mandare | `IRecurringRuleFormValues`, `toFormValues`, `toUpdatePayload` |
| `recurring-rule-form-schema.ts` | I controlli dei campi, e il primo errore da mostrare | `buildRecurringRuleFormSchema`, `getFirstError` |
| `update-failure.ts` | Dice se una modifica è fallita perché manca la ricorrenza, o per altro. Lo usano pausa e modulo | `getUpdateFailure`, `TUpdateFailure` |

### Schermo

| File | Responsabilità | Riceve |
| --- | --- | --- |
| `recurring-rules/index.tsx` | Compone intestazione, schede, lista, conferma di eliminazione e avviso della pausa | niente |
| `recurring-rules/recurring-rule-form.tsx` | Mostra il caricamento o l'errore, poi il modulo | `id` dall'indirizzo |
| `RecurringRuleCard.tsx` | Icona, descrizione, importo, frequenza, categoria o conti, etichetta | `rule`, `onPress`, `onOptionsPress`, `areRulesDisabled`. La riga e il pulsante del menu stanno uno accanto all'altro, non uno dentro l'altro |
| `RecurringRuleList.tsx` | Le righe, l'avviso oltre 100, l'avviso della lista non aggiornata, il testo della lista vuota | `rules`, `ruleCountInTab`, `hasRulesBeyondLimit`, `isShowingActiveRules`, `bottomPadding`, `onRulePress`, `onOptionsPress`, `areRulesDisabled`, `shouldShowOutdatedNotice`, `isRefetching`, `onRetry` |
| `RecurringRuleForm.tsx` | Intestazione, sei campi, il riquadro, "Salva" e l'avviso | `rule` |
| `FixedRuleDetails.tsx` | Tipo, data di inizio, conto e carta, solo in lettura. Un trasferimento mostra i due conti. Un conto che manca si legge "Conto eliminato" | `rule` |

### Pezzi condivisi che cambiano

| File | Cambio | Chi lo usa già |
| --- | --- | --- |
| `SliderBar.tsx` | Dice al lettore di schermo quale scheda è scelta | Categorie, impostazioni, transazioni |
| `OptionsButton.tsx` | Riceve un nome per il lettore di schermo e `disabled`, tutti e due facoltativi | Le righe di conti e carte |
| `EmptyData.tsx` | "Riprova" diventa un elemento a sé per il lettore di schermo | Tutte le liste |
| `SelectInput.tsx`, `DateInputField.tsx` | Dicono il nome del campo anche quando è pieno | Tutti i moduli |
| `Header.tsx` | La freccia "indietro" riceve un nome | Tutta l'app |
| `common.json` | Aggiunge `save` e `done`, che mancano. Oggi "Salva" cerca un testo che non c'è | Tutti i moduli |
| `constants.ts` | Due indirizzi nuovi in `ROUTES` | Tutta l'app |

## Chi importa chi

```
app/(auth)/recurring-rules/*.tsx
   │            │
   │            └──► components/screens/settings/recurringRules
   │                          │
   ▼                          ▼
hooks/screens/recurringRules/use*.ts ──► pick-date.ts, utils/
   │
   ▼
stores/recurring ◄── gli altri store        (solo recurring.keys.ts)
   │
   ▼
services/recurring.service.ts ──► api-client
   │
   ▼
types
```

Gli store importano tra loro solo i file delle chiavi. I file delle chiavi non
importano altro, quindi non c'è un ciclo.

## Errori

| Che cosa succede | Che cosa vede la persona | Dove |
| --- | --- | --- |
| La lista non si carica | Messaggio e "Riprova", mai una lista vuota | `LoadStatus`, `getLoadState` |
| Manca la rete all'apertura | Lo stesso messaggio, mai una rotella infinita | `getLoadState` legge la richiesta ferma |
| La scheda è vuota | "Nessuna ricorrenza", con un testo diverso per ogni scheda | `EmptyData` |
| Ci sono più di 100 ricorrenze | Un avviso sopra la lista: ne mostra 100 | `meta.total` della risposta |
| La pausa non riesce | Un avviso. La riga resta dove era | `useRecurringRulesScreen` |
| L'eliminazione non riesce | L'errore nella finestra di conferma, che resta aperta | `useRecurringRuleDeletion` |
| La ricorrenza non esiste più (404) | In eliminazione: vale come eliminata. In pausa: avviso, poi la lista si aggiorna | `isNotFoundError` |
| L'azione riesce, ma la lista non si ricarica | Un avviso. La lista vecchia resta, con "Riprova" | `useRecurringRulesScreen` |
| Nel modulo manca la categoria, perché è stata eliminata | Il campo è vuoto e obbligatorio, solo per entrate e uscite | `useRecurringRuleForm` |
| Al salvataggio l'API risponde 404 | Un avviso: la ricorrenza o la categoria non esiste più | `useRecurringRuleForm` |
| Il modulo si apre su una ricorrenza eliminata | "Questo elemento non esiste più" | `LoadStatus`, stato `notFound` |
| Un campo non è valido | Un avviso con il primo errore. Niente parte | `useRecurringRuleForm` |
| Il salvataggio non riesce | Un avviso. I dati scritti restano | `useRecurringRuleForm` |
| Manca la rete al salvataggio, alla pausa o all'eliminazione | L'errore arriva subito. La modifica non parte più tardi da sola | `networkMode: 'always'` in `recurring.mutations.ts` |
| Doppio tocco su un'azione | Durante l'attesa parte una richiesta sola, e i menu di tutte le righe sono spenti. Un secondo tocco prima che lo schermo si ridisegni manda due richieste, senza danni | `isPending` |

## Che cosa ha detto l'API vera

Misurato il 2026-12-26 in locale, con le correzioni della PR 42 dell'API.

| Prova | Risposta | Conseguenza |
| --- | --- | --- |
| Crea, genera, genera di nuovo | 3 movimenti, poi 0 | La correzione regge |
| Pausa, poi riattivazione | Nessun movimento per il periodo saltato | Nessun avviso nell'app |
| Modifica di un trasferimento, senza conti | 200 | Il modulo vale anche per i trasferimenti |
| Data di fine vuota | 200, ma la data vecchia resta | Il modulo non offre "togli la data" |
| Importo -5, descrizione vuota, fine prima dell'inizio | 200 | Questi tre controlli esistono solo nel modulo |
| Eliminazione | 200, e i 36 movimenti restano | Il testo della conferma dice il vero |
| Seconda eliminazione | 404 | Si tratta come riuscita |

## Fuori da questa struttura

- Il modulo delle transazioni non cambia comportamento. Tre funzioni private si spostano.
- `ExpenseCard` resta com'è: ha lo scorrimento per eliminare, che qui non serve.

## La data di fine di una ricorrenza terminata

**L'API salta il periodo tra la vecchia fine e oggi, come dopo una pausa.** Approvata dal
dev, 2026-12-26. Prima un affitto mensile finito a giugno e riaperto a dicembre produceva
sei movimenti insieme (misurato su `getDueDates`). La correzione è nella PR 42 dell'API.

## Da provare su un telefono

VoiceOver deve raggiungere il menu della riga e "Riprova". Un test automatico non lo
dimostra, quindi lo prova il dev sul suo telefono.
