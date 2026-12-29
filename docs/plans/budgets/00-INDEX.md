# Budgets: index

**Built on 2026-12-28 and 2026-12-29, on the branch `feat/budgets`.** The branch starts from
`feat/recurring-rules` (PR 28). The feature needs the PR 44 of the API repo.

## What was built, in order

| Task        | What it gave                                                                                         |
| ----------- | ---------------------------------------------------------------------------------------------------- |
| T01 · Data  | The type, the four calls, the reads and the writes, the refresh after an expense changes elsewhere   |
| T02 · List  | The months, the row, the empty, failed and old list, the hidden money                                |
| T03 · Forms | The creation, the change of the amount, the deletion, one write at a time, the texts of the failures |

After the tasks, the trial on the simulator found one defect. It is corrected.

## Where the reasoning is

| Question                                                                           | Where                              |
| ---------------------------------------------------------------------------------- | ---------------------------------- |
| Why it has this shape, which decisions were reversed, what the trial did not cover | [Architecture](00-architecture.md) |
| What each file does, what happens in each error                                    | [Structure](00-STRUCTURE.md)       |
| What stays open                                                                    | [TODO](TODO.md)                    |
