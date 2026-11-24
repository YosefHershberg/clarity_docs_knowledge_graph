---
title: "priority attribute in task object - tifuli"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["priority_attribute_tifuli"]
process_code: "priority_attribute_tifuli"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["0 3 * * *"]
prd_stage: none
watches: []
writes_events: []
writes_sql: ["task.task_priority"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/priority attribute in task object - tifuli.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# priority attribute in task object - tifuli

Camtek **Active** process · object **none** · scheduled job `0 3 * * *` (≈ 18:00 local, job Scheduled)

> Logs in to XOG (admin, no logout).

## Trigger
No auto-start. Started by its scheduled job.

In words: No start condition; runs as a scheduled job daily at 03:00 (job 'Execute a Process -priority attribute in task object - tifuli', process code priority_attribute_tifuli).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `task.task_priority`

## What it does
### gel (custom script)
Logs in to XOG (admin, no logout). Runs two SQL UPDATEs on odf_ca_task: the first copies project_priority from odf_ca_project to task_priority for tasks whose parent is an active project; the second copies project_priority from odf_ca_features for tasks whose parent is an active features investment. Only rows whose values differ (COALESCE to '') are updated, and row counts are logged.
- **Targets:** prtask t JOIN odf_ca_task ot ON ot.id = t.prid JOIN inv_investments i ON i.id = t.prprojectid AND i.is_active = 1 AND i.odf_object_code IN ('project' | 'features') JOIN odf_ca_project / odf_ca_features WHERE COALESCE(priority) differs.
- **Writes:** `Task.task_priority` = copied from parent project or features project_priority [SQL, no event]
- **Calls:** XOG login (admin); no logout
- **Hard-coded:** odf_object_code 'project' and 'features'
- **Issues (agent-reported, verify in the XML):**
  - debug_flag is referenced in an if-test but not declared in this script
  - Direct SQL update: no process triggers fire and the change bypasses audit
  - The features branch logs the project update count variable in its message
  - XOG login without any XOG call or logout

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/priority attribute in task object - tifuli.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
