---
title: "Update Assigned Resources by Camtek Investment Type Retro"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["upd_assig_res_retro"]
process_code: "upd_assig_res_retro"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: B
watches: []
writes_events: ["task.ass_res_feature"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update Assigned Resources by Camtek Investment Type Retro.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update Assigned Resources by Camtek Investment Type Retro

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Logs in, then waits up to 15 three-second polls for an active type_in 3/6/7 project updated in the last day.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No start condition and no matching entry in _Scheduled Jobs.xml; runs on demand (the 1-day window suggests a daily run was intended).

## What it does
### gel (custom script)
Logs in, then waits up to 15 three-second polls for an active type_in 3/6/7 project updated in the last day. For those projects it runs pass 1 over leaf tasks updated in the last day, PUTting p_ass_res_feature with all assigned resource ids (no active filter). Pass 2 runs over summary tasks that have children with an assigned_resources or prstatus audit in the last day, PUTting p_ass_res_feature from the children's assignments where prpctcomplete < 1.
- **Targets:** active type_in 3/6/7 projects updated in last 1 day (not in PRLOCK); leaf tasks by last_updated_date; children via CMN_AUDITS for assigned_resources/prstatus
- **Writes:** `Task.p_ass_res_feature` = JSON array of assigned resource ids for leaf tasks (pass 1) and summary tasks (p [REST]
- **Calls:** REST PUT ppm/rest/v1/{projects}/{id}/tasks/{tid} with x-api-rule-engine ui
- **Hard-coded:** admin login; type_in '3','6','7'; window 1 day; wait 3000 ms, 15 polls
- **Issues (agent-reported, verify in the XML):**
  - Pass 1 has no srm_resources join, so inactive resources are included.
  - Pass 1 and pass 2 use no is_active filter, and pass 2 writes nothing when a summary has no children, so stale values can remain.
  - The wait loop's counter is never initialised.
  - Response codes are checked but errors are not logged in the success path.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update Assigned Resources by Camtek Investment Type Retro.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
