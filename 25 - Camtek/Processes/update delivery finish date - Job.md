---
title: "update delivery finish date - Job"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["updateDeliveryFinishDateJOB"]
process_code: "updateDeliveryFinishDateJOB"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["20 22,17 * * *"]
prd_stage: E
watches: []
writes_events: ["project.delivery_finish_date", "project.release_date_string"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/update delivery finish date - Job.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# update delivery finish date - Job

Camtek **Active** process · object **none** · scheduled job `20 22,17 * * *` (≈ 13:20, 08:20 local, job Scheduled) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Selects active projects that are either type_in 1 or 7 in status initiated, APPROVED or Termination, or type_in 2 with feature status 1 or 4.

## Trigger
No auto-start. Started by its scheduled job.

In words: Scheduled at 17:20 and 22:20 daily via _Scheduled Jobs.xml job 5357925 (status Scheduled, process_code updateDeliveryFinishDateJOB).

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.delivery_finish_date` → [[Mail to manager project Delivery Finish date]]
- `project.release_date_string` → [[TFS update project type feature and change name &status task v1]]

## What it does
### Project and Feature (custom script)
Selects active projects that are either type_in 1 or 7 in status initiated, APPROVED or Termination, or type_in 2 with feature status 1 or 4. It joins their tasks marked proj_term1 = 4039 (Ready For Delivery) and HAVING keeps projects where exactly one marker task exists and the project's delivery_finish_date is null or differs from that task's finish date, or where the marker count is not one and the project date is not null. It PUTs p_delivery_finish_date on the project with the marker task's finish date, or an empty string when none applies. The XOG session is logged out at the end.
- **Targets:** active projects (type_in 1/7 with camtek_proj_stat in initiated/APPROVED/Termination, or type_in 2 with cmtk_feature_status in 1/4) joined to tasks with proj_term1 = 4039, HAVING on marker count and date difference
- **Writes:** `Project.delivery_finish_date (p_delivery_finish_date)` = finish date of the single marker task, or empty string [REST]
- **Calls:** REST PUT ppm/rest/v1/projects; XOG Logout via soap:invoke
- **Hard-coded:** task marker proj_term1 = 4039; type_in 1, 7, 2; camtek_proj_stat initiated/APPROVED/Termination; cmtk_feature_status '1','4'
- **Issues (agent-reported, verify in the XML):**
  - A null result is sent as an empty string, not JSON null.
  - The SQL runs outside the core:catch, so a query error aborts the action.

### On going (custom script)
Selects features (feat_int) of on-going projects with type_in 3 or 6, grouped per feature. If exactly one linked task is proj_term2 = 1 (Ready For Delivery Feature), the delivery date is its finish date and the release string is its month and year, rolling to the next month when the day is 20 or later. Rows already matching are excluded by HAVING. It PUTs p_delivery_finish_date and p_Release_date_string on the feature project, or empty values when the rule does not apply.
- **Targets:** tasks of on-going projects (type_in 3/6) grouped by feat_int with SUM/MAX over proj_term2 = 1, excluding rows where the feature's delivery and release already match
- **Writes:** `Project (feature).delivery_finish_date (p_delivery_finish_date)` = finish date of the single proj_term2 task, or empty string [REST] · `Project (feature).Release_date_string (p_Release_date_string)` = 'Month YYYY' of the finish date, rolled forward when day >= 20 [REST]
- **Calls:** REST PUT ppm/rest/v1/projects; XOG Logout via soap:invoke
- **Hard-coded:** proj_term2 = 1; day-of-month cutoff 20; type_in 3, 6; date format 'Month YYYY'
- **Issues (agent-reported, verify in the XML):**
  - TO_CHAR with 'Month' is blank-padded in PostgreSQL (for example 'May      2026'), so the release string may carry trailing spaces.
  - The feature delivery date is set from proj_term2 here, while the tifuli process sets features from proj_term1 = 4039, so the two processes can overwrite the same attribute on the same features.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/update delivery finish date - Job.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
