---
title: "Population of the Validation field in the Features object On Going - change No"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Validation_No_by_taskOnGoing"]
process_code: "Validation_No_by_taskOnGoing"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: E
watches: ["parent.type_in", "task.feat_int", "task.feature_status", "task.prpctcomplete"]
writes_events: ["project.valid_ready", "task.prpctcomplete"]
writes_sql: ["project.flegsendmailvalid"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Population of the Validation field in the Features object On Going - change No.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Population of the Validation field in the Features object On Going - change No

Camtek **Active** process · object **Task** · auto-start on **update** of Task · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Finds the linked feature (feat_int) of the trigger task where the feature project has valid_ready = 1 and its In Progress pristask=1 tasks are not at 100 percent.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( ( ( ( Task % Complete != Task % Complete [Previous Value] ) and ( Task Task Phase = 'In Progress' ) ) and ( ( Project (Task Investment) Camtek Investment Type = 'On Going Feature' ) or ( Project (Task Investment) Camtek Investment Type = 'On Going CMM' ) ) ) and ( Task % Complete < 1 ) ) and ( Task % Complete [Previous Value] = 1 ) ) and ( Task Feature Internal Link != null ) ) or ( ( ( ( ( Task Feature Internal Link != null ) and ( Task Task Phase != Task Task Phase [Previous Value] ) ) and ( Task Task Phase = 'In Progress' ) ) and ( ( Project (Task Investment) Camtek Investment Type = 'On Going Feature' ) or ( Project (Task Investment) Camtek Investment Type = 'On Going CMM' ) ) ) and ( Task % Complete = 0 ) ) ) or ( ( ( ( ( Task Task Phase = 'In Progress' ) and ( Task Feature Internal Link != Task Feature Internal Link [Previous Value] ) ) and ( Task Feature Internal Link != null ) ) and ( ( Project (Task Investment) Camtek Investment Type = 'On Going Feature' ) or ( Project (Task Investment) Camtek Investment Type = 'On Going CMM' ) ) ) and ( Task % Complete = 0 ) ) )
```

In words: Fires when an On Going Feature or CMM task that is linked to a feature is moved back below 100 percent, or its phase or feature link changes while it is In Progress at 0 percent; singleton.

Flow: START gel step runs the un-ready branch; then the 'Send AI and Email' step (manual AI, then GEL Email) runs.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.feat_int` ← [[create task - tfs project type On going]]
- `task.feature_status` ← [[create task - tfs project type On going]], [[create task - tfs project type feature]]
- `task.prpctcomplete` ← [[Change complete to 100 in On Leave tasks - JOB]], [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]], [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]], [[import task from feature to project]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.valid_ready` → [[Update feature properties for task in On Going]]
- `task.prpctcomplete` → [[Current Phase Termination Markup change]], [[Current Phase complete]], [[Current Phase was complete]], [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[case4 current phase G0]], [[case4 part2 Ready for Delivery is yes]], [[process complete task report - mail for us]], [[save baseline auto]], [[update Task when Completed change]], [[update actual by pct complete V2]]

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.flegsendmailvalid`

## What it does
### GEL (custom script)
Finds the linked feature (feat_int) of the trigger task where the feature project has valid_ready = 1 and its In Progress pristask=1 tasks are not at 100 percent. For that feature it sets flegsendmailvalid = 1 by SQL, PUTs p_valid_ready = false on the feature project, and sets the Development Phase End milestone to percentComplete 0.
- **Targets:** prtask.prid = trigger task AND odf_ca_project.valid_ready = 1 AND feature_status '2' AND prpctcomplete != 1 AND pristask = 1
- **Writes:** `Project.flegsendmailvalid` = 1 [SQL, no event] · `Project.valid_ready` = false (feature project) [REST] · `Task.percentComplete (phase_milestone 1)` = 0 [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects (d array); REST PUT projects/{feature}/tasks/{milestone} percentComplete 0
- **Hard-coded:** login user 'admin'; phase_milestone '1'; feature_status '2'
- **Issues (agent-reported, verify in the XML):**
  - Milestone PUT is guarded by TaskUC row count, but the target URL uses TaskUC.rows[0] without re-checking that the feature has a milestone.

### AI and Email (manual + custom script)
Manual action 'AI' is created on the triggering task and project. The Email GEL action sets flegsendmailvalid = 0 and sends an email to dmitrid@camtek.com with subject 'Feature {tfs_num} is ready for validation'.
- **Targets:** prtask.prid = trigger task (join odf_ca_project)
- **Writes:** `Project.flegsendmailvalid` = 0 [SQL, no event]
- **Calls:** gel:email to dmitrid@camtek.com; manual action item AI
- **Hard-coded:** email dmitrid@camtek.com, from username@mailserver.com; greeting 'Dear Dobritski Dmitri'
- **Issues (agent-reported, verify in the XML):**
  - Copy-paste error: this process un-readies the feature, yet the email subject and body say 'is ready for validation'.
  - Email is sent regardless of the GEL result, so it fires on every trigger that reaches the step.
  - Hardcoded recipient.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Population of the Validation field in the Features object On Going - change No.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
