---
title: "Cross Dependency Count Field"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["CrossDependencyCountField"]
process_code: "CrossDependencyCountField"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["33 9 * * *"]
prd_stage: none
watches: []
writes_events: []
writes_sql: ["task.cross_deps"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Cross Dependency Count Field.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Cross Dependency Count Field

Camtek **Active** process · object **none** · scheduled job `33 9 * * *` (≈ 00:33 local, job Scheduled)

> Logs in to XOG and runs one SQL UPDATE on odf_ca_task.

## Trigger
No auto-start. Started by its scheduled job.

In words: Scheduled Execute a Process job (job 5297844) at cron 33 9 * * * (daily 09:33).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `task.cross_deps`

## What it does
### gel (custom script)
Logs in to XOG and runs one SQL UPDATE on odf_ca_task. For every top-level task (pristask = 1) in investments with type_in in ('3','6') it counts predecessor links (prdependency prtype 0 and prj_task_dependency dep_type 0) whose predecessor is in a different feature (or has no feature) and shares no resource with the task (prassignment), and stores the count in cross_deps (COALESCE to 0).
- **Targets:** odf_ca_task rows where prid is a top-level task (pristask = 1) of an odf_ca_inv with type_in in ('3','6'); the count groups by t.prid
- **Writes:** `Task.cross_deps` = count of cross-feature predecessors without shared resources [SQL, no event]
- **Hard-coded:** type_in values '3' and '6'; dependency type 0 (prtype and dep_type)
- **Issues (agent-reported, verify in the XML):**
  - Header comment is copy-pasted from an autoschedule script and does not describe this logic.
  - Rewrites cross_deps for every matching task on every run, even when the value is unchanged.
  - Comparison tt.feat_int != ot.feat_int is NULL when the task has no feature, so predecessors in other features are only counted when the task has a feat_int.
  - Direct SQL update bypasses audit and process triggers.
  - Variable name Qpredecssor is misleading.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Cross Dependency Count Field.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
