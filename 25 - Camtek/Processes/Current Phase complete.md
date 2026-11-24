---
title: "Current Phase complete"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Current_Phase_new"]
process_code: "Current_Phase_new"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["task.current_phase_new_", "task.prpctcomplete"]
writes_events: ["project.current_pha"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Current Phase complete.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Current Phase complete

Camtek **Active** process · object **Task** · auto-start on **update** of Task

> Looks up the next top-level task in the same project after the triggering task (by WBS sequence) that has a Current Phase Mark, is less than 100 percent complete, and sits in a project whose current_pha is not '11'.

## Trigger
Start condition (verbatim from dev):
```
( ( ( Task % Complete = 1 ) and ( Task Current Phase – Mark != null ) ) and ( Task % Complete != Task % Complete [Previous Value] ) )
```

In words: Fires when a task that has a Current Phase Mark changes to 100 percent complete.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.prpctcomplete` ← [[Change complete to 100 in On Leave tasks - JOB]], [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]], [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]], [[import task from feature to project]]

## What it does
### gel (custom script)
Looks up the next top-level task in the same project after the triggering task (by WBS sequence) that has a Current Phase Mark, is less than 100 percent complete, and sits in a project whose current_pha is not '11'. If none is found, it checks whether a completed task with proj_term1 4039 exists in the project and, if so, uses the phase '10'. When a phase value is found it logs in to XOG and imports the project with current_pha set to that value.
- **Targets:** top-level tasks of the same project with a Current Phase Mark, prpctcomplete < 1, WBS sequence greater than the triggering task, ordered ascending, limit 1; fallback is completed tasks with proj_term1 = 4039
- **Writes:** `Project.current_pha` = Mark of the next open top-level task, or '10' when a termination task is complet [XOG]
- **Calls:** XOG project import (SOAP); XOG logout
- **Hard-coded:** termination lookup id 4039; phase '10'; excluded current_pha '11'
- **Issues (agent-reported, verify in the XML):**
  - The phase '10' fallback duplicates the termination logic in Current Phase Termination Markup change.
  - Does not check that the triggering task is a top-level task; for a sub-task the WBS comparison returns no row and the fallback runs.
  - Variable if_q_tasks_info_not_found is only defined in one branch; it is safe only because the later check is guarded by the same condition.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Current Phase complete.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
