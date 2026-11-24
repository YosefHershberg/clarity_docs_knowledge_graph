---
title: "Move Gant to On Going Status 3 CMM- JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Move_Gant_to_On_GoingJOB3CMM"]
process_code: "Move_Gant_to_On_GoingJOB3CMM"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: C
watches: []
writes_events: ["project.move_yn", "task.parent", "task.prexternalid"]
writes_sql: ["sequence.cmn_autonum"]
creates_tasks: true
gel_file: "25 - Camtek/GEL Scripts/Move Gant to On Going Status 3 CMM- JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Move Gant to On Going Status 3 CMM- JOB

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage C — Feature becomes a hammock|stage C]]

> Batch move for CMM features at status 3 (In Progress).

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object, so no auto-start. Runs on demand. No entry found in _Scheduled Jobs.xml.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.move_yn` → [[Move Gant to On Going]], [[Update feature properties for task in On Going]]
- `task create` → [[change name by on leave in task]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `sequence.cmn_autonum`

## What it does
### gel (custom script)
Batch move for CMM features at status 3 (In Progress). Selects type_in 2 features with cmtk_feature_status = 3, move_yn = 0, feature_type in (1,4), not locked, and copies to the type_in 6 On Going project. Same steps as the Status 2 CMM job, plus it writes the assigned group (multi-valued lookup assigned_group) as p_Assigned_Group on the summary task. It does not DELETE feature tasks.
- **Targets:** features type_in 2, cmtk_feature_status = 3, move_yn = 0, feature_type in ('1','4'), not in PRLOCK
- **Writes:** `Task.prexternalid (code)` = new CMN_AUTONUM value on matched feature tasks [REST] · `Project.move_yn` = true [REST] · `Task.(new summary task)` = POST under the feature with the feature fields and p_Assigned_Group [REST] · `Task.parentTask, feature fields, copy, dates, percentComplete` = as in the Status 2 CMM job [REST / copyTasksTo] · `Sequence.CMN_AUTONUM task prexternalid` = CALL CMN_AUTONUM_GET_NEXT_SP [SQL, no event]
- **Calls:** copyTasksTo (PUT /ppm/rest/v1/private/copyTasksTo/{ID_OnGoing}); POST /ppm/rest/v1/projects/{feature}/tasks; PUT /ppm/rest/v1/projects/{feature}/tasks/{prid}; PUT /ppm/rest/v1/projects/{ID_OnGoing}/tasks/{id}
- **Hard-coded:** type_in '2' and '6'; cmtk_feature_status '3' (In Progress); feature_type '1','4'; proj_term1 = 4039
- **Issues (agent-reported, verify in the XML):**
  - move_yn is set before the copy, so a failed copy is not retried and the Delete job would later remove the uncopied tasks.
  - The assigned-group value is built with a scalar sub-select on ODF_MULTI_VALUED_LOOKUPS; the JSON array string is inserted unescaped.
  - ID_OnGoing is rows[0] of an unordered SELECT.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Move Gant to On Going Status 3 CMM- JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
