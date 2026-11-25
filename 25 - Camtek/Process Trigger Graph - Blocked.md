---
title: "Process Trigger Graph - Blocked"
type: camtek-index
client: camtek
tags:
  - camtek
  - reference
  - dev
canonical: true
audience: dev
domain: client
---

# Process Trigger Graph - Blocked

The 247 edges that the attribute-name match suggested (or that verification considered) but that **cannot** start the target, with the reason. Companion of [[Process Trigger Graph]]; same method, same trust level (AI-verified from code, 2026-11-25, nothing run in dev). Use it to answer "why did X not start after Y ran?".

### Autoschedule on All Projects
[[Autoschedule on All Projects]] · scheduled job · `0 5,12 * * *` (≈ 03:00, 20:00)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Release date Feature when edit task]] | `task.prfinish` | scope: writer selects only type_in 1/7 investments on the projects endpoint; target needs parent Object = 'Features' |
| [[Update task - tfs project type On going new trigert v3]] | `task.prfinish` | scope: type_in 1/7 only; target needs parent type 3/6 |

### Change complete to 100 in On Leave tasks - JOB
[[Change complete to 100 in On Leave tasks - JOB]] · scheduled job · `56 12 * * *` (≈ 03:56)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[case4 current phase G0]] | `task.prpctcomplete` | value: needs Mark = 'G0'; on-leave team tasks carry no Current Phase Mark (would fire only on a hand-marked team task) |
| [[case4 part2 Ready for Delivery is yes]] | `task.prpctcomplete` | value: needs Ready For Delivery (proj_term1) set and not 'No'; on-leave team tasks never get proj_term1 (would fire only on a hand-edited team task) |
| [[Current Phase complete]] | `task.prpctcomplete` | value: needs Current Phase – Mark (current_phase_new_) != null; on-leave team tasks are created by Mange Calender resource with only name, dates, leave_id, on_leave, assignee, lock. No Mark (inferred from data) |
| [[Current Phase Termination Markup change]] | `task.prpctcomplete` | scope: needs Investment (Task Parent) Object='Project' and type 'Project'; parent is a Team Investment (cmn_team_inv) |
| [[Current Phase was complete]] | `task.prpctcomplete` | value: needs % Complete < 1 with previous value 1; the job writes 1 to tasks whose value is not 1 |
| [[Population of the Validation field in the Features object]] | `task.prpctcomplete` | scope: needs Investment (Task Parent) Object='Features'; parent is cmn_team_inv. Task Phase In Progress is also never set on leave tasks |
| [[Population of the Validation field in the Features object On Going]] | `task.prpctcomplete` | scope: needs Project (Task Investment) type On Going Feature(3)/CMM(6); a team investment has no Project link and no type_in |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.prpctcomplete` | value plus scope: the pct branch needs pct < 1 (job writes 1); every branch needs a type 3/6 project and a Feature Internal Link |
| [[process complete task report - mail for us]] | `task.prpctcomplete` | value: needs pct 0 (from 1) or 0.99; job writes 1. Also needs a TFS number |
| [[save baseline auto]] | `task.prpctcomplete` | value: needs Baseline Auto Save='Yes' (never set on on-leave tasks); its script also selects only odf_object_code='project' |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.prpctcomplete` | scope: needs Project (Task Investment) type On Going CMM(6) and Ready For Delivery set; team investment has neither |
| [[Update task - tfs project type feature new triger v3]] | `task.prpctcomplete` | scope: needs Investment (Task Parent) Object='Project', type 2/7, TFS number, flegtfs=1; parent is cmn_team_inv with no TFS number |
| [[Update task - tfs project type On going new trigert v3]] | `task.prpctcomplete` | scope: needs parent type 3/6, TFS number, admin_tfs=1, flegtfs=1; team tasks have none of these |
| [[update Task when Completed change]] | `task.prpctcomplete` | value plus scope: needs pct != 1 with previous value 1 (reopen) on a type 3/6 parent; job sets 1 on a team investment |

### Change feature status in project by prcompleate on going - JOB
[[Change feature status in project by prcompleate on going - JOB]] · scheduled job · `0 10,13,16 * * *` (≈ 01:00, 04:00, 07:00)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Move Gant to On Going]] | `project.cmtk_feature_status` | features are picked through hammock summary tasks in active 3/6 masters, i.e. already moved (move_yn=1); the 3->2 'Active' write fails Moved To On Going = 0 (only a stale hammock after a failed return could leak) |

### Change status from TFS to clatiry task of project On Going- JOB
[[Change status from TFS to clatiry task of project On Going- JOB]] · scheduled job · `*/10 * * * *` (≈ */10 * * * *)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Current Phase Termination Markup change]] | `task.prpctcomplete` | Scope: the condition needs parent Camtek Investment Type = 'Project' (1), and the job selects type_in 3/6 only |
| [[Population of the Validation field in the Features object]] | `task.prpctcomplete` | Scope: the condition needs Object = 'Features', and the job writes tasks of Project masters (3/6) |
| [[Release date Feature when edit task]] | `task.prfinish` | Scope: the job selects only tasks of Project-object masters with type_in 3/6, but the condition needs Investment (Task Parent) Object = 'Features' |
| [[Update task - tfs project type feature new triger v3]] | `task.prfinish` | Scope: the job selects type_in 3/6 only, and the condition needs parent type Feature/SW Project with move_yn = 0. admin_tfs is also 0 during the PUT |
| [[Update task - tfs project type feature new triger v3]] | `task.prpctcomplete` | Scope: the job selects type_in 3/6 only, and the condition needs parent type Feature/SW Project with move_yn = 0. admin_tfs is also 0 during the PUT |
| [[Update task - tfs project type feature new triger v3]] | `task.prstart` | Scope: the job selects type_in 3/6 only, and the condition needs parent type Feature/SW Project with move_yn = 0. admin_tfs is also 0 during the PUT |
| [[Update task - tfs project type feature new triger v3]] | `task.prstatus` | Scope: the job selects type_in 3/6 only, and the condition needs parent type Feature/SW Project with move_yn = 0. admin_tfs is also 0 during the PUT |
| [[Update task - tfs project type On going new trigert v3]] | `task.prfinish` | Gate: admin_tfs is set to 0 by SQL right before the REST PUT and back to 1 right after, so Task Admin TFS monitoring = 1 is false for this event. This assumes the condition is evaluated before line 375 runs |
| [[Update task - tfs project type On going new trigert v3]] | `task.prpctcomplete` | Gate: admin_tfs is set to 0 by SQL right before the REST PUT and back to 1 right after, so Task Admin TFS monitoring = 1 is false for this event. This assumes the condition is evaluated before line 375 runs |
| [[Update task - tfs project type On going new trigert v3]] | `task.prstart` | Gate: admin_tfs is set to 0 by SQL right before the REST PUT and back to 1 right after, so Task Admin TFS monitoring = 1 is false for this event. This assumes the condition is evaluated before line 375 runs |
| [[Update task - tfs project type On going new trigert v3]] | `task.prstatus` | Gate: admin_tfs is set to 0 by SQL right before the REST PUT and back to 1 right after, so Task Admin TFS monitoring = 1 is false for this event. This assumes the condition is evaluated before line 375 runs |

### Commitment date -JOB
[[Commitment date -JOB]] · scheduled job · `12 6 * * *` (≈ 21:12)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Update task - tfs project type feature new triger v3]] | `task.commitment_date` | scope: writer updates only tasks in type_in 3/6; target needs parent Feature/SW Project |

### Move project feature to Non Active and create tasks - JOB
[[Move project feature to Non Active and create tasks - JOB]] · scheduled job · `0 12 * * *` (≈ 03:00)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[create task - tfs project type feature]] | `task.__create__` | Ordering: copyTasksTo runs while the feature still has move_yn = 1, and the flag is cleared only at the end |
| [[create task - tfs project type On going]] | `task.__create__` | Scope: the copies are created in the feature (type 2), and the condition needs a 3/6 parent. The copies also carry tfs_tasknum |
| [[Current Phase Termination Markup change]] | `task.prpctcomplete` | Scope: the writes land in the feature (type_in 2), and the condition needs type 'Project' (1) |
| [[Current Phase was complete]] | `task.prpctcomplete` | The job never lowers % from 1. The copies get the master value (skipped when 0) and the milestone gets 1 |
| [[Move Gant to On Going]] | `project.move_yn` | The PUT carries only p_move_yn=false. The condition needs Feature Status to change to Active, or Reopen to change. Neither is written, and the status stays 4/5/6 |
| [[Population of the Validation field in the Features object]] | `task.prpctcomplete` | Scope: the condition needs Object = 'Features', and the feature is a Project object |
| [[Population of the Validation field in the Features object On Going]] | `task.prpctcomplete` | Scope: Project (Task Investment) is the feature (type 2), and the condition needs 3/6 |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.prpctcomplete` | Scope: the writes are on feature tasks (type 2), not 3/6, and % never goes 1 -> <1 |
| [[Release date Feature when edit task]] ➕ | `task.prfinish` | Missed attribute: the condition needs Object = 'Features', and the feature is a Project object |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.prpctcomplete` | Scope: the condition needs On Going CMM (6), and the writes are on feature tasks (2) |
| [[update actual by pct complete V2]] | `task.prpctcomplete` | Scope: the condition excludes parent type 'Feature', which is where every % write lands |
| [[Update feature properties for task in On Going]] | `project.move_yn` | move_yn is not watched. The gated group needs move_yn = 1 (now 0) plus a field change, and the ungated Customer/Name/Parent/SW Version clauses are not written |
| [[Update task - tfs project type feature new triger v3]] ➕ | `task.prfinish` | Missed attribute, same as the prstart edge: move_yn is still 1 during the PUT |
| [[Update task - tfs project type feature new triger v3]] | `task.prpctcomplete` | Ordering: the feature task PUTs run while the feature still has move_yn = 1, and p_move_yn=false is written last. The condition needs parent move_yn = 0 |
| [[Update task - tfs project type feature new triger v3]] | `task.prstart` | Ordering: the feature task PUTs run while the feature still has move_yn = 1, and p_move_yn=false is written last. The condition needs parent move_yn = 0 |
| [[Update task - tfs project type On going new trigert v3]] ➕ | `task.prfinish` | Missed attribute: scope is type 2 |
| [[Update task - tfs project type On going new trigert v3]] | `task.prpctcomplete` | Scope: the PUTs target feature tasks (parent type 2), not 3/6. Hammock tasks in the master are only DELETEd, and no target watches delete |
| [[Update task - tfs project type On going new trigert v3]] | `task.prstart` | Scope: the PUTs target feature tasks (parent type 2), not 3/6. Hammock tasks in the master are only DELETEd, and no target watches delete |
| [[update Task when Completed change]] | `task.prpctcomplete` | Scope is type 2, not 3/6, and % never leaves 1 |

### Population of the Validation - JOB
[[Population of the Validation - JOB]] · scheduled job · `30 2 * * *` (≈ 17:30)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Current Phase Termination Markup change]] | `task.prpctcomplete` | the milestone sits in the feature project (type_in 2); the target needs Camtek Investment Type = 'Project' |
| [[Population of the Validation field in the Features object]] | `task.prpctcomplete` | the feature project is object 'project', not 'Features' |
| [[Population of the Validation field in the Features object On Going]] | `task.prpctcomplete` | the milestone is in the type 2 feature; the target needs type_in 3/6 |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.prpctcomplete` | the milestone is in the type 2 feature; the target needs type_in 3/6 |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.prpctcomplete` | needs type_in 6 (On Going CMM); the milestone is in the type 2 feature |
| [[update actual by pct complete V2]] | `task.prpctcomplete` | needs Milestone = 0 and type != Feature; the target is a milestone in a Feature |
| [[Update task - tfs project type On going new trigert v3]] | `task.prpctcomplete` | needs a type 3/6 parent; the milestone is in the type 2 feature |
| [[update Task when Completed change]] | `task.prpctcomplete` | Turn Off does drop it from 1, but the target needs a type 3/6 parent and the milestone is in the type 2 feature |

### update actual by pct complete - ALL
[[update actual by pct complete - ALL]] · scheduled job · weekly recurrence

| Target | Via | Why it cannot fire |
|---|---|---|
| [[save baseline auto]] | `task.prstatus` | job selects tasks already at 100% and only sets status 2 + dates; % Complete != [PV] is false |

### Update milestone on in Going and CMM
[[Update milestone on in Going and CMM]] · scheduled job · weekly recurrence

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Current Phase Termination Markup change]] | `task.prpctcomplete` | Scope: the masters are 3/6, and the condition needs 'Project' (1) |
| [[Current Phase was complete]] | `task.prpctcomplete` | The job only raises % to 1 |
| [[Move Gant to On Going]] | `project.cmtk_feature_status` | Value: the job writes '4' Completed, not Active, and does not write Reopen. The feature has move_yn = 1 |
| [[Population of the Validation field in the Features object]] | `task.prpctcomplete` | Scope: the job selects odf_object_code 'project', and the condition needs Object 'Features' |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.prpctcomplete` | % only goes up to 1, and the job does not write Task Phase or Feature Internal Link |
| [[process complete task report - mail for us]] | `task.prpctcomplete` | Value: the job only writes 1 |
| [[Release date Feature when edit task]] ➕ | `task.prfinish` | Missed attribute: the condition needs Object 'Features', and the job writes only Project-object masters |
| [[update actual by pct complete V2]] | `task.prpctcomplete` | Scope: the condition needs Milestone = 0, and the job writes only PRISMILESTONE = 1 tasks |
| [[Update task - tfs project type feature new triger v3]] | `task.prfinish` | Scope: the masters are 3/6, and the condition needs a Feature/SW Project parent (prfinish is a missed attribute with the same verdict) |
| [[Update task - tfs project type feature new triger v3]] | `task.prpctcomplete` | Scope: the masters are 3/6, and the condition needs a Feature/SW Project parent (prfinish is a missed attribute with the same verdict) |
| [[update Task when Completed change]] | `task.prpctcomplete` | % only goes up to 1 |

### Update project feature from task summery project On Going -JOB
[[Update project feature from task summery project On Going -JOB]] · scheduled job · `50 4 * * *` (≈ 19:50)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Current Phase Termination Markup change]] | `task.prpctcomplete` | Scope: the feature is type 2, and the condition needs 'Project' (1) |
| [[Current Phase was complete]] | `task.prpctcomplete` | The job only sets % to 1 and never lowers it |
| [[Move Gant to On Going]] | `project.cmtk_feature_status` | Value: the job writes '3' In Progress, not Active (2), and does not write Reopen. A feature with a hammock already has move_yn = 1 |
| [[Population of the Validation field in the Features object]] | `task.prpctcomplete` | Scope: the condition needs Object = 'Features', and the feature is a Project object |
| [[Population of the Validation field in the Features object On Going]] | `task.prpctcomplete` | Scope: the task investment is the feature (2), and the condition needs 3/6 |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.prpctcomplete` | Scope is a type 2 feature milestone, and the job never lowers % |
| [[process complete task report - mail for us]] | `task.prpctcomplete` | Value: the job sets only 1, and the condition needs 1 -> 0 or = 0.99 |
| [[Release date Feature when edit task]] | `task.prfinish` | Scope: the finish writes go to the feature's phase-end milestones (Project object), and the condition needs Object = 'Features' |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.prpctcomplete` | Scope: the condition needs On Going CMM (6), and the write is on a feature (2) milestone |
| [[update actual by pct complete V2]] | `task.prpctcomplete` | Scope: the condition excludes parent type Feature and needs Milestone = 0, and the target is a Feature-type milestone |
| [[Update task - tfs project type feature new triger v3]] | `task.prfinish` | Scope/gate: the milestones are in a feature that has move_yn = 1 while its hammock exists, and the condition needs parent move_yn = 0 |
| [[Update task - tfs project type feature new triger v3]] | `task.prpctcomplete` | Scope/gate: the milestones are in a feature that has move_yn = 1 while its hammock exists, and the condition needs parent move_yn = 0 |
| [[Update task - tfs project type On going new trigert v3]] | `task.prfinish` | Scope: the task writes target feature milestones (parent type 2), not 3/6 |
| [[Update task - tfs project type On going new trigert v3]] | `task.prpctcomplete` | Scope: the task writes target feature milestones (parent type 2), not 3/6 |
| [[update Task when Completed change]] | `task.prpctcomplete` | Scope is type 2, not 3/6, and the job never lowers % |

### create task - tfs project type feature
[[create task - tfs project type feature]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[change name by on leave in task]] | `task.__create__` | write path: the writer creates no Clarity task. Its 3 POSTs go to dev.azure.com work items; the only Clarity call is a task PUT |
| [[create task - tfs project type feature]] | `task.__create__` | write path: the writer creates no Clarity task. Its 3 POSTs go to dev.azure.com work items; the only Clarity call is a task PUT |
| [[create task - tfs project type On going]] | `task.__create__` | write path: the writer creates no Clarity task. Its 3 POSTs go to dev.azure.com work items; the only Clarity call is a task PUT |
| [[create task - tfs project type On going]] | `task.tfs_tasknum` | event plus scope: the target starts on create only; this is an update PUT on a type 2/7 task |
| [[Machine type update from task object - TFS]] | `task.tfs_tasknum` | value: no Tool Required or Machine Type change in the PUT |
| [[Population of the Validation field in the Features object]] | `task.feature_status` | scope plus value: needs parent Object='Features' and % Complete to change to 1; the writer PUTs p_feature_status=2 on a Project-object task without touching pct |
| [[Population of the Validation field in the Features object On Going]] | `task.feature_status` | scope plus value: needs a type 3/6 project and a pct change to 1; the writer works on type 2/7 tasks and does not write pct |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.feature_status` | scope: every branch needs Project (Task Investment) type 3/6 (the Task Phase branch also needs Feature Internal Link); writer tasks are in type 2/7 with move_yn 0 |
| [[process complete task report - mail for us]] | `task.tfs_tasknum` | value: no % Complete change |
| [[TFS - delete task from project type feature]] | `task.tfs_tasknum` | value: delete_task not written (no change to 0) |
| [[TFS - delete task from project type On Going]] | `task.tfs_tasknum` | value plus scope: no delete_task change, and the parent is type 2/7 |
| [[Update task - tfs project type feature new triger v3]] | `task.tfs_tasknum` | value: the PUT writes tfs_tasknum, LinkToTFS and feature_status (= 'Task Phase', not the watched 'Feature Status' parent_feat_stat). TFS Number is only a state clause, and none of the 13 watched fields change |
| [[Update task - tfs project type On going new trigert v3]] | `task.tfs_tasknum` | scope plus value: parent type 2/7 (needs 3/6), and no watched field changes |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | write path: the writer creates no Clarity task. Its 3 POSTs go to dev.azure.com work items; the only Clarity call is a task PUT |

### create task - tfs project type On going
[[create task - tfs project type On going]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[change name by on leave in task]] | `task.__create__` | false candidate: no Clarity task is created; the POST goes to the ADO workitems/$ClarityTask endpoint and the Clarity calls are PUTs on the existing task |
| [[create task - tfs project type feature]] | `task.__create__` | false candidate: no Clarity task is created (the POST goes to ADO) |
| [[create task - tfs project type On going]] | `task.__create__` | false candidate: no Clarity task is created (the POST goes to ADO), so there is no self-loop |
| [[create task - tfs project type On going]] | `task.tfs_tasknum` | self-loop: the target starts on create only; the tfs_tasknum write is an update |
| [[Machine type update from task object - TFS]] | `task.tfs_tasknum` | needs Tool Required or Machine Type to change; neither is written |
| [[Population of the Validation field in the Features object]] | `task.feature_status` | needs % change and parent Object 'Features'; the task is in a type 3/6 project and % is not written |
| [[Population of the Validation field in the Features object On Going]] | `task.feature_status` | needs % Complete to change to 1; neither PUT writes percentComplete |
| [[process complete task report - mail for us]] | `task.tfs_tasknum` | both branches need a % Complete change (1 to 0, or to 0.99); % is not written |
| [[TFS - delete task from project type feature]] | `task.tfs_tasknum` | needs TFS Active to change to 0 and parent type 2/7; TFS Active stays 1 (own start condition), parent is 3/6 |
| [[TFS - delete task from project type On Going]] ➕ | `task.tfs_parent` | missed write: Insert details PUTs p_tfs_parent, but the target needs TFS Active to change to 0 |
| [[TFS - delete task from project type On Going]] | `task.tfs_tasknum` | needs TFS Active to change to 0; it stays 1 and is not written |
| [[Update task - tfs project type feature new triger v3]] | `task.tfs_tasknum` | scope: the target needs parent type 2/7; this process runs only on type 3/6 |
| [[Update task - tfs project type feature new triger v3]] | `task.valid_ready1` | scope: the target needs parent type 2/7; this process runs only on type 3/6 |
| [[Update task - tfs project type On going new trigert v3]] ➕ | `task.commitment_date` | missed write: Insert details also PUTs p_parent_Feat_stat and p_commitment_date (both tracked by v3), but the TFS Number is still null then |
| [[Update task - tfs project type On going new trigert v3]] ➕ | `task.parent_feat_stat` | missed write: Insert details also PUTs p_parent_Feat_stat and p_commitment_date (both tracked by v3), but the TFS Number is still null then |
| [[Update task - tfs project type On going new trigert v3]] | `task.tfs_tasknum` | TFS Number is a precondition, not a change clause; the Create PUT changes only tfs_tasknum, LinkToTFS and Task Phase (feature_status), and none is in v3's tracked list (v3 'Task Feature Status' = parent_feat_stat) |
| [[Update task - tfs project type On going new trigert v3]] | `task.valid_ready1` | the valid_ready1 PUT (Insert details) runs before Create assigns the TFS number; the start condition guarantees TFS Number is null at that moment |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | false candidate: no Clarity task is created (the POST goes to ADO) |

### Create task from feature template to project feature V1
[[Create task from feature template to project feature V1]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[change name by on leave in task]] | `task.__create__` | value: feature-template tasks and the milestones carry no On Leave; the target script also acts only on cmn_team_inv |
| [[create task - tfs project type On going]] | `task.__create__` | scope: needs parent type On Going CMM/Feature (6/3); V1 creates tasks only in a type_in 2 Feature |
| [[create task - tfs project type On going]] | `task.tfs_tasknum` | event: the target starts on create only; this is an update PUT (and the parent is type 2) |
| [[Machine type update from task object - TFS]] | `task.tfs_tasknum` | value: needs a Tool Required or Machine Type change; the PUT writes only TFS number/link |
| [[Move feature and task when change Feature Type]] | `project.tfs_num` | value: needs Feature Type to move between the CMM and non-CMM groups; V1 never writes feature_type (the tfs_num PUT only satisfies the state clause) |
| [[process complete task report - mail for us]] | `task.tfs_tasknum` | value: needs % Complete to change to 0 or 0.99; not written |
| [[TFS - delete task from project type feature]] | `task.tfs_tasknum` | value: needs delete_task to change to 0; not written (TFS item selected with delete_task=1) |
| [[TFS - delete task from project type On Going]] | `task.tfs_tasknum` | value plus scope: no delete_task change, and the parent is type 2 (needs 3/6) |
| [[TFS update project type feature and change name &status task v1]] | `project.release_date_string` | ordering plus value: release_date_string is written in action 1 while tfs_num is still null (needs TFS Number != null). Action 2 then PUTs only p_tfs_num/p_linktotfs, and TFS Number is a state clause, not one of the watched changes. As exported, action 1 also aborts on the bad SQL before the PUT |
| [[TFS update project type feature and change name &status task v1]] | `project.tfs_num` | ordering plus value: release_date_string is written in action 1 while tfs_num is still null (needs TFS Number != null). Action 2 then PUTs only p_tfs_num/p_linktotfs, and TFS Number is a state clause, not one of the watched changes. As exported, action 1 also aborts on the bad SQL before the PUT |
| [[Update feature properties for task in On Going]] | `project.feat_init` | gate: feat_init is only in the move_yn=1 group; a new Feature has move_yn 0, and the PUT has no customer, name, parent or SW change. As exported, the ChangeCode SQL is invalid, so this PUT never runs |
| [[Update task - tfs project type feature new triger v3]] | `task.tfs_tasknum` | value: the task PUT writes only p_tfs_tasknum and p_LinkToTFS; none of the 13 watched fields (name, dates, status, pct, Feature Status, POC, priority, description, Ready For Validation, Ready For QA, Project Request, commitment) change |
| [[Update task - tfs project type On going new trigert v3]] | `task.tfs_tasknum` | scope plus value: parent is type 2 (needs 3/6), and no watched field changes |

### Hold in Task
[[Hold in Task]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[change name by on leave in task]] | `task.__create__` | writer handles project-object tasks only; on_leave lives on Team-investment tasks and target GEL filters cmn_team_inv |

### Hold in task - feature
[[Hold in task - feature]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[change name by on leave in task]] | `task.__create__` | POST body does not set on_leave; Features object |
| [[create task - tfs project type feature]] | `task.__create__` | scope: task created in Features object (custFeaturess); target needs parent Object 'Project' |
| [[create task - tfs project type On going]] | `task.__create__` | scope: Features object, target needs Project type 3/6 |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | create body has no p_proj_term1, so RFD = 4039 is false on create (see missed update edge) |

### Move feature and task when change Feature Type
[[Move feature and task when change Feature Type]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[change name by on leave in task]] | `task.__create__` | hammock tasks do not carry on_leave; target GEL filters cmn_team_inv |
| [[create task - tfs project type feature]] | `task.__create__` | scope: copyTasksTo target is the other On Going master (3/6), not a Feature |

### Move Gant to On Going
[[Move Gant to On Going]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[create task - tfs project type feature]] | `task.__create__` | The parent-task POST into the feature runs after the PUT move_yn=true, and the condition needs parent move_yn=0. The copyTasksTo creates land in master type 3/6. |
| [[Current Phase Termination Markup change]] | `task.prpctcomplete` | The condition needs parent Camtek Investment Type 'Project' (1). The % write lands in the On Going master (type 3/6). |
| [[Current Phase was complete]] | `task.prpctcomplete` | The condition needs new pct < 1 with previous = 1. The script only writes percentComplete=1. |
| [[Move Gant to On Going]] | `project.cmtk_feature_status` | Only the Copy reopened PUT writes status, and the same PUT sets move_yn=true. The condition needs move_yn=0, and 3 (In Progress) is not Active. Type Active writes only move_yn=true. The singleton instance is also still running. |
| [[Move Gant to On Going]] | `project.move_yn` | Only the Copy reopened PUT writes status, and the same PUT sets move_yn=true. The condition needs move_yn=0, and 3 (In Progress) is not Active. Type Active writes only move_yn=true. The singleton instance is also still running. |
| [[Population of the Validation field in the Features object]] | `task.prpctcomplete` | The condition needs the parent object 'Features' (template object). The hammock is a Project. |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.prpctcomplete` | Its clauses need pct leaving 1, or pct = 0 with a phase or feat_int change. The script writes pct=1 only. |
| [[process complete task report - mail for us]] | `task.prpctcomplete` | The condition needs 1 -> 0 or = 0.99. The script writes 1 only. |
| [[Update task - tfs project type feature new triger v3]] | `task.prpctcomplete` | The %/date PUTs target hammock copies in the master (type 3/6). The condition needs a parent of type Feature/SW Project with move_yn=0. Feature-task PUTs (step 2) run after move_yn=1. |
| [[Update task - tfs project type feature new triger v3]] | `task.prstart` | The %/date PUTs target hammock copies in the master (type 3/6). The condition needs a parent of type Feature/SW Project with move_yn=0. Feature-task PUTs (step 2) run after move_yn=1. |
| [[update Task when Completed change]] | `task.prpctcomplete` | The condition needs pct leaving 1. The script writes 1. |

### Population of the Validation field in the Features object On Going
[[Population of the Validation field in the Features object On Going]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Current Phase Termination Markup change]] | `task.prpctcomplete` | the milestone is in the type 2 feature; the target needs type 'Project' |
| [[Current Phase was complete]] | `task.prpctcomplete` | the script writes % = 1 only; the target needs % < 1 |
| [[Population of the Validation field in the Features object]] | `task.prpctcomplete` | the feature is object 'project', not 'Features' |
| [[Population of the Validation field in the Features object On Going]] | `task.prpctcomplete` | self-loop: the % write hits the feature's (type 2) milestone; the target needs a type 3/6 task |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.prpctcomplete` | mutual loop: writes 1 on a type 2 milestone; change No needs a type 3/6 task going below 1 |
| [[process complete task report - mail for us]] | `task.prpctcomplete` | writes 1; the target needs 0 (from 1) or 0.99 |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.prpctcomplete` | needs type 6; the milestone is in the type 2 feature |
| [[update actual by pct complete V2]] | `task.prpctcomplete` | needs Milestone = 0 and type != Feature |
| [[Update task - tfs project type On going new trigert v3]] | `task.prpctcomplete` | needs a type 3/6 parent; the milestone is in the type 2 feature |
| [[update Task when Completed change]] | `task.prpctcomplete` | writes 1 (the target needs a drop from 1) on a type 2 parent |

### Population of the Validation field in the Features object On Going - change No
[[Population of the Validation field in the Features object On Going - change No]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[case4 current phase G0]] | `task.prpctcomplete` | writes % = 0; the target needs 1 |
| [[case4 part2 Ready for Delivery is yes]] | `task.prpctcomplete` | writes 0; the target needs 1 |
| [[Current Phase complete]] | `task.prpctcomplete` | writes 0; the target needs 1 |
| [[Current Phase Termination Markup change]] | `task.prpctcomplete` | writes 0 and the parent is type 2, not Project |
| [[Population of the Validation field in the Features object]] | `task.prpctcomplete` | writes 0 (the target needs 1) and the parent is not 'Features' |
| [[Population of the Validation field in the Features object On Going]] | `task.prpctcomplete` | mutual loop: writes 0 on a type 2 milestone; the target needs % = 1 on a type 3/6 task |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.prpctcomplete` | self-loop: the % write hits the feature's (type 2) milestone; the target needs a type 3/6 task |
| [[save baseline auto]] | `task.prpctcomplete` | writes 0; the target needs 1 |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.prpctcomplete` | needs type 6; the milestone is in the type 2 feature |
| [[update actual by pct complete V2]] | `task.prpctcomplete` | writes 0 (the target needs 1), and the target is a milestone in a Feature |
| [[Update task - tfs project type On going new trigert v3]] | `task.prpctcomplete` | needs a type 3/6 parent; the milestone is in the type 2 feature |
| [[update Task when Completed change]] | `task.prpctcomplete` | the drop from 1 to 0 is real, but the target needs a type 3/6 parent and the milestone is in the type 2 feature |

### TFS - delete task from project type feature
[[TFS - delete task from project type feature]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[create task - tfs project type On going]] | `task.tfs_tasknum` | event: create-only target; the writer does an update PUT |
| [[Machine type update from task object - TFS]] | `task.tfs_tasknum` | value: no Tool Required, Machine Type or % Complete change; TFS Number set to '' also fails their TFS != '' clauses |
| [[process complete task report - mail for us]] | `task.tfs_tasknum` | value: no Tool Required, Machine Type or % Complete change; TFS Number set to '' also fails their TFS != '' clauses |
| [[TFS - delete task from project type feature]] | `task.tfs_tasknum` | value: no delete_task change in the PUT, and TFS Number becomes empty; no self re-trigger |
| [[TFS - delete task from project type On Going]] | `task.tfs_tasknum` | value: no delete_task change in the PUT, and TFS Number becomes empty; no self re-trigger |
| [[Update task - tfs project type feature new triger v3]] | `task.tfs_tasknum` | value: the PUT clears p_tfs_tasknum and p_LinkToTFS to '' on a task with delete_task=0. Both v3 need delete_task=1 and a non-empty TFS Number, and no watched field changes |
| [[Update task - tfs project type On going new trigert v3]] | `task.tfs_tasknum` | value: the PUT clears p_tfs_tasknum and p_LinkToTFS to '' on a task with delete_task=0. Both v3 need delete_task=1 and a non-empty TFS Number, and no watched field changes |

### TFS - delete task from project type On Going
[[TFS - delete task from project type On Going]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[create task - tfs project type On going]] | `task.tfs_tasknum` | event: create-only target; update PUT |
| [[Machine type update from task object - TFS]] | `task.tfs_tasknum` | value: no Tool Required, Machine Type or pct change; TFS Number becomes '' |
| [[process complete task report - mail for us]] | `task.tfs_tasknum` | value: no Tool Required, Machine Type or pct change; TFS Number becomes '' |
| [[TFS - delete task from project type feature]] | `task.tfs_tasknum` | value: no delete_task change; TFS Number emptied |
| [[TFS - delete task from project type On Going]] | `task.tfs_tasknum` | value: no delete_task change; TFS Number emptied |
| [[Update task - tfs project type feature new triger v3]] | `task.tfs_tasknum` | value: the PUT clears tfs_tasknum and link on a delete_task=0 task; both v3 need delete_task=1, a TFS Number and a watched-field change |
| [[Update task - tfs project type On going new trigert v3]] | `task.tfs_tasknum` | value: the PUT clears tfs_tasknum and link on a delete_task=0 task; both v3 need delete_task=1, a TFS Number and a watched-field change |

### update actual by pct complete V2
[[update actual by pct complete V2]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[save baseline auto]] | `task.prstatus` | V2's PUT changes status/dates, not % Complete; save baseline is started by the user's own % edit, not by V2 |

### update qa in tasks in on going
[[update qa in tasks in on going]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Update task - tfs project type feature new triger v3]] | `task.ready_for_qa_task` | scope: tasks in 3/6 only |

### Update task - tfs project type feature new triger v3
[[Update task - tfs project type feature new triger v3]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Update task - tfs project type feature new triger v3]] | `task.prstatus` | loop guard: admin_tfs=0 by SQL before the PUT, 1 after (same async caveat) |
| [[Update task - tfs project type On going new trigert v3]] | `task.prstatus` | scope (Feature/SW task vs target 3/6) and admin_tfs gate |

### Update task - tfs project type On going new trigert v3
[[Update task - tfs project type On going new trigert v3]] · auto-start process

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Update task - tfs project type feature new triger v3]] | `task.prstatus` | scope (writer's task is in 3/6, target needs Feature/SW) and admin_tfs set to 0 by SQL before the PUT |
| [[Update task - tfs project type On going new trigert v3]] | `task.prstatus` | loop guard: admin_tfs=0 by SQL before the status/% PUT and back to 1 after; holds only if the event is evaluated before the reset |

### Autoschedule on Project
[[Autoschedule on Project]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Release date Feature when edit task]] | `task.prfinish` | writer works on Project-object tasks (projects endpoint); target needs parent Object = 'Features' |

### Copying tasks from On Going to Feature Not transfer correctly - TIFULI
[[Copying tasks from On Going to Feature Not transfer correctly - TIFULI]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[change name by on leave in task]] | `task.__create__` | copied hammock tasks do not carry on_leave (set only on Team-investment tasks); target GEL also filters odf_object_code='cmn_team_inv', so even a start is a no-op |
| [[create task - tfs project type On going]] | `task.__create__` | scope: copies land in the feature (type 2/7); target needs parent 3/6 |

### Create task from feature template to project feature test
[[Create task from feature template to project feature test]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[change name by on leave in task]] | `task.__create__` | value: template tasks have no On Leave; the target script acts only on cmn_team_inv |
| [[create task - tfs project type On going]] | `task.__create__` | scope: copies only into a type_in 2 Feature; the target needs 3/6 |
| [[TFS update project type feature and change name &status task v1]] | `project.release_date_string` | as exported, the same ChangeCode SQL error stops the script before the project PUT. If fixed: CONDITIONAL, only on a feature that already has tfs_num and whose Ready For Delivery (release_date_string) value actually changes |
| [[Update feature properties for task in On Going]] | `project.feat_init` | as exported, the ChangeCode SQL is invalid ('p.feat_init is null then ,'), so the action aborts after copyTasksTo and the project PUT never runs. If fixed: CONDITIONAL, only on a feature with move_yn=1 whose feat_init was null (feat_init_result = manager) |

### Create task in feature -Job
[[Create task in feature -Job]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[case4 part2 Ready for Delivery is yes]] | `task.proj_term1` | the p_proj_term1=4039 PUT does not change % Complete (new milestone at 0) |
| [[Current Phase Termination Markup change]] | `task.proj_term1` | scope: tasks are in the Features object (custFeaturess); target needs parent Object 'Project' and type Project |
| [[Release date Feature when edit task]] | `task.proj_term1` | the proj_term1 PUT does not change Finish; the task POST is a create event and the target is update-only |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.proj_term1` | scope: Features object, target needs On Going CMM; % Complete unchanged |
| [[Update original delivery finish date]] | `task.proj_term1` | origin_fin unchanged; the RFD-change branch needs RFD[PV] != null, and the new task's previous value is null |

### Feature Backlog
[[Feature Backlog]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[case4 part2 Ready for Delivery is yes]] | `task.proj_term1` | value: needs % Complete to change to 1; the milestone is created at 0 and pct is never written |
| [[Release date Feature when edit task]] | `task.proj_term1` | scope plus value: needs parent Object='Features' and a Finish change; the task is in a Project and the PUT changes only proj_term1 |
| [[TFS update project type feature and change name &status task v1]] | `project.territory_cam` | value: needs Project TFS Number != null; the freshly POSTed project has no tfs_num (the later p_Release_date_string PUT is blocked the same way) |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.proj_term1` | scope plus value: needs an On Going CMM (6) project and a pct crossing 1 |
| [[Update original delivery finish date]] | `task.proj_term1` | value: branch 1 needs an Original Finish change (not written); branch 2 needs previous RfD set and not 'No' (previous is null) |

### Feature Backlog new
[[Feature Backlog new]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[TFS update project type feature and change name &status task v1]] | `project.name` | name is set by POST /projects (create event) and the target is update-only; the new project also has no tfs_num |
| [[Update feature properties for task in On Going]] | `project.name` | create event (POST), target is update-only |

### import task from feature to project
[[import task from feature to project]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Current Phase was complete]] | `task.prpctcomplete` | needs previous % = 1 and a drop below 1; new tasks go from their copied value (0) to the template value in a single PUT, never down from 1 |
| [[Population of the Validation field in the Features object]] | `task.prpctcomplete` | target needs parent Object = 'Features'; the destination is always odf_object_code 'project' |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.prpctcomplete` | branch 1 needs a drop from 1; branches 2/3 need Task Phase or feat_int to change, and the PUT sends only percentComplete |
| [[update Task when Completed change]] | `task.prpctcomplete` | needs previous % = 1; new tasks never move down from 1 |

### Move Gant to On Going Status 2 CMM- JOB
[[Move Gant to On Going Status 2 CMM- JOB]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[create task - tfs project type feature]] | `task.__create__` | The POST runs after move_yn=true. The copies land in type 6. |
| [[Current Phase Termination Markup change]] | `task.prpctcomplete` | It needs parent type Project (1). The master is type_in 6. |
| [[Current Phase was complete]] | `task.prpctcomplete` | Needs previous pct = 1. Copies start at 0. |
| [[Move Gant to On Going]] | `project.move_yn` | Sets move_yn=true and the condition needs 0. Status is not written. |
| [[Population of the Validation field in the Features object]] | `task.prpctcomplete` | Needs parent object Features. |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.prpctcomplete` | Needs previous pct = 1. Copies start at 0. |
| [[Update feature properties for task in On Going]] | `project.move_yn` | The PUT writes only p_move_yn, so no watched clause changes. |
| [[Update task - tfs project type feature new triger v3]] | `task.prpctcomplete` | Copies are in type 6, and there is no start/finish write in the job. |
| [[Update task - tfs project type feature new triger v3]] | `task.prstart` | Copies are in type 6, and there is no start/finish write in the job. |
| [[Update task - tfs project type On going new trigert v3]] | `task.prstart` | The job never writes start or finish. |
| [[update Task when Completed change]] | `task.prpctcomplete` | Needs previous pct = 1. Copies start at 0. |

### Move Gant to On Going Status 2- JOB
[[Move Gant to On Going Status 2- JOB]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[create task - tfs project type feature]] | `task.__create__` | The parent POST runs after move_yn=true. The copies land in type 3. |
| [[Current Phase Termination Markup change]] | `task.prpctcomplete` | It needs parent type Project (1). The copies are in master type_in 3. |
| [[Current Phase was complete]] | `task.prpctcomplete` | All need previous pct = 1 (or a phase/feat_int change that is not written). Fresh copies start from 0, which the explicit % copy-back implies. |
| [[Move Gant to On Going]] | `project.move_yn` | The job sets move_yn=true and the condition needs 0. Status is not written. |
| [[Population of the Validation field in the Features object]] | `task.prpctcomplete` | It needs parent object 'Features'. The master is a Project. |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.prpctcomplete` | All need previous pct = 1 (or a phase/feat_int change that is not written). Fresh copies start from 0, which the explicit % copy-back implies. |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.prpctcomplete` | It needs On Going CMM (6). This non-CMM job copies into type_in 3. |
| [[Update feature properties for task in On Going]] | `project.move_yn` | The project PUT writes only p_move_yn, so no watched clause (status, commitment date, SW, name, customer, parent...) changes. |
| [[Update task - tfs project type feature new triger v3]] | `task.prpctcomplete` | The % write targets master type 3 copies (needs Feature/SW with move_yn=0). There is no start/finish write in the job at all; prstart comes from a wrong writes_events entry in the note. |
| [[Update task - tfs project type feature new triger v3]] | `task.prstart` | The % write targets master type 3 copies (needs Feature/SW with move_yn=0). There is no start/finish write in the job at all; prstart comes from a wrong writes_events entry in the note. |
| [[Update task - tfs project type On going new trigert v3]] | `task.prstart` | The job never writes start or finish (no date PUT, unlike the auto-start script). |
| [[update Task when Completed change]] | `task.prpctcomplete` | All need previous pct = 1 (or a phase/feat_int change that is not written). Fresh copies start from 0, which the explicit % copy-back implies. |

### Move Gant to On Going Status 3 CMM- JOB
[[Move Gant to On Going Status 3 CMM- JOB]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[create task - tfs project type feature]] | `task.__create__` | The POST runs after move_yn=true. The copies land in type 6. |
| [[Move Gant to On Going]] | `project.move_yn` | Sets move_yn=true and the condition needs 0. Status is not written. |
| [[Update feature properties for task in On Going]] | `project.move_yn` | The PUT writes only p_move_yn. |

### Move Gant to On Going Status 3- JOB
[[Move Gant to On Going Status 3- JOB]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[create task - tfs project type feature]] | `task.__create__` | The POST runs after move_yn=true. The copies land in type 3. |
| [[Move Gant to On Going]] | `project.move_yn` | Sets move_yn=true and the condition needs 0. Status is not written. |
| [[Update feature properties for task in On Going]] | `project.move_yn` | The PUT writes only p_move_yn. |

### Update field from feature to on going
[[Update field from feature to on going]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[TFS - delete task from project type On Going]] | `task.tfs_parent` | target triggers on delete_task changing to 0; writer never writes delete_task (tfs_parent is only a filter in the condition) |

### Update field from feature to on going - tifuli
[[Update field from feature to on going - tifuli]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Update task - tfs project type feature new triger v3]] | `task.valid_ready1` | scope: tasks in type_in 3/6 only |

### Update project source fiels in On going
[[Update project source fiels in On going]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Update task - tfs project type feature new triger v3]] | `task.project_source` | scope: tasks in type_in 3/6 only |

### update qa in summery task in on going - Once
[[update qa in summery task in on going - Once]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[Update task - tfs project type feature new triger v3]] | `task.ready_for_qa_task` | scope: tasks in 3/6 only |

### הוספת אבני דרך לפיצ'רים קיימים
[[הוספת אבני דרך לפיצ'רים קיימים]] · on-demand (run by hand / action)

| Target | Via | Why it cannot fire |
|---|---|---|
| [[change name by on leave in task]] | `task.__create__` | POST body sets no on_leave |
| [[create task - tfs project type On going]] | `task.__create__` | scope: writer only selects type_in '2' features |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | POST body sets no proj_term1, so RFD = 4039 is false |
