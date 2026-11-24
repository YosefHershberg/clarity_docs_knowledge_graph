---
title: "Autoschedule on Project"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Auto_prj"]
process_code: "Auto_prj"
mode: Active
primary_object: "Project"
trigger: on-demand
start_event: none
schedule: []
prd_stage: B
watches: []
writes_events: ["project.last_auto_run", "project.schedule", "task.prduration", "task.prfinish", "task.prfixed", "task.prmuststart", "task.prstartnoearlier"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Autoschedule on Project.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Autoschedule on Project

Camtek **Active** process · object **Project** · on demand / manual · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Single-project version of the All Projects logic for the instance in gel_objectInstanceId, restricted to type_in='1' (project only, not type 7) with camtek_proj_stat not REJECTED/ON_HOLD and not locked.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Primary object Project, start option ON_DEMAND (raw text 'On-demand Auto-start'), with no start condition. It runs for the project instance it is started on (gel_objectInstanceId), not from a broadcast condition. No scheduled job for it was found.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.prfinish` → [[Release date Feature when edit task]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### gel (custom script)
Single-project version of the All Projects logic for the instance in gel_objectInstanceId, restricted to type_in='1' (project only, not type 7) with camtek_proj_stat not REJECTED/ON_HOLD and not locked. Logs into XOG as admin for the autoschedule POST and uses the REST key for the task PUTs. STEP 1 PUTs mustStartOnDate = today T08:00:00 (and clears a past SNET in the same PUT). STEP 2.5 clears MSO on tasks with a predecessor finishing after today or a future SNET. STEP 2.7 PUTs finishDate = today 17:00 on overdue non-milestone tasks under 100%. STEP 3 POSTs SubmitAutoscheduleJobFast with start = SCHEDULE_START.
- **Targets:** inv.id = gel_objectInstanceId AND inv.is_active=1 AND inv.odf_template=0 AND (pct<1 OR (pct=1 AND a task <1%)) AND ocp.type_in='1' AND op.camtek_proj_stat NOT IN ('REJECTED','ON_HOLD') AND id NOT IN PRLOCK
- **Writes:** `Task.mustStartOnDate` = today T08:00:00 or empty [REST] · `Task.startNoEarlierDate (SNET)` = empty when past [REST] · `Task.finishDate` = today T17:00:00 for overdue tasks [REST] · `Project.schedule (autoschedule run)` = SubmitAutoscheduleJobFast start = SCHEDULE_START [REST]
- **Calls:** PUT /ppm/rest/v1/projects/{id}/tasks/{taskId} (REST key); POST /niku/odata/SubmitAutoscheduleJobFast (admin session)
- **Hard-coded:** api_client 'p123'; type_in='1' only; MSO 08:00:00, finish 17:00:00 local times; login as 'admin'
- **Issues (agent-reported, verify in the XML):**
  - type_in='1' only, so On Going/feature-type projects handled by the All Projects version (type 7) are excluded here; confirm this is intended.
  - Its SQL uses gel_objectInstanceId inside a subquery (PRTASK tt) and in a predicate, so the same project id is referenced twice; it works but is fragile.
  - Bearer token is a default parameter in source (redacted in export).
  - Its STEP 2.5 query is the same as All Projects (including the future-SNET clause), so the two versions can be compared directly; the difference is the type_in filter and the per-project scope.

### update duration and fixed duration by assigned (custom script)
Team-resource duration update limited to the current project (t.prprojectid = gel_objectInstanceId). Selects team-assigned tasks with prIsFixed=0 and pct<1, GETs each task's etc, then PUTs isFixedDuration=true and duration=etc. Includes a 5 second sleep at start.
- **Targets:** r.UNIQUE_NAME LIKE 'TM%' AND t.prprojectid = gel_objectInstanceId AND t.PRISTASK=1 AND t.PRISMILESTONE=0 AND inv.is_active=1 AND inv.odf_template=0 AND inv.inv_percent_complete<1 AND t.prIsFixed=0 AND t.prPctComplete<1
- **Writes:** `Task.isFixedDuration` = true [REST] · `Task.duration` = etc from REST GET [REST]
- **Calls:** GET /ppm/rest/v1/projects/{id}/tasks/{taskId}; PUT /ppm/rest/v1/projects/{id}/tasks/{taskId} with x-api-rule-engine: ui
- **Hard-coded:** resource UNIQUE_NAME prefix 'TM'; x-api-rule-engine header 'ui'
- **Issues (agent-reported, verify in the XML):**
  - Same null-ETC NPE as the All Projects variant (getAsDouble before the null check). Here the null check tests a Double, so it is a no-op.
  - Same mismatch between the prestsum check value and the REST etc that is written.
  - Same UNIQUE_NAME LIKE 'TM%' issue and comment mismatch.

### Update last Autoschedule Run (custom script)
Logs into XOG as admin and sends a REST PUT with p_last_auto_run set to the current DB time minus 7 hours (format YYYY-MM-DD"T"HH24:MI:SS) to the project identified by gel_objectInstanceId, using _internalId. This records the last autoschedule run date on the project.
- **Targets:** not applicable (no SQL filter; a single time value is computed)
- **Writes:** `Project.p_last_auto_run (last_auto_run, Last Autoschedule Run Date)` = now() - 7 hours as YYYY-MM-DDTHH24:MI:SS [REST]
- **Calls:** PUT /ppm/rest/v1/projects/{gel_objectInstanceId} with body {d:[{p_last_auto_run, _internalId}]}
- **Hard-coded:** fixed 7 hour offset for time zone; x-api-rule-engine 'ui'; login as 'admin'
- **Issues (agent-reported, verify in the XML):**
  - Fixed 7 hour offset (now() - INTERVAL '7 hours') does not follow Asia/Jerusalem DST, so the stored time is off by an hour for part of the year. The other actions use the business zone.
  - The log line references ${TodayDate.code} which is not a field of that query, so the logged project code is always empty.
  - A REST PUT on the project raises a project update event, so any auto-start process listening on Project updates is triggered by the last-run stamp.
  - Action name 'Update last Autoschedule Run' is also written with a pasted text fragment in its page text ('ular Description'); cosmetic.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Autoschedule on Project.gel.xml` — 3 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
