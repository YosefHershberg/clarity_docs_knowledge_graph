---
title: "TFS update project type feature and change name &status task v1"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["TFS_UPDATE_PROJECTV1"]
process_code: "TFS_UPDATE_PROJECTV1"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: A
watches: ["project.cmtk_feature_status", "project.commitment_date", "project.customer_camtek", "project.description", "project.feature_type", "project.financial_status", "project.manager_id", "project.name", "project.odf_assoc_parent", "project.orig_tfs", "project.priority", "project.project_source", "project.release_date_string", "project.schedule_finish", "project.schedule_start", "project.sw_version", "project.territory_cam", "project.tfs_num", "project.type_in"]
writes_events: ["project.tfs_update"]
writes_sql: ["azure.system"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/TFS update project type feature and change name &status task v1.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# TFS update project type feature and change name &status task v1

Camtek **Active** process · object **Project** · auto-start on **update** of Project (one instance per event) · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> Loads the project's TFS and Camtek fields (name, schedule dates, HTML-escaped description, commitment date, priority, customer, territory, SW version, status and project-source lookup names, manager email, parent name, and an Area path derived from feature_type).

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( ( Project TFS Number != null ) and ( Project Financial Status = Project Financial Status [Previous Value] ) ) and ( ( ( ( ( ( ( ( ( ( ( ( ( ( Project Parent != Project Parent [Previous Value] ) or ( Project Project Name != Project Project Name [Previous Value] ) ) or ( Project Feature Type != Project Feature Type [Previous Value] ) ) or ( Project Start != Project Start [Previous Value] ) ) or ( Project Finish != Project Finish [Previous Value] ) ) or ( Project Ready For Delivery != Project Ready For Delivery [Previous Value] ) ) or ( Project Description != Project Description [Previous Value] ) ) or ( Project Customer != Project Customer [Previous Value] ) ) or ( Project Customer Territory != Project Customer Territory [Previous Value] ) ) or ( Project Priority != Project Priority [Previous Value] ) ) or ( Project SW Version != Project SW Version [Previous Value] ) ) or ( Project Project Initiator != Project Project Initiator [Previous Value] ) ) or ( Project Manager != Project Manager [Previous Value] ) ) or ( Project Parent != Project Parent [Previous Value] ) ) ) or ( Project Feature Status != Project Feature Status [Previous Value] ) ) or ( ( ( Project Original TFS Number != Project Original TFS Number [Previous Value] ) and ( Project Original TFS Number != '' ) ) and ( Project Original TFS Number != null ) ) ) or ( ( Project Commitment Date != Project Commitment Date [Previous Value] ) and ( ( Project Camtek Investment Type = 'Feature' ) or ( Project Camtek Investment Type = 'SW Project' ) ) ) )
```

In words: Fires on Project update when the TFS number is set and any of the tracked feature fields (parent, name, feature type, dates, Ready For Delivery, description, customer, territory, priority, SW version, initiator, manager, feature status, original TFS, or commitment date for Feature types) has changed.

Flow: START step with two gel actions run in order: 'update fields tfs' (project-level work item update), then 'Update tasks of feature' (per-task work item update).

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `project.cmtk_feature_status` ← [[Change feature status in project by prcompleate on going - JOB]], [[Move Gant to On Going]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]]
- `project.name` ← [[Feature Backlog new]]
- `project.release_date_string` ← [[Create task from feature template to project feature V1]], [[Create task from feature template to project feature test]], [[update delivery finish date - Job]]
- `project.territory_cam` ← [[Feature Backlog]], [[Update Customer Territory in Project]]
- `project.tfs_num` ← [[Create task from feature template to project feature V1]]

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `azure.system`

## What it does
### update fields tfs (custom script)
Loads the project's TFS and Camtek fields (name, schedule dates, HTML-escaped description, commitment date, priority, customer, territory, SW version, status and project-source lookup names, manager email, parent name, and an Area path derived from feature_type). It sends a PATCH-style JSON array to the Azure work item for the project's tfs_num, setting System.Title, Clarity.Customer, Clarity.Territory, Clarity.TargetDate, Clarity.StartDate, Camtek.ReleaseDate, Clarity.ReleaseDate, System.Description, Camtek.ClarityVersions, Camtek.ClarityMachineType, Clarity.FeaturePriority and Clarity.ProjectRequest. If cmtk_feature_status is 3 and valid_ready is 1 it sets System.State to RESOLVED, otherwise it sets the status field from the status name. If orig_tfs is set it adds a Duplicate-Forward relation. If a manager email exists it sets System.AssignedTo in a separate call. Finally it PUTs p_tfs_update = current date on the project.
- **Targets:** inv_investments.odf_object_code = 'project' AND id = trigger AND tfs_num IS NOT NULL AND ci.type_in IN ('2','7')
- **Writes:** `Project.tfs_update (p_tfs_update)` = current date [REST] · `Azure work item.System.State` = RESOLVED or status name [REST, no event]
- **Azure DevOps:** PATCH/POST dev.azure.com/AzCamtek/Falcon _apis/wit/workitems/{tfs_num}: System.Title, Clarity.Customer, Clarity.Territory, Clarity.TargetDate, Clarity.StartDate, Camtek.ReleaseDate, Clarity.ReleaseDate, System.Description, Camtek.ClarityVersions, Camtek.ClarityMachineType, Clarity.FeaturePriority, Clarity.ProjectRequest, System.AreaPath, System.State, relation Duplicate-Forward to orig_tfs; System.AssignedTo on the same work item (separate call)
- **Calls:** Azure DevOps work item update; REST PUT /ppm/rest/v1/projects (p_tfs_update)
- **Hard-coded:** Azure org AzCamtek, project Falcon, api-version 7.1-preview.3, bypassRules=true; Area paths Falcon\CMM Feature etc.; feature_type code mapping 1-5 to area names; cmtk_feature_status 3 and valid_ready 1 for RESOLVED; login user 'admin'; type_in '2','7'
- **Issues (agent-reported, verify in the XML):**
  - Uses HTTP POST for an Azure work item update where the comment says PATCH; Azure work item updates normally require PATCH with JSON Patch, so verify the call succeeds.
  - Line ~419: the duplicate-link response is read through prjGson (the earlier response) instead of prjGson1, so createdIdDup is wrong.
  - feature_type 5 maps to 'SysCalib' but the FEATURE_TYPE lookup in the Data Model lists 5 as DevOnly; codes 6 and 7 fall through to 'Falcon\Feature'. Verify the mapping.
  - The trigger condition repeats 'Project Parent != Project Parent [Previous Value]' and includes a 'Financial Status = previous' clause that is probably a no-op; the condition is truncated in extraction.
  - Postgres-only SQL (TO_CHAR(NOW()), CAST AS numeric).
  - Session id is logged at INFO level (debug_flag defaults to 1).

### Update tasks of feature (custom script)
For each task of the project that has a tfs_tasknum different from the project tfs_num, it PATCHes the task work item: the name becomes 'task name - project name'. It sets System.State to RESOLVED when the task's parent_feat_stat is 3 and valid_ready1 is 1, otherwise it sets the status from the parent_feat_stat lookup name. It then sets the task's POC assignee in a separate call and writes the process log.
- **Targets:** odf_ca_project.id = trigger AND tfs_num IS NOT NULL AND ot.tfs_tasknum IS NOT NULL AND ot.tfs_tasknum != '' AND ot.tfs_tasknum != p.tfs_num
- **Writes:** `Azure work item (task).System.Title, System.State, Camtek status field, AssignedTo (POC)` = from task and project [REST, no event]
- **Azure DevOps:** PATCH dev.azure.com/AzCamtek/Falcon _apis/wit/workitems/{task tfs_tasknum}: title, state/status, and POC AssignedTo
- **Calls:** Azure DevOps work item update (per task)
- **Hard-coded:** Azure org AzCamtek, project Falcon; parent_feat_stat '3' and valid_ready1 = 1 for RESOLVED
- **Issues (agent-reported, verify in the XML):**
  - The status branch reads TaskstDate.rows[0].valid_ready1 and parent_feat_stat inside the per-row loop, so every task uses the first row's values instead of its own (rowQ).
  - Comment above the PATCH says 'task_poc_name' but the call sets the title and state.
  - Session id is logged at INFO level (debug_flag defaults to 1).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/TFS update project type feature and change name &status task v1.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
