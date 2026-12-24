---
title: Masha Form Creation Process
tags:
  - masha
  - process
aliases:
  - Create_form_per_task
  - יצירת טופס ממשימה
canonical: true
client: masha
source: spec
verified: false
audience: dev
domain: client
---

# Masha Form Creation Process

Source: **spec** ("משא תיאור פיתרון 1", section dated 26.7.26). What has been seen working is under "Seen in the environment"; the rest is unverified. Version 2 of the spec (received 2026-12-24) changed this section: the form is created from the template with ID 1, a signer is added only if not already listed, step 10 (removing duplicates) is gone, and the mapping table has only the creator row. Attribute details are in [[Masha Forms Data Model]]; Q numbers refer to [[Masha Forms Open Questions]].

| | |
|---|---|
| Process name | יצירה אוטומטית של טופס ממשימה |
| Process ID | `Create_form_per_task` |
| Trigger | Task `create_forms` changes from 0 to 1 |

## Part A: create the form

1. Create a row in `forms_masha`.
2. Copy the values:

| From | Attribute | To `forms_masha` |
|---|---|---|
| Task | `prname` | `name` |
| Task | `phase_task_name` | `Phase_name` |
| Task | `project_name` | `Proj_name` |
| Project | `System_code` | `System_code_masha` |

3. Set task `forms_exist` (database column: `forms_exsist`) to 1 (כן).
4. Set `created_form_by` to the resource who changed `create_forms`, taken from the audit.
5. Add a link in the task's Links tab:
   - URL: the Details page of the new form.
   - Name: task name + "טופס" + a running number starting at 01.
6. Set task `create_forms` back to 0.

The form name holds only the task name, because the `name` length limit leaves no room to add the parent task. That is why the parent task and project have their own attributes.

A separate note in the spec asks for a process that fills `analyst_name` and `developer_name` from the task's assignments, by primary role (`adam_2` = analyst, `adam_1` = developer). The numbered steps never do this (Q8).

## Part B: build the signer list

7. Find the resources assigned to the task.
8. Create one `signatures` row per resource, with the resource in `sign_name`.
9. Compare `created_form_by` with the signers. If the creator is there, do nothing. If not, **add** the creator as a signer. The step is titled "make sure the creator is not required to sign", which is the opposite (Q1).
10. Remove duplicate signers, keeping the last occurrence of each name. Never delete the row marked as last signer.

The mapping table that follows the steps lists different sources for `sign_name` (Q2):

| From | Attribute | To `signatures` |
|---|---|---|
| Project | שם המנתח (no ID) | `sign_name` |
| Project | שם המפתח (no ID) | `sign_name` |
| `forms_masha` | `created_form_by` | `sign_name` |
| סבבי חתימות | `sign_name` | `sign_name` |
| סבבי חתימות | `last_sign` | `last_sign` |

The next stage is in [[Masha Signature Rounds]].

## Seen in the environment

Source: **viewed in the UI of `app.proceed-ppm.com`**, 2026-12-22, read-only. The checkbox was not ticked.

- The Task fields "צור טופס" and "האם קיים טופס" exist. Their columns are `create_forms` and `forms_exsist`, see [[Masha Database Columns]].
- "צור טופס" is a checkbox in the task Details panel on a project's own **Tasks** tab (seen in project `PRO00000255`). It was not in the Details panel of the global Tasks page.
- The object "טפסים - מש"א" exists, with 7 rows. In the modern UI its path is `custFormsMashas`.
- Task `TA00002729` has a link named task name + "טופס 01" in its Links tab, which matches step 5. A form with the same task name exists (`FRM00000002`, status פתיחה, created 21.12.2026), with the project name filled. The link's target was not opened.
- The task's "צור טופס" box is empty, which is consistent with step 6.

## The existing process

Source: process definition read in the UI of `app.proceed-ppm.com`, 2026-12-23, read-only. The process already exists. On 2026-12-23 Yosef asked for a new one to be built anyway: [[Masha New Form Process Script]]. Keep only one of them Active.

| | |
|---|---|
| Name and ID | יצירת טופס ממשימה, `Create_form_per_task` |
| State | Validated, **On Hold**, has initiated instances |
| Start | Auto-start on Update, when `create_forms` = 1 and its previous value = 0. "Do not start a new process if one is already running" is on |
| Steps | One step, `create_form`, with one synchronous GEL script (`run_script`) |

What the script does:

1. Mints an internal session (`UserSessionControllerFactory`, user `admin`), the pattern in [[Calling REST from GEL]].
2. Finds the creator in `CMN_AUDITS` (latest `create_forms` entry), or falls back to `BPM_RUN_PROCESSES.INITIATED_BY`.
3. Reads the task (`name`, `phaseTaskName`, `investmentName`) and the project (`p_system_code`) through REST.
4. Creates the form: `POST /custFormsMashas`.
5. Adds signers: `POST /custFormsMashas/{id}/custSignaturess` for each assigned resource with a user, then the creator, skipping anyone already on the form.
6. Adds the link: `POST /links`, numbered after the highest existing "טופס NN".
7. Updates the task: `p_create_forms` = false, and `p_forms_exsist` = '1' if the form was created.

Facts taken from the script:

- `created_form_by` and `sign_name` are given **user IDs** (`CMN_AUDITS.CREATED_BY`, `SRM_RESOURCES.USER_ID`), not resource IDs.
- `base_url`, `rest_url` and `api_user` are GEL parameters at the top, to change per environment.

What the script does not set: the blueprint, the analyst and developer, and `last_sign`. `FRM00000001` and `FRM00000002` have an empty blueprint.
