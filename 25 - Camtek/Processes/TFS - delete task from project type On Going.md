---
title: "TFS - delete task from project type On Going"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["tfs_delete_task_from_OnGoing"]
process_code: "tfs_delete_task_from_OnGoing"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: D
watches: ["parent.move_yn", "parent.odf_object_code", "parent.type_in", "task.delete_task", "task.tfs_parent", "task.tfs_tasknum"]
writes_events: ["task.linktotfs", "task.tfs_tasknum"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/TFS - delete task from project type On Going.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# TFS - delete task from project type On Going

Camtek **Active** process · object **Task** · auto-start on **update** of Task · PRD [[Feature Lifecycle#Stage D — Managing the hammock: TFS processes|stage D]]

> Selects the triggering task when delete_task = 0 and tfs_tasknum is not empty.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( ( ( ( ( Task TFS Number != null ) and ( Task TFS Number != '' ) ) and ( Task TFS Active/Non Active = 0 ) ) and ( Task TFS Active/Non Active != Task TFS Active/Non Active [Previous Value] ) ) and ( Investment (Task Parent) Object = 'Project' ) ) and ( Investment (Task Parent) Moved To On Going = 0 ) ) and ( ( Investment (Task Parent) Camtek Investment Type = 'On Going Feature' ) or ( Investment (Task Parent) Camtek Investment Type = 'On Going CMM' ) ) ) and ( Task TFS Parent != '' ) ) and ( Task TFS Parent != null ) )
```

In words: Fires when a task in an On Going Feature or On Going CMM project with a TFS number and TFS parent is switched to TFS Non Active, while the project is not Moved To On Going.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.tfs_parent` ← [[Update field from feature to on going]]
- `task.tfs_tasknum` ← [[Create task from feature template to project feature V1]], [[TFS - delete task from project type feature]], [[create task - tfs project type On going]], [[create task - tfs project type feature]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.tfs_tasknum` → [[Machine type update from task object - TFS]], [[TFS - delete task from project type feature]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[create task - tfs project type On going]], [[process complete task report - mail for us]]

## What it does
### delete task & work item from tfs (custom script)
Selects the triggering task when delete_task = 0 and tfs_tasknum is not empty. It sends an Azure DevOps DELETE for that work item and, if an id comes back, PUTs p_LinkToTFS and p_tfs_tasknum to empty strings on the task in the On Going project.
- **Targets:** prtask.prid = trigger AND delete_task = 0 AND tfs_tasknum != '' (type_in 3/6 and tfs_parent clauses are in the OR branch, see issues)
- **Writes:** `Task.linktotfs` = empty [REST] · `Task.tfs_tasknum` = empty [REST]
- **Azure DevOps:** DELETE work item {tfs_tasknum} in dev.azure.com/AzCamtek/Falcon (api-version 7.1)
- **Calls:** Azure DevOps DELETE _apis/wit/workitems/{id}; REST PUT /ppm/rest/v1/projects/{project}/tasks/{task}
- **Hard-coded:** Azure org AzCamtek, project Falcon, api-version 7.1; login user 'admin'; type_in '3','6'
- **Issues (agent-reported, verify in the XML):**
  - Same OR-precedence bug as the feature version: the type_in, object and tfs_parent filters sit in the NULL branch and are not applied; only prid, delete_task = 0 and tfs_tasknum != '' filter the rows.
  - Azure DELETE goes to the recycle bin rather than destroying the item.
  - Inline bearer token in the script (redacted here).
  - Session id is logged at INFO level (debug_flag defaults to 1).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/TFS - delete task from project type On Going.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
