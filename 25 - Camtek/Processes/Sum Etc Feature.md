---
title: "Sum Etc Feature"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["SumEtcFeature"]
process_code: "SumEtcFeature"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["10 15 * * *"]
prd_stage: B
watches: []
writes_events: []
writes_sql: ["project.remaining_effort"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Sum Etc Feature.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Sum Etc Feature

Camtek **Active** process · object **none** · scheduled job `10 15 * * *` (≈ 06:10 local, job Scheduled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Runs two direct SQL UPDATEs of odf_ca_project.remaining_effort.

## Trigger
No auto-start. Started by its scheduled job.

In words: No start condition. Runs daily at 15:10 from the scheduled job 'Execute a Process - Sum Etc Feature' (cron 10 15 * * *, status Scheduled).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.remaining_effort`

## What it does
### gel (custom script)
Runs two direct SQL UPDATEs of odf_ca_project.remaining_effort. The first sums ODF_TASK_V2.prestsum (zero treated as null) over WBS summary tasks of On Going projects (type_in 3 or 6) grouped by feat_int and writes the total to the feature project. The second does the same for projects of type_in 1 grouped by their own project id and writes the total to that project.
- **Targets:** odf_ca_inv.type_in IN ('3','6') with feat_int NOT NULL AND pristask = 1 (first update); type_in IN ('1') AND pristask = 1 (second update)
- **Writes:** `Project.remaining_effort` = SUM of prestsum for the feature or project [SQL, no event]
- **Calls:** sql:update odf_ca_project (x2)
- **Hard-coded:** type_in '1','3','6'; pristask = 1
- **Issues (agent-reported, verify in the XML):**
  - Direct SQL: no events and no process triggers, so processes keyed on remaining_effort never fire from this job.
  - PostgreSQL-only syntax (UPDATE ... FROM, 0E-20::numeric casts).
  - remaining_effort and the ODF_TASK_V2 view are not listed in the Camtek Data Model note; verify the names.
  - The same SumEtc variable name is reused for both updates; the logging shows only the last result.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Sum Etc Feature.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
