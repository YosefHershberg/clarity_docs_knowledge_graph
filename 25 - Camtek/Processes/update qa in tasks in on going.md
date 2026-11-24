---
title: "update qa in tasks in on going"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["updateQaInSummeryTask"]
process_code: "updateQaInSummeryTask"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: E
watches: ["project.is_active", "project.ready_for_qa", "project.type_in"]
writes_events: ["task.ready_for_qa_task"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/update qa in tasks in on going.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# update qa in tasks in on going

Camtek **Active** process · object **Project** · auto-start on **update** of Project · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Logs in with the admin session (DefaultSecurityIdentifier / UserSessionControllerFactory).

## Trigger
Start condition (verbatim from dev):
```
( ( ( Project Ready For QA != Project Ready For QA [Previous Value] ) and ( Project Camtek Investment Type = 'Feature' ) ) and ( Project Active = 1 ) )
```

In words: Fires when a Feature project's Ready For QA value changes and the project is active.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `project.ready_for_qa` ← [[Ready For QA - JOB]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.ready_for_qa_task` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]

## What it does
### gel (custom script)
Logs in with the admin session (DefaultSecurityIdentifier / UserSessionControllerFactory). Runs SQL to select every On Going task (odf_ca_task joined to prtask and odf_ca_inv with type_in 3 or 6) whose feat_int points to the triggering project. For each such task it sends a REST PUT to /ppm/rest/v1/projects/{On Going project id}/tasks/{task id} setting p_ready_for_qa_task from the project's ready_for_qa value. The response is parsed and logged but not acted on.
- **Targets:** odf_ca_task ot join prtask t on t.prid=ot.id join odf_ca_inv ci on ci.id=t.prprojectid join odf_ca_project p on ot.feat_int=p.id where ot.feat_int is not null and ci.type_in in ('3','6') and p.id = triggering project id
- **Writes:** `Task.p_ready_for_qa_task` = copied from project ready_for_qa (sent as a quoted string) [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects/{ongoing project id}/tasks/{task id}
- **Hard-coded:** login user 'admin'; type_in values '3' and '6'
- **Issues (agent-reported, verify in the XML):**
  - Trigger tests Camtek Investment Type = 'Feature' on the feature project, but the script writes to On Going tasks (type_in 3,6). The chain runs Feature project to On Going hammock tasks; confirm this is intended.
  - p_ready_for_qa_task is wrapped in quotes in the JSON body, so a boolean is sent as a string.
  - Non-200 responses are not handled: the error stream is parsed and the loop continues silently.
  - No try/catch around the REST loop; an exception aborts the script.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/update qa in tasks in on going.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
