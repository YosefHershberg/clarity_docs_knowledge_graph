---
title: "TFS - delete task from project type feature"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["tfs_delete_task_from_project"]
process_code: "tfs_delete_task_from_project"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: A
watches: ["parent.move_yn", "parent.odf_object_code", "parent.type_in", "task.delete_task", "task.tfs_tasknum"]
writes_events: ["task.linktotfs", "task.tfs_tasknum"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/TFS - delete task from project type feature.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# TFS - delete task from project type feature

Camtek **Active** process · object **Task** · auto-start on **update** of Task · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> Selects the triggering task when delete_task = 0 and tfs_tasknum is not empty.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( ( Task TFS Number != null ) and ( Task TFS Active/Non Active = 0 ) ) and ( Task TFS Active/Non Active != Task TFS Active/Non Active [Previous Value] ) ) and ( Investment (Task Parent) Object = 'Project' ) ) and ( ( Investment (Task Parent) Camtek Investment Type = 'Feature' ) or ( Investment (Task Parent) Camtek Investment Type = 'SW Project' ) ) ) and ( Investment (Task Parent) Moved To On Going = 0 ) )
```

In words: Fires when a task in a Feature or SW Project whose TFS number is set is switched to TFS Non Active (delete_task = 0), while the parent is not Moved To On Going.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.tfs_tasknum` ← [[Create task from feature template to project feature V1]], [[TFS - delete task from project type On Going]], [[create task - tfs project type On going]], [[create task - tfs project type feature]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.tfs_tasknum` → [[Machine type update from task object - TFS]], [[TFS - delete task from project type On Going]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[create task - tfs project type On going]], [[process complete task report - mail for us]]

## What it does
### delete task & work item from tfs (custom script)
Selects the triggering task when delete_task = 0 and tfs_tasknum is not empty. It sends an Azure DevOps DELETE for that work item in the Falcon project. If the DELETE returns an id, it PUTs p_LinkToTFS and p_tfs_tasknum to empty strings on the task.
- **Targets:** prtask.prid = trigger AND delete_task = 0 AND tfs_tasknum != '' (the project-type clause is in the OR branch, see issues)
- **Writes:** `Task.linktotfs` = empty [REST] · `Task.tfs_tasknum` = empty [REST]
- **Azure DevOps:** DELETE work item {tfs_tasknum} in dev.azure.com/AzCamtek/Falcon (api-version 7.1)
- **Calls:** Azure DevOps DELETE _apis/wit/workitems/{id}; REST PUT /ppm/rest/v1/projects/{project}/tasks/{task}
- **Hard-coded:** Azure org AzCamtek, project Falcon, api-version 7.1; login user 'admin'
- **Issues (agent-reported, verify in the XML):**
  - Operator precedence bug in the SQL: 'delete_task = 0 AND tfs_tasknum != '' OR tfs_tasknum != null AND object AND type_in' is not parenthesised, and the second branch is NULL, so the project-type and object filters are never applied.
  - Azure DELETE sends the work item to the recycle bin rather than destroying it (unless destroy is requested).
  - Inline bearer token in the script (redacted here); should be a stored credential.
  - Comment on the PUT says 'insert TFS Last Update' but the body clears the TFS link fields.
  - Session id is logged at INFO level (debug_flag defaults to 1).

## Prod compared with dev
Prod script: `25 - Camtek/GEL Scripts/Prod/TFS - delete task from project type feature.gel.xml` (no key values; rebuilt from the dev export plus the prod difference).
Source: **prod** script pasted by Yosef 2026-12-30, compared by reading with the **dev** export of 2026-11-24. The prod start condition and process settings were not checked.
- One functional difference: prod reads the Azure DevOps key from `ODF_CA_API_TOKEN` (`active = 1`, `api_id = 'tfs'`); dev has the key hard-coded.
- The project type filter (`type_in in ('2','7')`) has no effect in either, because of the missing parentheses and `!= null`. The start condition decides which projects are covered.

## Version with clear log messages (not installed yet)
Yosef chose **log changes only** on 2026-12-30 (a version that also changed the error handling was set aside; it is in the git history). **Not yet run in Clarity.** Tested outside it: same calls, same failures and same ERROR lines as the current prod script in 16 scenarios and 216 data combinations.
- Prod: `25 - Camtek/GEL Scripts/Prod/TFS - delete task from project type feature - logs only.gel.xml`. No dev version: it calls the live Azure project.
- Messages name the task, project and work item number, and say what to do next. The session ID is no longer logged. The task query also reads the task and project names, only for the messages.
- Azure and Clarity failures are logged as `WARN`, not `ERROR`, because an `ERROR` line is believed to put the process in error. So a run can still finish as Completed after a failed delete: look for warnings in the process messages.
- It cannot cover a task deleted before the script starts (`BPM-0519`, see [[TFS - delete task from project type On Going]]).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/TFS - delete task from project type feature.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
