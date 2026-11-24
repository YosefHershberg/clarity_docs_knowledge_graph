---
title: "AutoscheduleDate - feature job"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["AutoscheduleDate_feature_job"]
process_code: "AutoscheduleDate_feature_job"
mode: On Hold
primary_object: "none"
trigger: job
start_event: none
schedule: ["*/10 * * * *"]
prd_stage: B
watches: []
writes_events: ["features.cmtk_feature_status", "project.autoschedule", "task.tfs_update"]
writes_sql: ["project.flegtfs"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/AutoscheduleDate - feature job.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# AutoscheduleDate - feature job

Camtek **On Hold** process · object **none** · scheduled job `*/10 * * * *` (≈  local, job Paused) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Same pipeline as the all-feature job (flegtfs mute, autoschedule scheduleRealtime and publish, Azure date patch, p_tfs_update per task, flegtfs=1, feature cmtk status sync), but the feature selection excludes completed features (inv_percent_complete < 1).

## Trigger
No auto-start. Started by its scheduled job.

In words: No primary object; runs on demand (currently On Hold).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.flegtfs`

## What it does
### gel (custom script)
Same pipeline as the all-feature job (flegtfs mute, autoschedule scheduleRealtime and publish, Azure date patch, p_tfs_update per task, flegtfs=1, feature cmtk status sync), but the feature selection excludes completed features (inv_percent_complete < 1).
- **Targets:** inv_investments i join odf_ca_features op on op.id=i.id where i.is_active=1 and i.odf_object_code='features' and i.odf_template=0 and i.inv_percent_complete < 1; then the same task and status queries as the all-feature job
- **Writes:** `Investment.flegtfs` = 0, then 1 [SQL, no event] · `Feature / Project.autoschedule (scheduleRealtime, then publish)` = current timestamp [REST] · `Task.p_tfs_update` = current timestamp [REST] · `Features.p_cmtk_feature_status` = '100' (guarded out) for 0 percent, '3' for between, '4' for 1 [REST]
- **Azure DevOps:** POST workitems/{tfs_tasknum} JSON Patch: Clarity.TargetDate, Clarity.StartDate
- **Calls:** REST PUT /ppm/rest/v1/private/autoschedule/{feature id}; Azure DevOps POST dev.azure.com/AzCamtek/Falcon/_apis/wit/workitems/{id}; REST PUT /ppm/rest/v1/custFeaturess/{feature}/tasks/{task}; REST PUT /ppm/rest/v1/custFeaturess (cmtk status)
- **Hard-coded:** login user 'admin'; Azure org AzCamtek, project Falcon, api-version 7.1-preview.3; status codes '100','3','4'; feature status '2' compare; inv_percent_complete < 1 filter
- **Issues (agent-reported, verify in the XML):**
  - Same 0 percent defect as the all-feature job: '100' is not a valid CAMTEK_FEATURE_STATUS id and is guarded out, so 0 percent rows are selected and never written.
  - No try/catch; a failure after flegtfs=0 leaves the feature muted.
  - Responses not checked.
  - Feature selection still re-processes every incomplete feature on every run.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/AutoscheduleDate - feature job.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
