---
title: "case4 current phase G0"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["case4_current_phase_G0"]
process_code: "case4_current_phase_G0"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["task.current_phase_new_", "task.prpctcomplete"]
writes_events: ["project.camtek_proj_stat"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/case4 current phase G0.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# case4 current phase G0

Camtek **Active** process · object **Task** · auto-start on **update** of Task

> Logs in, then selects the project of the triggering task where the project type is '10', the task's current_phase_new_ is '2', and prpctcomplete = 1.

## Trigger
Start condition (verbatim from dev):
```
( ( ( Task Current Phase – Mark = 'G0' ) and ( Task % Complete = 1 ) ) and ( Task % Complete != Task % Complete [Previous Value] ) )
```

In words: Fires when a task marked Current Phase G0 reaches 100 percent complete.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.prpctcomplete` ← [[Change complete to 100 in On Leave tasks - JOB]], [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]], [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]], [[import task from feature to project]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.camtek_proj_stat` → [[Availability percentage calculation by project manager p Balance]]

## What it does
### gel (custom script)
Logs in, then selects the project of the triggering task where the project type is '10', the task's current_phase_new_ is '2', and prpctcomplete = 1. If a row is found, it PUTs p_Camtek_proj_stat = APPROVED to the project via /ppm/rest/v1/projects. If no row is found it logs a warning.
- **Targets:** prtask t join inv_investments i on i.id=t.prprojectid and i.is_active=1 and i.odf_object_code='project' join odf_ca_project p on p.id=i.id join odf_ca_task ok on ok.id=t.prid where prid = trigger task and p.project_type='10' and ok.current_phase_new_='2' and prpctcomplete=1
- **Writes:** `Project.p_Camtek_proj_stat (camtek_proj_stat)` = APPROVED [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects (collection, body d[] with _internalId)
- **Hard-coded:** login user 'admin'; project_type '10'; current_phase_new_ '2'; status 'APPROVED'
- **Issues (agent-reported, verify in the XML):**
  - The trigger requires the task's Current Phase – Mark = 'G0', but the SQL requires current_phase_new_ = '2'. As written these conditions appear contradictory, so the PUT may never run; verify against dev data.
  - Writes camtek_proj_stat to APPROVED, which re-fires the Availability p Balance trigger (Camtek Status changed).
  - Log statement references the undefined variable prjGson (prints nothing useful); prjGson1 is used elsewhere.
  - No XOG logout; no response check beyond logging.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/case4 current phase G0.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
