# Recurring rules: structure

**One list, one form, their calls to the API and the tests.** The reasons are in
[the architecture](00-architecture.md). Some private pieces of other modules moved to a shared
place. No library was added.

## The tree

`new` and `changed` compare with the branch `fix/money-and-session`, where this branch starts.

```
src/
├── app/(auth)/
│   ├── _layout.tsx                                  changed   two addresses
│   └── recurring-rules/
│       ├── index.tsx                                new       the list
│       └── recurring-rule-form.tsx                  new       the form
├── components/
│   ├── common/{EmptyData,LoadStatus}.tsx            changed
│   ├── screens/
│   │   ├── expenses/ExpenseCard/ExpenseCard.helpers.ts        changed
│   │   ├── expenses/ExpensesList/ExpensesList.helpers.ts      changed
│   │   ├── home/BalanceSummary/BalanceSummary.helpers.ts      changed
│   │   ├── transaction/TransactionForm.tsx          changed   an existing text for the date field
│   │   └── settings/recurringRules/                 new
│   │       ├── RecurringRuleList/                   the rows, the notices, the empty list
│   │       ├── RecurringRuleCard/                   one row, with its helpers
│   │       ├── RecurringRuleForm/                   header, six fields, "Save", notice
│   │       └── ReadOnlyRuleDetails/                 the box "These cannot be changed"
│   ├── sheets/
│   │   ├── DatePickerSheet/pick-date.ts             new
│   │   ├── SelectFrequencySheet/SelectFrequencySheet.tsx      changed
│   │   └── TransactionDetailSheet/TransactionDetailSheet.tsx  changed
│   └── ui/                                          changed   DateInputField, Header, InputIconField,
│                                                              OptionsButton, RecurrenceSelector,
│                                                              SelectInput, SliderBar
├── config/constants.ts                              changed   `MAX_PAGE_SIZE`, two routes
├── hooks/screens/
│   ├── bankCards/useBankCardDetailScreen.ts         changed   the shared date format
│   ├── profile/useProfileScreen.ts                  changed   the shared date conversion
│   ├── settings/useSettingsScreen.ts                changed   the row in the menu
│   ├── transaction/                                 changed   the shared date functions
│   └── recurringRules/                              new
│       ├── useRecurringRulesScreen.ts
│       ├── useRecurringRuleDeletion.ts
│       ├── useRecurringRuleFormScreen.ts
│       ├── useRecurringRuleForm.ts
│       ├── recurring-rule-form-values.ts
│       └── recurring-rule-form-schema.ts
├── i18n/                                            `recurringRulesPage.json` new, `common.json` and
│                                                    `settingsPage.json` changed, in two languages
├── services/
│   ├── recurring.service.ts                         changed
│   └── transaction.service.ts                       changed   uses `MAX_PAGE_SIZE`
├── stores/
│   ├── recurring/                                   keys and mutations changed, queries and index new
│   ├── {bank-account,card,category}/*.mutations.ts  changed
│   └── transaction/transaction.mutations.ts         changed
├── test/                                            see "Tests"
├── types/RecurrencyRule.ts                          changed
└── utils/
    ├── amount.ts, api-error.ts, date.ts, load-state.ts        changed
    ├── failure-advice-key.ts                       new
    ├── field-accessibility-label.ts                 new
    ├── frequency-text-key.ts                        new
    └── transaction-type-look.ts                     new
```

## What each file does

### Data

| File                                               | Responsibility                                                                                                                        | Exports                                                   |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `RecurrencyRule.ts`                                | Adds the type with category, account and card, as the API sends them. It promises only `id` and `name` of the account and of the card | `RecurringRuleWithRelations`                              |
| `recurring.service.ts`                             | The four calls: list, one rule, update, deletion. The type of the update refuses the fields that do not change                        | `UpdateRecurringRulePayload`, the service by default      |
| `recurring.keys.ts`                                | The names of the data in memory. `lists()` covers the two tabs                                                                        | `recurringKeys`                                           |
| `recurring.queries.ts`                             | Reads one tab, and one rule. The single rule does not stay in memory, so a deleted rule does not open again                           | `useRecurringRules({ isActive })`, `useRecurringRule(id)` |
| `recurring.mutations.ts`                           | Updates and deletes. Then it refreshes the lists, also after an error                                                                 | `useUpdateRecurringRule`, `useDeleteRecurringRule`        |
| `transaction.mutations.ts`                         | The creation of a transaction or of a transfer refreshes the lists of the rules too                                                   | unchanged                                                 |
| `*.mutations.ts` of accounts, cards and categories | An update or a deletion refreshes the lists of the rules, which show those names                                                      | unchanged                                                 |

- The list does not use `keepPreviousData`. With it, the active rules would appear for a moment
  in the Paused tab.
- An update refreshes only the lists, never the open rule. A failed save therefore does not load
  the form again.

### Logic

| File                            | Responsibility                                                                                                                                                                | Exports                                                                             |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `useRecurringRulesScreen.ts`    | Chosen tab, menu of the row, pause, notices, opening of the form                                                                                                              | `useRecurringRulesScreen`                                                           |
| `useRecurringRuleDeletion.ts`   | Confirmation, deletion and its error                                                                                                                                          | `useRecurringRuleDeletion`                                                          |
| `useRecurringRuleFormScreen.ts` | Reads `id` from the address and loads the rule                                                                                                                                | `useRecurringRuleFormScreen`                                                        |
| `useRecurringRuleForm.ts`       | Receives the rule. Checks, saves, closes, opens the sheets of choice                                                                                                          | `useRecurringRuleForm`                                                              |
| `recurring-rule-form-values.ts` | From the rule to the fields, and from the fields to the data to send                                                                                                          | `IRecurringRuleFormValues`, `toFormValues`, `toUpdatePayload`                       |
| `recurring-rule-form-schema.ts` | The checks of the fields, and the first error in the order of the form                                                                                                        | `buildRecurringRuleFormSchema`, `getFirstError`                                     |
| `failure-advice-key.ts`         | The text of a failed write or of a failed read: "Check your connection" if no answer arrived, "Try again later" if the server answered with an error, "The server did not accept the request" if it refused. The rules and the budgets use it | `getFailureAdviceKey`, `getLoadFailureAdviceKey`                                                               |
| `RecurringRuleCard.helpers.ts`  | What the row shows. The day of today arrives as a parameter                                                                                                                   | `isRuleEnded`, `isAccountMissing`, `isCategoryMissing`, `getCategoryOrAccountsText` |

`hasCategoryField` is false for a transfer. It shows the field and makes it mandatory
(`useRecurringRuleForm.ts`, `recurring-rule-form-schema.ts`).

### Screen

| File                                      | Responsibility                                                                                                   | Receives                                                                                                                                                                                             |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `recurring-rules/index.tsx`               | Header, tabs, list, confirmation of the deletion, notice of a failed pause                                       | nothing                                                                                                                                                                                              |
| `recurring-rules/recurring-rule-form.tsx` | The loading or the error, then the form                                                                          | `id` from the address                                                                                                                                                                                |
| `RecurringRuleList.tsx`                   | The rows, the notice above 100 rules, the notice of an old list, the text of an empty list                       | `rules`, `ruleCountInTab`, `hasRulesBeyondLimit`, `isShowingActiveRules`, `bottomPadding`, `areRowsDisabled`, `shouldShowOutdatedNotice`, `loadFailureAdviceKey`, `isRefetching`, `onRulePress`, `onOptionsPress`, `onRetry` |
| `RecurringRuleCard.tsx`                   | Icon, description, amount, frequency, category or accounts, labels                                               | `rule`, `onPress`, `onOptionsPress`, `isDisabled`                                                                                                                                                    |
| `RecurringRuleForm.tsx`                   | Header, six fields, the read-only box, "Save" and the notice                                                     | `rule`                                                                                                                                                                                               |
| `ReadOnlyRuleDetails.tsx`                 | Type, start date, account and card. A transfer shows its two accounts. A missing account reads "Account deleted" | `rule`                                                                                                                                                                                               |

The row and its menu button stand side by side, not one inside the other. The screen reader can
therefore reach the two (`RecurringRuleCard.tsx:102`).

### Shared pieces

| File                                 | What it gives                                                                                                                                                                      | Who uses it                                            |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| `utils/amount.ts`                    | `formatEuro` writes an amount with a comma and two decimals. `amountAboveZeroSchema` is the check of an amount above zero. `IAmountMessages` describes the texts of `amountSchema` | Home, rows of the rules, forms                         |
| `utils/date.ts`                      | `DISPLAY_DATE_FORMAT`, `toIsoDate`, and `toCalendarDay`, which gives the day of an API date                                                                                        | Forms, profile, lists                                  |
| `utils/api-error.ts`                 | `isNotFoundError`: the API answered 404. `isUnansweredError`: no answer arrived                                                                                                    | `load-state.ts`, rules                                 |
| `utils/transaction-type-look.ts`     | `TRANSACTION_TYPE_LOOKS` and `getTransactionIcon`: colour, sign and icon by type                                                                                                   | Expenses, rules                                        |
| `utils/frequency-text-key.ts`        | `getFrequencyTextKey`: the key of the text of a frequency                                                                                                                          | Rules, frequency sheet, recurrence field               |
| `utils/field-accessibility-label.ts` | `getFieldAccessibilityLabel`: name and value of a field in one text                                                                                                                | `SelectInput`, `DateInputField`, `ReadOnlyRuleDetails` |
| `pick-date.ts`                       | `pickDate` opens the date sheet. `pickEndDate` also proposes a date and the years                                                                                                  | Transactions, rules                                    |
| `config/constants.ts`                | `MAX_PAGE_SIZE`: the highest `limit` that the API accepts                                                                                                                          | Services of transactions and rules                     |

| Component                       | What changed for the screen reader          |
| ------------------------------- | ------------------------------------------- |
| `SliderBar`                     | Says which tab is chosen                    |
| `OptionsButton`                 | Receives an optional name, and `disabled`   |
| `EmptyData`                     | "Retry" is an element of its own            |
| `SelectInput`, `DateInputField` | Say name and value, also when they are full |
| `InputIconField`                | Its name is its `placeholder`               |
| `Header`                        | The back arrow has a name                   |

`common.json` has the new texts `save`, `done`, `back`, `checkConnection` and `tryLater`. A failed
pause, save or deletion shows `common:checkConnection` when no answer arrived, and `common:tryLater`
when the server answered with an error, and `common:requestRefused` when it refused. A failed load and
an old list follow the same rule. `OutdatedListNotice` and `FormLoadStatus`, in `components/common`,
show them.

## Who imports whom

```
app/(auth)/recurring-rules/*.tsx
   │            │
   │            └──► components/screens/settings/recurringRules
   │                          │
   ▼                          ▼
hooks/screens/recurringRules/use*.ts ──► pick-date.ts, utils/
   │
   ▼
stores/recurring ◄── the other stores        (only recurring.keys.ts)
   │
   ▼
services/recurring.service.ts ──► api-client
   │
   ▼
types
```

The other stores import only `recurring.keys.ts`, which imports nothing. So there is no cycle.

## Errors

| What happens                                      | What the person sees                                                                                                   | Where                                                         |
| ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| The list does not load, or the network is missing | A message and "Retry", never an empty list                                                                             | `getListLoadState`, `LoadStatus`                              |
| The tab is empty                                  | "No recurring items", with a different text for each tab                                                               | `RecurringRuleList.tsx:86`                                    |
| An empty tab reads itself again                   | The loading, not "No recurring items"                                                                                  | `getListLoadState` in `load-state.ts`                               |
| There are more than 100 rules                     | A notice above the rows, with the two numbers                                                                          | `hasRulesBeyondLimit` in `useRecurringRulesScreen.ts`                               |
| The pause fails                                   | A notice, with a text that says if the network, the server or a refusal is the cause. The row stays                                       | `getUpdateFailureKeys` in `useRecurringRulesScreen.ts`, `failure-advice-key.ts`      |
| The pause answers 404                             | A notice: the rule no longer exists. The list reads itself again, so the row goes away                                 | `getUpdateFailureKeys` in `useRecurringRulesScreen.ts`                               |
| The deletion fails                                | The error in the confirmation, which stays open. The text says if the network, the server or a refusal is the cause. "Delete" tries again | `useRecurringRuleDeletion.ts:13`, `failure-advice-key.ts`     |
| The deletion answers 404                          | It counts as deleted. The confirmation closes                                                                          | `useRecurringRuleDeletion.ts:29`                              |
| The action succeeds, but the list does not reload | "The list is not up to date" above the old rows, with "Retry"                                                          | `isShowingOldData` in `load-state.ts`                               |
| The action and the reload both fail               | Only the first error. The notice of the old list appears when it closes                                                | `shouldShowOutdatedNotice` in `useRecurringRulesScreen.ts`                               |
| The form opens on a deleted rule                  | "This item no longer exists". The lists read themselves again, so the row goes away                                    | `recurring.queries.ts:21`                                     |
| The rule of the form does not load                | A message and "Retry"                                                                                                  | `useRecurringRuleFormScreen.ts`                               |
| The category was deleted                          | An empty field. "Save" asks for a category, only for incomes and expenses                                              | `recurring-rule-form-schema.ts`                            |
| A field is not valid                              | A notice with the first error. The app sends nothing                                                                   | `useRecurringRuleForm.ts:67`                                  |
| The save fails                                    | A notice, with a text that says if the network, the server or a refusal is the cause. The written data stays, and "Save" tries again      | `useRecurringRuleForm.ts:36`, `failure-advice-key.ts`         |
| The save answers 404                              | A notice: the rule or its category no longer exists. The form stays open                                               | `useRecurringRuleForm.ts:19`                                  |
| The network is missing during a write             | The error arrives immediately. The write does not start later by itself                                                | `mutation-network-mode.ts`                                    |
| The person leaves the form during the save        | The success does not go back a second time                                                                             | `useRecurringRuleForm.ts:50`                                  |
| A double tap during a write                       | One request. The rows, the menus and the fields are disabled                                                           | `isWriting` in `useRecurringRulesScreen.ts`, `useRecurringRuleForm.ts:65` |

**Two taps before the screen draws again can send two requests.** This does no harm. A second
deletion answers 404 and counts as deleted. A second pause or save writes the same data. The form
closes one time only (`useRecurringRuleForm.ts:28`).

## Mechanisms to know before a change

- **`networkMode: 'always'` is only on the two writes of the rules.** By default, a write without
  a network waits, and starts by itself when the network returns (`query-core` 5.97.0,
  `retryer.ts:53`, `queryClient.ts:90`).
- **The form closes from the `onSuccess` of `mutate`, not after `mutateAsync`.** The library does
  not call it when the person already left (`query-core` 5.97.0, `mutationObserver.ts:164`). With
  `mutateAsync`, the app would also close the list.
- **The form takes its values from the rule one time only.** `enableReinitialize` stays off, so a
  later read does not erase the written data.
- **`isRuleEnded` compares calendar days.** The end date is the last active day, as in the API
  (`recurring-dates.ts`, `hasRuleEnded`, API repo).
- **A missing account means a deleted account.** The app does not create a transaction without an
  account (`useTransactionSelection.ts:100`), and the database empties the field at the deletion.
- **The note is sent as it is.** The API accepts an empty note and fails on `null` (measured).
- **`date.ts` loads the plugin `customParseFormat`.** Without it, 05-03-2026 reads as 3 May
  (measured).
- **`RecurrenceSelector` is not in the form.** Its switch erases the frequency and the end date.

## What the real API answered

Measured on 2026-12-26 on a local server, with the corrections of PR 42 of the API.

| Trial                                                      | Answer                                | Consequence                                |
| ---------------------------------------------------------- | ------------------------------------- | ------------------------------------------ |
| Create, generate, generate again                           | 3 transactions, then 0                | The correction holds                       |
| Pause, then resume                                         | No transaction for the skipped period | No notice in the app                       |
| Edit of a transfer, without the accounts                   | 200                                   | The form also works for the transfers      |
| Empty end date                                             | 200, but the old date stays           | The form does not offer to remove the date |
| Amount below zero, empty description, end before the start | 200                                   | These three checks exist only in the form  |
| Deletion                                                   | 200, and the 36 transactions stay     | The text of the confirmation is true       |
| Second deletion                                            | 404                                   | It counts as a success                     |

## Tests

The whole suite passed on 2026-12-26: 163 tests in 31 files (measured).

| File                                       | What it proves                                                               |
| ------------------------------------------ | ---------------------------------------------------------------------------- |
| `src/test/recurring-rules-screen.test.tsx` | The list, the menu, the pause, the deletion and the notices, on real screens |
| `src/test/recurring-rule-form.test.tsx`    | The opening of the form, the return to the list, the deleted rule            |
| `useRecurringRuleForm.test.tsx`            | What the form sends, its checks and its errors                               |
| `recurring.mutations.test.tsx`             | The refresh of the lists, and the writes without a network                   |
| `RecurringRuleCard.helpers.test.ts`        | Ended rule, missing account, missing category                                |

- `recurring-rules-app.tsx` mounts the two screens and answers as the API does. It cuts the rows at
  the `limit` of the request, so a lost limit makes a test fail.
- `build-recurring-rule.ts` builds a rule. `fake-api.ts` has `holdAnswer`, an answer that waits.
- `app-providers.tsx` keeps the data between two screens, as the app does. Before, each screen read
  fresh data, and no test could see the row of a rule deleted elsewhere.
- The tests replace the menu of iOS. They do not see the real menu of the app.
