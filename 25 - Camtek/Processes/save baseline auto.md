---
title: "save baseline auto"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["new_baseline_auto"]
process_code: "new_baseline_auto"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["task.baseline_save", "task.prpctcomplete", "task.prstatus"]
writes_events: ["baseline.name"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/save baseline auto.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# save baseline auto

Camtek **Active** process · object **Task** · auto-start on **update** of Task

> Looks up the owning project id and the completed task's name.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( Task Baseline Auto Save = 'Yes' ) and ( Task % Complete = 1 ) ) and ( Task Status = 'Completed' ) ) and ( Task % Complete != Task % Complete [Previous Value] ) )
```

In words: Starts when a task with Baseline Auto Save = Yes is completed (% Complete = 1 and Status Completed) and its % Complete has just changed.

Flow: START then three actions in order: create_base (gel), upd ato save (system action), duration (subprocess).

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.prpctcomplete` ← [[Change complete to 100 in On Leave tasks - JOB]], [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]], [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]], [[import task from feature to project]]
- `task.prstatus` ← [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Task Complete Process - job]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[update actual by pct complete - ALL]], [[update actual by pct complete V2]]

## What it does
### create_base (custom script)
Looks up the owning project id and the completed task's name. It POSTs a new baseline to the project's baselines collection named after the task, reads back the baseline _internalId, then PUTs currentRevision=true on that baseline.
- **Targets:** inv_investments JOIN odf_ca_project JOIN prtask WHERE prid = gel_objectInstanceId (the completed task)
- **Writes:** `Baseline.name, currentRevision` = task name; currentRevision=true [REST]
- **Calls:** POST /ppm/rest/v1/projects/{projectId}/baselines; PUT /ppm/rest/v1/projects/{projectId}/baselines/{baselineId}
- **Issues (agent-reported, verify in the XML):**
  - Baseline name is the task name, so repeated completions produce duplicate names
  - The baseline id is read via getAsInt on _internalId; a response shape change breaks the second call
  - A commented-out x-api-force-patch header is left in the script
  - Session id is logged at INFO
  - Failures are not checked before the second PUT

### upd ato save (system action)
System action set on the Task; the action details are not in the export.
- **Issues (agent-reported, verify in the XML):**
  - Contents of this system action are not in the export; cannot verify what it sets

### duration (subprocess)
Subprocess action; the called process is not named in the export.
- **Calls:** subprocess (target not captured)
- **Issues (agent-reported, verify in the XML):**
  - Subprocess target not captured in the export

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/save baseline auto.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
