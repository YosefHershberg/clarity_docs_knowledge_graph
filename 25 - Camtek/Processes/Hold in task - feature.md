---
title: "Hold in task - feature"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["holdInTakFeat"]
process_code: "holdInTakFeat"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["parent.odf_object_code", "task.hold_task"]
writes_events: ["task.copy", "task.name"]
writes_sql: []
creates_tasks: true
gel_file: "25 - Camtek/GEL Scripts/Hold in task - feature.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Hold in task - feature

Camtek **Active** process · object **Task** · auto-start on **update** of Task

> Selects the held task (not a milestone, pristask = 1, hold_task = 1) with its feature investment and the odf_ca_task extras (Origin_fin, Origin_dur, feature_status, fea_bug, delete_task).

## Trigger
Start condition (verbatim from dev):
```
( ( ( Investment (Task Parent) Object = 'Features' ) and ( Task Hold Task = 1 ) ) and ( Task Hold Task != Task Hold Task [Previous Value] ) )
```

In words: Starts when a Task under a Features investment has Hold Task set to 1, changed from a different value.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task create` → [[change name by on leave in task]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### gel (custom script)
Selects the held task (not a milestone, pristask = 1, hold_task = 1) with its feature investment and the odf_ca_task extras (Origin_fin, Origin_dur, feature_status, fea_bug, delete_task). Builds the copy name '<name> Continue', start = tomorrow, finish = CASE result (now + 1 day when prfinish <= now + 1 day, otherwise prfinish), and reads assignees from ODF_MULTI_VALUED_LOOKUPS (attribute assigned_resources) as a JSON array. POSTs /ppm/rest/v1/custFeaturess/{feature}/tasks to create the copy (percentComplete 0, p_Delete_Task, previousSibling = held task, plus p_origin_fin, p_Origin_Dur, p_feature_status, p_fea_bug when non-empty). Then PUTs the held task: name '<name> Before Hold', finishDate = now, percentComplete 1.
- **Targets:** PRTASK WHERE prid = gel_objectInstanceId AND prismilestone = 0 AND pristask = 1 AND hold_task = 1, joined to odf_ca_task and odf_ca_features; assignees from ODF_MULTI_VALUED_LOOKUPS WHERE attribute='assigned_resources' AND object='task'.
- **Writes:** `Task.copy: name, startDate, finishDate, assignedResources, percentComplete 0, p_Delete_Task, previousSibling, p_origin_fin, p_Origin_Dur, p_feature_status, p_fea_bug` = copy of held task on the feature [REST] · `Task.name, finishDate, percentComplete on held task` = name + ' Before Hold'; finishDate = now; percentComplete 1 [REST]
- **Calls:** REST POST /ppm/rest/v1/custFeaturess/{featureId}/tasks; REST PUT /ppm/rest/v1/custFeaturess/{featureId}/tasks/{taskId}
- **Hard-coded:** suffix ' Continue' and ' Before Hold'; start = tomorrow (now + 1 day); percentComplete 0 on copy, 1 on held task
- **Issues (agent-reported, verify in the XML):**
  - finishTask CASE returns the later of now + 1 day and prfinish, although the column alias suggests a minimum; check intent
  - Request body is assembled from fragments with trailing commas; a null value in an optional field would break the JSON
  - A stray ',' text node is left after the final PUT inside the if-block
  - PUT of the held task runs even if the copy POST failed (response only logged)
  - days_since_start and complete are selected but unused

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Hold in task - feature.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
