---
title: "update actual by pct complete - ALL"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["upd_act_by_pct_all"]
process_code: "upd_act_by_pct_all"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["weekly"]
prd_stage: B
watches: []
writes_events: ["assignment.actual_c", "assignment.estimatecurve", "task.prfixed", "task.prstatus"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/update actual by pct complete - ALL.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# update actual by pct complete - ALL

Camtek **Active** process · object **none** · scheduled job Weekly: ; On: Sunday Monday Tuesday Wednesday Thursday Friday ; Months: All; Hours: 05; Minutes: 45; Recur Until: None (job Scheduled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Selects tasks with prpctcomplete = 1, prstatus not 2, pristask = 1, not milestones, under project or cmn_team_inv investments.

## Trigger
No auto-start. Started by its scheduled job.

In words: No start condition. Runs from the scheduled job 'Execute a Process - update actual by pct complete - ALL' (weekly, Sunday to Thursday at 05:45, status Scheduled).

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.prstatus` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[save baseline auto]]

## What it does
### gel (custom script)
Selects tasks with prpctcomplete = 1, prstatus not 2, pristask = 1, not milestones, under project or cmn_team_inv investments. For each task it sets isFixedDuration true and then for each assignment and each week from its start Sunday to its finish Sunday it reads the ETC (estimateCurve) through REST. Where ETC is above zero it reads the current actual slice from a hardcoded slice table, writes actual = current + ETC into p_actual_c for that week, and zeroes the ETC for that week. Future weeks ETC is zeroed too. Finally it sets the task status to 2, finishDate to today and startDate to the task start.
- **Targets:** prpctcomplete = 1 AND prStatus <> 2 AND pristask = 1 AND prismilestone = 0 AND odf_object_code IN ('cmn_team_inv','project')
- **Writes:** `Task.isFixedDuration` = true [REST] · `Assignment.p_actual_c (Camtek Actual)` = current actual slice + ETC for the week [REST] · `Assignment.estimateCurve (ETC)` = 0 for past, current and future weeks [REST] · `Task.status, finishDate, startDate` = 2, today, task start [REST]
- **Calls:** REST PUT projects|custCmnTeamInvs/{id}/tasks/{task} isFixedDuration; REST GET .../assignments?fields=...estimateCurve; REST PUT .../assignments?tsvParams=(periods=(p_actual_c,weeks,...)); REST PUT .../assignments?tsvParams=(periods=(estimateCurve,...)) zeroing; REST PUT .../tasks finish/status
- **Hard-coded:** slice table ODF_SL_5129363; tsvParams start dates 2025-08-31 and 2024-12-29; status value 2; object codes cmn_team_inv and project; login user 'admin'
- **Issues (agent-reported, verify in the XML):**
  - Hardcoded slice table name ODF_SL_5129363 is specific to one object id; it breaks if the slice table changes.
  - Maps ETC to assignments by position: the SQL row_num (ordered by PRID) is used as an index into the REST _results array, which assumes both lists come back in the same order.
  - Zeroing uses fixed dates 2025-08-31 and 2024-12-29 in two tsvParams URLs, so it can zero curve data from a fixed week regardless of the task dates.
  - The actual update is gated on etcValue > 0 but the ETC zeroing is not gated the same way, so an ETC of zero still rewrites the curve.
  - Completed tasks are re-processed every run until their status becomes 2; the filter prStatus <> 2 makes the run idempotent only after the status change succeeds.
  - The token and client variables at the top are declared with a bearer token and client id; the bearer value is redacted here.
  - Ad hoc Thread.sleep calls and no check of PUT results beyond logging.
  - Session id is logged at INFO level (debug_flag defaults to 1).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/update actual by pct complete - ALL.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
