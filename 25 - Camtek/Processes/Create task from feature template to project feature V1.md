---
title: "Create task from feature template to project feature V1"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["CreateTaskFromFeatureTemplV1"]
process_code: "CreateTaskFromFeatureTemplV1"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: create
schedule: []
prd_stage: A
watches: ["project.type_in"]
writes_events: ["project.feat_init", "project.linktotfs", "project.release_date_string", "project.tfs_num", "task.assignedresources", "task.copied", "task.linktotfs", "task.milestone", "task.prexternalid", "task.tfs_tasknum"]
writes_sql: []
creates_tasks: true
gel_file: "25 - Camtek/GEL Scripts/Create task from feature template to project feature V1.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Create task from feature template to project feature V1

Camtek **Active** process · object **Project** · auto-start on **create** of Project (one instance per event) · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> Same template-matching as 'Create task from feature template to project feature test', with the extra sup_validation match.

## Trigger
Start condition (verbatim from dev):
```
( Project Camtek Investment Type = 'Feature' )
```

In words: Fires when a Project of Camtek Investment Type Feature is created.

Flow: START runs three actions in order: 'create tasks in features object', then 'create in tfs', then 'Create milestone'. No branching; FINISH is reached unconditionally.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.feat_init` → [[Update feature properties for task in On Going]]
- `project.release_date_string` → [[TFS update project type feature and change name &status task v1]]
- `project.tfs_num` → [[Move feature and task when change Feature Type]], [[TFS update project type feature and change name &status task v1]]
- `task.tfs_tasknum` → [[Machine type update from task object - TFS]], [[TFS - delete task from project type On Going]], [[TFS - delete task from project type feature]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[create task - tfs project type On going]], [[process complete task report - mail for us]]
- `task create` → [[change name by on leave in task]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### create tasks in features object (custom script)
Same template-matching as 'Create task from feature template to project feature test', with the extra sup_validation match. Copies the matched feature template tasks into the project via PUT private/copyTasksTo, renumbers project tasks through CMN_AUTONUM_GET_NEXT_SP and REST PUT (code, assignedResources when init_proc = 1), then PUTs the project p_feat_init (feat_init or manager) and p_Release_date_string (from the task with proj_term1 = 4039).
- **Targets:** ci.type_in = '2' AND p.id = project AND template match (app_validation, sup_validation, feature_type, app_valid, proc_sw or blank sw_version) AND odf_template = 1
- **Writes:** `Task.copied task set` = template tasks copied into project [copyTasksTo] · `Task.code (prexternalid)` = next autonum value [REST] · `Task.assignedResources` = resource id when init_proc = 1 [REST] · `Project.p_feat_init` = feat_init or manager_id [REST] · `Project.p_Release_date_string` = month YYYY of task finish [REST]
- **Calls:** PUT ppm/rest/v1/private/copyTasksTo/{projectId}; PUT ppm/rest/v1/projects/{projectId}/tasks/{taskId}; PUT ppm/rest/v1/projects
- **Hard-coded:** proj_term1 = 4039; type_in '2'; object_id 664 and user_id 1 in the resource permission check
- **Issues (agent-reported, verify in the XML):**
  - Same invalid ChangeCode SQL as the test variant ('p.feat_init is null then ,' in the select list); the step will error after the copy has already run.
  - ResourceManagerRequirements rows[0] is referenced in a log line outside any guard, so a zero-row result throws.
  - Renumbers every project task, not only the copied ones.
  - No error handling around the copy or the renumber loop.

### create in tfs (custom script)
Selects the project (tfs_num is null, type_in '2', is_active) with name, code, schedule dates, commitment date, customer, territory, sw_version, manager, parent name, priority, project source and feature status, plus the non-milestone tasks with delete_task = 1 (TFS Active). Creates an ADO feature work item (POST workitems/$ClarityFeature) with Title, Clarity.Customer, Clarity.Territory, Clarity.Idstr (project code), TargetDate, StartDate, AreaPath, Camtek.ReleaseDate (commitment date), Description, ClarityVersions, ProjectRequest, ClarityMachineType, FeaturePriority, a Duplicate-Forward link to orig_tfs and System.State (feature status). It PATCHes AssignedTo from the manager email, PUTs the project with p_linktotfs and p_tfs_num, then for each active task POSTs an ADO task work item (Hierarchy-Reverse to the feature work item, AssignedTo, POCAssignedTo) and PUTs the task with p_tfs_tasknum and p_LinkToTFS.
- **Targets:** inv_investments/odf_ca_project id = project AND odf_ca_project.tfs_num IS NULL AND type_in '2' AND is_active = 1; tasks: prismilestone = 0, pristask = 1, delete_task = 1
- **Writes:** `Project.p_linktotfs` = ADO edit URL for new feature work item [REST] · `Project.p_tfs_num` = new ADO feature work item id [REST] · `Task.p_tfs_tasknum` = new ADO task work item id [REST] · `Task.p_LinkToTFS` = ADO edit URL for task work item [REST]
- **Azure DevOps:** POST workitems/$ClarityFeature (feature work item, fields listed in summary); PATCH AssignedTo (manager); POST workitems/$ClarityTask per active task, Hierarchy-Reverse to feature WI; PATCH AssignedTo and Clarity.POCAssignedTo per task
- **Calls:** POST ADO workitems/$ClarityFeature; POST ADO workitems/$ClarityTask; PATCH ADO (AssignedTo, POCAssignedTo); REST PUT ppm/rest/v1/projects (p_linktotfs, p_tfs_num); REST PUT ppm/rest/v1/projects/{projectId}/tasks/{taskId}
- **Hard-coded:** Azure DevOps org AzCamtek, project Falcon, api-version 7.1-preview.3, bypassRules=true; Feature type to area path mapping (1-5)
- **Issues (agent-reported, verify in the XML):**
  - Camtek.ClarityMachineType is set from the parent investment name (odf_assoc_parent_name), not from machine_type; the field name and value look mismatched.
  - Feature state is written to System.State from the feature status name, not a state value.
  - The project PUT (p_tfs_num) is a project update that can fire project update triggers.
  - Per-task loop: AssignedTo, POCAssignedTo and the PUT are not checked for success; a failed feature create leaves the loop running with createdId null guarded only by a later check.
  - Bearer token is hardcoded in the script.

### Create milestone (custom script)
Reads tfs_num and the feature status name for the project, then POSTs two milestone tasks to ppm/rest/v1/projects/{projectId}/tasks: 'Feature Completion - TFS No. {tfs_num} Status {status}' with p_phase_milestone = '2' and 'Ready For Validation - TFS No. {tfs_num} Status {status}' with p_phase_milestone = '1' (both isMilestone true, isLocked true, p_Delete_Task false). Each POST response is parsed for _internalId.
- **Targets:** odf_ca_project where id = project (tfs_num, cmtk_feature_status)
- **Writes:** `Task.milestone 'Feature Completion' (new task)` = isMilestone true, p_phase_milestone 2 [REST] · `Task.milestone 'Ready For Validation' (new task)` = isMilestone true, p_phase_milestone 1 [REST]
- **Calls:** POST ppm/rest/v1/projects/{projectId}/tasks (x2)
- **Hard-coded:** phase milestone lookup values 1 and 2; isLocked true, p_Delete_Task false
- **Issues (agent-reported, verify in the XML):**
  - Milestones are created every time the action runs with no existence check, so a re-run duplicates both milestones.
  - Milestone names look swapped against the phase lookup: 'Feature Completion' gets phase 2 (Validation Phase End) and 'Ready For Validation' gets phase 1 (Development Phase End); confirm intent.
  - Creating tasks fires task create triggers (create_task_project, create_task_OnGoing); the milestone filters in their SQL make them no-ops, but the start conditions still run.

## Known problem: no TFS number for DevOnly features (prod)
**prod**, checked in the process messages, audit trail and server logs on 2027-01-02.
- **Symptom:** a new feature with Feature Type `DevOnly` (code 5) gets its tasks and milestones but no *TFS Number*. Seen on CL00003583 and its duplicate CL00003584, created 2026-12-31. The run still shows *Completed*, because the script only logs the failure.
- **Error:** step *create in tfs*, `POST workitems/$ClarityFeature` returns 400: `TF401347: Invalid tree name given for work item -1, field 'System.AreaPath'`. The script sent `Falcon\SysCalib`.
- **Cause:** the script maps `feature_type = '5'` to `Falcon\SysCalib`, which Azure DevOps no longer accepts. Work items of DevOnly features are now under `Falcon\DevOnly` (prod bg log, 2027-01-02), so the area was most likely renamed. The same value still worked on 2026-11-18 (CL00003468, work item 134006), so the change was made between 2026-11-18 and 2026-12-31. Checked in Azure on 2027-01-02 (read-only area list): `Falcon\DevOnly` exists, `Falcon\SysCalib` does not, and the other five mapped areas exist.
- **Control:** CL00003585, created one minute after the failed run with area `Falcon\Feature`, succeeded with the same endpoint.
- **Fix (not applied yet):** map code 5 to `Falcon\\DevOnly`. Read in **prod** on 2027-01-02: this process (line 145), [[create task - tfs project type feature]] (line 100), [[create task - tfs project type On going]] (script *Create*, line 101) and [[TFS update project type feature and change name &status task v1]] (script *update fields tfs*, line 137) all still hold the old value. In the On going script the line also tests `p.feature_type` (the On Going project) where the other lines use `pp.feature_type` (the feature), so there it needs `pp` as well.
- **Prod script** of *create in tfs*: same as dev except that it reads the Azure key from `ODF_CA_API_TOKEN` (`api_id = 'tfs'`). Copy: `GEL Scripts/Prod/Create task from feature template to project feature V1 - create in tfs.gel.xml`; corrected version next to it (`- DevOnly area fix`). Prod also has an old hard-coded key in a commented-out line (redacted here), which the corrected version removes.
- Do not re-run this process to repair a feature: it copies the template tasks and creates the milestones again.
- **Unrelated 400:** [[Update Assigned Resources by Camtek Investment Type]] logs `Error : 400` on the same projects because it sends an empty resource ID (`"p_ass_res_filter": [ "" ]`) for a task. It does not affect the TFS number.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Create task from feature template to project feature V1.gel.xml` — 3 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
