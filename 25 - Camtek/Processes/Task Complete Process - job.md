---
title: "Task Complete Process - job"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Task_Complete_Process_job"]
process_code: "Task_Complete_Process_job"
mode: On Hold
primary_object: "none"
trigger: job
start_event: none
schedule: ["49 3 * * *"]
prd_stage: none
watches: []
writes_events: ["task.etc", "task.etc_save", "task.prstatus"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Task Complete Process - job.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Task Complete Process - job

Camtek **On Hold** process · object **none** · scheduled job `49 3 * * *` (≈ 18:49 local, job Scheduled)

> For every task that is complete (% Complete = 1), not already status 2, a non-milestone top-level task (pristask=1), in an active project, team investment or feature, it PUTs etc=0 and p_etc_save = the ETC sum from ODF_TASK_V2 to the owning investment's tasks collection.

## Trigger
No auto-start. Started by its scheduled job.

In words: Daily at 03:49 via scheduled job. The process itself is On Hold while the job is still Scheduled.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.prstatus` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[save baseline auto]]

## What it does
### gek (gel) (custom script)
For every task that is complete (% Complete = 1), not already status 2, a non-milestone top-level task (pristask=1), in an active project, team investment or feature, it PUTs etc=0 and p_etc_save = the ETC sum from ODF_TASK_V2 to the owning investment's tasks collection. It then PUTs status 2 (Completed) on the same task. Responses are logged, not checked.
- **Targets:** odf_ca_inv JOIN INV_INVESTMENTS JOIN prtask LEFT JOIN ODF_TASK_V2 WHERE odf_object_code IN (project, cmn_team_inv, features) AND is_active=1 AND prpctcomplete=1 AND Prstatus<>2 AND pristask=1 AND prIsMilestone<>1
- **Writes:** `Task.etc` = 0 [REST] · `Task.p_etc_save` = ETC sum (prestsum, 0E-20 mapped to 0) [REST] · `Task.status` = 2 (Completed) [REST]
- **Calls:** PUT /ppm/rest/v1/{projects|custCmnTeamInvs|custFeaturess}/{id}/tasks (two PUTs per task)
- **Hard-coded:** status code 2; p_etc_save custom attribute
- **Issues (agent-reported, verify in the XML):**
  - Process is On Hold but its job is still Scheduled in _Scheduled Jobs.xml; verify the job runs or disable it
  - Two PUTs per task to the same endpoint fire two sets of Task update events
  - The status write does not change % Complete, so save baseline auto (which needs a % Complete change) does not fire from this job
  - Responses are logged only; no retry

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Task Complete Process - job.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
