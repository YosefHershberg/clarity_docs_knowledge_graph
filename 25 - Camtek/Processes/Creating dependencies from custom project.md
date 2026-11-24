---
title: "Creating dependencies from custom project"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Creating_dependencies_cus_PR"]
process_code: "Creating_dependencies_cus_PR"
mode: Active
primary_object: "Project"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["task.taskdependencies"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Creating dependencies from custom project.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Creating dependencies from custom project

Camtek **Active** process · object **Project** · on demand / manual

> Logs in to XOG, then selects dependency rows (prj_task_dependency) of tasks in the triggering project whose parent task has at least two dependencies, using DISTINCT ON (project, pr_dependency_id).

## Trigger
No auto-start. Run by hand (or by another process).

In words: Started on demand on a Project (ON_DEMAND, no start condition).

## What it does
### DeleteDependencies  (custom script)
Logs in to XOG, then selects dependency rows (prj_task_dependency) of tasks in the triggering project whose parent task has at least two dependencies, using DISTINCT ON (project, pr_dependency_id). For each row it sends a DELETE to /ppm/rest/v1/projects/{pid}/tasks/{parentTaskId}/taskDependencies/{dependencyId} and logs the result. A commented-out query for WBS predecessors is left in the script.
- **Targets:** prj_task_dependency rows for tasks of gel_objectInstanceId where the parent task has COUNT(*) >= 2 dependencies and the investment is active and odf_object_code = 'project'
- **Writes:** `Task dependency.taskDependencies (prj_task_dependency row)` = deleted [REST]
- **Calls:** REST DELETE /ppm/rest/v1/projects/{pid}/tasks/{tid}/taskDependencies/{depId}
- **Issues (agent-reported, verify in the XML):**
  - Only parent tasks with two or more dependencies are cleaned up, so single links remain and a rerun adds duplicates.
  - DISTINCT ON (project, pr_dependency_id) keeps one row per dependency id, which may skip other parent-task links that share the same pr_dependency_id.
  - Action name has a trailing space.

### Creating dependencies (custom script)
Logs in to XOG and selects the project's non-summary tasks (pristask = 1) ordered by wbs_nnbseq DESC with LEAD(prid) as next_task_id. For each row that has a next task it POSTs /ppm/rest/v1/projects/{pid}/tasks/{next_task_id}/taskDependencies with dependentTaskId = prid and depRelationship '1', then logs the response.
- **Targets:** prtask rows where prprojectid = gel_objectInstanceId and pristask = 1, with the LEAD window over wbs_nnbseq DESC; rows where next_task_id is null are skipped
- **Writes:** `Task dependency.taskDependencies (dependentTaskId = prid, depRelationship 1)` = one dependency per non-summary task pair in WBS order [REST]
- **Calls:** REST POST /ppm/rest/v1/projects/{pid}/tasks/{nextId}/taskDependencies
- **Hard-coded:** depRelationship '1'
- **Issues (agent-reported, verify in the XML):**
  - Not idempotent: links already created are not checked, so reruns duplicate them.
  - Response is logged but not checked.
  - Link direction (POST target is the WBS-preceding task with dependentTaskId set to the later task) should be confirmed against Clarity dependency semantics.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Creating dependencies from custom project.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
