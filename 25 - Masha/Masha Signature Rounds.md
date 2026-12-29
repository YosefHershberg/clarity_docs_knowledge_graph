---
title: Masha Signature Rounds
tags:
  - masha
  - process
aliases:
  - Sign_for_test
  - Sign_for_prod
  - סבב חתימות
canonical: true
client: masha
source: spec
verified: false
audience: dev
domain: client
---

# Masha Signature Rounds

Source: **spec** ("משא תיאור פיתרון 2", received 2026-12-24, sections dated 14.12.26), with Yosef's answers of 2026-12-24. Not built or verified as far as these notes know. Attribute details are in [[Masha Forms Data Model]]; Q numbers refer to [[Masha Forms Open Questions]].

| | Test | Prod |
|---|---|---|
| Process name | סבב חתימות טסט | סבב חתימות פרוד |
| Process ID | `Sign_for_test` | `Sign_for_prod` |
| Start button | "העברה לטסט" | "העברה לפרוד" |
| Precondition | none stated | "הועבר לטסט" ticked on the form |
| Status: round / in transfer / done | 2 / 9 / 3 | 4 / 5 / 6 |
| Approval on `signatures` | `approved_test` | `approved_prod` |
| Handler on `signatures` | `test_implem` | `prod_implem` |
| Done flag on `forms_masha` | `move_treat_test` | `move_treat_prod` |
| Date on `forms_masha` | `date_move_qa` | `date_move_prod` |
| Flag on the change rows | `move_test` | `Move_prod` |

Each round has four parts, each with its own trigger. The email texts are in [[Masha Signature Emails]].

In the test round each part is a separate process (Yosef, 2026-12-24):

| # | Name in the spec | Plan |
|---|---|---|
| 1 | התנעת תהליך העלאה לטסט 1 מתוך 4 | [[Masha Test Round Start Plan]] |
| 2 | פניה לחותם האחרון תהליך 2 מתוך 4 | being planned |
| 3 | פניה לגורם המטפל תהליך 3 מתוך 4 | being planned |
| 4 | סגירת טיפול העלאה לטסט תהליך 4 מתוך 4 | [[Masha Close Test Process Script]] |

All four scripts have the `DEBUG_FLAG` parameter described in [[Masha Signature Emails]].

## 1. Start the round

- **Trigger:** the start button. For test it is an **on-demand process** on the form (told by Yosef, 2026-12-24).
- Set the form status to 2 (test) or 4 (prod).
- Email every signer except the one marked `Last_sign`.

The spec overview also deletes duplicate signers and the form creator at the start of the test round. Yosef, 2026-12-24: delete nothing unneeded, but make sure there are no duplicates (Q1). Yosef also asked to validate that there is exactly one "החותם האחרון".

## 2. A signer approves

- **Trigger:** the approval is ticked on a `signatures` row, while the form is in status 2 (test) or 4 (prod).
- Check whether every row except the last signer's is approved. If not, stop. If so, email the last signer (Q7).

## 3. The handler is chosen

| | Trigger |
|---|---|
| Test | Handler entered while the last signer has signed, **or** the last signer signs while a handler is already entered |
| Prod | Handler entered. The last signature is not checked (Q5) |

- Email the handler.
- The overview has the last signer press "העבר לטיפול בטסט" / "העבר לטיפול בפרוד", which also sets status 9 / 5. The detailed steps have neither the button nor the status change (Q4). For test, process 3 sets status 9 (told by Yosef, 2026-12-24).

## 4. The handler finishes

- **Trigger:** "הועבר לטסט" / "הועבר לפרוד" is ticked on the form.
- Send the completion email. Test: to all signers. Prod: all signers in the overview, but the handler(s) in the detailed steps (Q5).
- Set the form status to 3 (test) or 6 (prod).
- Set the date attribute to the run date.
- Set the flag to yes on every existing row of `change_data_base`, `extra_changes` and `files_forms`.

The signer list is created in [[Masha Form Creation Process]].

## Prod round compared with the test round

Source: **spec** version 4 ("משא תיאור פיתרון 4", received 2026-12-29), read next to the test processes as built. The prod section gives no process names or IDs for the four parts. "Our reading" was told to Yosef on 2026-12-29 and is not confirmed.

| # | Part | Difference from test in the spec | Our reading |
|---|---|---|---|
| 1 | Start | Status 4. Cannot start until "הועבר לטסט" (`move_treat_test`) is ticked. The duplicate-signer cleanup is not mentioned | Require the tick, and keep the duplicate check as in test |
| 2 | Last signer | Same as test, on `approved_prod` in status 4, for signers who are not the last signer | Same as test |
| 3 | Handler | The trigger is only filling in `prod_implem`; the last signer's approval is not mentioned. No step sets the status, although the status table lists 5 | As in test: needs both the approval and the handler, and sets status 5 |
| 4 | Finish | The steps email the "גורם מטפל" on the form; the background section says all signers. Sets status 6, `date_move_prod` and `Move_prod` on the change rows | Email all signers, as in test |

The spec ends with the question whether a form moves from test to prod automatically. Our reading: no, the button "העברה לפרוד" starts it, as the trigger of part 1 says.

Part 1: [[Masha Prod Round Start Script]].
