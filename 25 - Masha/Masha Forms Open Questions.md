---
title: Masha Forms Open Questions
tags:
  - masha
  - reference
aliases:
  - Masha Spec Gaps
canonical: true
client: masha
source: spec
verified: false
audience: dev
domain: client
---

# Masha Forms Open Questions

Contradictions and gaps found in the **spec** ("משא תיאור פיתרון 1", received 2026-12-22) and checked again against version 2 ("משא תיאור פיתרון 2", received 2026-12-24). When one is answered, record the answer here with its source and date, and update the affected note.

## Contradictions

| # | Topic | What the spec says | Affects | Answer |
|---|---|---|---|---|
| Q1 | Does the form creator sign? | The overview removes the creator from the signers when the form is opened, and the test overview removes them again at the start of the round. The creation steps **add** the creator if missing, under a step titled "make sure the creator is not required to sign". The mapping table also lists the creator as a signer. The detailed test steps skip from 1 to 4 and contain no removal. | [[Masha Form Creation Process]], [[Masha Signature Rounds]] | **Yes, the creator stays a signer.** Yosef, 2026-12-24: do not delete unneeded things, but make sure there are no duplicates if needed. Our reading: only a repeated row for the same person is removed. Version 2 of the spec still has the contradiction in the test overview |
| Q2 | Where do signers come from? | Overview: the developer and analyst of the **task**. Creation steps: **everyone assigned** to the task. Mapping table: analyst and developer of the **project**, the creator, and the סבבי חתימות object. | [[Masha Form Creation Process]] | Everyone assigned to the task, plus the creator (spec version 2 steps; also what Yosef asked for on 2026-12-23). Signers copied from the template stay too |
| Q4 | "In transfer" statuses (9 and 5) | The overview and status table set them through a button, "העבר לטיפול ב...". The detailed steps have no such button and never set them; the handler is emailed when the field is filled. | [[Masha Signature Rounds]] | Test: process 3 sets status 9 (Yosef, 2026-12-24). Prod: we set status 5 the same way (our reading, told to Yosef 2026-12-29, not confirmed) |
| Q5 | Prod differs from test | (a) In prod the handler is emailed without checking the last signature; test requires both. (b) The prod completion email goes to all signers in the overview, but to the handler field on the form in the detailed steps. In test it goes to all signers in both. | [[Masha Signature Rounds]] | Unchanged in spec version 4. Our reading, told to Yosef 2026-12-29 and not confirmed: as in test for both |

## Missing content

| # | Topic | What is missing | Answer |
|---|---|---|---|
| Q3 | Emails | All 8 text boxes for emails (4 test, 4 prod) are empty: one holds only "כותרת המייל:", the other seven hold Word's placeholder text. | **Answered** by spec version 2: [[Masha Signature Emails]] |
| Q6 | Functions with no detailed section | (a) Uploading a file to an attachment field, saving its path in a string field and deleting the file. (b) Duplicating a form with "טופס מקור": the spec itself asks whether a link is needed, which data is copied, and whether the status is "פתיחה" or "פתיחה מתוך ישן". (c) Whether prod starts automatically after test: the spec ends with this question. | open |
| Q8 | Analyst and developer on the form | A process should fill `analyst_name` and `developer_name` by primary role, but no step does. It is also unclear whether `adam_1` / `adam_2` are role IDs, and whether "primary role" means the resource's own role or the role on the assignment. | open |
| Q9 | Object structure | No ID or structure for סבבי חתימות, nor how its rows are matched to a form. It is the only stated source of the last signer. `Last_sign` is placed on `forms_masha` in one table and on `signatures` in the others. The parent of `signatures` and the three change objects is not stated. | partly: `last_sign` is a column on `signatures`, not on `forms_masha`, and `signatures` is a subobject ([[Masha Database Columns]], 2026-12-23). The three change objects are subobjects too (2026-12-24). Assume there is always exactly one last signer, and have the process validate it (Yosef, 2026-12-24). The template has one. The object סבבי חתימות has the ID `sign_flow` (seen in Studio, 2026-12-28). The rest is open |
| Q10 | IDs not given | The status lookup, the `forms_exist` lookup, the form's cancel field, the form's handler field, and the project's analyst and developer. | partly: cancel field = `cancel_form`. The form has `test_implem` and `prod_implem`, probably the handler fields ([[Masha Database Columns]], 2026-12-23). The rest is open |

## Behaviour to decide (our reading, not raised by the spec)

| # | Topic | Why it matters | Answer |
|---|---|---|---|
| Q7 | Email to the last signer | Any approval tick after the others are complete, including the last signer's own, passes the check again and would resend the email. If the last signer is the **only** signer, no other approval happens, so the email would never be sent. | Do as the spec says (Yosef, 2026-12-24) |
| Q11 | Refusal, or cancelling mid-round | The spec has no path for a signer who refuses, and does not say what happens to a running round when the form is cancelled. | open |
| Q12 | Duplicate removal and the last signer | "Keep the last occurrence" and "never delete the last signer's row" clash when the last signer's row is not the lowest duplicate. | Version 2 no longer has this step. Proposed rule in [[Masha Test Round Start Plan]], not confirmed |
| Q13 | Sender of the emails | `gel:email` needs a sender address and the spec gives none. | open |
| Q14 | Which status may start the test round | The spec states no precondition. Starting it twice would email everyone again. | open. Proposed: only status 1 (פתיחה), see [[Masha Test Round Start Plan]] |

See also: [[_MOC Masha]], [[Masha Forms Data Model]].
