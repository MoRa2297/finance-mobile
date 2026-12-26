# T01 · Spostare in un posto comune date, foglio della data e aspetto per tipo

**Stato:** 📝 pianificato, 2026-12-26 · **Approvato:** l'elenco dei compiti, dal dev, 2026-12-26 ·
**Ordine:** dopo S01, prima di T02 · **Dipende da:** niente

[Struttura](00-STRUCTURE.md) · [Architettura](00-architecture.md) · [Compiti](00-INDEX.md)

## Obiettivo

**La lista e il modulo delle ricorrenze useranno pezzi che oggi sono privati di altri
file. Questo compito li sposta, e per chi usa l'app non cambia niente.**

## Che cosa si fa

- [ ] `DISPLAY_DATE_FORMAT` e `toIsoDate` vanno in `src/utils/date.ts`.
- [ ] `pickDate` nasce accanto a `DatePickerSheet`.
- [ ] `TRANSACTION_TYPE_LOOKS` nasce in `src/utils/transaction-type-look.ts`.
- [ ] I file che avevano una copia usano la funzione comune. Le copie si eliminano.

## Le copie di oggi, confrontate

| Pezzo | Dove sta la copia | Differenza vera | Che cosa si fa |
| --- | --- | --- | --- |
| Formato della data | `useTransactionForm.ts:27`, `RecurrenceSelector.tsx:13` | Nessuna | Usano `DISPLAY_DATE_FORMAT` |
| Formato della data | `transaction/helpers.ts:5` | Nessuna, e nessun file lo importa | Si elimina |
| Formato scritto a mano | `ExpensesList.helpers.ts:35-36`, `useBankCardDetailScreen.ts:60-61` | Nessuna | Usano `DISPLAY_DATE_FORMAT` |
| Conversione per l'API | `useTransactionMutations.ts:34-37`, `useProfileScreen.ts:26-29` | Nessuna: cambia solo il nome | Usano `toIsoDate` |
| Foglio della data | `useTransactionForm.ts:139-157` | Anni: da 10 indietro a 1 avanti. Parte dalla data del modulo | Usa `pickDate` |
| Foglio della data | `RecurrenceSelector.tsx:52-74` | Anni: da oggi a 14 avanti. Senza una data parte da oggi più un mese | Usa `pickDate` |
| Foglio della data | `useProfileScreen.ts:91-109` | Compone il testo senza controllare il giorno, e apre il foglio con "05" e non "5" | Resta fuori: vedi sotto |
| Aspetto per tipo | `ExpenseCard.helpers.ts:40-49` | È l'originale | Usa `TRANSACTION_TYPE_LOOKS` |
| Aspetto per tipo | `TransactionDetailSheet.tsx:45-51` | Un trasferimento è `primary`, non `textHint` | Resta fuori: il colore cambierebbe |

**Il foglio della data del profilo resta com'è.** Con il 31 febbraio `pickDate` scrive
03-03, perché la libreria delle date (`dayjs`) passa al mese dopo (misurato). Il profilo
scrive 31-02. Inoltre `pickDate` apre il foglio con "5", mentre il profilo lo apre con
"05". Le voci del foglio sono senza zero (`constants.ts:11-19`). Usare `pickDate` nel
profilo cambierebbe quindi due comportamenti.

## Le funzioni

**`src/utils/date.ts`**, esportate anche da `src/utils/index.ts`:

```ts
dayjs.extend(customParseFormat);

export const DISPLAY_DATE_FORMAT = 'DD-MM-YYYY';

export const toIsoDate = (displayDate: string): string => {
  const [day, month, year] = displayDate.split('-');
  return new Date(`${year}-${month}-${day}`).toISOString();
};
```

**`src/components/sheets/DatePickerSheet/pick-date.ts`**. Chi la chiama dà la data di
partenza e gli anni, cioè le due cose che cambiano tra un file e l'altro. Se la persona
chiude il foglio senza confermare, la risposta è `null`.

```ts
interface IPickDateOptions {
  initialDate: string;
  years: IYearRange;
}

export const pickDate = async ({
  initialDate,
  years,
}: IPickDateOptions): Promise<string | null> => {
  const shownDate = dayjs(initialDate, DISPLAY_DATE_FORMAT);
  const pickedDate = await SheetManager.show('date-picker-sheet', {
    payload: {
      day: String(shownDate.date()),
      month: String(shownDate.month() + 1),
      year: String(shownDate.year()),
      years,
    },
  });
  if (!pickedDate) return null;

  return dayjs()
    .year(parseInt(pickedDate.year))
    .month(parseInt(pickedDate.month) - 1)
    .date(parseInt(pickedDate.day))
    .format(DISPLAY_DATE_FORMAT);
};
```

I due chiamanti scrivono la data solo se c'è. Senza questo controllo, chiudere il foglio
cancellerebbe la data, e il compilatore non lo direbbe.

```ts
// useTransactionForm.ts
const pickedDate = await pickDate({
  initialDate: formik.values.date,
  years: getYearRange({ yearsBack: 10, yearsAhead: 1 }),
});
if (pickedDate) formik.setFieldValue('date', pickedDate);

// RecurrenceSelector.tsx
const pickedDate = await pickDate({
  initialDate: values.endDate || dayjs().add(1, 'month').format(DISPLAY_DATE_FORMAT),
  years: getYearRange({ yearsBack: 0, yearsAhead: 14 }),
});
if (pickedDate) onChange({ ...values, endDate: pickedDate });
```

**La riga `dayjs.extend` si sposta da `useTransactionForm.ts:25` a `date.ts`, accanto a
`DISPLAY_DATE_FORMAT`.** È l'estensione che legge una data nel formato giorno-mese-anno. Senza,
05-03-2026 si legge 3 maggio (misurato). Anche `ExpensesList.helpers.ts` ne ha bisogno, e
oggi non la carica. Importando `DISPLAY_DATE_FORMAT` la riceve sempre.

**`src/utils/transaction-type-look.ts`**:

```ts
interface ITypeLook {
  amountColor: string;
  amountPrefix: string;
  iconName: string;
}

export const TRANSACTION_TYPE_LOOKS: Record<TransactionType, ITypeLook> = {
  INCOME: { amountColor: theme.colors.green, amountPrefix: '+', iconName: 'cube-outline' },
  EXPENSE: { amountColor: theme.colors.red, amountPrefix: '-', iconName: 'cube-outline' },
  TRANSFER: { amountColor: theme.colors.textHint, amountPrefix: '', iconName: 'swap-outline' },
};
```

`ExpenseCard` continua a decidere l'icona della categoria e lo sfondo:
con `look = TRANSACTION_TYPE_LOOKS[transaction.type]`,
`isTransfer ? look.iconName : (transaction.category?.categoryIcon?.iconName ?? look.iconName)`.
`isIncome`, `isExpense`, `categoryIconName` e `categoryColor` non hanno più chi li legge: si
eliminano. I tipi sono tre anche nel database dell'API (`schema.prisma:27-31`, repo dell'API).

## File

```
src/
├── components/
│   ├── screens/expenses/ExpenseCard/
│   │   ├── ExpenseCard.helpers.ts            cambiato
│   │   └── ExpenseCard.helpers.test.ts       nuovo
│   ├── screens/expenses/ExpensesList/ExpensesList.helpers.ts   cambiato: il formato
│   ├── sheets/DatePickerSheet/
│   │   ├── pick-date.ts                      nuovo
│   │   └── pick-date.test.ts                 nuovo
│   └── ui/RecurrenceSelector/
│       ├── RecurrenceSelector.tsx            cambiato
│       └── RecurrenceSelector.test.tsx       nuovo
├── hooks/screens/
│   ├── bankCards/useBankCardDetailScreen.ts  cambiato: il formato
│   ├── profile/useProfileScreen.ts           cambiato: solo la conversione
│   └── transaction/
│       ├── helpers.ts                        cambiato: via il formato mai usato
│       ├── useTransactionForm.ts             cambiato
│       └── useTransactionMutations.ts        cambiato
└── utils/
    ├── date.ts                               cambiato
    ├── index.ts                              cambiato: due esportazioni
    └── transaction-type-look.ts                          nuovo
```

## Errori

**Nessuna riga della tabella degli errori della struttura riguarda questo compito.**
Chiudere il foglio senza confermare non è un errore: la data resta quella di prima.

## Test

Oggi passano 52 test in 17 file (misurato, 2026-12-26). Il fuso orario dei test è New York
(`jest.config.js:2`), quindi una data letta nel fuso locale si vede subito.

| Comportamento | Test |
| --- | --- |
| Il giorno del modulo arriva all'API come mezzanotte UTC, per un movimento | Esiste già: hook, `useTransactionForm.test.tsx:51` |
| Lo stesso, per la data di nascita | Esiste già: hook, `useProfileScreen.test.tsx:9` |
| Il foglio si apre sulla data del campo: 05-03-2026 dà giorno "5", mese "3", anno "2026" | Nuovo: unità, `pick-date.test.ts` |
| La data scelta torna con gli zeri: "5" e "3" danno 05-03-2026 | Nuovo: unità, `pick-date.test.ts` |
| Chiudere il foglio senza confermare lascia la data di fine che c'era | Nuovo: componente, `RecurrenceSelector.test.tsx` |
| Una spesa con una categoria mostra l'icona della categoria | Nuovo: unità, `ExpenseCard.helpers.test.ts` |
| Un'entrata ha il segno "+", una spesa "-", un trasferimento nessuno | Nuovo: unità, `ExpenseCard.helpers.test.ts` |
| Colore per tipo e icona generica | Nessuno: è una tabella di stile |
| Senza una data di fine, il foglio parte da oggi più un mese | Nessuno: l'espressione resta nello stesso file. La guarda chi rilegge il codice |

- I test nuovi del foglio sostituiscono solo `SheetManager.show`, come fa già
  `useTransactionForm.test.tsx:152`.
- I due test di `ExpenseCard` si scrivono prima dello spostamento: devono passare sul
  codice vecchio e su quello nuovo.
- Ogni test nuovo si vede fallire una volta, con il codice rotto a mano.

## Accettazione

- [ ] I 52 test di oggi passano senza modifiche, e passano i 5 nuovi. Nessuno è saltato.
- [ ] `pnpm typecheck`, `pnpm lint:check` e `pnpm format:check` sono verdi.
- [ ] `parseDate` e `parseDateToISO` non esistono più, e `DISPLAY_DATE_FORMAT` è dichiarato una volta sola.
- [ ] Il foglio della data si apre con gli stessi anni di prima nei due moduli.
- [ ] Un trasferimento resta `textHint` nella lista e `primary` nel dettaglio.

## Scelte fatte senza il dev

| Scelta | Perché | L'alternativa e il suo costo |
| --- | --- | --- |
| Il foglio della data del profilo resta fuori | La struttura sposta solo la sua conversione | Usare `pickDate`: una copia in meno, ma cambiano due comportamenti |
| Il dettaglio del movimento resta fuori, anche se ripete i segni: è un'eccezione alla regola | Il colore del trasferimento è diverso | Un colore solo: è una scelta di aspetto |
| `ExpensesList` e il dettaglio della carta usano `DISPLAY_DATE_FORMAT` | La regola: un concetto si sposta con tutte le sue copie | Lasciarli: lo stesso formato scritto in tre file |
| `utils/index.ts` esporta i due nomi nuovi | Le altre funzioni di `date.ts` passano già da lì | Importare da `@/utils/date`: due strade per lo stesso file |
| Tre file di test in più rispetto all'albero della struttura | `pickDate` non ha nessun test, e l'icona di `ExpenseCard` nemmeno | Nessun test: un errore nello spostamento non si vede |

## Da decidere con il dev

Niente che blocchi il compito.

## Fuori dal compito

- Il 31 febbraio accettato dal foglio della data: è un difetto di oggi, e resta uguale.
- Il foglio del profilo aperto con "05", che non è tra le voci.
- I nomi e i testi per il lettore di schermo: T03.
