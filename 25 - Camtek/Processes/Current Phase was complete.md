---
title: "Current Phase was complete"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Current_Phase_was_complete"]
process_code: "Current_Phase_was_complete"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["task.current_phase_new_", "task.pristask", "task.prpctcomplete"]
writes_events: ["project.current_pha"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Current Phase was complete.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Current Phase was complete

Camtek **Active** process · object **Task** · auto-start on **update** of Task

> Selects the triggering task itself (prid = gel_objectInstanceId) when it has a Current Phase Mark and its project's current_pha is not '11'.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( Task % Complete < 1 ) and ( Task % Complete != Task % Complete [Previous Value] ) ) and ( Task Is Task = 1 ) ) and ( Task % Complete [Previous Value] = 1 ) ) and ( Task Current Phase – Mark != null ) )
```

In words: Fires when a task with a Current Phase Mark is re-opened from 100 percent to below 100 percent.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.prpctcomplete` ← [[Change complete to 100 in On Leave tasks - JOB]], [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]], [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]], [[import task from feature to project]]

## What it does
### gel (custom script)
Selects the triggering task itself (prid = gel_objectInstanceId) when it has a Current Phase Mark and its project's current_pha is not '11'. For that row it logs in to XOG and imports the project with current_pha set to the task's own Mark. The loop runs once because the query returns at most one row.
- **Targets:** prtask rows with prid = gel_objectInstanceId, current_phase_new_ not null, project current_pha not '11', active investment
- **Writes:** `Project.current_pha` = the re-opened task's own current_phase_new_ value [XOG]
- **Calls:** XOG project import (SOAP); XOG logout
- **Hard-coded:** excluded current_pha '11'
- **Issues (agent-reported, verify in the XML):**
  - Sets the project phase to the re-opened task's Mark without looking at other open top-level tasks, unlike Current Phase complete.
  - Counter variable is only used for logging.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Current Phase was complete.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
