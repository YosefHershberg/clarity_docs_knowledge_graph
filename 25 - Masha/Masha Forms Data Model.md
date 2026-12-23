---
title: Masha Forms Data Model
tags:
  - masha
  - reference
aliases:
  - Masha Attributes
  - Masha Custom Objects
  - forms_masha
  - status_form_masha
canonical: true
client: masha
source: spec
verified: false
audience: dev
domain: client
---

# Masha Forms Data Model

Source for the whole note: **spec** ("משא תיאור פיתרון 1", received 2026-12-22). Not verified in dev or prod. IDs keep the spec's spelling, including inconsistent letter case; check the real IDs in Studio before using them in code.

Real column names are in [[Masha Database Columns]], which wins over this note where they differ.

Open points are marked **Q1**, **Q2** and so on, and listed in [[Masha Forms Open Questions]].

## 1. Objects

| Object (label) | ID | Role |
|---|---|---|
| טפסים - מש"א | `forms_masha` | The form that accompanies a task |
| חתימות | `signatures` | One row per signer of a form |
| שינויים במסד הנתונים | `change_data_base` | Database changes in the form |
| שינויים נוספים | `extra_changes` | Other changes in the form |
| קבצים | `files_forms` | Files in the form |
| סבבי חתימות | not given (Q9) | Appears only in the signer mapping table, as a source of signers |

The spec does not say outright that `signatures`, `change_data_base`, `extra_changes` and `files_forms` are subobjects of `forms_masha` (Q9).

The sample form URL in the spec is `/pm/#/customobjects/custFormsMashas/5001000/details`, so the API name in that environment is `custFormsMashas`.

## 2. Task attributes

| Label | ID | Type | Notes |
|---|---|---|---|
| צור טופס | `create_forms` | Boolean | Trigger of [[Masha Form Creation Process]]; reset to 0 at the end |
| האם קיים טופס | `forms_exist` (database column: `forms_exsist`) | Lookup | 1 = כן, 2 = לא. Locked for users. Lookup ID not given |
| Name | `prname` | String | Stock task name, see [[PRTASK]] |
| Investment Name | `project_name` | String | |
| Phase Name | `phase_task_name` | String | Name of the parent task |
| Assigned resource | `assigned_resources` | Lookup | Listed among the signature-round fields |

## 3. Project attributes

| Label | ID | Type | Notes |
|---|---|---|---|
| קוד מערכת | `System_code` | String | Copied to the form |
| שם המנתח | not given | | In the signer mapping table (Q2) |
| שם המפתח | not given | | In the signer mapping table (Q2) |

## 4. Form attributes (`forms_masha`)

| Label | ID | Type | Notes |
|---|---|---|---|
| שם טופס | `name` | String | Equals the task name |
| ID | `Code` | String | Running number |
| סטטוס | `status_form_masha` | Lookup | See section 6. Locked for users |
| יוצר.ת הטופס | `created_form_by` | Lookup | The resource who ticked `create_forms` |
| תאריך יצירת הטופס | `Created_date` | Date | |
| שם פרויקט | `Proj_name` | String | From task `project_name` |
| שם ערסל | `Phase_name` | String | From task `phase_task_name` |
| שם מנתח.ת | `analyst_name` | Multi-lookup (browse resource, name only) | Assigned resources whose primary role is `adam_2` |
| שם מפתח.ת | `developer_name` | Multi-lookup (browse resource, name only) | Assigned resources whose primary role is `adam_1` |
| קוד מערכת | `System_code_masha` | String | From project `System_code` |
| הועבר לטסט | `move_treat_test` | Boolean | Ticked by the handler |
| הועבר לפרוד | `move_treat_prod` | Boolean | Ticked by the handler |
| תאריך העלאה לטסט | `date_move_qa` | Date | Set on completion |
| תאריך העלאה לפרוד | `date_move_prod` | Date | Set on completion |
| גורם מטפל | not given (Q10) | | Mirrors the handler from `signatures` |
| ביטול טופס / טופס מבוטל | not given (Q10) | Boolean | Sets the status to 7 |
| טופס מקור | not given (Q6) | | Link to the original of a duplicated form |
| attachment, and a string for its path | not given (Q6) | | |

`Phase_name`, `analyst_name` and `developer_name` are highlighted in the spec, with no explanation.

## 5. Signature and change-row attributes

**`signatures`**

| Label | ID | Type |
|---|---|---|
| שם החותם | `sign_name` | Lookup |
| החותם האחרון | `Last_sign` | Boolean (one table places it on `forms_masha`, Q9) |
| אישור העברה לטסט | `approved_test` | Boolean |
| אישור העברה לפרוד | `approved_prod` | Boolean |
| גורם מטפל להעברה לטסט | `test_implem` | Lookup |
| גורם מטפל להעברה לפרוד | `prod_implem` | Lookup |

**`change_data_base`, `extra_changes` and `files_forms`** (same two attributes on each)

| Label | ID | Type |
|---|---|---|
| הועבר לטסט | `move_test` (also written `Move_test`) | Boolean |
| הועבר לפרוד | `Move_prod` | Boolean |

## 6. Form status values (`status_form_masha`)

The lookup's own ID is not given. The values are not in order, and 8 is not listed.

| Value | Status | Trigger in the spec's status table | Set by |
|---|---|---|---|
| 1 | פתיחה | Default on creation | Default |
| 2 | סבב חתימות לטסט | Process "התחל סבב חתימות לטסט" | Process |
| 9 | בהעברה לטסט | Process "העבר לטיפול בטסט" (Q4) | Process |
| 3 | הועבר לטסט | "הועבר לטסט" ticked | Process |
| 4 | סבב חתימות לפרוד | Process "התחל סבב חתימות לפרוד"; blocked until "הועבר לטסט" is ticked | Process |
| 5 | בהעברה לפרוד | Process "העבר לטיפול בפרוד" (Q4) | Process |
| 6 | הועבר לפרוד | "הועבר לפרוד" ticked | Process |
| 7 | בוטל | "ביטול טופס" ticked | Rule |

## 7. UI and access rules

- `forms_exist` on the task and the form status are locked for users.
- Relevant attributes are to be added to the audit; the spec does not list them. Form creation reads who changed `create_forms` from the audit, so that one is needed. See [[Audit Trail]].
- The prod transfer process is hidden until "הועבר לטסט" is ticked.
- The test transfer process is hidden until the signatures are complete, and again after the move to test.
- Ticking the cancel field sets the status to בוטל through a rule. It cannot be clicked again once cancelled.
- "החותם האחרון" on `signatures` is blocked for both editing and viewing.
- "הועבר לטסט" and "הועבר לפרוד" are open only to the assigned handler.
- The handler field on the form shows the value held in `signatures`.
- The forms view is grouped by project name, then by ערסל name.
