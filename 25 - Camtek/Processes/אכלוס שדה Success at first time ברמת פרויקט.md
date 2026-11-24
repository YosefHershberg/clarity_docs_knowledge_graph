---
title: "אכלוס שדה Success at first time ברמת פרויקט"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["upd_succ_first_prj"]
process_code: "upd_succ_first_prj"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: createupdate
schedule: []
prd_stage: none
watches: ["task.origin_fin", "task.prfinish", "task.proj_term1"]
writes_events: ["project.succ_first"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/אכלוס שדה Success at first time ברמת פרויקט.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# אכלוס שדה Success at first time ברמת פרויקט

Camtek **Active** process · object **Task** · auto-start on **createupdate** of Task

> Finds the project of the task, then compares the task's Finish with its Original Finish (origin_fin).

## Trigger
Start condition (verbatim from dev):
```
for Create ( ( Task Ready For Delivery = 4039 ) and ( Task Original Finish != null ) ) Start Condition for Update ( ( ( Task Ready For Delivery = 4039 ) or ( Task Ready For Delivery [Previous Value] = 4039 ) ) and ( ( ( Task Ready For Delivery [Previous Value] != Task Ready For Delivery ) or ( Task Original Finish != Task Original Finish [Previous Value] ) ) or ( Task Finish != Task Finish [Previous Value] ) ) )
```

In words: Starts on task create when Ready For Delivery = 4039 and Original Finish is set, or on update when Ready For Delivery or the finish dates change in a way involving 4039.

Flow: START post-conditions: Ready For Delivery = 4039 (YES) goes to step Y; otherwise (!YES) goes to step not_y. Both steps run a gel script.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.origin_fin` ← [[creat baseline and duration - tifuli]]
- `task.prfinish` ← [[Autoschedule on All Projects]], [[Autoschedule on All Projects - new]], [[Autoschedule on Project]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Update project feature from task summery project On Going -JOB]]
- `task.proj_term1` ← [[Create task in feature -Job]], [[Feature Backlog]]
- `task create (copyTasksTo / POST)` ← [[Copying tasks from On Going to Feature Not transfer correctly - TIFULI]], [[Create task from feature template to project feature V1]], [[Create task from feature template to project feature test]], [[Hold in Task]], [[Hold in task - feature]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move Gant to On Going Status 3 CMM- JOB]], [[Move Gant to On Going Status 3- JOB]], [[Move feature and task when change Feature Type]], [[Move project feature to Non Active and create tasks - JOB]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[import task from feature to project]], [[הוספת אבני דרך לפיצ'רים קיימים]]

## What it does
### gel (custom script)
Finds the project of the task, then compares the task's Finish with its Original Finish (origin_fin). If the finish is more than 0 days late the result is 4040, else 4039. It PUTs that result to the project's p_succ_first attribute.
- **Targets:** prtask JOIN odf_ca_task WHERE prid = gel_objectInstanceId
- **Writes:** `Project.p_succ_first` = 4040 (late) or 4039 (on time) [REST]
- **Calls:** PUT /ppm/rest/v1/projects with d:[{p_succ_first, _internalId}]
- **Hard-coded:** lookup ids 4039 and 4040
- **Issues (agent-reported, verify in the XML):**
  - Project-level flag is derived from one task's finish date, so it can be overwritten by any task that reaches the Y path
  - Response is not checked
  - Late means a difference of one day or more

### gel (custom script)
Finds the project of the task and PUTs p_succ_first = null on that project.
- **Targets:** prtask WHERE prid = gel_objectInstanceId
- **Writes:** `Project.p_succ_first` = null [REST]
- **Calls:** PUT /ppm/rest/v1/projects with d:[{p_succ_first: null, _internalId}]
- **Issues (agent-reported, verify in the XML):**
  - Any task that is not Ready For Delivery clears the project-level value, even while other tasks are still ready
  - Response is not checked

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/אכלוס שדה Success at first time ברמת פרויקט.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
