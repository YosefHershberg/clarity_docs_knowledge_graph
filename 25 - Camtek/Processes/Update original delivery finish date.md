---
title: "Update original delivery finish date"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["UpdateOriginalDeliveryFinis"]
process_code: "UpdateOriginalDeliveryFinis"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: E
watches: ["task.origin_fin", "task.proj_term1"]
writes_events: ["project.original_da"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update original delivery finish date.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update original delivery finish date

Camtek **Active** process · object **Task** · auto-start on **update** of Task · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Logs in and reads the task's parent project.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( Task Original Finish != Task Original Finish [Previous Value] ) and ( Task Ready For Delivery != 'No' ) ) and ( Task Ready For Delivery != null ) ) or ( ( ( Task Ready For Delivery != Task Ready For Delivery [Previous Value] ) and ( Task Ready For Delivery [Previous Value] != 'No' ) ) and ( Task Ready For Delivery [Previous Value] != null ) ) )
```

In words: Fires when a task's Original Finish changes while Ready For Delivery is set (not 'No' or null), or when Ready For Delivery changes away from a set value.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.origin_fin` ← [[creat baseline and duration - tifuli]]
- `task.proj_term1` ← [[Create task in feature -Job]], [[Feature Backlog]]

## What it does
### gel (custom script)
Logs in and reads the task's parent project. If the task's proj_term1 is 4039 (Ready For Delivery), the result is the task's origin_fin formatted as a timestamp; otherwise it is an empty string. It PUTs p_Original_Da on the project with that result. The XOG session is logged out at the end.
- **Targets:** prtask WHERE prid = gel_objectInstanceId joined to its project (odf_object_code 'project' only)
- **Writes:** `Project.original_da (p_Original_Da)` = task origin_fin as a timestamp when the task is Ready For Delivery, otherwise an [REST]
- **Calls:** REST PUT ppm/rest/v1/projects (bulk d array); XOG Logout via soap:invoke
- **Hard-coded:** task marker proj_term1 = 4039; object code 'project'
- **Issues (agent-reported, verify in the XML):**
  - When the flag is cleared, the project's original delivery date is set to an empty string, and the start condition permits that path.
  - The project date is set from one task only; a project with several marker tasks is set by whichever task fires the process.
  - The initial SQL is outside the core:catch.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update original delivery finish date.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
