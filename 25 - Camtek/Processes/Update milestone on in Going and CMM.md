---
title: "Update milestone on in Going and CMM"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["upd_mile_on_in_going"]
process_code: "upd_mile_on_in_going"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["weekly"]
prd_stage: F
watches: []
writes_events: ["project.cmtk_feature_status", "task.prpctcomplete"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update milestone on in Going and CMM.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update milestone on in Going and CMM

Camtek **Active** process · object **none** · scheduled job Weekly: ; On: Sunday Monday Tuesday Wednesday Thursday Friday Saturday ; Months: All; Hours: 04; Minutes: 30; Recur Until: None (job Scheduled) · PRD [[Feature Lifecycle#Stage F — Closing a feature|stage F]]

> Logs in and reads today's date (CURRENT_DATE).

## Trigger
No auto-start. Started by its scheduled job.

In words: Runs daily at 04:30 (every day of the week) via _Scheduled Jobs.xml job 5217651 (status Scheduled, process_code upd_mile_on_in_going).

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.cmtk_feature_status` → [[Move Gant to On Going]], [[TFS update project type feature and change name &status task v1]], [[Update feature properties for task in On Going]], [[Update name millstone when change feature status]]
- `task.prpctcomplete` → [[Current Phase Termination Markup change]], [[Current Phase complete]], [[Current Phase was complete]], [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[case4 current phase G0]], [[case4 part2 Ready for Delivery is yes]], [[process complete task report - mail for us]], [[save baseline auto]], [[update Task when Completed change]], [[update actual by pct complete V2]]

## What it does
### gel (custom script)
Logs in and reads today's date (CURRENT_DATE). It waits for an unlocked project of type_in 3 or 6 with percent complete below 1. For each such project it finds top-level summary tasks (wbs level 1, pristask 0) at 100% with no predecessor dependency. For each, it PUTs percentComplete 1 and finishDate today on each child milestone (ODF_TASK_V2.parenttask) below 100%. It also PUTs p_cmtk_feature_status = 4 (Completed) on the linked feature (odf_ca_task.feat_int) of each such summary.
- **Targets:** active non-template projects with type_in 3/6, inv_percent_complete < 1, not in PRLOCK; then level-1 summary tasks at PRPCTCOMPLETE = 1 with no PRDEPENDENCY successor link; then milestones with parenttask = summary and PRPCTCOMPLETE != 1
- **Writes:** `Task (milestone).percentComplete, finishDate` = percentComplete 1; finishDate = run date at T00:00:00 [REST] · `Project (feature).p_cmtk_feature_status` = '4' (Completed) [REST]
- **Calls:** REST PUT ppm/rest/v1/projects/{prprojectid}/tasks/{milestoneId}; REST PUT ppm/rest/v1/projects (bulk d array) for feature status
- **Hard-coded:** feature status code 4; wbs level 1; type_in '3','6'; wait 3000 ms, 15 polls
- **Issues (agent-reported, verify in the XML):**
  - The counter is never initialised before the wait loop.
  - Milestone finishDate is set to the run date, not to the date the summary actually completed.
  - The feature status is written every time a completed summary is found, not only when it changes.
  - Dates use CURRENT_DATE here, while other processes use CURRENT_TIMESTAMP minus 9 hours.
  - Writing milestone percentComplete 1 raises a Task % Complete change on On Going CMM tasks, which can fire the Ready For Customer process.
  - No XOG logout is performed.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update milestone on in Going and CMM.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
