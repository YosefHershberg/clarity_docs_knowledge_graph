---
title: "Create task from feature template to project feature test"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["CreateTaskFromFeatureTempltest"]
process_code: "CreateTaskFromFeatureTempltest"
mode: Active
primary_object: "Project"
trigger: on-demand
start_event: none
schedule: []
prd_stage: A
watches: []
writes_events: ["project.feat_init", "project.release_date_string", "task.assignedresources", "task.copied", "task.prexternalid"]
writes_sql: ["autonum.cmn_autonum_get_next_sp"]
creates_tasks: true
gel_file: "25 - Camtek/GEL Scripts/Create task from feature template to project feature test.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Create task from feature template to project feature test

Camtek **Active** process · object **Project** · on demand / manual · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> For the project (gel_objectInstanceId, type_in = '2' Feature) it finds feature templates (odf_ca_features joined to inv_investments with odf_template = 1) matching on app_validation, feature_type, app_valid and proc_sw (multi-valued lookup 

## Trigger
No auto-start. Run by hand (or by another process).

In words: Started on demand against a Project (no start condition, no scheduled job in _Scheduled Jobs.xml). Intended as a test variant of the V1 process.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.feat_init` → [[Update feature properties for task in On Going]]
- `project.release_date_string` → [[TFS update project type feature and change name &status task v1]]
- `task create` → [[change name by on leave in task]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `autonum.cmn_autonum_get_next_sp`

## What it does
### create tasks in features object (custom script)
For the project (gel_objectInstanceId, type_in = '2' Feature) it finds feature templates (odf_ca_features joined to inv_investments with odf_template = 1) matching on app_validation, feature_type, app_valid and proc_sw (multi-valued lookup equal to the project sw_version, or no proc_sw and blank project sw_version). It collects the template task ids and calls PUT ppm/rest/v1/private/copyTasksTo/{projectId} to copy them into the project. It then runs a query (ChangeCode) over all project tasks, and for each row calls CMN_AUTONUM_GET_NEXT_SP('task','prexternalid') and PUTs the task code (prexternalid) to next_value, with assignedResources set to the resource-manager resource when init_proc = 1. Finally it PUTs the project p_feat_init and p_Release_date_string (month/year text from the task with proj_term1 = 4039).
- **Targets:** ci.type_in = '2' AND p.id = project AND template match on app_validation, feature_type, app_valid, proc_sw/sw_version AND i.odf_template = 1 AND prtask on feature
- **Writes:** `Task.copied task set` = template tasks copied into project [copyTasksTo] · `Task.code (prexternalid)` = next autonum value [REST] · `Task.assignedResources` = resource id (when init_proc = 1) [REST] · `Autonum.CMN_AUTONUM_GET_NEXT_SP task.prexternalid` = advances sequence [SQL, no event] · `Project.p_feat_init` = feat_init, else manager_id (resolved to resource id) [REST] · `Project.p_Release_date_string` = month YYYY of task finish (+1 month when day >= 20) [REST]
- **Calls:** PUT ppm/rest/v1/private/copyTasksTo/{projectId}; PUT ppm/rest/v1/projects/{projectId}/tasks/{taskId} (code, assignedResources); PUT ppm/rest/v1/projects (p_feat_init, p_Release_date_string)
- **Hard-coded:** proj_term1 = 4039 (ready-for-delivery marker); type_in '2'; object_id 664 and user_id 1 in the resource permission check; autonum object 'task', attribute 'prexternalid', scope NIKU.ROOT
- **Issues (agent-reported, verify in the XML):**
  - The ChangeCode SQL is not valid as exported: a stray line 'p.feat_init is null then ,' sits inside the select list, so the query will error and the code and feat_init steps will not run.
  - The ResourceManagerRequirements log line reads rows[0] without a guard; if the query returns no rows the script throws.
  - ChangeCode returns every task of the project (left join prtask on the project), so the step renumbers all tasks, not just the copied ones.
  - The autonum CALL runs once per task and the code written is the value read after the call; the off-by-one behaviour should be verified against CMN_AUTONUM_GET_NEXT_SP semantics.
  - No error handling around the copy, the renumbering, or the project PUT.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Create task from feature template to project feature test.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
