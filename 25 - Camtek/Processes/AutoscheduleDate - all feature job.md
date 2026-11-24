---
title: "AutoscheduleDate - all feature job"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["AutoscheduleDate_all_feature"]
process_code: "AutoscheduleDate_all_feature"
mode: On Hold
primary_object: "none"
trigger: job
start_event: none
schedule: ["0 3 * * 0,1,2,3,4"]
prd_stage: B
watches: []
writes_events: ["features.cmtk_feature_status", "project.autoschedule", "task.tfs_update"]
writes_sql: ["project.flegtfs"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/AutoscheduleDate - all feature job.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# AutoscheduleDate - all feature job

Camtek **On Hold** process · object **none** · scheduled job `0 3 * * 0,1,2,3,4` (≈ 18:00 local, job Cancelled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Logs in with the admin session.

## Trigger
No auto-start. Started by its scheduled job.

In words: No primary object; runs on demand (currently On Hold).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.flegtfs`

## What it does
### gel (custom script)
Logs in with the admin session. Selects all active non-template features, including completed ones. For each feature it sets odf_ca_inv.flegtfs=0 (SQL, to mute the TFS task triggers), PUTs mode scheduleRealtime with the current timestamp to /ppm/rest/v1/private/autoschedule/{id}, then PUTs mode publish. It then selects tasks of the feature with TFS numbers, POSTs Clarity.TargetDate and Clarity.StartDate to each Azure work item, and PUTs p_tfs_update to each task on custFeaturess. After the loop it sets flegtfs=1, reads the feature status against inv_percent_complete and, where it differs, PUTs p_cmtk_feature_status on the feature.
- **Targets:** inv_investments i join odf_ca_features op on op.id=i.id where i.is_active=1 and i.odf_object_code='features' and odf_template=0 (features); then prtask t join odf_ca_task ot join odf_ca_features p join inv_investments i where t.prismilestone=0 and pristask=1 and i.id = feature and p.tfs_num not null and ot.tfs_tasknum not null and ot.tfs_tasknum != ''; then feature status check on i.inv_percent_complete and op.cmtk_feature_status
- **Writes:** `Investment.flegtfs` = 0, then 1 [SQL, no event] · `Feature / Project.autoschedule (mode scheduleRealtime, then publish)` = current timestamp [REST] · `Task.p_tfs_update` = current timestamp [REST] · `Features.p_cmtk_feature_status` = '100' when inv_percent_complete = 0 (guarded out), '3' when between 0 and 1, '4' [REST]
- **Azure DevOps:** POST workitems/{tfs_tasknum} JSON Patch: Clarity.TargetDate, Clarity.StartDate
- **Calls:** REST PUT /ppm/rest/v1/private/autoschedule/{feature id} (scheduleRealtime, then publish); Azure DevOps POST dev.azure.com/AzCamtek/Falcon/_apis/wit/workitems/{id}; REST PUT /ppm/rest/v1/custFeaturess/{feature}/tasks/{task}; REST PUT /ppm/rest/v1/custFeaturess (cmtk status)
- **Hard-coded:** login user 'admin'; Azure org AzCamtek, project Falcon, api-version 7.1-preview.3; status codes '100','3','4'; feature status '2' compare
- **Issues (agent-reported, verify in the XML):**
  - The 0 percent branch writes '100', which is not a value in the CAMTEK_FEATURE_STATUS lookup (1 Backlog to 6 Hold), and the following if guards it out (result != '100'); the 0 percent rows are selected on every run and nothing is written. The compare value '2' (Active) suggests '2' was intended.
  - Every active non-template feature is re-autoscheduled and re-published on every run, including completed ones.
  - No try/catch; an exception after flegtfs=0 leaves the feature muted, so its task triggers no longer sync to TFS.
  - Autoschedule and TFS POST responses are not checked; failures are only logged.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/AutoscheduleDate - all feature job.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
