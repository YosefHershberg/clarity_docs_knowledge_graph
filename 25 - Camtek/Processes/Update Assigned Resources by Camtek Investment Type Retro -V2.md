---
title: "Update Assigned Resources by Camtek Investment Type Retro -V2"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["upd_assig_res_retroV2"]
process_code: "upd_assig_res_retroV2"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["30 6 * * *"]
prd_stage: B
watches: []
writes_events: ["task.ass_res_feature"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update Assigned Resources by Camtek Investment Type Retro -V2.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update Assigned Resources by Camtek Investment Type Retro -V2

Camtek **Active** process · object **none** · scheduled job `30 6 * * *` (≈ 21:30 local, job Scheduled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Logs in and selects active type_in 3/6/7 projects not locked and updated in the last day.

## Trigger
No auto-start. Started by its scheduled job.

In words: Runs daily at 06:30 via _Scheduled Jobs.xml job 5364389 (status Scheduled, process_code upd_assig_res_retroV2).

Flow: START (no action) -> UpdateTask step -> UpdateSummaryTask step -> FINISH. Post-condition on START is UpdateTask; post-condition on UpdateTask is UpdateSummaryTask; UpdateSummaryTask goes to Finish.

## What it does
### UpdateTask (custom script)
Logs in and selects active type_in 3/6/7 projects not locked and updated in the last day. For each such project it selects leaf tasks (pristask 1, non-milestone) updated in the last day that also have an assigned_resources audit in the last day. For each one it sleeps 2 s and PUTs p_ass_res_feature with the task's active assigned resource ids.
- **Targets:** active type_in 3/6/7 projects not in PRLOCK updated in last 1 day; leaf tasks with CMN_AUDITS assigned_resources in last 1 day
- **Writes:** `Task.p_ass_res_feature` = JSON array of active assigned resource ids for the leaf task [REST]
- **Calls:** REST PUT ppm/rest/v1/projects/{id}/tasks/{tid}
- **Hard-coded:** admin login; window 1 day; sleep 2000 ms per task
- **Issues (agent-reported, verify in the XML):**
  - Response code is checked, but a failure is only logged with the request body.

### UpdateSummaryTask  (custom script)
Logs in and selects all active type_in 3/6/7 projects not locked, with no time window. For every summary task (pristask 0, non-milestone) of those projects it collects the distinct active resources of children that are leaf tasks with prpctcomplete < 1, and PUTs p_ass_res_feature with that list, or an empty list when there are none.
- **Targets:** all non-milestone summary tasks of active type_in 3/6/7 projects; children joined through ODF_TASK_V2.parent_task_id with pristask 1, prpctcomplete < 1, active resources
- **Writes:** `Task.p_ass_res_feature` = JSON array of resource ids from incomplete leaf children, or an empty array [REST]
- **Calls:** REST PUT ppm/rest/v1/projects/{id}/tasks/{summary tid}
- **Hard-coded:** admin login; type_in '3','6','7'; pristask 1 for children
- **Issues (agent-reported, verify in the XML):**
  - Every summary task in every active in-going project is rewritten each day, not just those that changed.
  - The Retro-V2 summary step has no time window, unlike the leaf step, so the summary write is unconditional.
  - The process has no logout.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update Assigned Resources by Camtek Investment Type Retro -V2.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
