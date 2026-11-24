---
title: "Update project feature from task summery project On Going -JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["UpdateprojectfeatureJOB"]
process_code: "UpdateprojectfeatureJOB"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["50 4 * * *"]
prd_stage: E
watches: []
writes_events: ["project.cmtk_feature_status", "project.prpctcomplete", "task.prfinish", "task.prpctcomplete"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update project feature from task summery project On Going -JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update project feature from task summery project On Going -JOB

Camtek **Active** process · object **none** · scheduled job `50 4 * * *` (≈ 19:50 local, job Waiting) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Logs in and selects summary tasks (pristask 0) of on-going projects (type_in 3/6) linked to a feature, where the summary's start, finish or percent complete differs from the on-going investment, and the feature's task parent_feat_stat is not 5 or 6.

## Trigger
No auto-start. Started by its scheduled job.

In words: Runs daily at 04:50 via _Scheduled Jobs.xml job 5216650 (status Waiting, cron 50 4 * * *).

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.cmtk_feature_status` → [[Move Gant to On Going]], [[TFS update project type feature and change name &status task v1]], [[Update feature properties for task in On Going]], [[Update name millstone when change feature status]]
- `task.prfinish` → [[Release date Feature when edit task]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[אכלוס שדה Success at first time ברמת פרויקט]]
- `task.prpctcomplete` → [[Current Phase Termination Markup change]], [[Current Phase complete]], [[Current Phase was complete]], [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[case4 current phase G0]], [[case4 part2 Ready for Delivery is yes]], [[process complete task report - mail for us]], [[save baseline auto]], [[update Task when Completed change]], [[update actual by pct complete V2]]

## What it does
### gel (custom script)
Logs in and selects summary tasks (pristask 0) of on-going projects (type_in 3/6) linked to a feature, where the summary's start, finish or percent complete differs from the on-going investment, and the feature's task parent_feat_stat is not 5 or 6. For each row it PUTs the feature project's percentComplete, scheduleStart and scheduleFinish, and p_cmtk_feature_status = 3 when 0 < percent < 1 and the feature status is not 3, 5 or 6. If the finish is set it PUTs finishDate on the feature's Validation Phase End milestone (phase_milestone 2). It then counts incomplete in-progress leaf tasks (feature_status 2) and PUTs the Development Phase End milestone (phase_milestone 1) with percentComplete 1 when none remain, and with finishDate = max finish of in-progress tasks.
- **Targets:** summary tasks in type_in 3/6 projects with feat_int not null, where prfinish/prstart/prpctcomplete differ from the investment's schedule_finish/schedule_start/inv_percent_complete, and parent_feat_stat not in 5/6
- **Writes:** `Project (feature).percentComplete, scheduleStart, scheduleFinish` = summary task percent, start and finish (empty string when null) [REST] · `Project (feature).p_cmtk_feature_status` = '3' (In Progress) when 0 < percent < 1 and status not in 3/5/6 [REST] · `Task (Validation Phase End milestone).finishDate` = summary task finish [REST] · `Task (Development Phase End milestone).percentComplete` = 1, only when no in-progress tasks remain [REST] · `Task (Development Phase End milestone).finishDate` = max finish of in-progress tasks (empty string when none) [REST]
- **Calls:** REST PUT ppm/rest/v1/projects/{featureId}; REST PUT ppm/rest/v1/projects/{featureId}/tasks/{milestoneId} (up to three times per feature)
- **Hard-coded:** feature status codes 3, 5, 6; feature_status '2' (In Progress); phase_milestone '1' and '2'; type_in 3, 6
- **Issues (agent-reported, verify in the XML):**
  - The aggregate query for in-progress finish always returns one row, so the gate that checks its row count is always true; when no in-progress task exists, finishDate is sent as an empty string.
  - The log lines that read TaskUC.rows[0].prid and DevelopmentPhase.rows[0].prid are not guarded, so a feature without the milestone throws and stops the loop for the remaining features (no per-row catch).
  - percentComplete is sent as a quoted string and scheduleFinish as an empty string when null.
  - Writing feature status 3 fires the feature-status processes (Update feature properties for task in On Going and Update name millstone when change feature status).
  - The job status is Waiting in _Scheduled Jobs.xml; confirm that it runs.
  - No XOG logout is performed.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update project feature from task summery project On Going -JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
