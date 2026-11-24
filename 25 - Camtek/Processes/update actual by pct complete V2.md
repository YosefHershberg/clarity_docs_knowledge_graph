---
title: "update actual by pct complete V2"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["upd_act_by_pct_cmpltV2"]
process_code: "upd_act_by_pct_cmpltV2"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: B
watches: ["parent.type_in", "task.prismilestone", "task.pristask", "task.prpctcomplete"]
writes_events: ["assignment.actual_c", "assignment.estimatecurve", "task.prfixed", "task.prstatus"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/update actual by pct complete V2.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# update actual by pct complete V2

Camtek **Active** process · object **Task** · auto-start on **update** of Task · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> First action of the START step runs Clarity job template 5349003 (Time_Slicing, synchronous completion).

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( Task % Complete != Task % Complete [Previous Value] ) and ( Task % Complete = 1 ) ) and ( Task Is Task = 1 ) ) and ( Task Milestone = 0 ) ) and ( Project (Task Investment) Camtek Investment Type != 'Feature' ) )
```

In words: Fires when a non-milestone leaf task's % Complete changes to 100 and its project's Camtek Investment Type is not 'Feature'.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.prpctcomplete` ← [[Change complete to 100 in On Leave tasks - JOB]], [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]], [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]], [[import task from feature to project]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.prstatus` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[save baseline auto]]

## What it does
### Time Slicing (job)
First action of the START step runs Clarity job template 5349003 (Time_Slicing, synchronous completion). The export contains no script for this action.
- **Targets:** n/a
- **Calls:** Clarity job 5349003 Time_Slicing
- **Hard-coded:** job id 5349003

### gel (custom script)
Logs in through UserSessionControllerFactory init('admin') and reads the task's start, finish, and parent investment type. It PUTs isFixedDuration=true on the task. For each PRASSIGNMENT row it generates weeks from the task start week to the finish week and GETs the weekly estimateCurve (ETC) through REST. For weeks up to and including the current week with ETC > 0, it adds ETC to the assignment's current actual (read from slice table ODF_SL_5129363) and PUTs p_actual_c, then zeroes that week's estimateCurve. Future weeks with ETC > 0 get estimateCurve set to 0. After a 20 s sleep it PUTs the task with status 2, startDate = task start, and finishDate = min(task finish, today minus 9 h).
- **Targets:** prtask WHERE prid = gel_objectInstanceId, plus PRASSIGNMENT rows of that task (one weekly ETC/actual per assignment and week)
- **Writes:** `Task.isFixedDuration` = true [REST] · `Assignment.p_actual_c` = current slice actual plus the week's ETC (copied from estimateCurve) [REST] · `Assignment.estimateCurve` = 0 for each processed week (past/current and future weeks with ETC > 0) [REST] · `Task.status, startDate, finishDate` = status '2'; startDate = task start; finishDate = min(task finish, today minus 9  [REST]
- **Calls:** REST GET ppm/rest/v1/{projects|custCmnTeamInvs}/{id}/tasks/{tid}/assignments with tsvParams estimateCurve weeks; REST PUT assignments (p_actual_c); REST PUT assignments (estimateCurve 0); REST PUT tasks (status, dates); Clarity job 5349003 runs before this script
- **Hard-coded:** tsvParams base date 2024-12-29; slice table ODF_SL_5129363; status value 2; Thread.sleep 20000 ms; timezone offset 9 hours in CURRENT_TIMESTAMP; investment type label 'cmn_team_inv' maps to custCmnTeamInvs
- **Issues (agent-reported, verify in the XML):**
  - Reads use the session token but the weekly writes use the static JWT header, so two auth paths are mixed and the static token can expire.
  - The ETC value and resource are taken by array index (assignment.row_num) from the REST response; if the response order differs from PRASSIGNMENT order, ETC is moved to the wrong resource.
  - resourceID is only set when the response array is non-empty, so a stale value from an earlier iteration can be used.
  - Several REST PUT output streams are never closed, and the tsvParams base date is a fixed 2024-12-29 rather than derived.
  - Day boundary is set by CURRENT_TIMESTAMP minus 9 hours, while the milestone process uses CURRENT_DATE.
  - Start condition compares Camtek Investment Type to the label 'Feature' rather than the lookup id.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/update actual by pct complete V2.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
