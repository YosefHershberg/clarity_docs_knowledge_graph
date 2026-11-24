---
title: "DeleteDependencies - project"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["DeleteDeppro"]
process_code: "DeleteDeppro"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["project.is_active"]
writes_events: ["task.taskdependencies"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/DeleteDependencies - project.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# DeleteDependencies - project

Camtek **Active** process · object **Project** · auto-start on **update** of Project

> Logs in to XOG and selects every dependency row (prj_task_dependency) of tasks in the triggering project when the investment is inactive (is_active = 0).

## Trigger
Start condition (verbatim from dev):
```
( ( Project Active = 0 ) and ( Project Active != Project Active [Previous Value] ) )
```

In words: Fires when a Project is deactivated (Active changes to 0).

## What it does
### gel (custom script)
Logs in to XOG and selects every dependency row (prj_task_dependency) of tasks in the triggering project when the investment is inactive (is_active = 0). For each row it sends a DELETE to /ppm/rest/v1/projects/{pid}/tasks/{parentTaskId}/taskDependencies/{dependencyId} and logs the result.
- **Targets:** prj_task_dependency rows of tasks in gel_objectInstanceId where INV_INVESTMENTS.IS_ACTIVE = 0 and odf_object_code = 'project', DISTINCT ON (project, pr_dependency_id)
- **Writes:** `Task dependency.taskDependencies (prj_task_dependency row)` = deleted [REST]
- **Calls:** REST DELETE /ppm/rest/v1/projects/{pid}/tasks/{tid}/taskDependencies/{depId}; XOG login
- **Issues (agent-reported, verify in the XML):**
  - Deletes every dependency of the project, with no filter comparable to the job variant.
  - DISTINCT ON (project, pr_dependency_id) may skip some dependency rows that share a pr_dependency_id.
  - IS_ACTIVE is unqualified in the query.
  - Comments say insert TFS Last Update; the call deletes dependencies (copy-paste).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/DeleteDependencies - project.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
