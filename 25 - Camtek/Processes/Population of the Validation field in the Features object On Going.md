---
title: "Population of the Validation field in the Features object On Going"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Validation_yes_by_taskOnGoing"]
process_code: "Validation_yes_by_taskOnGoing"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: E
watches: ["parent.type_in", "parent.valid_ready", "task.feature_status", "task.prpctcomplete"]
writes_events: ["project.valid_ready", "task.prpctcomplete"]
writes_sql: ["project.flegsendmailvalid"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Population of the Validation field in the Features object On Going.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Population of the Validation field in the Features object On Going

Camtek **Active** process · object **Task** · auto-start on **update** of Task · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Checks the triggering task's feature (odf_ca_task.feat_int) in an SQL CASE; result is 0 if any incomplete In Progress pristask=1 task linked to the same feature in another project exists, otherwise 1.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( Task % Complete != Task % Complete [Previous Value] ) and ( Task % Complete = 1 ) ) and ( Project (Task Investment) Ready for Validation != 1 ) ) and ( Task Task Phase = 'In Progress' ) ) and ( ( Project (Task Investment) Camtek Investment Type = 'On Going Feature' ) or ( Project (Task Investment) Camtek Investment Type = 'On Going CMM' ) ) )
```

In words: Fires when an On Going Feature or On Going CMM task reaches 100 percent (changed), its phase is In Progress, and its project is not yet Ready for Validation; singleton.

Flow: START gel step runs the readiness check and writes; then the 'Send AI and Email' step (manual action AI, then GEL action Email) runs.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.feature_status` ← [[create task - tfs project type On going]], [[create task - tfs project type feature]]
- `task.prpctcomplete` ← [[Change complete to 100 in On Leave tasks - JOB]], [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]], [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going - change No]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]], [[import task from feature to project]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.valid_ready` → [[Update feature properties for task in On Going]]
- `task.prpctcomplete` → [[Current Phase Termination Markup change]], [[Current Phase complete]], [[Current Phase was complete]], [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going - change No]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[case4 current phase G0]], [[case4 part2 Ready for Delivery is yes]], [[process complete task report - mail for us]], [[save baseline auto]], [[update Task when Completed change]], [[update actual by pct complete V2]]

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.flegsendmailvalid`

## What it does
### GEL (custom script)
Checks the triggering task's feature (odf_ca_task.feat_int) in an SQL CASE; result is 0 if any incomplete In Progress pristask=1 task linked to the same feature in another project exists, otherwise 1. The feature lookup query only selects rows where the feature project has valid_ready = 0. When result is 1 it sets flegsendmailvalid = 1 on the task's project by SQL, PUTs p_valid_ready = true on the feature project, and sets the milestone (phase_milestone 1) to 100 percent.
- **Targets:** prtask.prid = trigger task AND odf_ca_project.valid_ready = 0 AND feature_status '2' AND pristask = 1 (feature-level CASE)
- **Writes:** `Project.flegsendmailvalid` = 1 [SQL, no event] · `Project.valid_ready` = true (feature project) [REST] · `Task.percentComplete (phase_milestone 1)` = 1 [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects (d array); REST PUT projects/{feature}/tasks/{milestone}
- **Hard-coded:** login user 'admin'; phase_milestone '1'; feature_status '2'; odf_object_code 'project' (the other Features-family process uses 'features')
- **Issues (agent-reported, verify in the XML):**
  - Email step does not check the GEL result, so the email goes out for any trigger that reaches it when the TFS row exists.
  - flegsendmailvalid is set to 1 here and back to 0 in the Email step, so the flag does not gate anything.
  - Session id is logged at INFO level (debug_flag defaults to 1).
  - Exceptions are caught and logged at WARN only; the process reports success.

### AI and Email (manual + custom script)
Manual action 'AI' creates an action item on thisProject/thisTask. The GEL action 'Email' sets flegsendmailvalid = 0 by SQL, reads the TFS number and project id of the triggering task, and sends an email to dmitrid@camtek.com with subject 'Feature {tfs_num} is ready for validation' and a link to /pm/#/project/{id}/details.
- **Targets:** prtask.prid = trigger task (join odf_ca_project)
- **Writes:** `Project.flegsendmailvalid` = 0 [SQL, no event]
- **Calls:** gel:email to dmitrid@camtek.com; manual action item AI
- **Hard-coded:** email dmitrid@camtek.com, from username@mailserver.com; greeting 'Dear Dobritski Dmitri'; mail link host via XOGURL
- **Issues (agent-reported, verify in the XML):**
  - The to_mail parameter (default user@mail.com) is declared but not used; the recipient is hardcoded.
  - Email goes out regardless of whether the readiness check succeeded.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Population of the Validation field in the Features object On Going.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
