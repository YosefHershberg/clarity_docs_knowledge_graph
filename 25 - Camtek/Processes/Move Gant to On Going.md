---
title: "Move Gant to On Going"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Move_Gant"]
process_code: "Move_Gant"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: C
watches: ["project.cmtk_feature_status", "project.move_yn", "project.reopen", "project.type_in"]
writes_events: ["project.cmtk_feature_status", "project.move_yn", "task.parent", "task.prexternalid", "task.proj_term2", "task.prpctcomplete", "task.prstart"]
writes_sql: ["sequence.cmn_autonum"]
creates_tasks: true
gel_file: "25 - Camtek/GEL Scripts/Move Gant to On Going.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Move Gant to On Going

Camtek **Active** process · object **Project** · auto-start on **update** of Project · PRD [[Feature Lifecycle#Stage C — Feature becomes a hammock|stage C]]

> Selects the feature's own tasks that share a prexternalid with a task in the matching On Going project (type_in 6 for feature_type 1 or 4, else 3).

## Trigger
Start condition (verbatim from dev):
```
( ( ( Project Camtek Investment Type = 'Feature' ) and ( Project Moved To On Going = 0 ) ) and ( ( ( Project Feature Status = 'Active' ) and ( Project Feature Status != Project Feature Status [Previous Value] ) ) or ( ( ( Project Reopen = 1 ) and ( Project Reopen != Project Reopen [Previous Value] ) ) and ( ( ( Project Feature Status = 'Completed' ) or ( Project Feature Status = 'Hold' ) ) or ( Project Feature Status = 'Rejected' ) ) ) ) )
```

In words: Fires on update of a Feature that has not yet been moved (move_yn = 0) when its Feature Status changes to Active, or when Reopen is set to 1 (changed) while the status is Completed, Hold or Rejected. Start option AUTO_START, singleton true.

Flow: START post-conditions in order: if Feature Status = 'Active' go to step 5200822 (Type Active); else if Reopen = 1 go to step 5200823 (Copy reopened); else Continue to FINISH.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `project.cmtk_feature_status` ← [[Change feature status in project by prcompleate on going - JOB]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]]
- `project.move_yn` ← [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move Gant to On Going Status 3 CMM- JOB]], [[Move Gant to On Going Status 3- JOB]], [[Move project feature to Non Active and create tasks - JOB]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.cmtk_feature_status` → [[TFS update project type feature and change name &status task v1]], [[Update feature properties for task in On Going]], [[Update name millstone when change feature status]]
- `project.move_yn` → [[Update feature properties for task in On Going]]
- `task.prpctcomplete` → [[Current Phase Termination Markup change]], [[Current Phase complete]], [[Current Phase was complete]], [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[case4 current phase G0]], [[case4 part2 Ready for Delivery is yes]], [[process complete task report - mail for us]], [[save baseline auto]], [[update Task when Completed change]], [[update actual by pct complete V2]]
- `task.prstart` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]
- `task create` → [[change name by on leave in task]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `sequence.cmn_autonum`

## What it does
### Type Active (custom script)
Selects the feature's own tasks that share a prexternalid with a task in the matching On Going project (type_in 6 for feature_type 1 or 4, else 3). Each matched feature task is given a new prexternalid from CMN_AUTONUM_GET_NEXT_SP. The feature is then flagged p_move_yn = true and a new summary task is POSTed under the feature project, named after the feature and carrying the feature's custom fields. The feature's other non-milestone tasks get the feature fields (proj_term2 from lookup 4039, feat_int, valid_ready1, cust_ready1, feat_init1, tfs_parent, SW_version, priority, commitment date, parent status, link, source), and level-1 tasks are re-parented under the summary task. The whole feature task list is then copied to the On Going project via copyTasksTo. For each matched task, the On Going copy gets start, finish and ETC from the feature, after Thread.sleep, and the feature task is DELETEd.
- **Targets:** feature tasks where prprojectid = feature AND prexternalid matches an On Going task AND (phase_milestone is null OR phase_milestone = '') - the OR is unparenthesised, see issues
- **Writes:** `Task.prexternalid (code)` = new value from CMN_AUTONUM for each feature task that matches an On Going task [REST] · `Project.move_yn (p_move_yn)` = true, on the feature [REST] · `Task.(new summary task)` = POST under feature project: name = feature name, p_feat_int, p_parent_link, p_Re [REST] · `Task.proj_term2, feat_int, valid_ready1, cust_ready1, feat_init1, tfs_parent, SW_version, Feature_priority, commitment_date, parent_Feat_stat, LinkToTFS, orig_tfstask, Customer_camtek, parenTest_, project_source` = copied from the feature (proj_term2 = proj_term1 = 4039) [REST] · `Task.parentTask` = summary task id, for level-1 feature tasks [REST] · `Task.(task copy)` = copyTasksTo On Going project, srcProjectID = feature, all feature task ids [copyTasksTo] · `Task.startDate, finishDate, etc (On Going copies)` = from the feature task (prstart, prfinish, prestsum) [REST] · `Task.(task delete)` = DELETE matched feature tasks, only after copy returned 200 [REST] · `Sequence.CMN_AUTONUM task prexternalid` = CALL CMN_AUTONUM_GET_NEXT_SP [SQL, no event]
- **Calls:** copyTasksTo (PUT /ppm/rest/v1/private/copyTasksTo/{ID_OnGoing}); POST /ppm/rest/v1/projects/{feature}/tasks (summary task); PUT /ppm/rest/v1/projects/{feature}/tasks/{prid} for field and code updates; PUT /ppm/rest/v1/projects/{ID_OnGoing}/tasks/{IDtakOnGoing} for dates; DELETE /ppm/rest/v1/projects/{feature}/tasks/{prid}
- **Hard-coded:** type_in '6' and '3' (On Going destinations); feature_type '1' and '4' (CMM); proj_term1 = 4039 sets proj_term2 flag; Thread.sleep between copy and delete
- **Issues (agent-reported, verify in the XML):**
  - Unparenthesised OR in four queries (tasksUpdate, taskMoveTO, projectFrom, tasksDeleteAndUpdateDateOnGo): 'where t.prprojectid = X and ot.phase_milestone is null or ot.phase_milestone = ''' . Rows with milestone '' from other projects are included, and then get PUT or DELETE calls through this feature's URL.
  - move_yn is set to true before the copy. If copyTasksTo fails, the feature is still marked moved and the process will not select it again (guard Moved To On Going = 0).
  - Before copying, feature task codes that match On Going tasks are renamed with new CMN_AUTONUM codes. The later join on prexternalid (dates and DELETE) runs after that rename, so it is unclear whether renamed tasks still match. Verify on dev.
  - ID_OnGoing is rows[0] of an unordered SELECT id from odf_ca_inv; no check that exactly one On Going project exists.
  - Reopen branch (Copy reopened) is a near-verbatim copy of the Type Active body (about 900 lines each, same file); any fix must be made twice.
  - Thread.sleep used as a fixed delay between copy and delete; timing-dependent.
  - Debug logging writes the minted session id to the Clarity log.

### Copy reopened (custom script)
Same flow as Type Active, plus: the feature is flagged p_cmtk_feature_status = '3' (In Progress) in the same PUT that sets p_move_yn = true; the On Going tasks whose code is not among the feature's tasks with prpctcomplete = 0 get percentComplete = 1; and the assigned group is not written. Summary-task creation, custom-field PUTs, copyTasksTo, date copy and feature task DELETE are as in Type Active.
- **Targets:** same as Type Active; On Going tasks not matched by an incomplete feature task (prpctcomplete = 0) for the completion step
- **Writes:** `Project.cmtk_feature_status (p_cmtk_feature_status)` = '3' (In Progress) [REST] · `Project.move_yn (p_move_yn)` = true [REST] · `Task.percentComplete` = 1 on On Going tasks not matched to an incomplete feature task [REST] · `Task.(summary, custom fields, parentTask, copy, dates, delete)` = as in Type Active [REST / copyTasksTo] · `Sequence.CMN_AUTONUM task prexternalid` = CALL CMN_AUTONUM_GET_NEXT_SP [SQL, no event]
- **Calls:** same REST calls as Type Active; PUT /ppm/rest/v1/projects/{ID_OnGoing}/tasks/{prid} with percentComplete = 1
- **Hard-coded:** cmtk_feature_status '3'; prpctcomplete = 0; proj_term1 = 4039; type_in '6' and '3'
- **Issues (agent-reported, verify in the XML):**
  - Same unparenthesised OR precedence problem as Type Active.
  - Status is set to In Progress before the copy. Writing the feature status fires events on the Project, although this process's own condition does not match In Progress, so it does not re-fire itself.
  - Copy-paste duplicate of Type Active, see above.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Move Gant to On Going.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
