# Budgets: TODO

## ⏳ Open

- The feature needs the PR 44 of the API repo (`finance-api`).
- Nobody verified on a real phone that the question of a deletion and its page close together. No other page of the app does the two things at once.
- ⏳ Decision for the dev: no service checks the shape of the answers of the API, and the code rule asks for it. The real API gives `amount`, `spent` and `remaining` as numbers (measured).
- ⏳ Decision for the dev: the stores of the budgets and of the categories refresh each other. It is the first edge in the two directions between two stores.
- The screen reader does not hear that the list changed after the choice of another month (not verified on a device).
- Hidden amounts are `--`. Nobody verified how VoiceOver and TalkBack read them.
- Older than this feature: `moneyIsVisible` starts as `true`, and no page waits for the saved setting. If that read fails, hidden amounts are visible (deduced, `src/stores/ui/ui.constants.ts:20`).
- ⏳ Decision for the dev: a change or a deletion of a budget applies to every month, the past ones too. The two forms do not say it.
- With hidden money, the empty amount field does not say that the amount is hidden.
- "Cancel" does nothing during a write, and it does not look disabled.
- A form opened from an address, with no page behind it, cannot close: the buttons stop, also after a save that succeeded.
- If a link opens another page over the form during a save, the success closes that page and not the form (seen in a test of the reviewer, only with an external link).
- "Delete" and then "Cancel" before the screen draws again: the question closes, and the deletion goes on.
- The fields show an amount as "350.5" also in Italian, as all the forms do.
- An expense, a category, an account or a card that changes while a month is at its first reading can leave the old answer of that month (deduced). The writes of the budgets cancel that reading.
- ⏳ Decision for the dev: the amount has no maximum, in the app and in the API. With 25 digits the API saves a rounded amount, and the form shows it as `1.23e+24` (seen on the simulator).
- ⏳ Decision for the dev: the question before the deletion of a category does not say that its budget goes too.
- The API answers 409 if a category with a budget becomes an income category. The app has no control that does it.
- If the budget changed on another phone while its form is open, the form keeps the first amount it read (deduced).
- After a save without an answer, the list is read again at the next visit. If the server saves after that visit, the budget is missing until the next one (deduced).
- After a save without an answer, the notice of an old list can arrive after about 30 seconds (seen on the simulator).
- The question before a deletion has "Cancel" on the left. The one of the transactions has it on the right.
- "Delete budget" is dark red on dark blue, and hard to read (seen on the simulator).
- After a deletion that failed, the reason has the same grey as the question.
- The swipe back during a save: nobody tried it with a hand (`gestureEnabled` in `useWriteThenClose.ts`).

## 🅿️ Parked
