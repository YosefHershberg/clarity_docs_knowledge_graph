---
title: "Machine type update from project object"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["MachineTypeUpdate"]
process_code: "MachineTypeUpdate"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: A
watches: ["project.machine_type", "project.type_in"]
writes_events: ["task.machine_type"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Machine type update from project object.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Machine type update from project object

Camtek **Active** process · object **Project** · auto-start on **update** of Project · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> Selects the feature's non-milestone tasks (pristask = 1, phase_milestone blank) and, through a UNION, the tasks of On Going investments (type_in in ('3','6')) whose feat_int points at the feature.

## Trigger
Start condition (verbatim from dev):
```
( ( Project Camtek Investment Type = 'Feature' ) and ( Project Machine Type != Project Machine Type [Previous Value] ) )
```

In words: Fires when a Feature project's Machine Type changes. Singleton: a new run is not started while one is already running.

Flow: START runs two actions in order: 'Change Machine type value on task' then 'Copy to tfs'. No branching; FINISH is reached unconditionally.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.machine_type` → [[Machine type update from task object - TFS]]

## What it does
### Change Machine type value on  task (custom script)
Selects the feature's non-milestone tasks (pristask = 1, phase_milestone blank) and, through a UNION, the tasks of On Going investments (type_in in ('3','6')) whose feat_int points at the feature. For each task it PUTs ppm/rest/v1/projects/{projectId}/tasks/{taskId} with p_machine_type set to the project's machine_type code, or null when blank.
- **Targets:** prtask.prprojectid = feature AND pristask = 1 AND phase_milestone blank, UNION tasks where odf_ca_task.feat_int = feature AND odf_ca_inv.type_in in ('3','6') AND pristask = 1 AND phase_milestone blank
- **Writes:** `Task.p_machine_type` = project machine_type code, or null [REST]
- **Calls:** PUT ppm/rest/v1/projects/{projectId}/tasks/{taskId}
- **Hard-coded:** type_in '3' and '6'; phase_milestone blank filter; XOG login user admin
- **Issues (agent-reported, verify in the XML):**
  - Writes p_machine_type on every task in the set even when unchanged, which fires task update events (task-side process is protected only by its Previous Value check).
  - Response of each PUT is parsed but not checked for success.

### Copy to tfs (custom script)
Same task population as the previous action but also requires tfs_tasknum not null and tool_required = 1. It resolves the machine type name from the MACHINE_TYPE lookup and PATCHes (POST with X-HTTP-Method-Override) the Azure DevOps work item with op add Camtek.MachineType = that name.
- **Targets:** same population as 'Change Machine type value on task' AND tfs_tasknum not null AND tool_required = 1
- **Azure DevOps:** PATCH workitems/{tfs_tasknum}: add /fields/Camtek.MachineType = machine type name
- **Calls:** PATCH ADO workitems/{tfs_tasknum} (method override)
- **Hard-coded:** Azure DevOps org AzCamtek, project Falcon, api-version 7.1-preview.3
- **Issues (agent-reported, verify in the XML):**
  - Tasks with tool_required = 0 are excluded, so clearing the project machine type does not clear Camtek.MachineType on their TFS items; the task-side process does clear those.
  - Response of the PATCH is parsed for id but failures are not acted on.
  - Bearer token is hardcoded in the script.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Machine type update from project object.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
