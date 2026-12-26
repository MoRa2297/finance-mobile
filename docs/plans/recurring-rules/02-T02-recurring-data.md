# T02 · Leggere, modificare ed eliminare una ricorrenza: i dati

**Stato:** 📝 pianificato · **Approvato:** 2026-12-26, elenco dei compiti in modo `tutto` ·
**Ordine:** dopo T01, prima di T03 · **Dipende da:** niente

[Architettura](00-architecture.md) · [Struttura](00-STRUCTURE.md) · [Compiti](00-INDEX.md)

## Obiettivo

**Le schermate di T04, T05 e T06 trovano già pronte le funzioni per leggere, modificare ed
eliminare una ricorrenza.** Questo compito non cambia nessuna schermata.

Oggi l'app sa solo modificare una ricorrenza, e nessuna schermata usa quella funzione
(cercato in `src/`). Mancano la lista, il dettaglio e l'eliminazione.

## Che cosa entra

- [ ] Il tipo di una ricorrenza con categoria, conto e carta.
- [ ] Le quattro chiamate all'API: lista, dettaglio, modifica, eliminazione.
- [ ] Le funzioni di lettura (query) e di scrittura (mutation) di TanStack Query, la libreria
      che tiene in memoria i dati dell'API.
- [ ] L'aggiornamento delle ricorrenze dopo un cambio di conti, carte e categorie, e dopo la
      creazione di un movimento o di un trasferimento.

## Decisioni già chiuse

| Decisione | Prova |
| --- | --- |
| La lista chiede 100 righe, il massimo dell'API | `filter-recurring-rule.dto.ts:52`, API; misurato: sopra 100 risponde 400 |
| La modifica non accetta i conti di un trasferimento | `update-recurring-rule.dto.ts:13-78` e `main.ts:21`, API; misurato: 400 |
| La data di fine si sposta, ma non si toglie | `recurring.service.ts:174`, API; misurato |
| Senza rete una scrittura fallisce subito e non parte più tardi | Struttura, tabella degli errori |
| Il dettaglio non resta in memoria | Struttura, tabella dei dati |

### Che cosa fa la libreria

Letto nel sorgente installato, `@tanstack/query-core` 5.97.0, cartella `src/`.

| Fatto | Prova |
| --- | --- |
| Di base, senza rete, una scrittura si ferma prima di partire | `retryer.ts:53-57`, `219-226` |
| Quando la rete torna, la scrittura ferma parte da sola | `queryClient.ts:90-94`, `mutationCache.ts:231-239` |
| Con `networkMode: 'always'` la scrittura parte subito, anche senza rete | `retryer.ts:53-57`, `109` |
| Una scrittura non riprova da sola, quindi il primo errore è quello finale | `mutation.ts:199` |
| Con `gcTime: 0` un dato esce dalla memoria quando nessuna schermata lo usa più | `query.ts:221-225`, `366-375`; `removable.ts:14-22` |
| `invalidateQueries` rilegge subito i dati sullo schermo. Rilegge gli altri quando servono | `queryClient.ts:293-313`, `query.ts:313-325` |

`networkMode: 'always'` vale solo per le due scritture delle ricorrenze. Le letture restano
come oggi: senza rete si fermano, e `getLoadState` lo riconosce (`load-state.ts:17-27`).

## File

```
src/
├── types/
│   ├── RecurrencyRule.ts                    cambiato
│   └── index.ts                             cambiato   esporta il tipo nuovo
├── services/recurring.service.ts            cambiato
└── stores/
    ├── recurring/
    │   ├── index.ts                         nuovo
    │   ├── recurring.keys.ts                cambiato
    │   ├── recurring.queries.ts             nuovo
    │   ├── recurring.mutations.ts           cambiato
    │   └── recurring.mutations.test.tsx     nuovo
    ├── bank-account/bank-account.mutations.ts   cambiato
    ├── card/card.mutations.ts                   cambiato
    ├── category/category.mutations.ts           cambiato
    └── transaction/
        ├── transaction.mutations.ts             cambiato
        └── transaction.mutations.test.tsx       cambiato
```

### Il tipo

L'API manda la categoria completa. Del conto e della carta manda solo una parte: mancano, per
esempio, il tipo di conto e il tipo di carta (`recurring-rule-with-relations.type.ts:3-16`, API).
Il tipo promette solo `id` e `name`, che bastano alle schermate.

```ts
export type RecurringRuleWithRelations = RecurringRule & {
  category: Category | null;
  bankAccount: Pick<BankAccount, 'id' | 'name'> | null;
  card: Pick<BankCard, 'id' | 'name'> | null;
};
```

### Le chiamate, `recurring.service.ts`

| Funzione | Chiamata | Risultato |
| --- | --- | --- |
| `getRecurringRules({ isActive }, signal)` | `GET /recurring?isActive=…&limit=100` | `{ rules, total }` |
| `getRecurringRule(id, signal)` | `GET /recurring/:id` | `RecurringRuleWithRelations` |
| `updateRecurringRule(id, payload)` | `PUT /recurring/:id` | niente, come oggi |
| `deleteRecurringRule(id)` | `DELETE /recurring/:id` | niente |

- Il tipo della risposta della lista dice solo ciò che l'app legge:
  `{ data: RecurringRuleWithRelations[]; meta: { total: number } }`.
- `total` viene da `meta.total`. T04 lo confronta con le righe ricevute per mostrare l'avviso.
- **Per T04:** la risposta finta dei suoi test taglia le righe secondo `params.limit`. Così, se
  il limite si perde, un test diventa rosso.
- `UpdateRecurringRulePayload` accetta `description`, `amount`, `frequency`, `endDate`, `note`,
  `isActive`, `categoryId`. Rifiuta gli altri campi con `never`, la forma che il repo usa già
  (`Transaction.ts:73-76`):

```ts
type TFixedRuleField =
  | 'type'
  | 'startDate'
  | 'dayOfMonth'
  | 'dayOfWeek'
  | 'bankAccountId'
  | 'cardAccountId'
  | 'fromAccountId'
  | 'toAccountId';

export type UpdateRecurringRulePayload = {
  description?: string;
  amount?: number;
  frequency?: Frequency;
  endDate?: string;
  note?: string;
  isActive?: boolean;
  categoryId?: number;
} & Partial<Record<TFixedRuleField, never>>;
```

- `RecurringType` si elimina: dopo questo cambio non lo usa nessuno.

### Le chiavi e le letture

`recurringKeys` riceve `listByStatus({ isActive })`, sotto `lists()`, e `mutations.delete()`. Una
sola invalidazione di `lists()` aggiorna quindi tutte e due le schede.

```ts
export const useRecurringRules = ({ isActive }: { isActive: boolean }) =>
  useQuery({
    queryKey: recurringKeys.listByStatus({ isActive }),
    queryFn: ({ signal }) =>
      recurringService.getRecurringRules({ isActive }, signal),
  });

export const useRecurringRule = (id: number) =>
  useQuery({
    queryKey: recurringKeys.detail(id),
    queryFn: ({ signal }) => recurringService.getRecurringRule(id, signal),
    // A kept detail could belong to a rule that was deleted.
    gcTime: 0,
  });
```

La lista non usa `keepPreviousData`, a differenza dei movimenti. Con quella opzione, al cambio
di scheda, le ricorrenze attive si vedrebbero per un momento sotto "In pausa".

### Le scritture

```ts
// Without a network the error arrives now. By default the request would wait,
// and start by itself when the network returns.
const FAIL_WITHOUT_NETWORK: NetworkMode = 'always';

export const useDeleteRecurringRule = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: recurringKeys.mutations.delete(),
    mutationFn: (id: number) => recurringService.deleteRecurringRule(id),
    networkMode: FAIL_WITHOUT_NETWORK,
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: recurringKeys.lists() });
    },
  });
};
```

- `useUpdateRecurringRule` usa la stessa costante e lo stesso `onSettled`.
- `onSettled` parte dopo un successo e dopo un errore (`mutation.ts:263-269`, `312-319`). Dopo un
  404 o un tempo scaduto la lista si rilegge da sola: T05 e T06 chiamano `refetch()` solo per "Riprova".
- Si aggiornano solo le liste, non il dettaglio. Se un salvataggio fallisce, il modulo aperto
  non si ricarica e i dati scritti restano.
- L'aggiornamento dei movimenti si toglie, con il suo commento sbagliato
  (`recurring.mutations.ts:20-23`). Le liste dei movimenti non mostrano dati della ricorrenza.

### Gli altri store

Ognuna di queste otto funzioni aggiunge una riga in `onSuccess`: l'invalidazione di
`recurringKeys.lists()`. Il resto non cambia.

| File | Funzioni |
| --- | --- |
| `bank-account.mutations.ts` | `useUpdateBankAccount`, `useDeleteBankAccount` |
| `card.mutations.ts` | `useUpdateCard`, `useDeleteCard` |
| `category.mutations.ts` | `useUpdateCategory`, `useDeleteCategory` |
| `transaction.mutations.ts` | `useCreateTransaction`, `useCreateTransfer` |

- La creazione di un conto, di una carta o di una categoria non cambia nessuna ricorrenza.
- L'app non manda la ricorrenza quando modifica un movimento (`Transaction.ts:75-85`). Quindi
  la modifica di un movimento non cambia la lista.
- Ogni store importa solo `recurring.keys.ts`, mai `stores/recurring/index.ts`. Così non nasce
  un ciclo.

## Errori

Questo strato non nasconde nessun errore: lo passa alla schermata. I messaggi nascono in T04,
T05 e T06.

| Che cosa succede | Che cosa fa questo compito |
| --- | --- |
| La lista o il dettaglio non si carica | La query porta l'errore. `getLoadState` lo legge |
| Il dettaglio risponde 404 | L'errore arriva subito, senza altri tentativi (`api-error.ts:8-12`) |
| Manca la rete durante una scrittura | L'errore arriva subito, senza `statusCode` (`api-client.ts:67-72`) |
| Una scrittura risponde 404 o scade | L'errore passa alla schermata, con `statusCode` se l'API ha risposto. La lista si rilegge da sola. La schermata decide il messaggio |
| La scrittura riesce, ma la lista non si rilegge | La scrittura resta riuscita. L'errore sta nella query della lista |

## Test

| Comportamento | Test |
| --- | --- |
| Una ricorrenza messa in pausa passa da Attive a In pausa | Hook, `recurring.mutations.test.tsx` |
| Una ricorrenza eliminata esce dalla lista | Hook, `recurring.mutations.test.tsx` |
| Se l'eliminazione risponde 404, la lista si rilegge e la riga sparisce | Hook, `recurring.mutations.test.tsx` |
| Una ricorrenza eliminata non si riapre con i dati vecchi | Hook, `recurring.mutations.test.tsx` |
| Senza rete, modifica ed eliminazione danno subito errore | Hook, `recurring.mutations.test.tsx`, un caso per funzione |
| La modifica o l'eliminazione di conto, carta o categoria rilegge le ricorrenze | Hook, `recurring.mutations.test.tsx`, sei casi in tabella |
| La creazione di un movimento o di un trasferimento rilegge le ricorrenze | Hook, `transaction.mutations.test.tsx`, due casi in tabella |
| `total` arriva alla schermata | Nessuno qui: lo prova l'avviso oltre 100, in T04 |
| Una lettura fallita o un 404 diventa un messaggio | Nessuno qui: `load-state.test.ts` e le schermate di T04, T05, T06 |
| La modifica rifiuta tipo, date fisse, conti e carta | Nessuno: lo garantisce il controllo dei tipi |

Come si scrivono:

- Usano `installFakeApi` e `AppProviders`, che esistono già. Non serve cambiarli.
- Nel primo test la risposta finta filtra per `params.isActive`, e il `PUT` cambia lo stato.
  Così lo stesso test prova anche il parametro mandato all'API.
- Nel test della riapertura, il dettaglio si chiude e poi si aspetta un `setTimeout` a zero:
  la libreria toglie il dato con un timer.
- Nel test senza rete, `onlineManager.setOnline(false)` spegne la rete e la risposta finta
  lancia un errore. `afterEach` rimette `setOnline(true)`.
- Ogni test si vede fallire una volta. Le rotture sono: togliere l'invalidazione, mettere
  `onSuccess` al posto di `onSettled`, togliere `gcTime: 0`, togliere `networkMode`.

## Accettazione

- [ ] Una pausa, una modifica o un'eliminazione riuscita aggiorna le due schede.
- [ ] Anche una scrittura fallita fa rileggere la lista, senza codice nelle schermate.
- [ ] Un conto, una carta o una categoria con un nome nuovo mostra il nome nuovo nelle ricorrenze.
- [ ] Una ricorrenza creata con un movimento o un trasferimento compare senza riavviare l'app.
- [ ] Senza rete, una scrittura dà errore subito.
- [ ] I tipi rifiutano una modifica che contiene un conto, una carta, il tipo, la data di inizio o il giorno.
- [ ] `pnpm typecheck`, `pnpm lint:check`, `pnpm format:check` e `pnpm test` sono verdi.

## Scelte fatte senza il dev

| Scelta | Ragione | Costo |
| --- | --- | --- |
| Le liste si aggiornano dopo ogni scrittura, anche fallita (`onSettled`) | Dopo un 404 o un tempo scaduto la lista può essere vecchia. Nessuna schermata deve ricordarsene | Una lettura in più dopo un errore |
| Le scritture delle ricorrenze non aggiornano più i movimenti | Le liste dei movimenti non mostrano dati della ricorrenza, e la Home scaricherebbe di nuovo tutta la storia | Diverso dalla struttura approvata, che è corretta |
| I campi vietati nella modifica sono `never` | Senza `never`, un oggetto già pronto con campi in più passa il controllo dei tipi | Un elenco di otto campi da tenere |
| `isActive` passa sempre dentro un oggetto | Un `true` da solo non dice che cosa significa | Nessuno |
| La ragione di `networkMode` sta su una costante con un nome | Le due scritture hanno la stessa ragione, scritta una volta | Nessuno |
| Nessun test dice che la scrittura non riparte più tardi | È un comportamento della libreria: una scrittura già fallita è finita | Nessuno |
| Il tipo della lista dice solo `data` e `meta.total` | L'app non legge gli altri campi | Nessuno |
| La scrittura finisce senza aspettare la rilettura della lista, come negli altri store | È il modo che il repo usa già | Per un momento la riga vecchia resta visibile e il suo menu è acceso |
| Il numero 100 si scrive anche in `recurring.service.ts` | Nell'API sono due limiti separati, in due file | Due numeri uguali nell'app |
| I sei test di conti, carte e categorie stanno in `recurring.mutations.test.tsx` | È un solo comportamento, in una sola tabella | Il test non sta accanto al file che cambia |
| `types/index.ts` cambia | Il tipo nuovo si esporta come gli altri. La struttura ora lo elenca | Nessuno |

## Aperto

Niente blocca il compito.

## Fuori da questo compito

- Le schermate, i messaggi, i testi e gli indirizzi: T04, T05, T06.
- Il salvataggio senza rete dei movimenti, dei conti e delle carte: è già nel [TODO](TODO.md).
- I tipi `fromAccount` e `toAccount`, che oggi promettono più campi di quelli che l'API manda: è
  nel [TODO](TODO.md).
