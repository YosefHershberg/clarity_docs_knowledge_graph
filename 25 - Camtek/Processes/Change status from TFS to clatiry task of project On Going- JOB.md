---
title: "Change status from TFS to clatiry task of project On Going- JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["ChangeStatusTFSToClarityJOBpro"]
process_code: "ChangeStatusTFSToClarityJOBpro"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["*/10 * * * *"]
prd_stage: D
watches: []
writes_events: ["task.prfinish", "task.prpctcomplete", "task.prstart", "task.prstatus", "task.tfs_update"]
writes_sql: ["task.admin_tfs"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Change status from TFS to clatiry task of project On Going- JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Change status from TFS to clatiry task of project On Going- JOB

Camtek **Active** process · object **none** · scheduled job `*/10 * * * *` (≈  local, job Scheduled) · PRD [[Feature Lifecycle#Stage D — Managing the hammock: TFS processes|stage D]]

> Same WIQL and chunked work item fetch as the sibling process 'Change status from TFS to clatiry - JOB'.

## Trigger
No auto-start. Started by its scheduled job.

In words: No primary object, so no auto-start. Run by scheduled job 5216651 (Change status from TFS to clatiry task of project On Going- JOB), cron every 10 minutes, status Scheduled. Code ChangeStatusTFSToClarityJOBpro.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.prfinish` → [[Release date Feature when edit task]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[אכלוס שדה Success at first time ברמת פרויקט]]
- `task.prpctcomplete` → [[Current Phase Termination Markup change]], [[Current Phase complete]], [[Current Phase was complete]], [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[case4 current phase G0]], [[case4 part2 Ready for Delivery is yes]], [[process complete task report - mail for us]], [[save baseline auto]], [[update Task when Completed change]], [[update actual by pct complete V2]]
- `task.prstart` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]
- `task.prstatus` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[save baseline auto]]

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `task.admin_tfs`

## What it does
### gel (custom script)
Same WIQL and chunked work item fetch as the sibling process 'Change status from TFS to clatiry - JOB'. The population differs: it joins odf_ca_project and odf_ca_inv and keeps only tasks whose investment has type_in in ('3','6') (On Going Feature / On Going CMM). It maps TFS status to prstatus 0 / 1 / 2 and, when the status changes, sets admin_tfs = 0 by SQL, PUTs ppm/rest/v1/projects/{project}/tasks/{task} with p_tfs_update, then also sets finishDate when the result is Completed, startDate when moving from Not Started to Started, and status or percentComplete = 1, then sets admin_tfs = 1 by SQL.
- **Targets:** odf_ca_task.tfs_tasknum = work item id AND prexternalid = Clarity.Idstr AND prstatus is not null AND odf_ca_inv.type_in in ('3','6')
- **Writes:** `Task.admin_tfs` = 0 before the PUT, 1 after it [SQL, no event] · `Task.p_tfs_update` = current timestamp [REST] · `Task.finishDate` = current timestamp, only when result is Completed [REST] · `Task.startDate` = current timestamp, only when prstatus 0 -> 1 [REST] · `Task.status` = 0 / 1 when result is not 2 [REST] · `Task.percentComplete` = 1 when result is 2 [REST]
- **Azure DevOps:** WIQL POST for ClarityTask items changed in last 10 min; GET workitems?ids=... (chunks of 200), reads Clarity.TaskStatus and Clarity.Idstr
- **Calls:** REST PUT ppm/rest/v1/projects/{projectId}/tasks/{taskId}
- **Hard-coded:** Azure DevOps org AzCamtek, project Falcon; XOG login user admin; Investment types '3' and '6'
- **Issues (agent-reported, verify in the XML):**
  - Near-duplicate of 'Change status from TFS to clatiry - JOB' that differs only in the population SQL and the REST path; the two copies will drift.
  - Same admin_tfs toggle: a failed PUT leaves admin_tfs at 0.
  - Date fields use CURRENT_DATE_ formatted without timezone, so finishDate and startDate are server-local time while the WIQL window is UTC.
  - Both processes poll the same ClarityTask population on the same 10-minute cadence; only the type_in filter separates them, so a task outside both populations is silently ignored.
  - Bearer token is hardcoded in the script.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Change status from TFS to clatiry task of project On Going- JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
