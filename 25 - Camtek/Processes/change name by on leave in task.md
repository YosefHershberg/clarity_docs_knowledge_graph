---
title: "change name by on leave in task"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["change_name_by_on_leave_intask"]
process_code: "change_name_by_on_leave_intask"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: createupdate
schedule: []
prd_stage: none
watches: ["task.on_leave"]
writes_events: ["task.name"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/change name by on leave in task.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# change name by on leave in task

Camtek **Active** process · object **Task** · auto-start on **createupdate** of Task

> Logs in, then selects the task's parent investment and the English lookup name for its On Leave code, restricted to tasks whose parent is a cmn_team_inv (team investment) and whose On Leave is set.

## Trigger
Start condition (verbatim from dev):
```
for Create ( Task On Leave != null ) Start Condition for Update ( ( ( Task On Leave != null ) and ( Task On Leave != Task On Leave [Previous Value] ) ) and ( Task On Leave [Previous Value] = null ) )
```

In words: Fires on task create when On Leave is set, or on update when On Leave changes from empty to a value.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task create (copyTasksTo / POST)` ← [[Copying tasks from On Going to Feature Not transfer correctly - TIFULI]], [[Create task from feature template to project feature V1]], [[Create task from feature template to project feature test]], [[Hold in Task]], [[Hold in task - feature]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move Gant to On Going Status 3 CMM- JOB]], [[Move Gant to On Going Status 3- JOB]], [[Move feature and task when change Feature Type]], [[Move project feature to Non Active and create tasks - JOB]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[import task from feature to project]], [[הוספת אבני דרך לפיצ'רים קיימים]]

## What it does
### gel (custom script)
Logs in, then selects the task's parent investment and the English lookup name for its On Leave code, restricted to tasks whose parent is a cmn_team_inv (team investment) and whose On Leave is set. If found, it PUTs name = 'On leave' to the task via /ppm/rest/v1/custCmnTeamInvs/{parent}/tasks/{task}. The looked-up lookup name is selected but never used.
- **Targets:** prtask t join inv_investments i on i.id=t.prprojectid join odf_ca_task ot on ot.id=t.prid join cmn_lookups_v l on l.lookup_code=ot.on_leave and l.lookup_type='ON_LEAVE' and l.language_code='en' and l.is_active=1 where t.prid = trigger task and i.odf_object_code='cmn_team_inv' and ot.on_leave is not null
- **Writes:** `Task.name` = literal 'On leave' (not the looked-up On Leave name) [REST]
- **Calls:** REST PUT /ppm/rest/v1/custCmnTeamInvs/{team investment}/tasks/{task}
- **Hard-coded:** login user 'admin'; task name literal 'On leave'; lookup type 'ON_LEAVE'
- **Issues (agent-reported, verify in the XML):**
  - The task name is always set to the literal 'On leave'; the On Leave lookup name (l.name) is selected but not used, so the name does not reflect the chosen leave type.
  - Task name change fires task triggers; the TFS triggers require Project or On Going/Feature investments, so the team-investment parent should not match, but this is not verified.
  - Only the login is wrapped in a catch; no response check beyond logging.
  - Response is logged as response JSON but not checked for 200.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/change name by on leave in task.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
