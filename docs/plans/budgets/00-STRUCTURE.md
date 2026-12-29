# Budgets: structure

**One list, two forms, their calls to the API and the tests.** The reasons are in
[the architecture](00-architecture.md). Some private pieces of the Home and of the recurring rules
moved to a shared place. No library was added.

## The tree

`new` and `changed` compare with the branch `feat/recurring-rules`, where this branch starts.

```
src/
├── app/(auth)/
│   ├── _layout.tsx                                  changed   two addresses
│   ├── (tabs)/budget.tsx                            changed   the list, in the place of "Coming Soon"
│   ├── budgets/{new-budget,edit-budget}.tsx         new       the two forms
│   └── recurring-rules/                             changed   the shared pieces
├── components/
│   ├── common/
│   │   ├── {AmountFormLayout,FieldError}.tsx        new
│   │   ├── {FormLoadStatus,OutdatedListNotice}.tsx  new
│   │   └── LoadStatus.tsx                           changed   the cause of the failure
│   ├── screens/
│   │   ├── budgets/                                 new
│   │   │   ├── BudgetList/                          the rows, the notice, the empty list
│   │   │   ├── BudgetCard/                          one row, with its helpers
│   │   │   ├── NewBudgetForm/                       category and amount
│   │   │   └── EditBudgetForm/                      amount, "Delete budget", the question
│   │   ├── home/BalanceSummary/                     changed   the shared functions
│   │   └── settings/recurringRules/                 changed   the shared pieces
│   ├── sheets/SelectCategorySheet/                  changed   the categories not to offer
│   └── ui/
│       ├── IconCircle/                              new
│       └── MonthSwipePicker/                        changed   a name for the two arrows
├── config/
│   ├── constants.ts                                 changed   two routes
│   └── mutation-network-mode.ts                     new
├── hooks/
│   ├── common/useWriteThenClose.ts                  new
│   └── screens/
│       ├── budgets/                                 new
│       ├── recurringRules/                          changed   `write-failure-text.ts` moved to `utils/`
│       └── transaction/useTransactionForm.ts        changed   the shared check of an amount
├── i18n/                                            `budgetsPage.json` new; `common.json`,
│                                                    `validation.json`, `transactionPage.json` and
│                                                    `recurringRulesPage.json` changed, in two languages
├── services/
│   ├── budget.service.ts                            new
│   └── sheets.tsx                                   changed   `excludedCategoryIds`
├── stores/
│   ├── budget/                                      new
│   └── {bank-account,card,category,recurring,transaction}/*.mutations.ts   changed
├── test/                                            see "Tests"
├── types/Budget.ts                                  new
└── utils/
    ├── amount.ts, api-error.ts, balance.ts, date.ts, load-state.ts         changed
    ├── failure-advice-key.ts                        new
    └── selectable-categories.ts                     new
```

## What each file does

### Data

| File                       | Responsibility                                                            | Exports                                                                |
| -------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `Budget.ts`                | The budget, as the contract gives it                                      | `IBudget`                                                              |
| `budget.service.ts`        | The four calls. The writes give no value, because nobody uses it          | The service by default, `ICreateBudgetPayload`, `IUpdateBudgetPayload` |
| `budget.keys.ts`           | The names of the data in memory. `lists()` covers all the months          | `budgetKeys`                                                           |
| `budget.queries.ts`        | Reads one month. Reads again the open list, if it is old                  | `useBudgets(month)`, `useRefetchOldBudgets`                            |
| `budget.mutations.ts`      | Creates, updates, deletes. Then it refreshes all the months               | `useCreateBudget`, `useUpdateBudget`, `useDeleteBudget`                |
| `mutation-network-mode.ts` | A write without a network fails at once. The rules and the budgets use it | `FAIL_WITHOUT_NETWORK`                                                 |

These writes elsewhere refresh `budgetKeys.lists()` after a success:

| Write                                       | Why                                             |
| ------------------------------------------- | ----------------------------------------------- |
| Creation, change, deletion of a transaction | The amount spent changes                        |
| Change, deletion of a category              | The name, the icon or the budget itself changes |
| Deletion of an account or of a card         | A precaution                                    |

### Logic

| File                        | Responsibility                                                                                        | Exports                                         |
| --------------------------- | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `useBudgetsScreen.ts`       | Chosen month, list, notice, opening of the two pages. At each visit it reads again a list that is old | `useBudgetsScreen`                              |
| `useNewBudgetScreen.ts`     | Reads the categories and the budgets, and says which categories have a budget                         | `useNewBudgetScreen`                            |
| `useNewBudgetForm.ts`       | Values, errors, sheet of the categories, creation. Says why no category is left                       | `useNewBudgetForm`, `INewBudgetFormOptions`     |
| `useEditBudgetScreen.ts`    | Reads `id` and `month` from the address, finds the budget and keeps it                                | `useEditBudgetScreen`                           |
| `useEditBudgetForm.ts`      | Amount, error, update                                                                                 | `useEditBudgetForm`                             |
| `useBudgetDeletion.ts`      | The question, the deletion and its error                                                              | `useBudgetDeletion`                             |
| `useFormWithFieldErrors.ts` | A form that shows its errors from the first "Save" on, and says them to the screen reader             | `useFormWithFieldErrors`                        |
| `budget-form-schema.ts`     | The checks of the fields                                                                              | `buildNewBudgetSchema`, `buildEditBudgetSchema` |
| `budget-failure-key.ts`     | The texts of a failed creation and of a failed update                                                 | `getCreateFailureKeys`, `getUpdateFailureKeys`  |
| `BudgetCard.helpers.ts`     | If the limit is passed, and by how much                                                               | `getLimitStatus`                                |

### Screen

| File                      | Responsibility                                                        | Receives                                                                                                                           |
| ------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `(tabs)/budget.tsx`       | Header with "+", month, then the state or the list                    | nothing                                                                                                                            |
| `budgets/new-budget.tsx`  | The loading or the error, then the form                               | nothing                                                                                                                            |
| `budgets/edit-budget.tsx` | The loading or the error, then the form                               | `id` and `month` from the address                                                                                                  |
| `BudgetList.tsx`          | The rows, the notice of an old list, the empty list with its button   | `budgets`, `isMoneyVisible`, `isListOutdated`, `loadFailureAdviceKey`, `isRefetching`, `onRetry`, `onBudgetPress`, `onCreatePress` |
| `BudgetCard.tsx`          | One button with icon, category, amount spent, limit, and what remains | `budget`, `isMoneyVisible`, `onPress`                                                                                              |
| `NewBudgetForm.tsx`       | The category field, inside `AmountFormLayout`                         | `categories`, `categoryIdsWithBudget`, `isReadingAgain`, `hasOldData`                                                              |
| `EditBudgetForm.tsx`      | "Delete budget" inside `AmountFormLayout`, and the question           | `budget`                                                                                                                           |

### Shared pieces

| File                             | What it gives                                                                                                         | Who uses it                            |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `useWriteThenClose.ts`           | One write at a time, then the page closes. The page does not close during a write                                     | Forms of the budgets, `FormLoadStatus` |
| `AmountFormLayout.tsx`           | The page of a form with the amount at the top: header, amount and its error, fields, "Save", notice of a failed save  | Forms of the budgets                   |
| `FieldError.tsx`                 | The error below a field                                                                                               | `NewBudgetForm`, `AmountFormLayout`    |
| `FormLoadStatus.tsx`             | The header and the loading or the error, before a form                                                                | Forms of the budgets and of the rules  |
| `OutdatedListNotice.tsx`         | "The list is not up to date", with the cause and "Retry"                                                              | Lists of the budgets and of the rules  |
| `LoadStatus.tsx`                 | The loading or the error. Without a cause, the text is "Check your connection"                                        | The pages with a load                  |
| `IconCircle.tsx`                 | The icon in a coloured circle                                                                                         | Row of a budget                        |
| `utils/failure-advice-key.ts`    | The text for the cause of a failure ([structure of the rules](../recurring-rules/00-STRUCTURE.md#logic))              | Budgets, rules                         |
| `utils/load-state.ts`            | The state of a list: loading, failed, ready, or old                                                                   | Budgets, rules                         |
| `utils/amount.ts`                | `formatEuroOrHidden` gives `--` with the money hidden. `roundToCents` rounds to the cent                              | Home, budgets                          |
| `utils/date.ts`                  | A month as `YYYY-MM`, in local time: `TCalendarMonth`, `toCalendarMonth`, `getCurrentMonth`, `isCalendarMonth`        | Home, balance, budgets                 |
| `utils/api-error.ts`             | `isConflictError`: the API answered 409. The app reads the status number, because a 409 arrives with the general code | Creation of a budget                   |
| `utils/selectable-categories.ts` | `getSelectableCategories`: the categories of one type, without the excluded ones                                      | Category sheet, form of a new budget   |

The forms of transactions, rules and budgets share the check of an amount and its texts
(`amountAboveZeroSchema` in `amount.ts`).

## Who imports whom

```
app/(auth)/(tabs)/budget.tsx, app/(auth)/budgets/*.tsx
   │            │
   │            └──► components/screens/budgets ──► components/common, components/ui
   │                          │
   ▼                          ▼
hooks/screens/budgets/use*.ts ──► hooks/common, utils/
   │
   ▼
stores/budget ◄── stores of transactions, categories, accounts, cards   (only budget.keys.ts)
   │      │
   │      └──► stores/category                                          (only category.keys.ts)
   ▼
services/budget.service.ts ──► api-client
   │
   ▼
types
```

Three edges are not in the usual direction:

- `components/common/FormLoadStatus` uses `hooks/common`.
- `useBudgetsScreen.ts` takes a type from `components/ui/MonthSwipePicker`.
- The stores of the budgets and of the categories refresh each other. They import only the files of
  the keys, which import no store. So no file is in a cycle.

## Errors

### List

| What happens                                      | What the person sees                                                           | Where                                    |
| ------------------------------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------- |
| The list does not load                            | "The data did not load", the cause and "Retry", never an empty list            | `getListLoadState`, `LoadStatus`         |
| The network is missing, and the month has no data | The same, with "Check your connection"                                         | `getLoadFailureAdviceKey`                |
| The list answers 404                              | A failed load with "Retry", not "This item no longer exists"                   | `getLoadStateWithoutNotFound`            |
| A new read fails or waits, and there are data     | The data stay. Above them, "The list is not up to date", the cause and "Retry" | `isShowingOldData`, `OutdatedListNotice` |
| An empty list is read again                       | The loading, not "No budgets"                                                  | `getListLoadState`                       |
| An empty list is old                              | Only the notice, not "No budgets"                                              | `BudgetList.tsx`                         |

### Forms

| What happens                                               | What the person sees                                                                             | Where                                             |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| The amount is empty, zero, negative or not a number        | The error below the field. The app sends nothing                                                 | `budget-form-schema.ts`, `amount.ts`              |
| No category is chosen                                      | "Choose a category." below the field                                                             | `useNewBudgetForm.ts`                             |
| No category is left                                        | Why: there are no expense categories, or all of them have a budget. "Save" gives the same reason | `getNoAvailableCategoryKey`                       |
| No category is left, but the lists are old                 | "Loading..." during the new read. If it fails, "The categories are not up to date"               | `getNoAvailableCategoryKey`                       |
| The categories or the budgets do not load                  | "The data did not load", the cause and "Retry", which reads only what is missing                 | `useNewBudgetScreen.ts`                           |
| The budget of the address is not in the list               | "This item no longer exists". If the list is old, a failed load with "Retry"                     | `getBudgetLoadState`                              |
| The month of the address is missing or wrong               | The page looks in the current month                                                              | `useEditBudgetScreen.ts:33`                       |
| The creation answers 409                                   | The category already has a budget, and the person can change it from the list                    | `budget-failure-key.ts`                           |
| The creation answers 404                                   | The category no longer exists. The categories are read again                                     | `budget-failure-key.ts`, `budget.mutations.ts:59` |
| The update answers 404                                     | The budget no longer exists: go back to the list                                                 | `budget-failure-key.ts`                           |
| The deletion answers 404                                   | It counts as deleted. The question and the page close                                            | `useBudgetDeletion.ts`                            |
| No answer arrives to a save                                | The budget may have been saved: check the connection, then look at the list                      | `budget-failure-key.ts`                           |
| No answer arrives to a deletion                            | The budget may have been deleted: check the connection, then try again                           | `useBudgetDeletion.ts`                            |
| The server fails, or there are too many requests           | "Try again later."                                                                               | `failure-advice-key.ts`                           |
| The server refuses for another reason                      | "The server did not accept the request."                                                         | `failure-advice-key.ts`                           |
| The network is missing during a write                      | The error arrives at once. The write does not start later by itself                              | `mutation-network-mode.ts`                        |
| The write succeeds, but the list does not answer           | The page closes after five seconds. The list can show the old amount until the next read         | `waitForNewBudgets`                               |
| A double tap on "Save" or "Delete", or one after the other | One request                                                                                      | `useWriteThenClose.ts`                            |

A failed save shows a notice, and what the person wrote stays. A failed deletion shows its reason in
the question, which stays open.

## Mechanisms to know before a change

- **`useWriteThenClose` uses a ref, not `isPending`.** `isPending` changes at the next draw, too late
  for a second fast tap. A form needs one instance, for all its writes and for "Cancel".
- **Two controls stop the exit during a write.** `gestureEnabled` stops the swipe of iOS, and
  `beforeRemove` stops the back button of Android.
- **`mutate` does not call its callbacks after the page is gone.** A late answer therefore cannot
  close another page (`query-core` 5.97.0, `mutationObserver.ts:164`).
- **A refresh first cancels the read that is running.** The library does not start a first read again,
  so it would bring the old list (`refreshBudgets`).
- **After a write without an answer there are two steps.** `refreshAfterFailure` reads the lists at
  once, then marks them as old without a read. When the page gets the focus, `useRefetchOldBudgets`
  reads the open list again, only if it is old (`useBudgetsScreen.ts:18`).
- **After a creation that succeeds, the form does not say that no category is left.** The new list
  arrives before the page closes, and the category just used is no longer free
  (`useNewBudgetForm.ts:57`).
- **The list does not use `keepPreviousData`.** With it, the amounts of March would appear for a
  moment under April.
- **The form of a new budget does not use `getListLoadState`.** With it, the new read of an empty list
  would replace the form with the loading. This is the case of the first budget of each person.
- **The form of a new budget keeps the month that it opened with.** If the month changed at midnight,
  the loading would replace the form.
- **`isShowingOldData` is also true when nothing was read yet and the network is missing.** Look at
  the load state first.
- **The form of a budget has the id of the budget as its `key`.** A link that opens another budget
  over the first one starts a new form.

## Tests

| File                               | What it proves                                                                                |
| ---------------------------------- | --------------------------------------------------------------------------------------------- |
| `src/test/budgets-screen.test.tsx` | The months, the row, the hidden money, the empty, failed and old list, on the real screen     |
| `src/test/budget-forms.test.tsx`   | The two forms and the deletion: checks, failures, double taps, closing, what is written stays |
| `budget.mutations.test.tsx`        | The refresh after each write, also elsewhere, and the writes without a network                |
| `budget.service.test.ts`           | The month of the read, and the call of each write                                             |
| `useWriteThenClose.test.tsx`       | One write at a time, the swipe of iOS, the page that the person already left                  |
| `SelectCategorySheet.test.tsx`     | The sheet with and without excluded categories                                                |
| `BudgetCard.helpers.test.ts`       | Below, at and above the limit, and the error of a decimal sum                                 |
| `failure-advice-key.test.ts`       | The text for each cause of a failure                                                          |
| `load-state.test.ts`               | The state of a list that is read again, or that answers 404                                   |
| `date.test.ts`                     | The local month                                                                               |
| `languages.test.ts`                | The same texts exist in English and in Italian                                                |

- `budgets-app.tsx` mounts the three screens and answers as the API does.
- `render-app.tsx` opens a screen at its address. It sets the date of the test at the first draw,
  because `renderRouter` starts the clock itself.
- `SelectCategorySheet.test.tsx` replaces the frame of the sheet. The real one waits for a measure of
  the layout, and does not open in a test.
- No test covers the swipe that changes the month, or the disabled "Save".
