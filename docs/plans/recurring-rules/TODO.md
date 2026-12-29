# Recurring rules: TODO

## ⏳ Waiting for the dev

- **⏳ Decision, menus with VoiceOver:** on iPhone, VoiceOver cannot use any menu of the app. The menu library wraps all the options in one element (`CustomActionSheet`, seen on the simulator). Correction: remove `useCustomActionSheet` in `src/app/_layout.tsx:38`, one line. Cost: on iPhone the menus of seven hooks take the look of iOS, which is also closer to the drawing.
- Double transactions that already exist in the database: decide if and how to remove them.
- Trial on a real phone, with VoiceOver and TalkBack: the menu of the row, "Retry", and the error in the confirmation of a deletion. The text of that window changes without an announcement (deduced).
- Android: a full text field perhaps says only its content, without its name (deduced from the code of React Native). Listen to it with TalkBack.

## ⏳ Open in the app

### Forms

- A failed save shows no message in the forms of accounts, cards and transactions.
- Without a network, a save in those forms waits and starts when the network returns. If the person writes the expense again, there are two.
- The forms of accounts, cards and transactions have the same stale row in the list after an item was deleted elsewhere (deduced).
- "1.234,56" is refused, and the message says to leave out the thousands separator. The form could accept it (`AMOUNT_PATTERN` in `src/utils/amount.ts`).
- The address of a form with an `id` that is not valid shows "Retry", which cannot succeed. This applies to all the forms.
- The form of the transactions uses texts that exist in no language. Examples: `errors.descriptionRequired`, `errors.categoryRequired`, `common:ok`. The profile also uses `common:ok`. The person reads the name of the key (deduced).
- The page of a form (amount at the top, fields, "Save") is copied between the form of the card and the form of the rule. The budgets have `AmountFormLayout`: use it in the two forms. The form of the card needs its own label for the amount.
- The form of the rule has its own weaker guard for the double tap (`isClosedRef`). The budgets have `useWriteThenClose`: use it there.
- A form opened from an address, with no page behind it, cannot close: `router.back()` does nothing. This applies to all the forms (seen in a test). In the forms of the budgets the buttons then stop, also after a save that succeeded.
- After no answer, the texts say "was not saved" or "was not deleted", but the server may have done it. The budgets say it (`budget-failure-key.ts`).
- The person can leave the form of a rule during a save, and then nobody says that it failed. The budgets stop the exit (`useWriteThenClose`).
- The question before a deletion is copied in the list of the rules and in the form of the budget.
- Nobody passes `type` to `useCategories`: its filter has no use. `getSelectableCategories` does the same work.
- The sheet of the categories says "No categories" also when they are still loading or did not load.
- `Alert` has no role on its buttons, and the back button of Android does nothing in it.
- "Got it" is `common:gotIt`, and five other files have their own copy, `alertButtonText`: transactions, accounts, cards, categories, profile.

### Sheets and menus

- The frequency sheet cuts its last choice in half (seen on the simulator). Not verified: if it scrolls.
- The date sheet accepts 31 February. The profile opens it with "05", which is not one of its options.
- The red of "Delete" in the menus is only in the rules. It could move to `useActionSheetStyles`, but it changes three other menus.
- Two fast taps on a row can open two forms (deduced). In the budgets, `router.navigate` in the place of `push` opens one.

### Screen reader

- In the rows of accounts and cards, the menu button is inside the row that the person taps, and the screen reader does not reach it. Put it beside the row, as in the rules.
- In the header, the avatar, the menu and the eye have no name for the screen reader.

### Look and code

- The list of the expenses writes "12.99 €", the Home "12,99 €". The app needs one format. The page of the expenses also hides the money with its own copy: use `formatEuroOrHidden` in `useExpensesScreen.ts`.
- The space under the list of a tab (`BOTTOM_NAV_HEIGHT + insets.bottom`) is computed in two lists, expenses and budgets.
- The frame with the rounded top border is repeated in several screens. It needs one component. Its sizes are written by hand and have no token: 10 above the frame, and 50 beside the tabs (rules, categories, settings).
- The coloured circle with the icon is copied in three rows (expenses, categories, rules), with three sizes written by hand. The budgets have `IconCircle`: use it in the three rows.
- The types of `fromAccount` and `toAccount` promise colour, bank and type of account, but the API does not send them (`src/types/RecurrencyRule.ts:25-26`).
- No service checks the shape of the answers of the API.
- A failed read says "Check your connection" also when the server answered with an error, in the pages that do not give `failureAdviceKey` to `LoadStatus`. The lists of the rules and of the budgets give it.
- The vertical padding of 12 in the row of a rule has no token (`RecurringRuleCard.tsx:125`).

## ⏳ Open in the API

- The corrections of the generation are in PR 42 of the API. The feature needs them.
- A transfer rule with a deleted account also stops the later rules of the same person.
- The first transfer of a rule is not linked to its rule.
- A rule and its first transaction are saved in two steps. If the second step fails, the transaction is lost.
- An edit of a transfer deletes and creates again, in two steps. If the second step fails, the transfer is lost.
- An edit of a recurring transfer can leave the old rule active. The app does not cause it today: it does not send the recurrence in an edit.
- A bank account that a transfer uses cannot be deleted: the API answers with an error (measured on 2026-12-26).

## 🅿️ Parked

- Change of the account or of the card of a rule.
- Removal of the end date: it needs a change in the API.
