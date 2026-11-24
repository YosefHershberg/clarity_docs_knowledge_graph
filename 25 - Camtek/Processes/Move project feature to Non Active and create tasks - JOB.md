---
title: "Move project feature to Non Active and create tasks - JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Move_project_feature_to_Non_JO"]
process_code: "Move_project_feature_to_Non_JO"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["0 12 * * *"]
prd_stage: F
watches: []
writes_events: ["project.move_yn", "task.on", "task.prpctcomplete", "task.prstart"]
writes_sql: []
creates_tasks: true
gel_file: "25 - Camtek/GEL Scripts/Move project feature to Non Active and create tasks - JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Move project feature to Non Active and create tasks - JOB

Camtek **Active** process · object **none** · scheduled job `0 12 * * *` (≈ 03:00 local, job Scheduled) · PRD [[Feature Lifecycle#Stage F — Closing a feature|stage F]]

> Finds feature projects (type_in 2) with move_yn = 1 and cmtk_feature_status in 4, 5, 6 or 7, that are linked through task feat_int to On Going projects (type_in 3 or 6).

## Trigger
No auto-start. Started by its scheduled job.

In words: No start condition. Runs daily at 12:00 from the scheduled job 'Execute a Process - Move project feature to Non Active and create tasks - JOB' (cron 0 12 * * *, status Scheduled).

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.move_yn` → [[Move Gant to On Going]], [[Update feature properties for task in On Going]]
- `task.prpctcomplete` → [[Current Phase Termination Markup change]], [[Current Phase complete]], [[Current Phase was complete]], [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[case4 current phase G0]], [[case4 part2 Ready for Delivery is yes]], [[process complete task report - mail for us]], [[save baseline auto]], [[update Task when Completed change]], [[update actual by pct complete V2]]
- `task.prstart` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]
- `task create` → [[change name by on leave in task]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### gel (custom script)
Finds feature projects (type_in 2) with move_yn = 1 and cmtk_feature_status in 4, 5, 6 or 7, that are linked through task feat_int to On Going projects (type_in 3 or 6). For each such On Going project it calls REST PUT private/copyTasksTo/{feature} to copy the On Going WBS level-1 summary row into the feature project. If the feature status is 4 (Completed) it sets the Validation Phase End milestone (phase_milestone 2) to percentComplete 1. It then PUTs start, finish, duration and percentComplete onto the matching feature tasks (matched by prexternalid to pristask=1 On Going tasks), sleeps 4 s, DELETEs the On Going tasks linked to the feature, sleeps 3 s, DELETEs the On Going summary task, and finally PUTs p_move_yn = false on the feature project.
- **Targets:** odf_ca_inv.type_in = '2' AND move_yn = 1 AND cmtk_feature_status IN ('5','4','6','7') joined to On Going projects type_in IN ('3','6') via odf_ca_task.feat_int, WBS level 1 summary rows (pristask = 0).
- **Writes:** `Task.On Going summary row copied into feature project` = copied [copyTasksTo] · `Task.percentComplete (Validation Phase End milestone)` = 1 when feature status = 4 [REST] · `Task.startDate, finishDate, duration, percentComplete (feature tasks)` = copied from linked On Going tasks [REST] · `Task.On Going tasks and summary task` = deleted [REST] · `Project.move_yn` = false (on feature project) [REST]
- **Calls:** REST PUT private/copyTasksTo/{feature id}; REST PUT projects/{feature}/tasks/{milestone} percentComplete 1; REST PUT projects/{feature}/tasks/{id} dates and percentComplete; REST DELETE projects/{on going}/tasks/{id} (x2 loops); REST PUT projects/{feature} p_move_yn false
- **Hard-coded:** feature status values 4,5,6,7 (7 is not in the CAMTEK_FEATURE_STATUS lookup, which is 1-6); phase_milestone = '2'; type_in values '2','3','6'; sleep 4000 ms and 3000 ms
- **Issues (agent-reported, verify in the XML):**
  - Likely runtime failure: the if-guard tests projectFrom.getRowCount(), but the query result variable is projectData; projectFrom is undefined, so the loop may never execute.
  - SummeryTasksDelete.rows[0].prid is read without a row-count check; no row means a null id in the DELETE URL.
  - Guard 'prjGsonPutT != null or prjGsonPutT != ''' is always true (or instead of and); it does not check the response.
  - Stray text node ',' inside the script body around line 131 (harmless but indicates a broken edit).
  - Sequencing relies on fixed sleeps (4 s, 3 s) rather than checking task state.
  - Writes to the On Going project and copyTasksTo fire task and project triggers; the flow depends on trigger timing.
  - Session id is written to the process log at INFO level (debug_flag defaults to 1).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Move project feature to Non Active and create tasks - JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
