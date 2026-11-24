---
title: "Update predecssor_"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Update_predecssor_"]
process_code: "Update_predecssor_"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["30 9 * * *"]
prd_stage: none
watches: []
writes_events: []
writes_sql: ["task.predecssor_"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update predecssor_.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update predecssor_

Camtek **Active** process · object **none** · scheduled job `30 9 * * *` (≈ 00:30 local, job Scheduled)

> For tasks (pristask=1) in type_in 3/6 investments, it counts type-0 predecessor dependencies whose predecessor task belongs to a different feature (or to no feature).

## Trigger
No auto-start. Started by its scheduled job.

In words: Daily at 09:30 via scheduled job.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `task.predecssor_`

## What it does
### gel (custom script)
For tasks (pristask=1) in type_in 3/6 investments, it counts type-0 predecessor dependencies whose predecessor task belongs to a different feature (or to no feature). It writes that count to odf_ca_task.predecssor_. No REST calls.
- **Targets:** prtask JOIN odf_ca_inv JOIN prdependency (dd.prtype=0) and prj_task_dependency LEFT JOIN, filtered to type_in IN ('3','6') AND pristask=1, grouped by prid
- **Writes:** `Task (odf_ca_task).predecssor_` = count of cross-feature predecessors (0 when none) [SQL, no event]
- **Hard-coded:** type_in codes 3 and 6; prtype=0 and dep_type=0
- **Issues (agent-reported, verify in the XML):**
  - Joins prj_task_dependency as well as prdependency, which can double-count if both are populated; verify
  - Direct SQL bypasses audit and triggers
  - Runs daily; no run-status output beyond the row count log

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update predecssor_.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
