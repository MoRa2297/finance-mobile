# Recurring rules: architecture

**The feature is built.** This document says why it has this shape.
[The structure](00-STRUCTURE.md) says what each file does and what happens in each error.
[The index](00-INDEX.md) says what was built. [The TODO](TODO.md) lists what stays open.

## What it is

A recurring rule is a payment or an income that repeats: a rent, a subscription, a salary.
The feature adds a screen that lists all the rules of a person. From there the person pauses,
edits or deletes a rule.

Before this feature, the app created a rule together with a transaction. It had no list of the
rules. A person saw the frequency and the end date only from that transaction.

## The flow

```mermaid
flowchart TD
  M[Settings, General] --> L[List of the rules]
  L -->|Active or Paused tab| L
  L -->|tap, or Edit| F[Edit form]
  L -->|Pause or Resume| P[API: changes the state]
  L -->|Delete| C{Confirmation}
  C -->|yes| D[API: deletes]
  C -->|no| L
  F -->|Save| S[API: updates]
  P --> R[The list reads itself again]
  D --> R
  S --> R
```

## The decisions

The dev approved these decisions, the five drawings and the structure on 2026-12-26.

| Decision                      | What it means                                                     |
| ----------------------------- | ----------------------------------------------------------------- |
| Entry point                   | A new row in Settings, General                                    |
| List                          | Two tabs, Active and Paused, with incomes, expenses and transfers |
| Pause                         | An action in the menu of the row, without a confirmation          |
| Edit                          | Amount, description, category, frequency, end date, note          |
| Deletion                      | With a confirmation. The transactions already created stay        |
| Errors                        | Each error is visible, with a way to try again                    |
| Tests                         | Jest for Expo and React Native Testing Library                    |
| Resume                        | The API skips the period of the pause. The app shows no notice    |
| New end date on an ended rule | The API skips the period between the old end and today            |
| Generation error in the API   | Corrected first, in a separate PR                                 |

### Entry point

**The screen opens from a row in Settings, General.** Categories, accounts and cards are there
already, and they are data of the same kind (`src/hooks/screens/settings/useSettingsScreen.ts:87`).

### List

**The list has two tabs, Active and Paused, as the screen of the categories does.**

- The app asks for 100 rules, the maximum of the API. If there are more, a notice says so.
- Each row shows the description, the amount, the frequency, and the category or the accounts.
- A rule with a past end date stays in Active, with the label "Ended". The API does not change
  its state.
- A rule whose account or category was deleted says so in its row. The person can still pause,
  edit or delete it. If the category is missing, the form asks for one.
- The list also updates when a transaction creates a rule.

### Pause

**The pause changes only the state of the rule.** The server ignores the paused rules when it
creates the transactions (`recurring.service.ts`, `generateDueTransactions`, API repo).

### Edit

**Six fields change, in a separate screen.** The type, the start date, the accounts and the card
are visible and do not change.

- **Category:** only for incomes and expenses. A transfer has none.
- **Checks:** the amount is above zero, the description is present, the end date is not before
  the start. The API makes none of the three (measured), so they exist only in the form.
- **Library:** Formik, the form library of the other forms of the app.

| Limit                                       | Cause                                              |
| ------------------------------------------- | -------------------------------------------------- |
| The accounts of a transfer do not change    | The API refuses those fields in an edit (measured) |
| An end date moves, but nobody can remove it | The API ignores the empty value (measured)         |

The form of the transactions is not reused. It creates transactions, and it depends on an existing
one. Its basic fields, in `components/ui/`, are reused.

### Deletion

**The deletion asks for a confirmation. The transactions already created stay.** The database
removes only their link to the rule (migration `init`, API repo). An income or an expense keeps the
label "Recurring", because the label is on the transaction (`ExpenseCard.helpers.ts:31`).

### Errors

**A failed load shows a message and "Retry", never an empty list.** A failed change shows a
notice, and the data that the person wrote in the form stays.

### Without a network

**Without a network the list shows an error and "Retry", never an endless wait.** A read without a
network stops and gives no error (TanStack Query 5.97, the library that reads the API). For this
reason the app also looks at the stopped request (`load-state.ts:25`,
`useRecurringRulesScreen.ts:50`).

### Accessibility

**Each action of this feature has a name for the screen reader, and the chosen tab is announced.**
On iPhone, VoiceOver cannot use the menus yet: the decision is the first line of the
[TODO](TODO.md).

### Corrections in the API

**The API was corrected first, in a separate PR.** It is PR 42 of the API repo, branch
`fix/recurring-generation`. The app was tested with these corrections, so it needs them.

| Before                                                                         | After the correction                                             |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| A monthly rule created a transaction each day                                  | It creates one only on its own days, counted from the start date |
| The first transaction was double                                               | The rule knows that the first one exists                         |
| After a pause, the skipped months arrived too                                  | The API skips the period of the pause                            |
| A later end date on an ended rule created all the missed transactions together | The API skips the period between the old end and today           |

The double transactions that already exist stay in the database. The dev decides if and how to
remove them.

## Choices made during the build

The dev approved the task list in the mode where the work continues up to the draft PR. The tasks
made these choices without a question to the dev. Each row gives the cost of the choice.

### List and texts

| Choice                                                                        | Reason                                                         | Cost                                                                    |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------- |
| An amount has a comma and two decimals, "12,99 €"                             | It is in the drawing and in the Home                           | The list of the expenses still writes "12.99 €"                         |
| Four digits have no thousands point, "1900,00 €"                              | It is the format of the Home                                   | Different from the drawing                                              |
| A transfer is grey, without a sign                                            | The list of the expenses does the same                         | White in the drawing, and another colour in the detail of a transaction |
| The error text is the common one of the app                                   | One meaning has one text                                       | Different from the drawing                                              |
| A rule without account and category has two labels                            | Each label says one thing                                      | A higher row                                                            |
| If one account of a transfer was deleted, the row does not name the other one | The list of the expenses does the same                         | Only the form names it                                                  |
| A deleted card is not announced                                               | The card is optional, so an empty card can also mean "no card" | The person reads "None"                                                 |
| The notice above 100 rules scrolls with the list                              | It takes no fixed space                                        | It is not always visible                                                |
| The amounts stay visible when the Home hides them                             | The rows of expenses and accounts do the same                  | The amounts are not private there                                       |

### Menu, pause and deletion

| Choice                                                              | Reason                                                           | Cost                                                                                              |
| ------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| The menu and the confirmation are the ones of the app               | The other screens use them                                       | The drawing has a separate "Cancel" and stacked buttons                                           |
| "The list is not up to date" is above the rows, not in a window     | The old list stays readable, and the notice disappears by itself | None                                                                                              |
| One message at a time: first the failed action, then the old list   | Two messages together confuse                                    | The second one arrives when the first one closes                                                  |
| The notice of the old list waits for the last automatic attempt     | An earlier notice can appear and disappear                       | Up to 33 seconds without a notice (deduced: three attempts of 10 seconds, with pauses of 1 and 2) |
| "Cancel" does not answer during a deletion or a save                | A later error needs a place to appear                            | A wait of 10 seconds at most (`api-client.ts:27`)                                                 |
| One text for a failed pause and a failed resume                     | The person knows which action was chosen                         | None                                                                                              |
| A pause that fails after the person left the screen gives no notice | The notice lives in the screen                                   | The person sees the true state only on return                                                     |

### Form

| Choice                                                        | Reason                                                                     | Cost                                                                        |
| ------------------------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| A full field does not show its name above the value           | All the forms of the app do the same                                       | A full description and a full note differ only by the icon                  |
| "Save" without a change closes the form and sends nothing     | There is nothing to send                                                   | None                                                                        |
| The form always sends all its fields                          | The other forms do the same                                                | If the category was deleted in the meantime, a change of the note fails too |
| "Cancel" does not ask for a confirmation                      | The other forms do the same                                                | The written data is lost                                                    |
| One text for a 404, the answer "it does not exist"            | The API says what is missing only in an English sentence, which can change | For a transfer the text names a category that is not there                  |
| An end date chosen by error cannot be removed before the save | The API cannot remove a date                                               | "Cancel" is the only exit                                                   |
| An end date in the past is accepted                           | It is a way to close a rule                                                | None                                                                        |
| The form receives a rule that is already loaded               | A later read cannot erase what the person wrote                            | One component more                                                          |

### Screen reader and shared pieces

| Choice                                                | Reason                                                                                 | Cost                                          |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------- |
| A tab is a "selected button", not a "tab"             | React Native does not translate the role `tab` on iPhone                               | None                                          |
| The name of a field is its `placeholder`              | No form had to change                                                                  | The person hears "Select the category…, Home" |
| Name and value of a field are one text                | On Android, React Native 0.81.5 keeps an old separate value when a field becomes empty | None                                          |
| The date sheet of the profile does not use `pickDate` | Two behaviours would change there                                                      | One copy of the code stays                    |

## Reversed decisions

All on 2026-12-26.

| Before                                               | REVERSED to                                            | Reason                                                           |
| ---------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------- |
| A change of a rule refreshes the transactions too    | It refreshes only the lists of the rules               | The lists of the transactions show no data of the rule           |
| Only the writes refresh the lists                    | A read of one rule that answers 404 refreshes them too | The trial found a rule deleted elsewhere that stayed in the list |
| "Go back and refresh the list" for a deleted item    | "Go back to the list"                                  | The list has no gesture to refresh it                            |
| The number 100 is in two services                    | One constant, `MAX_PAGE_SIZE`                          | The two services ask the same API for its maximum                |
| The texts of the menu are centred, as in the drawing | They start at the left, with the title                 | The other menus of the app do the same (seen on the simulator)   |
| The hook of the list also holds the deletion         | `useRecurringRuleDeletion` holds it                    | One hook had two subjects                                        |
| The hook of the list ignores a tap during a write    | The row and its menu are disabled                      | The screen reader says that the row is disabled                  |

## Out of this feature

- The creation of a rule without a transaction.
- A change of account or card.
- The notifications before a due date.
- The pages after the first 100 rules.

## The trial on the simulator

**Done on 2026-12-26, on an iPhone simulator with the real API. All the behaviours worked.** The
trial found one defect: a rule deleted elsewhere stayed in the list. It is corrected, and a test
covers it (`recurring-rule-form.test.tsx:110`).

An amount above a thousand reads "+1900,00 €", with no thousands point for four digits (seen in Expo
Go on iOS). The Home does the same. The millions have the point.

Not tried:

- The loading and the failed connection on the screen. The tests cover them.
- A rule with a card.
- A real phone.
- VoiceOver and TalkBack.

## Glossary

| Term            | Meaning                                                                                |
| --------------- | -------------------------------------------------------------------------------------- |
| Rule            | A recurring rule: what repeats, how often, and until when                              |
| API             | The server program that keeps the data                                                 |
| 404             | The answer of the API when a thing does not exist                                      |
| Screen reader   | The voice of the phone that reads the screen: VoiceOver on iPhone, TalkBack on Android |
| Query, mutation | A read and a write of TanStack Query                                                   |
| Hook            | A function that holds the logic of a React screen                                      |
| Simulator       | A phone that runs as a window on a computer                                            |
