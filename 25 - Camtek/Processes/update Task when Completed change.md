---
title: "update Task when Completed change"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["upd_tsk_fields_backto_compl"]
process_code: "upd_tsk_fields_backto_compl"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: B
watches: ["parent.type_in", "task.prpctcomplete"]
writes_events: ["assignment.loadingpattern", "task.fixed"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/update Task when Completed change.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# update Task when Completed change

Camtek **Active** process · object **Task** · auto-start on **update** of Task · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Sets Fixed Duration to No on the task.

## Trigger
Start condition (verbatim from dev):
```
( ( ( Task % Complete != 1 ) and ( Task % Complete [Previous Value] = 1 ) ) and ( ( Investment (Task Parent) Camtek Investment Type = 'On Going CMM' ) or ( Investment (Task Parent) Camtek Investment Type = 'On Going Feature' ) ) )
```

In words: Starts when a task on an On Going CMM or On Going Feature investment is reopened (% Complete goes from 1 to something other than 1).

Flow: START post-conditions run system action first, then the gel script.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.prpctcomplete` ← [[Change complete to 100 in On Leave tasks - JOB]], [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]], [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]], [[import task from feature to project]]

## What it does
### upd Fixed Duration = No (system action)
Sets Fixed Duration to No on the task.
- **Targets:** task that triggered the process
- **Writes:** `Task.Fixed Duration` = No [SystemAction]
- **Hard-coded:** value 'No'
- **Issues (agent-reported, verify in the XML):**
  - Fixed Duration is changed by a system action without an audit-friendly reason

### gel (custom script)
Reads all assignments of the triggering task. If any exist, it builds a payload that sets loadingPattern to 0 on each assignment and PUTs it to the task's assignments collection under the owning object (projects or custCmnTeamInvs). Logs the response code and disconnects.
- **Targets:** prassignment WHERE prtaskid = gel_objectInstanceId (joined to prtask and inv_investments)
- **Writes:** `Assignment.loadingPattern` = 0 [REST]
- **Calls:** PUT /ppm/rest/v1/{projects|custCmnTeamInvs}/{projectId}/tasks/{taskId}/assignments
- **Hard-coded:** loadingPattern 0
- **Issues (agent-reported, verify in the XML):**
  - Object mapping is projects for odf_object_code 'features', which may build the wrong REST path for feature tasks; verify
  - Response is logged only; no retry
  - Writes loadingPattern=0 to every assignment, including those the user did not change

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/update Task when Completed change.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
