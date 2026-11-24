---
title: "Copying tasks from On Going to Feature Not transfer correctly - TIFULI"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["CopyingTasksFromOnGoing"]
process_code: "CopyingTasksFromOnGoing"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: F
watches: []
writes_events: ["task.task"]
writes_sql: []
creates_tasks: true
gel_file: "25 - Camtek/GEL Scripts/Copying tasks from On Going to Feature Not transfer correctly - TIFULI.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Copying tasks from On Going to Feature Not transfer correctly - TIFULI

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage F — Closing a feature|stage F]]

> Logs in to XOG. The SQL selects On Going tasks (investments with type_in in ('3','6')) whose odf_ca_task.parent_feat_stat = '4' (Completed) and tfs_parent is not null, together with the target feature id from feat_int.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object and no scheduled job in _Scheduled Jobs.xml; runs on demand only.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task create` → [[change name by on leave in task]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### gel (custom script)
Logs in to XOG. The SQL selects On Going tasks (investments with type_in in ('3','6')) whose odf_ca_task.parent_feat_stat = '4' (Completed) and tfs_parent is not null, together with the target feature id from feat_int. For each row it calls PUT ppm/rest/v1/private/copyTasksTo/{featureId} with srcProjectID = the On Going project and srcTaskIDList containing the task internal id, then calls DELETE ppm/rest/v1/projects/{onGoingId}/tasks/{taskId} on the On Going original. The task is moved from On Going to the feature.
- **Targets:** On Going tasks (odf_ca_inv.type_in in ('3','6')) with odf_ca_task.parent_feat_stat = '4' AND tfs_parent is not null AND feat_int not null (target feature)
- **Writes:** `Task.task copy (new task on feature)` = copy of the On Going task [copyTasksTo] · `Task.task (On Going original)` = deleted [REST]
- **Calls:** PUT ppm/rest/v1/private/copyTasksTo/{featureId}; DELETE ppm/rest/v1/projects/{onGoingId}/tasks/{taskId}
- **Hard-coded:** Investment types '3' and '6'; parent_feat_stat '4' (Completed); XOG login user admin
- **Issues (agent-reported, verify in the XML):**
  - No check that the copyTasksTo call succeeded before DELETE runs on the On Going original; a failed copy (non-200) still deletes the source task, which is a data-loss risk.
  - One copyTasksTo and one DELETE per task row instead of batching.
  - The copy creates a task on the feature, which fires create_task_project (feature parent, not moved to On Going); the chain runs on every moved task.
  - Stray comma text node after the loop (harmless).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Copying tasks from On Going to Feature Not transfer correctly - TIFULI.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
