---
title: "create task - tfs project type feature"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["create_task_project"]
process_code: "create_task_project"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: create
schedule: []
prd_stage: A
watches: ["parent.move_yn", "parent.odf_object_code", "parent.type_in"]
writes_events: ["task.feature_status", "task.linktotfs", "task.tfs_tasknum"]
writes_sql: []
creates_tasks: true
gel_file: "25 - Camtek/GEL Scripts/create task - tfs project type feature.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# create task - tfs project type feature

Camtek **Active** process · object **Task** · auto-start on **create** of Task (one instance per event) · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> Reads the new task (prid = gel_objectInstanceId, non-milestone, pristask = 1) with its parent project (must have tfs_num not null) and builds the Azure DevOps work item body: Title = task name + ' - ' + project name, Clarity.Idstr = prexter

## Trigger
Start condition (verbatim from dev):
```
( ( ( Investment (Task Parent) Object = 'Project' ) and ( ( Investment (Task Parent) Camtek Investment Type = 'Feature' ) or ( Investment (Task Parent) Camtek Investment Type = 'SW Project' ) ) ) and ( Investment (Task Parent) Moved To On Going = 0 ) )
```

In words: Fires when a Task is created under a Project whose Camtek Investment Type is Feature or SW Project and which has not been moved to On Going.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task create (copyTasksTo / POST)` ← [[Copying tasks from On Going to Feature Not transfer correctly - TIFULI]], [[Create task from feature template to project feature V1]], [[Create task from feature template to project feature test]], [[Hold in Task]], [[Hold in task - feature]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move Gant to On Going Status 3 CMM- JOB]], [[Move Gant to On Going Status 3- JOB]], [[Move feature and task when change Feature Type]], [[Move project feature to Non Active and create tasks - JOB]], [[create task - tfs project type On going]], [[import task from feature to project]], [[הוספת אבני דרך לפיצ'רים קיימים]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.feature_status` → [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]]
- `task.tfs_tasknum` → [[Machine type update from task object - TFS]], [[TFS - delete task from project type On Going]], [[TFS - delete task from project type feature]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[create task - tfs project type On going]], [[process complete task report - mail for us]]
- `task create` → [[change name by on leave in task]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### Create (custom script)
Reads the new task (prid = gel_objectInstanceId, non-milestone, pristask = 1) with its parent project (must have tfs_num not null) and builds the Azure DevOps work item body: Title = task name + ' - ' + project name, Clarity.Idstr = prexternalid, a Hierarchy-Reverse link to the project's tfs_num, and optional TargetDate (prfinish), StartDate (prstart), PercentComplete, Description (HTML-escaped), TaskPriority (lookup name), TaskStatus (prTaskStatus name), System.State (feature status name from parent_feat_stat) and System.AreaPath (from project feature_type). It POSTs a new work item, then PATCHes (POST with X-HTTP-Method-Override) System.AssignedTo from the first assignment's resource email and Clarity.POCAssignedTo from task_poc, then PUTs the task with p_tfs_tasknum (new work item id), p_LinkToTFS and p_feature_status = '2'.
- **Targets:** prtask.prid = gel_objectInstanceId AND prismilestone = 0 AND pristask = 1 AND odf_ca_project.tfs_num is not null
- **Writes:** `Task.p_tfs_tasknum` = new Azure DevOps work item id [REST] · `Task.p_LinkToTFS` = https://dev.azure.com/AzCamtek/Falcon/_workitems/edit/{id} [REST] · `Task.p_feature_status` = 2 [REST]
- **Azure DevOps:** POST workitems/$ClarityTask: Title, Clarity.Idstr, Clarity.TargetDate, Clarity.StartDate, Clarity.PercentComplete, System.Description, Clarity.TaskPriority, Clarity.TaskStatus, System.State, System.AreaPath, Hierarchy-Reverse link to parent tfs_num; PATCH via POST override: System.AssignedTo; PATCH via POST override: Clarity.POCAssignedTo
- **Calls:** POST ADO workitems/$ClarityTask; PATCH ADO (AssignedTo); PATCH ADO (POCAssignedTo); REST PUT ppm/rest/v1/projects/{projectId}/tasks/{taskId}
- **Hard-coded:** Azure DevOps org AzCamtek, project Falcon, api-version 7.1-preview.3; Area path mapping feature_type 1-5 to Falcon\CMM Feature, Falcon\Configurator, Falcon\Secs Gem, Falcon\CMM Bug, Falcon\SysCalib (default Falcon\Feature)
- **Issues (agent-reported, verify in the XML):**
  - System.State is set from the feature status name (CAMTEK_FEATURE_STATUS) rather than a task state, so the ADO state carries a feature-level value.
  - The AssignedTo and POCAssignedTo PATCH calls and the final PUT do not check success; a failed PATCH is silent.
  - Title and Description are escaped only partially (quotes and angle brackets); a newline or backslash in a task name can break the JSON body.
  - Stray REPLACE(..., '', '"') with an empty search string is a no-op left over from an edit.
  - Bearer token is hardcoded in the script.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/create task - tfs project type feature.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
