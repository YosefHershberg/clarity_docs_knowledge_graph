---
title: "Population of the Validation field in the Features object"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Validation_yes_by_task"]
process_code: "Validation_yes_by_task"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: E
watches: ["parent.odf_object_code", "task.feature_status", "task.prpctcomplete"]
writes_events: ["features.valid_ready"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Population of the Validation field in the Features object.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Population of the Validation field in the Features object

Camtek **Active** process · object **Task** · auto-start on **update** of Task · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Runs an SQL CASE that returns result = 0 if any In Progress (feature_status '2') task in the same Features investment is not at 100 percent while that features row has valid_ready = 0; otherwise result = 1.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( Task % Complete = 1 ) and ( Task % Complete != Task % Complete [Previous Value] ) ) and ( Task Task Phase = 'In Progress' ) ) and ( Investment (Task Parent) Object = 'Features' ) )
```

In words: Fires on Task update when the task reaches 100 percent complete (from a different value), its phase is In Progress, and its parent investment is a Features object; singleton.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.feature_status` ← [[create task - tfs project type On going]], [[create task - tfs project type feature]]
- `task.prpctcomplete` ← [[Change complete to 100 in On Leave tasks - JOB]], [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]], [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]], [[import task from feature to project]]

## What it does
### gel (custom script)
Runs an SQL CASE that returns result = 0 if any In Progress (feature_status '2') task in the same Features investment is not at 100 percent while that features row has valid_ready = 0; otherwise result = 1. If result is 1 it PUTs p_valid_ready = true on custFeaturess with _internalId set to the features investment id.
- **Targets:** prtask.prid = trigger task; EXISTS of incomplete In Progress tasks in the same features investment with odf_ca_features.valid_ready = 0
- **Writes:** `Features.valid_ready` = true [REST]
- **Calls:** REST PUT /ppm/rest/v1/custFeaturess (d array)
- **Hard-coded:** login user 'admin'; feature_status '2'; odf_object_code 'features'
- **Issues (agent-reported, verify in the XML):**
  - Only ever sets valid_ready to true; resetting to false is left to other processes.
  - Uses the custFeaturess endpoint while the sibling processes use /projects for the same flag; the two endpoints are inconsistent.
  - gel_objectInstanceId is interpolated directly into SQL (numeric, low risk but not parameterised).
  - Session id is logged at INFO level (debug_flag defaults to 1).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Population of the Validation field in the Features object.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
