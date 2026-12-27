---
title: "Autoschedule on All Projects"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Auto_prj_all"]
process_code: "Auto_prj_all"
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
gel_file: "25 - Camtek/GEL Scripts/Autoschedule on All Projects.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Autoschedule on All Projects

Camtek **Active** process · object **none** · scheduled job `0 5,12 * * *` (≈ 20:00, 03:00 local, job Scheduled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Logs into XOG as admin for the autoschedule POST, and uses a REST API key (jwt_token, x-api-ppm-client p123) for the task PUTs.

## Trigger
No auto-start. Started by its scheduled job.

In words: No auto-start condition. Runs from the scheduled job 'Execute a Process - Autoschedule on All Projects' (job 5217655, cron '0 5,12 * * *', 05:00 and 12:00 daily). This is the older version still scheduled; the '- new' version is paused.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.prfinish` → [[Release date Feature when edit task]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### gel (custom script)
Logs into XOG as admin for the autoschedule POST, and uses a REST API key (jwt_token, x-api-ppm-client p123) for the task PUTs. Selects active non-template projects (type_in IN ('1','7')) with auto_auto=1, camtek_proj_stat not REJECTED/ON_HOLD, pct<1 (or 100% with an unfinished task), not locked. Per project: STEP 1 PUTs mustStartOnDate = today T08:00:00 on pristask=1 0% tasks with no predecessor or a finished predecessor, or a past SNET (in which case startNoEarlierDate is also cleared in the same PUT). STEP 2.5 clears mustStartOnDate on tasks with MSO and a predecessor finishing after today, or no-SNET started tasks with predecessors. STEP 2.7 PUTs finishDate = today T17:00:00 on non-milestone tasks under 100% whose finish is before today. STEP 3 POSTs SubmitAutoscheduleJobFast with start = SCHEDULE_START and then sleeps 5 seconds.
- **Targets:** inv.is_active=1 AND inv.odf_template=0 AND (pct<1 OR (pct=1 AND a task <1%)) AND ocp.type_in IN ('1','7') AND p.auto_auto=1 AND p.camtek_proj_stat NOT IN ('REJECTED','ON_HOLD') AND id NOT IN PRLOCK; tasks per project by STEP 1, 2.5, 2.7 predicates
- **Writes:** `Task.mustStartOnDate` = today T08:00:00, or empty [REST] · `Task.startNoEarlierDate (SNET)` = empty string when SNET is in the past (same PUT as MSO set) [REST] · `Task.finishDate` = today T17:00:00 for overdue unfinished tasks [REST] · `Project.schedule (autoschedule run)` = SubmitAutoscheduleJobFast start = SCHEDULE_START [REST]
- **Calls:** PUT /ppm/rest/v1/projects/{id}/tasks/{taskId} with REST API key; POST /niku/odata/SubmitAutoscheduleJobFast (admin session); Thread.sleep(5000) per project
- **Hard-coded:** api_client 'p123'; type_in list ('1','7'); business time zone Asia/Jerusalem; MSO time 08:00:00 and finish time 17:00:00; project status exclusions REJECTED / ON_HOLD; login as 'admin'
- **Issues (agent-reported, verify in the XML):**
  - Finish dates of every overdue unfinished task are overwritten to today 17:00 on each run, erasing the original planned finish.
  - Projects with NULL camtek_proj_stat are silently excluded by NOT IN.
  - Bearer token is a default value of a process parameter in source (redacted in export).
  - Two different MSO times are in use across processes (08:00 here, 00:00 in All in Going).
  - Process creator attribute contains a pasted UI fragment ('Page of 12 Displaying 1 - 20 of 235 ...'); cosmetic.
  - Mixed auth: REST key for tasks, admin session for the autoschedule POST; session refresh logic exists only for the admin session.

### update duration and fixed duration by assigned (custom script)
Logs into XOG as admin. Selects tasks that have a resource assigned whose UNIQUE_NAME starts with 'TM' (team resources), in active projects of type 1 or 7 with auto_auto=1, pct<1 and prIsFixed=0. For each row it GETs the task REST resource to read etc, then PUTs isFixedDuration=true and duration=etc (the value read from the REST response). Rows with a null ETC are meant to be skipped.
- **Targets:** r.UNIQUE_NAME LIKE 'TM%' AND inv.is_active=1 AND inv.odf_template=0 AND t.PRISTASK=1 AND t.PRISMILESTONE=0 AND ocp.type_in IN ('1','7') AND p.auto_auto=1 AND inv.inv_percent_complete<1 AND t.prIsFixed=0
- **Writes:** `Task.isFixedDuration` = true [REST] · `Task.duration` = etc value from REST GET [REST]
- **Calls:** GET /ppm/rest/v1/projects/{id}/tasks/{taskId}; PUT /ppm/rest/v1/projects/{id}/tasks/{taskId}
- **Hard-coded:** resource UNIQUE_NAME prefix 'TM'; type_in ('1','7'); login as 'admin'
- **Issues (agent-reported, verify in the XML):**
  - prjGson1.get('etc').getAsDouble() throws if etc is null, which happens before the null check, so the 'skip null ETC' branch can never run.
  - The ETC used for the null check (odf_task_v2.prestsum) differs from the etc written (REST etc), so the two sources can disagree.
  - Comment says team resources are identified by prresourcetype=1 in SRM_RESOURCES, but the code uses UNIQUE_NAME LIKE 'TM%' (unescaped LIKE, name-based).
  - Every candidate task is GET and PUT on every run because there is no changed-only filter.

## Prod authentication
Source: **prod** scripts pasted by Yosef 2026-12-27 (main script last changed 2026-11-12). Only authentication and date handling were read here; the rest was not compared with dev.
- **Main script, task PUTs** (Must Start On, SNET, finish date): Clarity REST API key from `ODF_CA_API_TOKEN`, where `active = 1` and `api_id = 'clarity_p'`. Sends `Authorization: 'Bearer ' || p_key` and `x-api-ppm-client` = column `client`. Dev has the key hard-coded.
- **Main script, autoschedule POST** (`/niku/odata/SubmitAutoscheduleJobFast`): internal `admin` session, renewed after 7 minutes.
- **Second script** (tasks with Team resources): internal `admin` session for all Clarity calls.
- **Dates:** "today" is taken in `Asia/Jerusalem`. According to the script's comment, the DB server runs in Australia/Melbourne, so `CURRENT_DATE` is already tomorrow after 15:00 Israel time.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Autoschedule on All Projects.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
