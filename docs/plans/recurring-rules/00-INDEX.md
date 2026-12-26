# Recurring rules: index

**Built on 2026-12-26, on the branch `feat/recurring-rules`.** The branch starts from
`fix/money-and-session` (PR 26). The feature needs the corrections of PR 42 of the API repo.

## What was built, in order

| Task                              | What it gave                                                             | Commit    |
| --------------------------------- | ------------------------------------------------------------------------ | --------- |
| S01 · Trial of the real API       | The table of the answers in the structure                                | none      |
| T01 · Shared pieces               | One place for the dates, the date sheet and the look of a type           | `7f5810d` |
| T02 · Data                        | Read, update and delete a rule                                           | `6dc0b4f` |
| T03 · Names for the screen reader | Names and states in seven shared components                              | `d8e5e99` |
| T04 · List                        | The row in the settings, two tabs, the rows, the empty and failed states | `cbad676` |
| T05 · Pause and deletion          | The menu of the row, the confirmation, the notices                       | `f05c7a7` |
| T06 · Form                        | Six fields, the read-only box, the checks, the save                      | `1068a56` |
| T07 · Trial on the simulator      | All the behaviours worked. One defect found and corrected                | `27c82f6` |

After the reviews, three commits changed the names: `f5a7638`, `180126a` and `b22d34e`.

## Where the reasoning is

| Question                                                                           | Where                              |
| ---------------------------------------------------------------------------------- | ---------------------------------- |
| Why it has this shape, which decisions were reversed, what the trial did not cover | [Architecture](00-architecture.md) |
| What each file does, what happens in each error                                    | [Structure](00-STRUCTURE.md)       |
| What stays open                                                                    | [TODO](TODO.md)                    |
| The plan of each task                                                              | `git log` of this folder           |
