# T04 · La lista delle ricorrenze

**Stato:** 📝 pianificato · **Approvato:** 2026-12-26, elenco dei compiti in modo `tutto` ·
**Ordine:** dopo T03, prima di T05 · **Dipende da:** T01, T02, T03

[Architettura](00-architecture.md) · [Struttura](00-STRUCTURE.md) · [Compiti](00-INDEX.md)

## Obiettivo

**Da Impostazioni, Generale, una persona apre "Ricorrenti" e vede le sue ricorrenze, divise in
Attive e In pausa.** Le righe si leggono e basta. Il menu della riga arriva con T05, il tocco
con T06.

## Che cosa entra

- [ ] La riga "Ricorrenti" nel menu, e l'indirizzo della lista.
- [ ] La schermata con due schede. All'apertura è scelta Attive.
- [ ] La riga: icona, descrizione, importo, frequenza, categoria o conti, etichette.
- [ ] Caricamento, errore con "Riprova", lista vuota, avviso oltre 100.
- [ ] I testi nelle due lingue.

## Decisioni già chiuse

| Decisione | Dove |
| --- | --- |
| Una ricorrenza terminata resta in Attive, con l'etichetta "Terminata" | Architettura, Lista |
| Un conto o una categoria eliminati si leggono nella riga | Architettura, Lista |
| L'app chiede 100 righe. Se sono di più, un avviso lo dice | Architettura, Lista |
| Un caricamento fallito non è mai una lista vuota | Architettura, Errori |
| Le liste usano `TRANSACTION_TYPE_LOOKS` per segno, colore e icona | Struttura, Logica |

## I disegni

Studiati "1. La lista" e "5. Senza rete, o errore".

| Punto | Disegno | Piano |
| --- | --- | --- |
| Titolo, schede, ordine degli elementi nella riga | C'è | Uguale |
| "Terminata" e "Conto eliminato" | C'è | Uguale: `basic800` e `orange` |
| Pulsante "…" nella riga | C'è | Manca qui: nasce in T05 |
| Caricamento, lista vuota, avviso oltre 100 | Manca | Pezzi che l'app ha già, e un testo sopra le righe |
| Categoria eliminata | Manca | Come "Conto eliminato" |
| Testo dell'errore | "Non riesco a caricare i dati" | Diverso: "Dati non caricati", il testo comune di `LoadStatus` |
| Colore di un trasferimento | Bianco | Diverso: grigio, da `TRANSACTION_TYPE_LOOKS`, come nella lista delle spese |
| Rosso degli importi e azzurro dei pulsanti | `#FF6B92`, `#1F7C90` | Diversi: `red` e `primary`, i colori dell'app |
| Migliaia negli importi | "1.900,00 €" | Diverso: "1900,00 €", come nella Home (misurato con Node, non su un telefono) |
| Segno meno | Lungo, "−" | Diverso: "-", da `TRANSACTION_TYPE_LOOKS` |

## File

```
src/
├── app/(auth)/
│   ├── _layout.tsx                              cambiato   "recurring-rules/index"
│   └── recurring-rules/index.tsx                nuovo
├── components/screens/
│   ├── expenses/ExpenseCard/ExpenseCard.helpers.ts     cambiato   usa `getTransactionIcon`
│   ├── home/BalanceSummary/BalanceSummary.helpers.ts   cambiato   usa `formatEuro`
│   └── settings/
│       ├── index.ts                             cambiato
│       └── recurringRules/
│           ├── index.ts                         nuovo
│           └── RecurringRuleCard/
│               ├── index.ts                     nuovo
│               ├── RecurringRuleCard.tsx        nuovo
│               ├── RecurringRuleCard.helpers.ts        nuovo
│               └── RecurringRuleCard.helpers.test.ts   nuovo
├── components/sheets/SelectFrequencySheet/SelectFrequencySheet.tsx   cambiato   usa `getFrequencyTextKey`
├── components/ui/RecurrenceSelector/RecurrenceSelector.tsx           cambiato   usa `getFrequencyTextKey`
├── config/constants.ts                          cambiato   `RECURRING_RULES`
├── hooks/screens/
│   ├── settings/useSettingsScreen.ts            cambiato   la riga del menu
│   └── recurringRules/
│       ├── index.ts                             nuovo
│       └── useRecurringRulesScreen.ts           nuovo
├── i18n/
│   ├── index.ts                                 cambiato
│   ├── {it,en}/recurringRulesPage.json          nuovi
│   └── {it,en}/settingsPage.json                cambiati
├── test/
│   ├── recurring-rules-screen.test.tsx          nuovo
│   └── session-routes.test.tsx                  cambiato   un indirizzo in più
└── utils/
    ├── amount.ts                                cambiato   `formatEuro`
    ├── amount.test.ts                           cambiato
    ├── frequency-text-key.ts                         nuovo      `getFrequencyTextKey`
    └── transaction-type-look.ts                 cambiato   `getTransactionIcon`
```

### Il menu e l'indirizzo

- `ROUTES.RECURRING_RULES` vale `'/(auth)/recurring-rules'`.
- La riga nuova è l'ultima di "Generale", dopo "Carte" (`useSettingsScreen.ts`). L'icona è
  `sync-outline`, la stessa che segna un movimento ricorrente (`ExpenseCard.tsx:118`).

### La logica della schermata

```ts
const ACTIVE_TAB = 'active';
const PAUSED_TAB = 'paused';

const TABS = [
  { title: 'recurringRulesPage:tabs.active', value: ACTIVE_TAB },
  { title: 'recurringRulesPage:tabs.paused', value: PAUSED_TAB },
];

export const useRecurringRulesScreen = () => {
  const bottomTabHeight = useUIStore(state => state.bottomTabHeight);
  const [selectedTab, setSelectedTab] = useState<string>(ACTIVE_TAB);
  const isShowingActiveRules = selectedTab === ACTIVE_TAB;
  const rulesQuery = useRecurringRules({ isActive: isShowingActiveRules });

  const rules = rulesQuery.data?.rules ?? [];
  const total = rulesQuery.data?.total ?? 0;
  const hasHiddenRules = total > rules.length;
  const loadState = getLoadState([rulesQuery]);

  const handleTabChange = (tab: string) => setSelectedTab(tab);
  const handleRetryLoad = () => refetchMissing([rulesQuery]);

  return {
    tabs: TABS, isShowingActiveRules, rules, total, hasHiddenRules, loadState,
    bottomTabHeight, handleTabChange, handleRetryLoad,
  };
};
```

### La schermata

**La cornice è quella delle categorie** (`categories.tsx:61-133`): intestazione, schede, riquadro
arrotondato. L'intestazione ha la freccia e il titolo, e niente a destra.

- Le schede restano visibili durante il caricamento e l'errore, come nel disegno.
- Dentro il riquadro: `LoadStatus` se `loadState` non è `ready`, altrimenti la `FlatList`.
- `ListHeaderComponent` mostra l'avviso se `hasHiddenRules`.
- `ListEmptyComponent` mostra `EmptyData`, con il sottotitolo della scheda. Non ha un pulsante.
- L'ordine delle righe è quello dell'API: prima le ultime create (`recurring.service.ts:54`, API).

### La riga

`RecurringRuleCard` riceve solo `rule`. È un solo elemento per il lettore di schermo
(`accessible`), così descrizione, frequenza, etichette e importo si sentono insieme.

| Parte | Da dove viene |
| --- | --- |
| Icona e sfondo | `getTransactionIcon(rule)` |
| Seconda riga | `t(getFrequencyTextKey(rule.frequency))`, poi ` · ` e `getCategoryOrAccounts`, se c'è |
| Importo | `TRANSACTION_TYPE_LOOKS[rule.type]` e `formatEuro(rule.amount)` |
| Etichette | Tre, una per funzione: `isRuleEnded`, `isAccountMissing`, `isCategoryMissing`. Si possono vedere insieme |

La descrizione sta su una riga. La seconda riga può andare a capo una volta, come nel disegno.
L'altezza non è fissa, perché le etichette la cambiano.

```ts
/** `today` is a calendar day, YYYY-MM-DD. The end date is the last active day. */
export const isRuleEnded = (
  { endDate }: Pick<RecurringRule, 'endDate'>,
  today: string,
): boolean => endDate !== null && endDate.slice(0, 10) < today;

export const isAccountMissing = (rule: RecurringRuleWithRelations): boolean =>
  rule.type === 'TRANSFER'
    ? !rule.fromAccount || !rule.toAccount
    : !rule.bankAccount;

// A transfer never has a category.
export const isCategoryMissing = (rule: RecurringRuleWithRelations): boolean =>
  rule.type !== 'TRANSFER' && !rule.category;

export const getCategoryOrAccounts = (
  rule: RecurringRuleWithRelations,
): string | null => {
  if (rule.type !== 'TRANSFER') return rule.category?.name ?? null;
  if (!rule.fromAccount || !rule.toAccount) return null;
  return `${rule.fromAccount.name} → ${rule.toAccount.name}`;
};
```

- La riga passa `dayjs().format('YYYY-MM-DD')`, il giorno del telefono. Nell'ultimo giorno la
  ricorrenza è ancora attiva, come nell'API (`recurring-dates.ts`, `hasRuleEnded`).
- Un conto vuoto significa "eliminato": l'app non crea un movimento senza conto
  (`useTransactionSelection.ts`, `validateSelections`), e il database svuota il campo
  all'eliminazione (migrazione `init`, riga 256, API).
- Una carta eliminata non si può riconoscere, perché la carta è facoltativa. La riga non lo dice.

### Le due funzioni comuni

**La riga non copia calcoli che esistono già.** Le usano anche i file che oggi li hanno.

```ts
// src/utils/transaction-type-look.ts, da `ExpenseCard.helpers.ts`
export const getTransactionIcon = ({
  type,
  category,
}: {
  type: TransactionType;
  category?: Category | null;
}): ITransactionIcon => {
  const { defaultIconName } = TRANSACTION_TYPE_LOOKS[type];
  if (type === 'TRANSFER' || !category) {
    return { iconName: defaultIconName, backgroundColor: theme.colors.primary };
  }
  return {
    iconName: category.categoryIcon?.iconName ?? defaultIconName,
    backgroundColor: category.categoryColor?.hexCode ?? theme.colors.primary,
  };
};

// src/utils/frequency-text-key.ts: the API writes MONTHLY, the text file monthly.
export const getFrequencyTextKey = (frequency: Frequency): string =>
  `transactionPage:recurrence.frequency.${frequency.toLowerCase()}`;
```

Il passaggio in minuscolo è oggi in due file (`RecurrenceSelector.tsx:61`,
`SelectFrequencySheet.tsx:69`). Questa riga sarebbe la terza copia.

### L'importo

`formatEuro` nasce in `utils/amount.ts`. È il calcolo che oggi sta dentro `formatMoney`
(`BalanceSummary.helpers.ts:53-56`), con due decimali fissi. La Home lo usa.

**La Home cambia in un caso solo:** un importo con più di due decimali oggi ne mostra tre, e dopo
ne mostra due. Per gli altri importi resta uguale.

```ts
export const formatEuro = (amount: number): string =>
  `${amount.toLocaleString('it-IT', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} €`;
```

Il punto delle migliaia su un telefono non è verificato: Node scrive "1900,00". Lo guarda T07.

## I testi

| Chiave | Italiano | Inglese |
| --- | --- | --- |
| `settingsPage:menuRecurringRules` | Ricorrenti | Recurring |
| `headerTitle` | Ricorrenti | Recurring |
| `tabs.active` | Attive | Active |
| `tabs.paused` | In pausa | Paused |
| `ended` | Terminata | Ended |
| `missing.account` | Conto eliminato | Account deleted |
| `missing.category` | Categoria eliminata | Category deleted |
| `empty.title` | Nessuna ricorrenza | No recurring items |
| `empty.activeSubtitle` | Per crearne una, aggiungi un movimento e accendi "Ricorrente". | To create one, add a transaction and turn on "Recurring". |
| `empty.pausedSubtitle` | Qui trovi le ricorrenze in pausa. | Paused items appear here. |
| `hiddenRulesNotice` | Vedi le {{shown}} ricorrenze più recenti, su {{total}}. | You see the {{shown}} newest items, out of {{total}}. |

Tutte le chiavi dopo la prima stanno in `recurringRulesPage.json`. Il nome del file si aggiunge
alle risorse delle due lingue e all'elenco `ns` (`i18n/index.ts`). Frequenze ed errore usano i
testi che ci sono già.

## Errori

| Riga della struttura | Che cosa fa questo compito |
| --- | --- |
| La lista non si carica | `LoadStatus` con "Riprova". Le schede restano |
| Manca la rete all'apertura | Lo stesso messaggio: `getLoadState` riconosce la richiesta ferma |
| La scheda è vuota | `EmptyData`, con un sottotitolo per scheda |
| Più di 100 ricorrenze | L'avviso sopra le righe |

Se i dati ci sono già e un aggiornamento fallisce, la lista resta. L'avviso per quel caso è di T05.

## Test

"Schermata" è `src/test/recurring-rules-screen.test.tsx`: monta schermate vere con
`renderRouter` e sostituisce solo la rete.

- **Cornice:** `UiKittenProviders`, poi `AppProviders`, poi `Slot`. Il file importa `@/i18n`.
- **Indirizzi:** `(auth)/(tabs)/settings` e `(auth)/recurring-rules/index`, con le schermate vere.
  Non c'è il layout con la sessione, quindi non partono altre richieste.
- **`startAppAt` resta in `session-routes.test.tsx`:** monta schermate finte per provare la
  sessione. Questo file ha la sua funzione, con altri indirizzi.
- **Risposte:** `installFakeApi` risponde solo a `/recurring`: filtra per `params.isActive` e taglia
  secondo `params.limit`. Ogni altro indirizzo dà errore.
- **Primo passo del codice:** il test dal menu alla lista, perché prova anche il montaggio. Cerca la
  descrizione di una ricorrenza: il titolo "Recurring" è uguale al testo del menu.
- **Se il montaggio non riesce:** la lista si monta da sola, con `useRouter` finto come in
  `balance-screens.test.tsx`. La riga del menu si prova in `useSettingsScreen.test.tsx`, sul suo
  indirizzo. Il report dice quale strada è stata usata.

| Comportamento | Test | Rottura che lo fa fallire |
| --- | --- | --- |
| Un tocco su "Ricorrenti" nelle impostazioni apre la lista | Schermata | Un indirizzo sbagliato in `ROUTES` |
| La scheda In pausa mostra solo quelle in pausa | Schermata | `isActive` fisso |
| Un errore dell'API, o la rete assente, mostra "Riprova" e non "Nessuna ricorrenza" | Schermata, due casi | Togliere il controllo di `loadState` |
| "Riprova" mostra le ricorrenze quando l'API risponde | Schermata | `handleRetryLoad` vuoto |
| Ogni scheda vuota ha il suo testo | Schermata, due casi | Un sottotitolo solo |
| Con 101 ricorrenze si legge "100" su "101" | Schermata. L'API finta taglia le righe secondo `params.limit` | Togliere il limite, o l'avviso |
| Se l'API le manda tutte, l'avviso non c'è | Schermata, una ricorrenza e `total` 1 | `>=` al posto di `>` |
| Una riga intera si legge giusta: "Rent", "Every month · Home", "-12,99 €"; "Salary", "Every month · Work", "+1200,00 €"; "Savings", "Every week · Main → Savings account", "50,00 €" | Schermata, tre casi scritti a mano: uscita, entrata, trasferimento | Il segno, il formato o la frequenza sbagliati |
| La riga è un solo elemento per il lettore di schermo: contiene descrizione, etichetta e importo | Schermata. Dal testo della descrizione sale al primo genitore `accessible`, poi cerca gli altri due dentro | Togliere `accessible` dalla riga |
| Una ricorrenza finita, senza conto e senza categoria mostra le tre etichette | Schermata, con una fine nel 2020 | Togliere un'etichetta |
| Finisce ieri: terminata. Finisce oggi, o senza fine: no | Unità, `RecurringRuleCard.helpers.test.ts` | `<=` al posto di `<` |
| Il conto manca a una spesa senza conto, e a un trasferimento senza uno dei due | Unità, stesso file | Guardare solo `bankAccount` |
| La categoria manca a una spesa senza categoria, e mai a un trasferimento | Unità, stesso file | Chiedere la categoria a un trasferimento |
| Un trasferimento mostra "Principale → Risparmi", una spesa la categoria | Unità, stesso file | Scambiare i due conti |
| Un importo ha sempre la virgola e due decimali: 750 è "750,00 €", 33.3333 è "33,33 €" | Unità, `amount.test.ts` | Togliere il minimo o il massimo dei decimali |
| Senza sessione la lista non si apre | Nessuno nuovo: la protezione è una sola, in `_layout.tsx`, e `session-routes.test.tsx` la prova | |
| Icona della categoria | Nessuno nuovo: `ExpenseCard.helpers.test.ts` la prova, e la funzione è la stessa | |
| Colore per tipo | Nessuno: è una tabella di stile | |
| L'aspetto | Nessuno: lo guarda `screen-checker` | |

`onlineManager.setOnline(true)` torna in `afterEach`. Ogni test si vede fallire una volta.

## Accettazione

- [ ] Dal menu si arriva alla lista, e la freccia riporta alle impostazioni.
- [ ] Il cambio di scheda non mostra mai le righe dell'altra scheda.
- [ ] Un errore non sembra mai una lista vuota.
- [ ] Una ricorrenza terminata resta in Attive.
- [ ] Nessun testo è scritto nel codice, e le due lingue hanno le stesse chiavi.
- [ ] Gli importi della Home sono uguali a prima, tranne quelli con più di due decimali.
- [ ] Icone e frequenze sono uguali a prima nella lista delle spese e nel modulo.
- [ ] La riga non ha pulsanti e non reagisce al tocco.
- [ ] `pnpm typecheck`, `pnpm lint:check`, `pnpm format:check` e `pnpm test` sono verdi.

## Scelte fatte senza il dev

| Scelta | Perché | L'alternativa e il suo costo |
| --- | --- | --- |
| Importo con la virgola, "12,99 €" | È nel disegno, e la Home lo fa già | "12.99 €", come la lista delle spese: nessun file in più, ma diverso dal disegno |
| `formatEuro` sale in `utils/amount.ts` | La regola del codice: un calcolo non si copia | Copiarlo nella riga: due formati che possono cambiare da soli |
| "1900,00 €", senza il punto | È il formato che la Home ha già | Il punto sempre: cambia anche la Home, e va provato sui telefoni |
| Il trasferimento è grigio | `TRANSACTION_TYPE_LOOKS` nasce per le due liste | Bianco come nel disegno: un'eccezione solo qui |
| Il testo dell'errore è quello comune | Stesso significato, in tutta l'app | Il testo del disegno: cambia tutte le schermate, o ne aggiunge uno |
| Se mancano conto e categoria, le etichette sono due | Ogni etichetta dice una cosa | Una sola: ne nasconde una, o serve un terzo testo |
| Di un trasferimento con un conto eliminato non si legge l'altro | È il modo di `ExpenseCard` | "Principale → ?": un testo in più |
| L'avviso scorre con la lista | È visibile all'apertura e non toglie spazio | Fisso sopra la lista: sempre visibile, meno righe |
| Gli importi si vedono anche con l'occhio chiuso | Le righe di spese e conti fanno già così | Nasconderli: diverso dalle altre righe |

## Aperto

Niente blocca il compito.

## Che cosa cambia dopo negli stessi file

- **T05** mette il pulsante "…" accanto alla riga, fuori dall'elemento che si legge insieme.
  I suoi test stanno nella schermata.
- **T06** aggiunge il tocco sulla riga e l'indirizzo del modulo.
- Testi, etichette e stati di questo compito restano.

## Per T07

- Guardare su un telefono un importo sopra mille, nella lista e nella Home.

## Fuori da questo compito

- La cornice arrotondata ripetuta in più schermate: è nel [TODO](TODO.md).
- Pausa, eliminazione e modifica.
- Un formato solo per gli importi in tutta l'app: oggi la lista delle spese usa il punto.
- Le pagine oltre le prime 100 ricorrenze.

## Ipotesi da ricontrollare prima del codice (2026-12-26)

- T03 è in corso. Il piano conta sulla scheda "selezionata", sulla freccia con un nome e su
  "Riprova" come elemento separato.
- I dati di T02 sono letti nel codice in corso: `useRecurringRules` dà `{ rules, total }`.
- La schermata delle impostazioni montata con `renderRouter` non è provata. L'alternativa è
  scritta nei test.
