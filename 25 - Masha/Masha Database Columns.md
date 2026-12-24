---
title: Masha Database Columns
tags:
  - masha
  - reference
aliases:
  - Masha ODF_CA columns
canonical: true
client: masha
source: told by Yosef
verified: true
audience: dev
domain: client
---

# Masha Database Columns

Source: `information_schema.columns` result pasted by Yosef on 2026-12-23. We take it to be from the database behind `app.proceed-ppm.com`; Yosef did not name the environment. Where this differs from the **spec**, this note wins for column names.

Database: **SQL Server 2019** (version 15.0, RTM), database `niku`, schema `niku` (SSMS screenshot from Yosef, 2026-12-23). In SSMS, a login whose default schema is `dbo` must prefix tables with `niku.`, or it gets error 208 "Invalid object name".

A missing column does not prove a missing attribute: calculated and virtual attributes and multi-valued lookups have no column here. Check those in Studio.

## ODF_CA_FORMS_MASHA (the form)

| Group | Columns |
|---|---|
| Identity | `id` numeric, `code` nvarchar, `name` nvarchar |
| From the task and project | `proj_name`, `phase_name`, `system_code_masha` (nvarchar) |
| Status and creator | `status_form_masha` nvarchar, `created_form_by` numeric, `cancel_form` bit |
| Test | `move_sign_test`, `move_form_test`, `move_treat_test` (bit); `test_implem`, `move_qa_by` (numeric); `date_move_qa` datetime |
| Prod | `move_sign_prod`, `move_form_prod`, `move_treat_prod` (bit); `prod_implem`, `move_prod_by` (numeric); `date_move_prod` datetime |
| Not in the spec notes | `action_forms`, `environment_forms`, `priority_forms`, `service_forms`, `version_forms` (nvarchar) |
| System | `created_by`, `created_date`, `last_updated_by`, `last_updated_date`, `page_layout`, `PARTITION_CODE`, `odf_blueprint_id`, `odf_template`, `odf_template_id`, `odf_entity_code`, `odf_period_start`, `odf_period_end`, `odf_period_type` |

`analyst_name` and `developer_name` have no column.

## ODF_CA_SIGNATURES (signers)

| Group | Columns |
|---|---|
| Identity and parent | `id` numeric, `CODE`, `NAME` (nvarchar), `ODF_PARENT_ID`, `ODF_CNCRT_PARENT_ID` (numeric) |
| Signer | `sign_name` numeric, `signer_role` nvarchar, `last_sign` bit, `signature_date` datetime |
| Approval | `approved_test`, `approved_prod` (bit) |
| Handler | `test_implem`, `prod_implem` (numeric), `move_treatment` bit |
| Other | `status_sub_form`, `note`, `noteb_test`, `noteb_prod` (nvarchar), `note_to` bit |
| System | `created_by`, `created_date`, `last_updated_by`, `last_updated_date`, `PARTITION_CODE` |

`ODF_PARENT_ID` shows that `signatures` is a subobject. That its parent is `forms_masha` fits the "חתימות" tab on the form, but was not checked in Studio.

## ODF_CA_TASK (only the relevant columns)

| Column | Type | Note |
|---|---|---|
| `id` | numeric | Expected to join to [[PRTASK]].`PRID` |
| `create_forms` | bit | Same ID as the spec |
| `forms_exsist` | nvarchar | **Spelled this way.** The spec writes `forms_exist` |

`project_name`, `phase_task_name` and `assigned_resources` from the spec have no column. The table has many columns unrelated to this solution.

## ODF_CA_PROJECT (only the relevant columns)

| Column | Type | Note |
|---|---|---|
| `id` | numeric | Joins to [[INV_INVESTMENTS]].`ID` |
| `system_code` | nvarchar | Spec: `System_code` |

No column is clearly the project's analyst or developer.

## The three change tables

Source: query result pasted by Yosef, 2026-12-24.

| Table | Object | Own columns |
|---|---|---|
| `ODF_CA_CHANGE_DATA_BASE` | שינויים במסד הנתונים | `masha_db`, `name_table`, `changes_status`, `status_sub_chang`, `note`, `move_prod_by`, `move_qa_by` (nvarchar); `move_prod_date`, `move_qa_date` (datetime) |
| `ODF_CA_EXTRA_CHANGES` | שינויים נוספים | `note` nvarchar |
| `ODF_CA_FILES_FORMS` | קבצים | `nativ_network`, `note` (nvarchar) |

All three also have `id`, `CODE`, `NAME`, `ODF_PARENT_ID`, `ODF_CNCRT_PARENT_ID`, `move_test` bit, `move_prod` bit, `have_changed` bit, `PARTITION_CODE` and the created / last updated columns. `ODF_PARENT_ID` shows that they are subobjects.

### REST names

Source: Clarity's own network calls on `app.proceed-ppm.com`, form 5003007, 2026-12-24, view only.

| Object | Path under `/custFormsMashas/{id}/` |
|---|---|
| `signatures` | `custSignaturess` |
| `change_data_base` | `custChangeDataBases` |
| `extra_changes` | `custExtraChangess` |
| `files_forms` | `custFilesFormss` |

On the three change objects, the test flag is `p_Move_Test` (capital M and T) and the prod flag is `p_move_prod`.

The form also has a tab that is not in the spec, "העתקת תוכן טבלאות" (`custMoveTabless`), with fields `p_table_name`, `p_status_form_masha`, `p_status_sub_copy`, `p_move_qa_date`, `p_move_qa_resource`, `p_move_prod_date`, `p_move_prod_by`, `p_notes`.

## Email columns

Source: same result, 2026-12-24.

| Table | Columns (nvarchar) |
|---|---|
| `CMN_SEC_USERS` | `EMAIL_ADDRESS`, `SECONDARY_EMAIL`, `SMS_EMAIL_ADDRESS` |
| `SRM_RESOURCES` | `EMAIL`, `SMS_EMAIL` |

## Values seen in the data

Source: form and signature rows pasted by Yosef, 2026-12-24.

- The template (code `1`, `id` 5000000) is in status 1 and has five signers. `last_sign` is set on signature row 5004000.
- `FRM00000011` is in status 1 with six signers and exactly one last signer, so it suits a test of the signature round.
- `FRM00000006` and `FRM00000010` are in status 9, although the round process does not exist yet. They were created while the template itself held status 9.
- Some forms have no last signer, for example `FRM00000006`.

## CMN_AUDITS

`ID`, `OBJECT_CODE`, `OBJECT_ID`, `ATTRIBUTE_CODE`, `COLUMN_NAME`, `TABLE_NAME`, `OPERATION_CODE`, `VALUE_BEFORE`, `VALUE_AFTER`, `RAW_VALUE_BEFORE`, `RAW_VALUE_AFTER`, `TRANSACTION_ID`, `IMPERSONATED_BY`, `CREATED_BY`, `CREATED_DATE`, `LAST_UPDATED_BY`, `LAST_UPDATED_DATE`.

`create_forms` is audited: Yosef's query on `OBJECT_CODE = 'task'` and `ATTRIBUTE_CODE = 'create_forms'` returned rows (2026-12-23). `CREATED_BY` is joined to [[SRM_RESOURCES]].`USER_ID` to get the resource.

The general note [[Domain 10 - Audit Documents Processes]] lists other names (`OBJECT_INSTANCE_ID`, `OLD_VALUE`, `NEW_VALUE`, `CHANGED_BY`, `CHANGED_DATE`), marked there as unverified. They do not exist in this database.

## REST names of the form attributes

Source: Studio, object `forms_masha`, Attributes list on `app.proceed-ppm.com`, 2026-12-24, view only.

The API Attribute ID is `p_` + the attribute ID, with two exceptions: `move_form_test` is `p_Move_form_test`, and `move_sign_prod` is `p_ove_sign_prod` (typo in the system). On the three change subobjects, `move_test` is `p_Move_Test` and `move_prod` is `p_move_prod` (seen in Clarity's own REST calls).

See also: [[Masha Forms Data Model]], [[Masha Form Creation Process]].
