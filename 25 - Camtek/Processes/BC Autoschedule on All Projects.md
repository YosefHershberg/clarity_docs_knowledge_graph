---
title: "BC Autoschedule on All Projects"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["bc_Auto_prj_all"]
process_code: "bc_Auto_prj_all"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: B
watches: []
writes_events: ["task.prmuststart"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/BC Autoschedule on All Projects.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# BC Autoschedule on All Projects

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Logs into XOG as admin and re-logs in after 7 minutes.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No auto-start condition and no scheduled job found for it; it runs only on demand.

## What it does
### gel (custom script)
Logs into XOG as admin and re-logs in after 7 minutes. The project query is hard-coded to a single investment id (5163167), and STEP 1 is hard-coded to a single task id (5377304). For that task it PUTs mustStartOnDate = today T00:00:00 as a collection-style body {d:[{mustStartOnDate, _internalId}]} to /ppm/rest/v1/projects/{id}/tasks, then sleeps 5 seconds. It has no STEP 2.5, STEP 2.7 or autoschedule POST.
- **Targets:** inv.id = 5163167 AND active, non-template, type_in IN ('1','7'), auto_auto=1, status not REJECTED/ON_HOLD, not locked; tasks: t.prid = 5377304 AND pristask=1 AND pct=0
- **Writes:** `Task.mustStartOnDate` = today T00:00:00 for the single hard-coded task [REST]
- **Calls:** PUT /ppm/rest/v1/projects/{id}/tasks (collection body with _internalId)
- **Hard-coded:** investment id 5163167; task id 5377304; login as 'admin'; type_in ('1','7')
- **Issues (agent-reported, verify in the XML):**
  - Looks like a debugging copy: it processes one hard-coded project and one hard-coded task, so despite its name it is not an all-projects run.
  - No autoschedule POST, so a changed MSO is not rescheduled.
  - Uses CURRENT_DATE (DB server zone) for today, not the Asia/Jerusalem business date used by the other processes.
  - Task PUT is sent to the collection URL with the id inside the body instead of the per-task URL used elsewhere.
  - Creator field shows a different author (Sravani Daggupati) from the other processes (PPM Proceed); purpose not stated in the process.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/BC Autoschedule on All Projects.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
