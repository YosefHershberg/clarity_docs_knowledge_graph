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

## Prod compared with dev
**Prod has run a new script since 2026-12-30** (see *Version with clear error messages* below). The comparison here is about the script prod ran before that: `25 - Camtek/GEL Scripts/Prod/TFS - delete task from project type On Going - before 2026-12-30.gel.xml` (no key values; use it to go back).
Source: **prod** script pasted by Yosef 2026-12-27 and again, unchanged, 2026-12-30, compared by reading with the **dev** export of 2026-11-24. The prod start condition and process settings were not checked.
- One functional difference: prod reads the Azure DevOps key from `ODF_CA_API_TOKEN` (`'Bearer ' || p_key`, where `active = 1` and `api_id = 'tfs'`, first row used, no check that a row was found); dev has the key hard-coded.
- The query's missing AND/OR parentheses are the same in prod. The OR branch is never true (`!= null`), so the query still returns only the triggering task; the type and parent checks rely on the start condition.

## Known failure: task deleted before the process runs
Source: **prod**, process messages and Global Audit Trail read 2026-12-27 (instance 8013970, 2026-12-23 08:31).
- Error: `BPM-0545`, caused by `BPM-0519: ... Object with name 'thisTask' refers to object 'task' bound to the instance '5402481' is not found`. The stack stops in `ExecuteCustomAction` / `RuntimeObject.refreshObject`, so the engine failed **before** the GEL script started. No script change can prevent it.
- Audit trail: a user set *TFS Active/Non Active* 1 → 0 at 08:31 and deleted the same task (*QA Validation on 10.0 Rel Branch - VL*) at 08:31. The match with task 5402481 is by time and values; the audit search does not find the internal id.
- *TFS Number* was still 136748 when the task was deleted, so this run did not delete the Azure work item. It is probably orphaned (not checked in Azure). Control case: another task was set Non Active by the same user at 08:28, the admin session cleared its *TFS Number* (136747) and *TFS Link* at 08:28, and only then was it deleted. The failed task has no such clearing entry.
- Retry cannot work, because the task no longer exists. Cancel the run and handle the work item in Azure DevOps by hand.
- Prevention: after setting Non Active, wait until *TFS Number* is empty, then delete the task.

## Version with clear error messages (in prod since 2026-12-30)
Uploaded to **prod** by Yosef on 2026-12-30 (told by Yosef; not checked in prod). No run in Clarity has been checked yet. Tested outside Clarity with Apache Jelly, a test database and a fake Azure/Clarity server: it makes the same Azure and Clarity calls as the previous prod script, except when the Clarity login fails.
- Prod: `25 - Camtek/GEL Scripts/Prod/TFS - delete task from project type On Going.gel.xml` (Azure key from `ODF_CA_API_TOKEN`).
- Dev: `25 - Camtek/GEL Scripts/TFS - delete task from project type On Going - clear errors (dev test).gel.xml`. Not known to be installed in dev. It has no Azure call; `simAzureCode` sets the answer to simulate (200, 404, 401, 500).
- Each failure logs one `ERROR` line with the reason, task, project, work item number and what to do next. Covered: database, task query, Clarity login, missing token, Azure 401/403/404/other/no answer, and Azure deleted but Clarity not updated.
- Behaviour changes: the Clarity login is checked before the Azure delete; a failed Clarity update now puts the process in error; nothing to delete, or a task deleted during the run, is a `WARN`; the session ID is no longer logged. The query keeps only the conditions that had an effect.
- A version of the earlier prod script with only the log messages changed also exists, not installed: `25 - Camtek/GEL Scripts/Prod/TFS - delete task from project type On Going - logs only.gel.xml`.
- It does not change the `BPM-0519` case above, which fails before the script starts.
- In stock Apache Jelly, a Java exception inside `${...}` or `core:expr` gives an empty value and is **not** caught by `core:catch`. The script therefore also checks for empty values. Not confirmed in Clarity's own Jelly.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/TFS - delete task from project type On Going.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
