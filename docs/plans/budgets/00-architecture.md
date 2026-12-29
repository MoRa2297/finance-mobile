# Budgets: architecture

**The feature is built.** This document says why it has this shape.
[The structure](00-STRUCTURE.md) says what each file does and what happens in each error.
[The index](00-INDEX.md) says what was built. [The TODO](TODO.md) lists what stays open.

## What it is

A budget is the most that a person wants to spend on one expense category in a month. The feature
shows, for each month, how much of each budget is spent. From there the person creates, changes and
deletes a budget. It replaces the "Coming Soon" page of the tab `budget`.

**The feature needs the budgets of the API.** They are in the PR 44 of the
API repo (`finance-api`). Without that PR, the API has no `/budgets` address.

## The flow

```mermaid
flowchart TD
  T[Tab Budgets] --> L[List of one month]
  L -->|another month| L
  L -->|"+, or the button of the empty list"| N[New budget: category and amount]
  L -->|tap on a budget| E[Page of the budget: amount]
  N -->|Save| C[API: creates]
  E -->|Save| U[API: updates]
  E -->|Delete budget| Q{Question}
  Q -->|yes| D[API: deletes]
  Q -->|no| E
  C --> R[The lists read themselves again, then the page closes]
  U --> R
  D --> R
```

## The decisions

The dev approved the behaviours, the contract and the structure on 2026-12-28. No mockup exists: the
pages use the pieces of the other pages of the app.

| Decision      | What it means                                                                      |
| ------------- | ---------------------------------------------------------------------------------- |
| List          | The budgets of one month, in the order of the API                                  |
| Month         | The page opens on the current month, and the person can move to another            |
| Row           | Category, amount spent, limit, and what remains or by how much the limit is passed |
| Creation      | An expense category without a budget, and an amount                                |
| Change        | Only the amount                                                                    |
| Amount        | Above zero, with the comma or the point                                            |
| Deletion      | After a question                                                                   |
| Errors        | Each failure has its own true sentence, and what was typed stays                   |
| Old data      | They stay on the page, with a notice                                               |
| Hidden money  | The setting that hides the money hides these amounts too                           |
| Screen reader | One element for each budget, with all its texts                                    |
| Languages     | English and Italian                                                                |

### Contract

| Route                        | Input                    | Answer        |
| ---------------------------- | ------------------------ | ------------- |
| `GET /budgets?month=2026-03` | `month`                  | the list      |
| `POST /budgets`              | `{ categoryId, amount }` | the budget    |
| `PUT /budgets/:id`           | `{ amount }`             | the budget    |
| `DELETE /budgets/:id`        |                          | `{ message }` |

- A budget is `{ id, amount, spent, remaining, category }`. The category has the same form as in
  `GET /categories`.
- The API answers 409 if the category already has a budget. It answers 404 if the budget or the
  category does not exist.
- A budget has no month. One limit applies to every month, the past ones too.
- The list starts with the budget that used the largest share of its limit (`budget-usage.ts`,
  `sortByUsedShare`, API repo).

### List and months

**Each month has its own list, and the amounts of one month never appear under another.** During the
first read of another month the page shows the loading.

- The month is the local one of the phone. In UTC, the start of a month in Italy is still the month
  before (`toCalendarMonth` in `date.ts`).
- The page returns to the current month when the person changes tab and comes back (deduced). The
  layout of the tabs uses `Slot`, which draws only the open tab (`(tabs)/_layout.tsx:10`,
  `expo-router` 6.0.23, `Navigator.js:112`).
- The forms open above the tabs, so the chosen month stays when they close (deduced).

### The limit

**The row says in words by how much the limit is passed. The red colour is an addition.** The app
computes it from `spent` and `amount`, rounded to the cent (`BudgetCard.helpers.ts:15`). Without the
rounding, an error of a decimal sum can give "Over the limit by 0,00 €". `remaining` serves only for
the text "left".

### Two pages for the form

**The creation and the change are two pages, because their fields are different.** A budget keeps its
category, so its page shows only the amount and "Delete budget". `AmountFormLayout` holds what the
two pages share.

- **"Delete budget" is in the page of the budget, not in a menu of the row.** A row with a button
  beside it gives two elements to the screen reader. The menus of the app also do not work with
  VoiceOver ([TODO of the recurring rules](../recurring-rules/TODO.md)).
- **The address of the page holds only the id and the month.** The API does not read a single budget,
  so the page finds it in the list of that month. The name and the amount always come from the API.
- **The page keeps the budget as it found it the first time.** After a 404 the budget leaves the list,
  and the form stays with what the person wrote.

### The categories to offer

**The form offers only the expense categories without a budget.** The list of any month has all the
budgets, so the form reads the current month. If no category is left, the form says why beside the
field, and the sheet does not open.

### One write at a time

**A second press sends nothing, and the page does not close during a write.** If the page closes, no
one can read why the write failed. "Save", "Delete" and "Cancel" share one guard,
`useWriteThenClose`.

### After a write

**After a success the page waits for the new list, for five seconds at most.** The person therefore
does not go back to an old amount. Without a network the read waits, and the limit lets the page
close (`budget.mutations.ts:13`). The list can then show the old amount until the next read.

**After a failure all the months are read again at once.** A 404 or a 409 means that the list on the
phone is old.

**After a write without an answer, the lists also stay marked as old.** The write can reach the server
after that read. The next visit to the page reads them again.

**The text of a write without an answer does not say "not saved".** The server may have done it. The
text says so. After a save, it asks the person to look at the list.

### Writes elsewhere

**An expense or a category that changes elsewhere refreshes the budgets.** The deletion of an account
or of a card refreshes them too, as a precaution: the API keeps the expenses in those two cases
(migration `init`, API repo). A transfer does not refresh them, because it has no category.

## Choices made during the build

The tasks made these choices without a question to the dev. Each row gives the cost of the choice.

### List

| Choice                                            | Reason                                                    | Cost                                                   |
| ------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------ |
| No progress bar                                   | It would show the proportion also with the money hidden   | The person reads the numbers                           |
| Hidden amounts are `--`, and the words stay       | The Home does the same                                    | The row still says if the limit is passed              |
| The page has no control to show or hide the money | The Home and the expenses have it                         | The person goes there to change it                     |
| A failed read says its true cause                 | "Check your connection" is false when the server answered | The pages that do not give the cause keep the old text |
| `navigate` opens the pages, not `push`            | Two fast taps open one page                               | None                                                   |

### Form

| Choice                                                            | Reason                                                        | Cost                                             |
| ----------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------ |
| With the money hidden, the amount starts empty                    | A tap on the row must not show a hidden amount                | The field does not say that the amount is hidden |
| "Save" without a change closes the page and sends nothing         | It could overwrite an amount changed on another phone         | None                                             |
| The errors appear from the first "Save" on                        | The first digit of the amount would show "Choose a category." | None                                             |
| The screen reader says the errors at each refused "Save"          | A text that appears by itself is not read                     | None                                             |
| "1.234,56" is refused, and the text names the thousands separator | The app has one rule for the amounts                          | The person writes the number again               |
| "Cancel" does nothing during a write                              | A later failure needs a place to appear                       | It does not look disabled                        |
| The text of a 409 does not say "choose another one"               | Perhaps no category is left                                   | None                                             |
| A 404 to a deletion counts as deleted                             | The budget is gone, as the person wanted                      | None                                             |

### Data and shared pieces

| Choice                                                                | Reason                                              | Cost                                                                                   |
| --------------------------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------------- |
| The stores of the budgets and of the categories refresh each other    | A 404 to a creation means that the category is gone | The first edge in two directions between two stores: a decision in the [TODO](TODO.md) |
| No check on the shape of the answers                                  | No service of the app has one                       | A wrong type arrives on the page: a decision in the [TODO](TODO.md)                    |
| The type is `IBudget`, and the types beside it have no prefix         | The code rule asks for `I*`                         | Two styles in `src/types/`                                                             |
| Pieces of the Home and of the recurring rules moved to a shared place | The budgets are their second use                    | A defect there arrives with this feature                                               |
| The older copies of the icon circle and of the page of a form stay    | They are outside this feature                       | They are in the [TODO of the recurring rules](../recurring-rules/TODO.md)              |

## Reversed decisions

All during the build, on 2026-12-28 and 2026-12-29.

| Before                                                               | REVERSED to                                      | Reason                                                                        |
| -------------------------------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------- |
| Each write ends with the same new read, after a success or a failure | A success waits for the list, a failure does not | The page closes on the new list, and a failure appears at once                |
| The page waits for the new list without a limit                      | Five seconds at most                             | Without a network after a save, the page could not close                      |
| One new read after a write without an answer                         | The lists also stay marked as old                | On the simulator, a budget saved without an answer did not appear in the list |

## Out of this feature

- The notifications.
- A budget for a period other than a month.
- The creation of a category from the form.
- A new library.

## The trial on the simulator

**Done on 2026-12-29, on an iPhone simulator with the real API.** The trial found one defect: a budget
saved without an answer did not appear in the list. It is corrected, and a test covers it
(`budget-forms.test.tsx:323`). The small points are in the [TODO](TODO.md).

Not verified: a real phone, VoiceOver and TalkBack.

## Glossary

The [glossary of the recurring rules](../recurring-rules/00-architecture.md#glossary) explains the
other terms.

| Term          | Meaning                                                            |
| ------------- | ------------------------------------------------------------------ |
| Budget        | The limit of one expense category, the same for each month         |
| 409           | The answer of the API when the category already has a budget       |
| Marked as old | The app still shows the list, and reads it again at the next visit |
| Store         | The part of the app that reads and writes one kind of data         |
