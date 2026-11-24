---
title: "Move Gant to On Going Status 2 CMM- JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Move_Gant_to_On_GoingJOBCMM"]
process_code: "Move_Gant_to_On_GoingJOBCMM"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: C
watches: []
writes_events: ["project.move_yn", "task.parent", "task.prexternalid", "task.proj_term2", "task.prpctcomplete", "task.prstart"]
writes_sql: ["sequence.cmn_autonum"]
creates_tasks: true
gel_file: "25 - Camtek/GEL Scripts/Move Gant to On Going Status 2 CMM- JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Move Gant to On Going Status 2 CMM- JOB

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage C — Feature becomes a hammock|stage C]]

> Batch version of the move for CMM features.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object, so no auto-start. Runs on demand. No entry for this process found in _Scheduled Jobs.xml.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.move_yn` → [[Move Gant to On Going]], [[Update feature properties for task in On Going]]
- `task.prpctcomplete` → [[Current Phase Termination Markup change]], [[Current Phase complete]], [[Current Phase was complete]], [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[case4 current phase G0]], [[case4 part2 Ready for Delivery is yes]], [[process complete task report - mail for us]], [[save baseline auto]], [[update Task when Completed change]], [[update actual by pct complete V2]]
- `task.prstart` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]
- `task create` → [[change name by on leave in task]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `sequence.cmn_autonum`

## What it does
### gel (custom script)
Batch version of the move for CMM features. Selects features (type_in 2) with cmtk_feature_status = 2 (Active), move_yn = 0, feature_type in (1,4), not locked in PRLOCK. For each feature it renames matching feature task codes with CMN_AUTONUM codes, PUTs p_move_yn = true on the feature, POSTs a summary task under the feature, PUTs the feature field set onto the feature tasks, re-parents level-1 tasks, copies all feature tasks to the On Going project (type_in 6) with copyTasksTo, and PUTs start, finish and ETC onto the matching On Going tasks. It does not DELETE feature tasks; cleanup is left to the matching Delete job.
- **Targets:** odf_ca_project join inv_investments join odf_ca_inv where ii.type_in = '2' and cmtk_feature_status in ('2') and move_yn = 0 and feature_type in ('1','4') and id not in PRLOCK
- **Writes:** `Task.prexternalid (code)` = new CMN_AUTONUM value on matched feature tasks [REST] · `Project.move_yn` = true [REST] · `Task.(new summary task)` = POST under the feature with the feature fields (no assigned group) [REST] · `Task.proj_term2 and feature fields` = copied from the feature [REST] · `Task.parentTask` = summary task id [REST] · `Task.(task copy)` = copyTasksTo On Going project (type_in 6) [copyTasksTo] · `Task.startDate, finishDate, etc on On Going copies` = from the feature [REST] · `Task.percentComplete` = 1 on On Going tasks not matched to an incomplete feature task [REST] · `Sequence.CMN_AUTONUM task prexternalid` = CALL CMN_AUTONUM_GET_NEXT_SP [SQL, no event]
- **Calls:** copyTasksTo (PUT /ppm/rest/v1/private/copyTasksTo/{ID_OnGoing}); POST /ppm/rest/v1/projects/{feature}/tasks; PUT /ppm/rest/v1/projects/{feature}/tasks/{prid}; PUT /ppm/rest/v1/projects/{ID_OnGoing}/tasks/{id}
- **Hard-coded:** type_in '2' (feature); type_in '6' (On Going CMM); cmtk_feature_status '2' (Active) in selection; feature_type '1' and '4'; proj_term1 = 4039
- **Issues (agent-reported, verify in the XML):**
  - move_yn is set before the copy and no DELETE or rollback follows a failed copy, so a failed copy leaves the feature flagged as moved and it is not selected again. The matching Delete job then removes its tasks.
  - Unparenthesised OR is not used in this file; the milestone filter is absent here (the ODF milestone filter appears only in the main process).
  - ID_OnGoing is rows[0] of an unordered SELECT.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Move Gant to On Going Status 2 CMM- JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
