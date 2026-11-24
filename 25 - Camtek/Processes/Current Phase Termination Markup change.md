---
title: "Current Phase Termination Markup change"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Current_Phase_Termination_Mark"]
process_code: "Current_Phase_Termination_Mark"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["parent.odf_object_code", "parent.type_in", "task.current_phase_new_", "task.proj_term1", "task.prpctcomplete"]
writes_events: ["project.current_pha"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Current Phase Termination Markup change.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Current Phase Termination Markup change

Camtek **Active** process · object **Task** · auto-start on **update** of Task

> Runs one SQL CASE query for the triggering task's project.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( Task Ready For Delivery != Task Ready For Delivery [Previous Value] ) or ( ( ( Task % Complete = 1 ) and ( Task Current Phase – Mark = null ) ) and ( Task % Complete != Task % Complete [Previous Value] ) ) ) and ( Investment (Task Parent) Object = 'Project' ) ) and ( Investment (Task Parent) Camtek Investment Type = 'Project' ) )
```

In words: Fires on a Project-type task when Ready For Delivery changes, or when a task without a Mark reaches 100 percent complete.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.proj_term1` ← [[Create task in feature -Job]], [[Feature Backlog]]
- `task.prpctcomplete` ← [[Change complete to 100 in On Leave tasks - JOB]], [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]], [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]], [[import task from feature to project]]

## What it does
### gel (custom script)
Runs one SQL CASE query for the triggering task's project. It returns '10' when no open (below 100 percent) task with a Current Phase Mark remains in the project (excluding projects with current_pha '11') and either a marked task exists or a task with proj_term1 4039 exists; otherwise NULL. If the result is '10', it logs in to XOG and imports the project (name and code from inv_investments) with current_pha = '10'.
- **Targets:** tasks of the triggering task's project (gel_objectInstanceId) with current_phase_new_ not null, prpctcomplete != 1, and odf_ca_project.current_pha not '11', plus tasks with proj_term1 = 4039
- **Writes:** `Project.current_pha` = '10' (termination) when the CASE returns '10' [XOG]
- **Calls:** XOG project import (SOAP); XOG logout
- **Hard-coded:** termination lookup id 4039; phase '10'; excluded current_pha '11'
- **Issues (agent-reported, verify in the XML):**
  - The condition fires on any change of Ready For Delivery, but the script never reads its value, so setting it to No can still write '10'.
  - When the CASE returns NULL nothing is written, so current_pha is never cleared by this process.
  - Termination logic overlaps with Current Phase complete (same '10' rule).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Current Phase Termination Markup change.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
