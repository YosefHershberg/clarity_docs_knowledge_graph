---
title: "Autoschedule on All Projects - new"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Auto_prj_all_new"]
process_code: "Auto_prj_all_new"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["0 5,12 * * *"]
prd_stage: B
watches: []
writes_events: ["project.schedule", "task.prduration", "task.prfinish", "task.prfixed", "task.prmuststart", "task.prstartnoearlier"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Autoschedule on All Projects - new.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Autoschedule on All Projects - new

Camtek **Active** process · object **none** · scheduled job `0 5,12 * * *` (≈ 20:00, 03:00 local, job Paused) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Replacement for 'Autoschedule on All Projects' (v5.3, 15/11/2026).

> [!info] Prod runs a later version, [[Autoschedule on All Projects - new 11-26 v2]]. Its slowdown of December 2026 is described there.

## Trigger
No auto-start. Started by its scheduled job.

In words: No auto-start condition. Scheduled job 'Execute a Process - Autoschedule on All Projects - new' (job 5477859, cron '0 5,12 * * *') exists but is Paused, so it does not run until resumed.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.prfinish` → [[Release date Feature when edit task]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### gel (custom script)
Replacement for 'Autoschedule on All Projects' (v5.3, 15/11/2026). Parameters control behaviour, and dry_run defaults to 1 (simulation, no Clarity change). Computes one candidate list with a single SQL: SET (MSO = today T08:00, with SNET cleared when it is in the past) and CLEAR (remove MSO, or SNET) per rules A to F, using business date Asia/Jerusalem. PASS 1 PUTs each candidate via REST with the JWT key. PASS 1b PUTs finishDate = today 17:00 for overdue unfinished non-milestone tasks (rule H). PASS 2 POSTs SubmitAutoscheduleJobFast per handled project with the admin session. Writes a SUMMARY log with counts and per-task ERROR lines.
- **Targets:** active projects as in the old process (type_in IN ('1','7'), auto_auto=1, status not REJECTED/ON_HOLD, not locked, pct<1 or 100% with open task). Candidates: pct=0 pristask tasks with predecessor counts from PRDEPENDENCY, SNET via ODF_TASK_V2, MSO via ODF_TASK_V2; CLEAR rules C, F, D; SET rules A, B, E; finish rule H on pct<1 non-milestone tasks with prfinish < today.
- **Writes:** `Task.mustStartOnDate` = today T08:00:00 (SET) or empty (CLEAR) [REST] · `Task.startNoEarlierDate (SNET)` = empty string when a past SNET is removed (with SET or CLEAR) [REST] · `Task.finishDate` = today T17:00:00 for overdue unfinished non-milestone tasks [REST] · `Project.schedule (autoschedule run)` = SubmitAutoscheduleJobFast start = schedule start of the project [REST]
- **Calls:** PUT /ppm/rest/v1/projects/{projectId}/tasks/{taskId} (JWT key, PASS 1 and 1b); POST /niku/odata/SubmitAutoscheduleJobFast (admin session, PASS 2); Thread.sleep(sleep_between_jobs_ms) per project, default 0
- **Hard-coded:** api_client 'p123'; business_tz Asia/Jerusalem (DB runs in Australia/Melbourne); mso_time 08:00:00, finish_time 17:00:00; project_types ('1','7'); exclude lists default 0; login as 'admin'
- **Issues (agent-reported, verify in the XML):**
  - dry_run defaults to 1, so the process as stored changes nothing in Clarity unless the scheduled job overrides dry_run. Confirm the job parameters before resuming job 5477859.
  - Bearer token is a default parameter value in source (redacted in export); it should come from a secret store.
  - Parameters such as project_types and the exclude lists are concatenated into SQL text without validation.
  - Rule H overwrites original planned finish dates of overdue tasks to today 17:00 every run.
  - Log text says 'Israel time' but the summary line uses the business zone set by business_tz; a change of business_tz changes the log wording.
  - Team durations action is unchanged from the old version, with the same null-ETC NPE and UNIQUE_NAME LIKE 'TM%' issues.

### update duration and fixed duration by assigned (custom script)
Same code as the old version. Selects tasks with a team resource (UNIQUE_NAME LIKE 'TM%') in active projects of type 1 or 7 with auto_auto=1, pct<1 and prIsFixed=0, then GETs each task's etc and PUTs isFixedDuration=true and duration=etc.
- **Targets:** r.UNIQUE_NAME LIKE 'TM%' AND inv.is_active=1 AND inv.odf_template=0 AND t.PRISTASK=1 AND t.PRISMILESTONE=0 AND ocp.type_in IN ('1','7') AND p.auto_auto=1 AND inv.inv_percent_complete<1 AND t.prIsFixed=0
- **Writes:** `Task.isFixedDuration` = true [REST] · `Task.duration` = etc value from REST GET [REST]
- **Calls:** GET /ppm/rest/v1/projects/{id}/tasks/{taskId}; PUT /ppm/rest/v1/projects/{id}/tasks/{taskId}; Thread.sleep(5000) at start
- **Hard-coded:** resource UNIQUE_NAME prefix 'TM'; type_in ('1','7'); commented-out test filter inv.id = 5297304
- **Issues (agent-reported, verify in the XML):**
  - Same NPE: getAsDouble on a null etc runs before the null check.
  - Same mismatch between odf_task_v2.prestsum (check) and REST etc (written).
  - Same unescaped LIKE and comment that contradicts the code (prresourcetype=1 vs UNIQUE_NAME).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Autoschedule on All Projects - new.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
