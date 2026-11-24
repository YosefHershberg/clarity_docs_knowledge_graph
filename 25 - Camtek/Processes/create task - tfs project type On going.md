---
title: "create task - tfs project type On going"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["create_task_OnGoing"]
process_code: "create_task_OnGoing"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: create
schedule: []
prd_stage: D
watches: ["parent.odf_object_code", "parent.type_in", "task.delete_task", "task.tfs_tasknum"]
writes_events: ["task.feat_init1", "task.feat_int", "task.feature_status", "task.linktotfs", "task.parent_link", "task.tfs_tasknum", "task.valid_ready1"]
writes_sql: []
creates_tasks: true
gel_file: "25 - Camtek/GEL Scripts/create task - tfs project type On going.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# create task - tfs project type On going

Camtek **Active** process · object **Task** · auto-start on **create** of Task (one instance per event) · PRD [[Feature Lifecycle#Stage D — Managing the hammock: TFS processes|stage D]]

> Finds the feature project this task belongs to: the project whose tfs_num equals the tfs_parent of the level-1 summary task above the new task in DWH_INV_TASK_HIERARCHY_V.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( Investment (Task Parent) Object = 'Project' ) and ( Task TFS Active/Non Active = 1 ) ) and ( ( Task TFS Number = null ) or ( Task TFS Number = '' ) ) ) and ( ( Investment (Task Parent) Camtek Investment Type = 'On Going CMM' ) or ( Investment (Task Parent) Camtek Investment Type = 'On Going Feature' ) ) )
```

In words: Fires when a Task is created under a Project of type On Going CMM or On Going Feature, the task is TFS Active, and the task has no TFS number yet.

Flow: START runs two actions in order: 'Insert details' (InsertDetails) then 'Create'. No branching; FINISH is reached unconditionally.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.tfs_tasknum` ← [[Create task from feature template to project feature V1]], [[TFS - delete task from project type On Going]], [[TFS - delete task from project type feature]], [[create task - tfs project type feature]]
- `task create (copyTasksTo / POST)` ← [[Copying tasks from On Going to Feature Not transfer correctly - TIFULI]], [[Create task from feature template to project feature V1]], [[Create task from feature template to project feature test]], [[Hold in Task]], [[Hold in task - feature]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move Gant to On Going Status 3 CMM- JOB]], [[Move Gant to On Going Status 3- JOB]], [[Move feature and task when change Feature Type]], [[Move project feature to Non Active and create tasks - JOB]], [[create task - tfs project type feature]], [[import task from feature to project]], [[הוספת אבני דרך לפיצ'רים קיימים]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.feat_int` → [[Population of the Validation field in the Features object On Going - change No]]
- `task.feature_status` → [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]]
- `task.tfs_tasknum` → [[Machine type update from task object - TFS]], [[TFS - delete task from project type On Going]], [[TFS - delete task from project type feature]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[process complete task report - mail for us]]
- `task.valid_ready1` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]
- `task create` → [[change name by on leave in task]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### Insert details (custom script)
Finds the feature project this task belongs to: the project whose tfs_num equals the tfs_parent of the level-1 summary task above the new task in DWH_INV_TASK_HIERARCHY_V. It then PUTs the new task with feature linkage fields: p_parent_link (feature URL), p_feat_int (feature id), p_valid_ready1, p_cust_ready1, and, when present, p_feat_init1, p_tfs_parent, p_SW_version, p_Feature_priority, p_commitment_date, p_parent_Feat_stat, p_LinkToTFS and p_orig_tfstask.
- **Targets:** the project whose tfs_num = tfs_parent of the pristask=0, prwbslevel=1 ancestor of the new task (via DWH_INV_TASK_HIERARCHY_V)
- **Writes:** `Task.p_parent_link` = feature project URL [REST] · `Task.p_feat_int` = feature project id [REST] · `Task.p_valid_ready1 / p_cust_ready1` = feature booleans [REST] · `Task.p_feat_init1, p_tfs_parent, p_SW_version, p_Feature_priority, p_commitment_date, p_parent_Feat_stat, p_LinkToTFS, p_orig_tfstask` = copied from feature project (only when non-empty) [REST]
- **Calls:** REST PUT ppm/rest/v1/projects/{projectId}/tasks/{taskId}
- **Hard-coded:** XOG login user admin
- **Issues (agent-reported, verify in the XML):**
  - Relies on a nested summary-task lookup; if no level-1 ancestor exists the SQL returns no row and the action silently does nothing.
  - Second action 'Create' runs on the same event; the ordering is positional, not enforced.
  - The PUT response is not checked for success.

### Create (custom script)
Reads the new task (non-milestone, pristask = 1) with tfs_parent not null, the feature name from feat_int, and the project. Builds an ADO work item POST: Title = task name + ' - ' + feature name (escaped), Clarity.Idstr, Hierarchy-Reverse link to the feature's TFS parent (tfs_parent), optional TargetDate, StartDate, PercentComplete, AreaPath, Description, TaskPriority and TaskStatus. System.State is RESOLVED when the status is 'In Progress' and valid_ready1 = 1, otherwise the feature status name. It then PATCHes AssignedTo (first assignment email) and POCAssignedTo (task_poc email) and PUTs the task with p_tfs_tasknum, p_LinkToTFS and p_feature_status = '2'.
- **Targets:** prtask.prid = gel_objectInstanceId AND prismilestone = 0 AND pristask = 1 AND odf_ca_task.tfs_parent is not null
- **Writes:** `Task.p_tfs_tasknum` = new ADO work item id [REST] · `Task.p_LinkToTFS` = ADO edit URL for new id [REST] · `Task.p_feature_status` = 2 [REST]
- **Azure DevOps:** POST workitems/$ClarityTask with fields above and Hierarchy-Reverse to feature tfs_parent; PATCH AssignedTo; PATCH Clarity.POCAssignedTo
- **Calls:** POST ADO workitems/$ClarityTask; PATCH ADO (AssignedTo); PATCH ADO (POCAssignedTo); REST PUT ppm/rest/v1/projects/{projectId}/tasks/{taskId}
- **Hard-coded:** Azure DevOps org AzCamtek, project Falcon, api-version 7.1-preview.3; Area path mapping by feature_type 1-5
- **Issues (agent-reported, verify in the XML):**
  - Area path bug: the CASE maps feature_type '5' using p.feature_type (the On Going project) while the other branches use pp.feature_type (the feature); SysCalib area depends on the wrong project.
  - System.State is set to the feature status name (or RESOLVED) rather than a real task state.
  - A stray REPLACE(..., '', '"') with an empty search string is a no-op.
  - AssignedTo, POCAssignedTo and the final PUT are not checked for success.
  - Bearer token is hardcoded in the script.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/create task - tfs project type On going.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
