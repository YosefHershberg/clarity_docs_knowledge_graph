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

Source: **spec** ("משא תיאור פיתרון 1", sections dated 14.12.26). Not built or verified as far as these notes know. Attribute details are in [[Masha Forms Data Model]]; Q numbers refer to [[Masha Forms Open Questions]].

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

Each round has four parts, each with its own trigger. The text of every email is missing from the spec (Q3).

## 1. Start the round

- **Trigger:** the start button.
- Set the form status to 2 (test) or 4 (prod).
- Email every signer except the one marked `Last_sign`.

In the test section the step numbers jump from 1 to 4. The overview also says the test round begins by deleting duplicate signers and the form creator, but no detailed step does so (Q1).

## 2. A signer approves

- **Trigger:** the approval is ticked on a `signatures` row, while the form is in status 2 (test) or 4 (prod).
- Check whether every row except the last signer's is approved. If not, stop. If so, email the last signer (Q7).

## 3. The handler is chosen

| | Trigger |
|---|---|
| Test | Handler entered while the last signer has signed, **or** the last signer signs while a handler is already entered |
| Prod | Handler entered. The last signature is not checked (Q5) |

- Email the handler.
- The overview has the last signer press "העבר לטיפול בטסט" / "העבר לטיפול בפרוד", which also sets status 9 / 5. The detailed steps have neither the button nor the status change (Q4).

## 4. The handler finishes

- **Trigger:** "הועבר לטסט" / "הועבר לפרוד" is ticked on the form.
- Send the completion email. Test: to all signers. Prod: all signers in the overview, but the handler(s) in the detailed steps (Q5).
- Set the form status to 3 (test) or 6 (prod).
- Set the date attribute to the run date.
- Set the flag to yes on every existing row of `change_data_base`, `extra_changes` and `files_forms`.

The signer list is created in [[Masha Form Creation Process]].
