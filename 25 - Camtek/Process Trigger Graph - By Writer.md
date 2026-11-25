---
title: "Process Trigger Graph - By Writer"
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

# Process Trigger Graph - By Writer

For each process or scheduled job: every process it can start (🟢 fires · 🟡 conditional · ❔ unclear; ➕ = edge the attribute match missed), the attribute that carries it, and the condition under which it fires. Companion of [[Process Trigger Graph]] (summary, reverse view, bugs, open questions) and [[Process Trigger Graph - Blocked]]. AI-verified from the code 2026-11-25; nothing run in dev. Writers are ordered: scheduled jobs, then auto-start processes, then on-demand processes.
### Autoschedule on All Projects
[[Autoschedule on All Projects]] · scheduled job · `0 5,12 * * *` (≈ 03:00, 20:00)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update task - tfs project type feature new triger v3]] | `task.prfinish` | 🟡 conditional | only SW Project (type_in 7) tasks with TFS number, delete_task=1, admin_tfs=1, parent flegtfs=1, move_yn=0; script never closes flegtfs/admin_tfs, so finishDate PUT (STEP 2.7), duration PUT and autoschedule-moved finishes reach Azure |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.prfinish` | 🟡 conditional | only the delivery task (proj_term1=4039) of a type 1/7 project whose finish moves (finish=today PUT, duration PUT or autoschedule) |

### Change complete to 100 in On Leave tasks - JOB
[[Change complete to 100 in On Leave tasks - JOB]] · scheduled job · `56 12 * * *` (≈ 03:56)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[update actual by pct complete V2]] | `task.prpctcomplete` | 🟢 fires | REST PUT percentComplete=1 on leaf on-leave tasks of cmn_team_inv (pct!=1 before); Is Task=1, Milestone=0; Project(Task Investment) type is null for a team investment, so != 'Feature' holds, and the target script has an explicit cmn_team_inv branch, so the case is expected. Singleton, and the job writes in bulk |

### Change feature status in project by prcompleate on going - JOB
[[Change feature status in project by prcompleate on going - JOB]] · scheduled job · `0 10,13,16 * * *` (≈ 01:00, 04:00, 07:00)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update feature properties for task in On Going]] | `project.cmtk_feature_status` | 🟢 fires | selected features are moved (move_yn=1) and the status changes 2<->3 |
| [[Update name millstone when change feature status]] | `project.cmtk_feature_status` | 🟢 fires | feature (type 2) status changes; target only adds Active = 1 (features linked to an active hammock are normally active) |
| [[TFS update project type feature and change name &status task v1]] | `project.cmtk_feature_status` | 🟡 conditional | fires for features with tfs_num set when status flips 2->3 or 3->2 |

### Change status from TFS to clatiry task of project On Going- JOB
[[Change status from TFS to clatiry task of project On Going- JOB]] · scheduled job · `*/10 * * * *` (≈ */10 * * * *)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[update actual by pct complete V2]] | `task.prpctcomplete` | 🟢 fires | Parent type 3/6 is not Feature. TFS-synced tasks are leaf, non-milestone tasks. Every TFS Completed -> % 1 fires it, and its own REST writes (status, finish) then reach the On Going v3 with admin_tfs re-opened |
| [[case4 current phase G0]] | `task.prpctcomplete` | 🟡 conditional | Fires only for hammock tasks whose Current Phase - Mark (current_phase_new_, a regular-project field, normally empty on On Going tasks) = G0 and that TFS completes (result 2 -> percentComplete 1) |
| [[case4 part2 Ready for Delivery is yes]] | `task.prpctcomplete` | 🟡 conditional | Fires only for the Ready-For-Delivery task (proj_term1 not No/null) when TFS reports it Completed (% goes to 1) |
| [[Current Phase complete]] | `task.prpctcomplete` | 🟡 conditional | Fires only for tasks that carry a Current Phase - Mark (normally empty on On Going tasks) when % goes to 1 |
| [[Population of the Validation field in the Features object On Going]] | `task.prpctcomplete` | 🟡 conditional | Fires for TFS-completed tasks in 3/6 that have Task Phase In Progress (feature_status 2) while the master's (Task Investment) Ready for Validation != 1 |
| [[save baseline auto]] | `task.prpctcomplete` | 🟡 conditional | Only for tasks with Baseline Auto Save = Yes, and only if Clarity derives Status = Completed in the same PUT. The script sends only percentComplete=1 and leaves status/ETC to update actual V2 (comment at :327). That later write does not change % and so cannot satisfy % != prev |
| [[save baseline auto]] | `task.prstatus` | 🟡 conditional | Only for tasks with Baseline Auto Save = Yes, and only if Clarity derives Status = Completed in the same PUT. The script sends only percentComplete=1 and leaves status/ETC to update actual V2 (comment at :327). That later write does not change % and so cannot satisfy % != prev |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.prpctcomplete` | 🟡 conditional | Fires only for the RFD task of an On Going CMM (type 6) master that TFS completes (% to 1). The leaving-100 direction depends on the status-reopen question |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.prfinish` | 🟡 conditional | Fires only for the delivery task (Ready For Delivery = 4039) when TFS reports Completed and finishDate=now differs from the old finish. The condition has no investment-type filter |
| [[Current Phase was complete]] | `task.prpctcomplete` | ❔ unclear | The job never sends a % below 1. It sends status 1/0 when TFS reopens a Completed task, and it is not known whether Clarity then lowers prpctcomplete. The task also needs a Mark. Settle with the prpctcomplete audit trail after a TFS reopen, or a dev PUT of status=1 on a task at 100 % |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.prpctcomplete` | ❔ unclear | Only the % 1 -> <1 branch could apply (the job does not write Task Phase or Feature Internal Link), and it depends on whether the status 0/1 PUT lowers %. Settle it the same way as Current Phase was complete |
| [[process complete task report - mail for us]] | `task.prpctcomplete` | ❔ unclear | The job only ever sends % = 1, never 0.99. The 1 -> 0 branch would need Clarity to zero % when status=0 is PUT on a completed task. Settle with the audit trail |
| [[update Task when Completed change]] | `task.prpctcomplete` | ❔ unclear | Needs % to leave 1. The job never sends % < 1, so it depends on whether the status 0/1 PUT on a completed task lowers prpctcomplete |

### Commitment date -JOB
[[Commitment date -JOB]] · scheduled job · `12 6 * * *` (≈ 21:12)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update task - tfs project type On going new trigert v3]] | `task.commitment_date` | 🟡 conditional | SQL only picks hammock tasks whose date differs (value changes); fires for Is Task=1 tasks with TFS number, delete_task=1, admin_tfs=1, master flegtfs=1 |

### Move project feature to Non Active and create tasks - JOB
[[Move project feature to Non Active and create tasks - JOB]] · scheduled job · `0 12 * * *` (≈ 03:00)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[case4 current phase G0]] | `task.prpctcomplete` | 🟡 conditional | Fires only for copied-back feature tasks with Mark G0 whose % is re-sent (only when the master % != 0, and only if copyTasksTo reset the copy's %). Also the Validation Phase End milestone, set to 1 when status is 4, if it carries G0 |
| [[case4 part2 Ready for Delivery is yes]] | `task.prpctcomplete` | 🟡 conditional | Fires only for the copied-back RFD task whose re-sent % is 1 and differs from the copy's % |
| [[change name by on leave in task]] | `task.__create__` | 🟡 conditional | The create branch needs On Leave != null. It fires for each task copied back by copyTasksTo whose master copy carries on_leave |
| [[Current Phase complete]] | `task.prpctcomplete` | 🟡 conditional | Fires only for copied-back tasks, or the Validation Phase End milestone, that carry a Current Phase Mark and change to 1 |
| [[process complete task report - mail for us]] | `task.prpctcomplete` | 🟡 conditional | Fires only for a copied-back task whose master % is exactly 0.99. The copy keeps tfs_tasknum and is not a phase milestone. The 1 -> 0 branch never applies |
| [[save baseline auto]] | `task.prpctcomplete` | 🟡 conditional | Fires only for copies with Baseline Auto Save = Yes, or the Validation Phase End milestone when status is 4, that reach 1 with Status Completed derived in the same write |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | 🟡 conditional | The create branch fires only for the copied delivery task with Ready For Delivery = 4039 and Original Finish set |
| [[אכלוס שדה Success at first time ברמת פרויקט]] ➕ | `task.prfinish` | 🟡 conditional | Missed: the job also PUTs finishDate (and startDate, duration) onto every copied-back task. The update branch fires for the 4039 delivery task if its finish differs from the copy's |

### Population of the Validation - JOB
[[Population of the Validation - JOB]] · scheduled job · `30 2 * * *` (≈ 17:30)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[process complete task report - mail for us]] | `task.prpctcomplete` | 🟢 fires | Turn Off PUTs the milestone from 1 (set by Turn On or the On Going trigger) to 0; branch 1 (% = 0 and previous = 1) has no other clause. The target is singleton, so bulk Turn Off runs can drop some |
| [[case4 current phase G0]] | `task.prpctcomplete` | 🟡 conditional | Turn On sets the feature's Development Phase End milestone (phase_milestone 1) to 1; fires only if that milestone carries Mark = G0 (not normal on feature milestones) |
| [[case4 part2 Ready for Delivery is yes]] | `task.prpctcomplete` | 🟡 conditional | Turn On sets the milestone to 1; fires only if the milestone has Ready For Delivery set |
| [[Current Phase complete]] | `task.prpctcomplete` | 🟡 conditional | Turn On sets the milestone to 1; fires only if it has a Current Phase Mark |
| [[Current Phase was complete]] | `task.prpctcomplete` | 🟡 conditional | Turn Off sets the milestone from 1 to 0; fires only if it has a Current Phase Mark |
| [[save baseline auto]] | `task.prpctcomplete` | 🟡 conditional | Turn On sets the milestone to 1; fires only if it has Baseline Auto Save = Yes |
| [[Update feature properties for task in On Going]] | `project.valid_ready` | 🟡 conditional | valid_ready really flips (query guards on 0 / 1); fires only for features with move_yn = 1 (first condition group). The target is singleton, so a bulk run can drop features while an instance is running |
| [[Update task - tfs project type feature new triger v3]] | `task.prpctcomplete` | 🟡 conditional | only for features with move_yn = 0 whose milestone has a TFS number, TFS Active = 1, admin_tfs = 1 and flegtfs = 1; it is mutually exclusive with the Update feature properties edge (move_yn = 1) |
| [[Population of the Validation - AI]] | `project.population_of_va` | ❔ unclear | the JOB REST-writes '1' (Turn On) / '2' (Turn Off) and SQL-resets to '0' daily (that reset makes each write a change); the target tests 'YES'/'NO'. If population_of_va is a string (Data Model) it is BLOCKED; if it is a lookup with codes 1=YES, 2=NO it FIRES. The reset design and the YES/NO step names suggest the author intended it to fire. Settle by checking the attribute's data type/lookup in Admin > Objects > Project |

### Ready For QA - JOB
[[Ready For QA - JOB]] · scheduled job · `42 2 * * *` (≈ 17:42)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[update qa in tasks in on going]] | `project.ready_for_qa` | 🟡 conditional | job PUTs only features whose ready_for_qa must flip (value changes); target also needs type 'Feature' and Active=1, which the job SQL does not check (SW Projects/inactive features are skipped) |

### update actual by pct complete - ALL
[[update actual by pct complete - ALL]] · scheduled job · weekly recurrence

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update task - tfs project type feature new triger v3]] | `task.prstatus` | 🟡 conditional | Feature/SW tasks (move_yn=0) with TFS flags open: status -> 2 and start/finish change |
| [[Update task - tfs project type On going new trigert v3]] | `task.prstatus` | 🟡 conditional | 3/6 tasks with TFS flags open: status -> 2 and dates change |
| [[אכלוס שדה Success at first time ברמת פרויקט]] ➕ | `task.prfinish` | 🟡 conditional | delivery task (4039) at 100% whose finish is moved to today |

### update delivery finish date - Job
[[update delivery finish date - Job]] · scheduled job · `20 22,17 * * *` (≈ 08:20, 13:20)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Mail to manager project Delivery Finish date]] | `project.delivery_finish_date` | 🟡 conditional | action 'Project and Feature' writes type 1/7/2; target needs type 'Project' (1), Active, and new date > old (earlier dates or null previous do not fire) |
| [[TFS update project type feature and change name &status task v1]] | `project.release_date_string` | 🟡 conditional | action 'On going' writes p_Release_date_string on features (feat_int); fires for features with tfs_num when the 'Month YYYY' string actually changes |

### Update milestone on in Going and CMM
[[Update milestone on in Going and CMM]] · scheduled job · weekly recurrence

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[TFS update project type feature and change name &status task v1]] | `project.cmtk_feature_status` | 🟢 fires | The first run after the hammock reaches 100 % changes status x -> 4. Later nightly runs rewrite 4 with no change and do not fire. The status clause is outside the TFS-number guard |
| [[Update feature properties for task in On Going]] | `project.cmtk_feature_status` | 🟢 fires | move_yn = 1 and the status changes to 4, which stamps parent_feat_stat=4 on every hammock task |
| [[Update name millstone when change feature status]] | `project.cmtk_feature_status` | 🟢 fires | Type Feature, status changes to 4, Active = 1 |
| [[case4 current phase G0]] | `task.prpctcomplete` | 🟡 conditional | Fires only for milestones under a 100 % hammock (in masters 3/6) that carry Mark G0, which is normally empty |
| [[case4 part2 Ready for Delivery is yes]] | `task.prpctcomplete` | 🟡 conditional | Fires only for a hammock milestone with Ready For Delivery set (the delivery milestone) going to 1 |
| [[Current Phase complete]] | `task.prpctcomplete` | 🟡 conditional | Fires only for hammock milestones that carry a Current Phase Mark |
| [[Population of the Validation field in the Features object On Going]] | `task.prpctcomplete` | 🟡 conditional | Fires only for a hammock milestone (3/6) with Task Phase In Progress while the master's (Task Investment) Ready for Validation != 1 |
| [[save baseline auto]] | `task.prpctcomplete` | 🟡 conditional | Fires only for milestones with Baseline Auto Save = Yes whose Status becomes Completed in the same write |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.prpctcomplete` | 🟡 conditional | Fires only for the RFD milestone of a hammock in an On Going CMM (6) master going to 1 (feature cust_ready) |
| [[Update task - tfs project type On going new trigert v3]] ➕ | `task.prfinish` | 🟡 conditional | Missed attribute: the same PUT also sets finishDate = today. Same condition as the % edge (a milestone with a TFS number) |
| [[Update task - tfs project type On going new trigert v3]] | `task.prpctcomplete` | 🟡 conditional | Fires only for hammock milestones that carry tfs_tasknum with delete_task=1, admin_tfs=1 and master flegtfs=1. The create-task TFS processes skip milestones, so usually there are none |
| [[אכלוס שדה Success at first time ברמת פרויקט]] ➕ | `task.prfinish` | 🟡 conditional | Missed: fires for a 4039 delivery milestone whose finish is moved to today (finish != prev) |

### Update project feature from task summery project On Going -JOB
[[Update project feature from task summery project On Going -JOB]] · scheduled job · `50 4 * * *` (≈ 19:50)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[TFS update project type feature and change name &status task v1]] | `project.cmtk_feature_status` | 🟢 fires | Status -> 3 when the hammock % is in (0,1) and the feature status is not in {3,5,6}. The Feature Status clause is OR'd outside the TFS Number / Financial Status guard, so it fires even without tfs_num. Once per transition |
| [[Update feature properties for task in On Going]] | `project.cmtk_feature_status` | 🟢 fires | A feature with a hammock has move_yn = 1, and the Feature Status changes x -> 3. The process then fans out parent_feat_stat to every hammock task |
| [[Update name millstone when change feature status]] | `project.cmtk_feature_status` | 🟢 fires | Type Feature, status changes to 3, Active = 1. Features with a live hammock are active |
| [[case2 and 3 completed 100]] ➕ | `project.inv_percent_complete` | 🟡 conditional | Missed: the job PUTs feature % = hammock %. It fires only if the feature's Project Type is Feasibility or Internal R&D (unlikely for features), the % reaches 1, and REST accepts a manual project % |
| [[case4 current phase G0]] | `task.prpctcomplete` | 🟡 conditional | Fires only if the Development Phase End milestone (set to 1) carries Mark G0. That is a regular-project field, normally empty on features |
| [[Current Phase complete]] | `task.prpctcomplete` | 🟡 conditional | Fires only if the Development Phase End milestone carries a Current Phase Mark |
| [[save baseline auto]] | `task.prpctcomplete` | 🟡 conditional | Fires only if the Development Phase End milestone has Baseline Auto Save = Yes and its Status becomes Completed in the same write |
| [[TFS update project type feature and change name &status task v1]] ➕ | `project.schedule_finish` | 🟡 conditional | Missed: the job PUTs the hammock start/finish onto the feature every run. It fires only when those dates moved since the last run, the feature has tfs_num and Financial Status is unchanged (these clauses sit inside the guard) |
| [[TFS update project type feature and change name &status task v1]] ➕ | `project.schedule_start` | 🟡 conditional | Missed: the job PUTs the hammock start/finish onto the feature every run. It fires only when those dates moved since the last run, the feature has tfs_num and Financial Status is unchanged (these clauses sit inside the guard) |
| [[case4 part2 Ready for Delivery is yes]] | `task.prpctcomplete` | ❔ unclear | Fires only if the Development Phase End milestone has Ready For Delivery set. Settle with the same SQL as Success at first time |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.prfinish` | ❔ unclear | Fires only if a phase-end milestone (phase_milestone 1/2) carries Ready For Delivery = 4039. Settle with SQL: proj_term1 of odf_ca_task rows with phase_milestone in ('1','2') |

### Availability percentage calculation by project manager p Balance
[[Availability percentage calculation by project manager p Balance]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[PM Balance object resource]] | `project.project_balance` | 🟢 fires | single active non-template project (query filters is_active=1, odf_template!=1) gets a new p_Project_Balance; fires whenever the value differs |

### Availability percentage calculation by project manager PC
[[Availability percentage calculation by project manager PC]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[PM Balance object resource]] | `project.project_balance` | 🟡 conditional | writer loops over all active non-template projects on the edited projcalc row and PUTs p_Project_Balance; fires per project whose balance value actually changes, but PM Balance is singleton so events arriving while one instance runs are dropped |

### case4 current phase G0
[[case4 current phase G0]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Availability percentage calculation by project manager p Balance]] | `project.camtek_proj_stat` | 🟡 conditional | PUT Camtek Status 'APPROVED' on an active project_type 10 project; fires if it was not already APPROVED and the project is not a template |

### case4 part2 Ready for Delivery is yes
[[case4 part2 Ready for Delivery is yes]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Availability percentage calculation by project manager p Balance]] | `project.camtek_proj_stat` | 🟡 conditional | PUT Camtek Status 'Termination' on an active project_type 10 project; fires if it was not already Termination and the project is not a template |

### create task - tfs project type On going
[[create task - tfs project type On going]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Population of the Validation field in the Features object On Going - change No]] | `task.feat_int` | 🟡 conditional | fires once per new hammock task at 0 % when Insert details finds the feature: branch 3 on the Insert details feat_int PUT if Task Phase is already In Progress, else branch 2 on the Create PUT (p_feature_status 2, feat_int now set); the target then acts only if the feature has valid_ready = 1 |
| [[Population of the Validation field in the Features object On Going - change No]] | `task.feature_status` | 🟡 conditional | fires once per new hammock task at 0 % when Insert details finds the feature: branch 3 on the Insert details feat_int PUT if Task Phase is already In Progress, else branch 2 on the Create PUT (p_feature_status 2, feat_int now set); the target then acts only if the feature has valid_ready = 1 |

### Create task from feature template to project feature V1
[[Create task from feature template to project feature V1]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[create task - tfs project type feature]] | `task.__create__` | 🟢 fires | copyTasksTo into the new Feature (type_in 2, Object Project, move_yn 0 at creation) raises one create per template task; action 3 POSTs 2 milestones (more creates). The target starts every time but does nothing: at copy time p.tfs_num is still null, and the milestones fail prismilestone=0. V1 action 2 pushes the tasks to TFS itself |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | 🟡 conditional | fires only for the copied template delivery task if it keeps proj_term1=4039 and a non-null Original Finish; the copy is made before V1 reads proj_term1=4039. Other tasks and the milestones: no |

### Hold in Task
[[Hold in Task]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[create task - tfs project type feature]] | `task.__create__` | 🟡 conditional | held task in a Feature/SW Project with move_yn=0: the 'Continue' copy gets a new Azure work item (target ignores copied tfs_tasknum); assumes POST /copy/projects/{id}/tasks raises a create event |
| [[create task - tfs project type On going]] | `task.__create__` | 🟡 conditional | the copy carries tfs_tasknum, so it fires only if the held hammock task had no TFS number and delete_task=1; normally blocked |
| [[Population of the Validation field in the Features object On Going]] ➕ | `task.prpctcomplete` | 🟡 conditional | held hammock task with phase In Progress goes to 100% while the project is not Ready for Validation |
| [[save baseline auto]] ➕ | `task.prpctcomplete` | 🟡 conditional | original task goes to 100% (status Completed) if Baseline Auto Save = Yes |
| [[update actual by pct complete V2]] ➕ | `task.prpctcomplete` | 🟡 conditional | original task set to percentComplete 1.0 (non-milestone, parent type not Feature) |
| [[Update task - tfs project type feature new triger v3]] ➕ | `task.prfinish` | 🟡 conditional | same as above for Feature/SW Projects with move_yn=0, racing with create task - tfs project type feature, which rewrites tfs_tasknum on the copy |
| [[Update task - tfs project type feature new triger v3]] ➕ | `task.prname` | 🟡 conditional | same as above for Feature/SW Projects with move_yn=0, racing with create task - tfs project type feature, which rewrites tfs_tasknum on the copy |
| [[Update task - tfs project type feature new triger v3]] ➕ | `task.prpctcomplete` | 🟡 conditional | same as above for Feature/SW Projects with move_yn=0, racing with create task - tfs project type feature, which rewrites tfs_tasknum on the copy |
| [[Update task - tfs project type feature new triger v3]] ➕ | `task.prstart` | 🟡 conditional | same as above for Feature/SW Projects with move_yn=0, racing with create task - tfs project type feature, which rewrites tfs_tasknum on the copy |
| [[Update task - tfs project type On going new trigert v3]] ➕ | `task.prfinish` | 🟡 conditional | PUTs rename/redate the copy and set the original to 100% 'Before Hold'; BUG: the copy carries the original's tfs_tasknum/admin_tfs, so the copy's 'Continue' name and dates are pushed to the ORIGINAL work item |
| [[Update task - tfs project type On going new trigert v3]] ➕ | `task.prname` | 🟡 conditional | PUTs rename/redate the copy and set the original to 100% 'Before Hold'; BUG: the copy carries the original's tfs_tasknum/admin_tfs, so the copy's 'Continue' name and dates are pushed to the ORIGINAL work item |
| [[Update task - tfs project type On going new trigert v3]] ➕ | `task.prpctcomplete` | 🟡 conditional | PUTs rename/redate the copy and set the original to 100% 'Before Hold'; BUG: the copy carries the original's tfs_tasknum/admin_tfs, so the copy's 'Continue' name and dates are pushed to the ORIGINAL work item |
| [[Update task - tfs project type On going new trigert v3]] ➕ | `task.prstart` | 🟡 conditional | PUTs rename/redate the copy and set the original to 100% 'Before Hold'; BUG: the copy carries the original's tfs_tasknum/admin_tfs, so the copy's 'Continue' name and dates are pushed to the ORIGINAL work item |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | 🟡 conditional | only if the held task is the delivery task (proj_term1=4039 with origin_fin), which the copy carries |

### Hold in task - feature
[[Hold in task - feature]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Population of the Validation field in the Features object]] ➕ | `task.prpctcomplete` | 🟡 conditional | original template task PUT percentComplete 1 in the Features object; fires if its Task Phase = In Progress |
| [[Release date Feature when edit task]] ➕ | `task.prfinish` | 🟡 conditional | original Features task's finishDate set to today; fires if it is the delivery task (RFD set) |
| [[אכלוס שדה Success at first time ברמת פרויקט]] ➕ | `task.prfinish` | 🟡 conditional | delivery task (4039) finish changes; target then PUTs /projects with a Features id (fails) |

### Machine type update from project object
[[Machine type update from project object]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Machine type update from task object - TFS]] | `task.machine_type` | 🟡 conditional | only tasks with Tool Required=1, TFS number and previous machine_type null (a change A->B fails the 2nd branch); target is singleton and writer loops over all feature/hammock tasks, so most events are dropped; writer already pushes to Azure in its own 'Copy to tfs' action |

### Move feature and task when change Feature Type
[[Move feature and task when change Feature Type]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[create task - tfs project type On going]] | `task.__create__` | 🟡 conditional | copies carry tfs_tasknum, so only copied tasks without a TFS number (delete_task=1) fire; the copied hammock summary is pristask=0 and the target GEL drops it (no-op) |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | 🟡 conditional | only the copied hammock delivery task with proj_term1=4039 and origin_fin set |

### Move Gant to On Going
[[Move Gant to On Going]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[TFS update project type feature and change name &status task v1]] | `project.cmtk_feature_status` | 🟢 fires | Copy reopened branch only: REST PUT sets status 4/5/6 -> 3, which satisfies the 'Feature Status != [Previous Value]' clause. That clause sits outside the tfs_num / Financial Status gate. Type Active does not write status. |
| [[Update feature properties for task in On Going]] | `project.cmtk_feature_status` | 🟢 fires | Copy reopened branch only: one PUT sets move_yn=1 and status ->3, so the gated clause holds. It REST-writes tasks with feat_int=feature. The new hammock copies do not exist yet (copyTasksTo runs later), so it only reaches feature or old tasks that already carry feat_int. |
| [[Update name millstone when change feature status]] | `project.cmtk_feature_status` | 🟢 fires | Copy reopened branch only: Feature (type_in 2) status changes to 3. This assumes is_active=1; no Camtek job clears it ('Move project feature to Non Active' writes only move_yn). |
| [[case4 current phase G0]] | `task.prpctcomplete` | 🟡 conditional | Copy reopened only: the PUT percentComplete=1 on hammock copies fires only if a copy carries Current Phase Mark (current_phase_new_) 'G0'. That is a regular-project gate field and is not expected on feature tasks. |
| [[case4 part2 Ready for Delivery is yes]] | `task.prpctcomplete` | 🟡 conditional | Copy reopened only: fires for the hammock copy of the delivery task (proj_term1 set, not No) when its source feature task had pct != 0. The copy goes 0 -> 1. |
| [[change name by on leave in task]] | `task.__create__` | 🟡 conditional | The POSTed parent sets no on_leave. Copies fire only if a source feature task carries on_leave, which is not expected in features. |
| [[create task - tfs project type On going]] | `task.__create__` | 🟡 conditional | copyTasksTo into master 3/6 starts it for copies with empty tfs_tasknum and delete_task=1: the new parent when the feature has no tfs_num, non-phase milestones, and tasks never pushed to ADO. The script then acts only on leaf non-milestone copies with tfs_parent, creating a new ADO item. |
| [[Current Phase complete]] | `task.prpctcomplete` | 🟡 conditional | Needs Current Phase Mark != null on the copy. That is a regular-project field and is not expected on feature tasks. |
| [[Population of the Validation field in the Features object On Going]] | `task.prpctcomplete` | 🟡 conditional | Copy reopened only: fires for hammock copies (master 3/6) going 0 -> 1 when Task Phase (feature_status) is 2 In Progress and the master's valid_ready != 1. It is a singleton. |
| [[save baseline auto]] | `task.prpctcomplete` | 🟡 conditional | Copy reopened only: fires for copies with baseline_save = Yes. It relies on Clarity auto-setting Status Completed at 100% (inferred). |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.prpctcomplete` | 🟡 conditional | Copy reopened only: needs a CMM feature (feature_type 1/4 -> master type 6) and the delivery-task copy (proj_term1 set) whose source pct != 0. Never fires for type 3. |
| [[update actual by pct complete V2]] | `task.prpctcomplete` | 🟡 conditional | Copy reopened only: fires for every leaf (Is Task=1), non-milestone copy whose source pct != 0. The master type 3/6 passes '!= Feature'. |
| [[Update feature properties for task in On Going]] | `project.move_yn` | 🟡 conditional | Type Active PUT writes only p_move_yn, and no watched clause changes, so it is BLOCKED there. In Copy reopened the same PUT also changes Feature Status, so it fires (same instance as the status edge). |
| [[Update task - tfs project type On going new trigert v3]] | `task.prpctcomplete` | 🟡 conditional | Copy reopened only: % 0 -> 1 on copies that carry tfs_tasknum with delete_task=1, admin_tfs=1, Is Task=1 and master flegtfs=1. It pushes 100% / Completed to the feature's ADO work item. |
| [[Update task - tfs project type On going new trigert v3]] | `task.prstart` | 🟡 conditional | Both branches PUT start/finish/etc on each hammock copy. It fires only if copyTasksTo placed the copy on dates different from the source, plus the TFS gates (tfs_tasknum, delete_task=1, admin_tfs=1, Is Task=1, master flegtfs=1). A process-instance log after one move would settle it. |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | 🟡 conditional | Fires on create of the copy of the delivery task, if the copy carries proj_term1=4039 and origin_fin is not null. |
| [[אכלוס שדה Success at first time ברמת פרויקט]] ➕ | `task.prfinish` | 🟡 conditional | Missed edge: the date PUT writes finishDate on the hammock copy. The update clause fires for the proj_term1=4039 copy if its finish differs from the copied value. |

### Population of the Validation field in the Features object On Going
[[Population of the Validation field in the Features object On Going]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[case4 current phase G0]] | `task.prpctcomplete` | 🟡 conditional | sets the feature's phase_milestone 1 task to 1; fires only if it has Mark = G0 |
| [[case4 part2 Ready for Delivery is yes]] | `task.prpctcomplete` | 🟡 conditional | milestone set to 1; fires only if it has Ready For Delivery set |
| [[Current Phase complete]] | `task.prpctcomplete` | 🟡 conditional | milestone set to 1; fires only if it has a Current Phase Mark |
| [[save baseline auto]] | `task.prpctcomplete` | 🟡 conditional | milestone set to 1; fires only if it has Baseline Auto Save = Yes |
| [[Update feature properties for task in On Going]] | `project.valid_ready` | 🟡 conditional | REST-sets the feature's (feat_int) valid_ready from 0 to true (SQL guard valid_ready = 0, so it is a real change); fires when the feature has move_yn = 1 |
| [[Update task - tfs project type feature new triger v3]] | `task.prpctcomplete` | 🟡 conditional | only for features with move_yn = 0 whose milestone has a TFS number, TFS Active = 1, admin_tfs = 1 and flegtfs = 1 |

### Population of the Validation field in the Features object On Going - change No
[[Population of the Validation field in the Features object On Going - change No]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[process complete task report - mail for us]] | `task.prpctcomplete` | 🟢 fires | moves the milestone from 1 (set when the feature became ready, and valid_ready = 1 is guarded) to 0; branch 1 has no other clause |
| [[Current Phase was complete]] | `task.prpctcomplete` | 🟡 conditional | moves the feature milestone from 1 to 0; fires only if the milestone has a Current Phase Mark |
| [[Update feature properties for task in On Going]] | `project.valid_ready` | 🟡 conditional | REST-sets the feature's valid_ready from 1 to false (SQL guard valid_ready = 1); fires when the feature has move_yn = 1 |
| [[Update task - tfs project type feature new triger v3]] | `task.prpctcomplete` | 🟡 conditional | only for features with move_yn = 0 whose milestone has a TFS number, TFS Active = 1, admin_tfs = 1 and flegtfs = 1 |

### update actual by pct complete V2
[[update actual by pct complete V2]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update task - tfs project type feature new triger v3]] | `task.prstatus` | 🟡 conditional | V2 excludes type 'Feature', so only SW Project (7) tasks with TFS flags open |
| [[Update task - tfs project type On going new trigert v3]] | `task.prstatus` | 🟡 conditional | 3/6 tasks with TFS flags open; a 2nd v3 instance after the one started by the % edit itself |
| [[אכלוס שדה Success at first time ברמת פרויקט]] ➕ | `task.prfinish` | 🟡 conditional | finishDate PUT on a delivery task (4039) whose finish changes |

### Update Customer Territory in Project
[[Update Customer Territory in Project]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[TFS update project type feature and change name &status task v1]] | `project.territory_cam` | 🟡 conditional | needs tfs_num set and a territory value that actually changes; redundant, since TFS v1 already fires on the Customer change that started this writer |

### Update feature properties for task in On Going
[[Update feature properties for task in On Going]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update task - tfs project type feature new triger v3]] | `task.commitment_date` | 🟡 conditional | usually blocked: hammock tasks sit in type 3/6 masters, and when move_yn=1 the feature itself fails the parent move_yn=0 clause. Fires only for tasks inside a type 2/7 project with move_yn=0 that still carry feat_int = feature (e.g. copied back from the hammock), when the process runs through an ungated clause (customer, name, parent, SW version) and a stale watched value differs |
| [[Update task - tfs project type feature new triger v3]] | `task.parent_feat_stat` | 🟡 conditional | usually blocked: hammock tasks sit in type 3/6 masters, and when move_yn=1 the feature itself fails the parent move_yn=0 clause. Fires only for tasks inside a type 2/7 project with move_yn=0 that still carry feat_int = feature (e.g. copied back from the hammock), when the process runs through an ungated clause (customer, name, parent, SW version) and a stale watched value differs |
| [[Update task - tfs project type feature new triger v3]] | `task.project_source` | 🟡 conditional | usually blocked: hammock tasks sit in type 3/6 masters, and when move_yn=1 the feature itself fails the parent move_yn=0 clause. Fires only for tasks inside a type 2/7 project with move_yn=0 that still carry feat_int = feature (e.g. copied back from the hammock), when the process runs through an ungated clause (customer, name, parent, SW version) and a stale watched value differs |
| [[Update task - tfs project type feature new triger v3]] | `task.valid_ready1` | 🟡 conditional | usually blocked: hammock tasks sit in type 3/6 masters, and when move_yn=1 the feature itself fails the parent move_yn=0 clause. Fires only for tasks inside a type 2/7 project with move_yn=0 that still carry feat_int = feature (e.g. copied back from the hammock), when the process runs through an ungated clause (customer, name, parent, SW version) and a stale watched value differs |
| [[Update task - tfs project type On going new trigert v3]] | `task.commitment_date` | 🟡 conditional | no gate is touched (no SQL). Fires per leaf hammock task (feat_int = feature, pristask=1, master type 3/6) that has a TFS number, delete_task=1, admin_tfs=1 and master flegtfs=1, when the rewritten value really differs. Typical case: a Feature Status change propagates to parent_feat_stat. Summary rename (pristask 0) and leaf names (rewritten unchanged) do not count. Multi-instance, one per task |
| [[Update task - tfs project type On going new trigert v3]] | `task.parent_feat_stat` | 🟡 conditional | no gate is touched (no SQL). Fires per leaf hammock task (feat_int = feature, pristask=1, master type 3/6) that has a TFS number, delete_task=1, admin_tfs=1 and master flegtfs=1, when the rewritten value really differs. Typical case: a Feature Status change propagates to parent_feat_stat. Summary rename (pristask 0) and leaf names (rewritten unchanged) do not count. Multi-instance, one per task |
| [[Update task - tfs project type On going new trigert v3]] | `task.project_source` | 🟡 conditional | no gate is touched (no SQL). Fires per leaf hammock task (feat_int = feature, pristask=1, master type 3/6) that has a TFS number, delete_task=1, admin_tfs=1 and master flegtfs=1, when the rewritten value really differs. Typical case: a Feature Status change propagates to parent_feat_stat. Summary rename (pristask 0) and leaf names (rewritten unchanged) do not count. Multi-instance, one per task |
| [[Update task - tfs project type On going new trigert v3]] | `task.valid_ready1` | 🟡 conditional | no gate is touched (no SQL). Fires per leaf hammock task (feat_int = feature, pristask=1, master type 3/6) that has a TFS number, delete_task=1, admin_tfs=1 and master flegtfs=1, when the rewritten value really differs. Typical case: a Feature Status change propagates to parent_feat_stat. Summary rename (pristask 0) and leaf names (rewritten unchanged) do not count. Multi-instance, one per task |

### update qa in tasks in on going
[[update qa in tasks in on going]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update task - tfs project type On going new trigert v3]] | `task.ready_for_qa_task` | 🟡 conditional | hammock tasks of this feature, Is Task=1, TFS flags open, value differs |

### Update task - tfs project type feature new triger v3
[[Update task - tfs project type feature new triger v3]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[save baseline auto]] | `task.prstatus` | 🟡 conditional | only on Azure-Completed tasks: percentComplete 1 PUT; needs Baseline Auto Save = Yes |
| [[update actual by pct complete V2]] ➕ | `task.prpctcomplete` | 🟡 conditional | percentComplete 1 PUT; V2 excludes type Feature, so SW Project (7) tasks only |

### Update task - tfs project type On going new trigert v3
[[Update task - tfs project type On going new trigert v3]] · auto-start process

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Population of the Validation field in the Features object On Going]] ➕ | `task.prpctcomplete` | 🟡 conditional | same PUT; task phase In Progress, project not Ready for Validation |
| [[save baseline auto]] | `task.prstatus` | 🟡 conditional | only when Azure says Completed and Clarity status != 2: the PUT sends percentComplete 1 (pct changes, status completes); needs Baseline Auto Save = Yes; admin_tfs gate does not apply |
| [[Turn on_off Ready For Customer by complete attribute]] ➕ | `task.prpctcomplete` | 🟡 conditional | same PUT on an On Going CMM delivery task crossing 100% |
| [[update actual by pct complete V2]] ➕ | `task.prpctcomplete` | 🟡 conditional | percentComplete 1 PUT on Azure-Completed 3/6 tasks (non-milestone, Is Task); admin_tfs gate irrelevant |

### Autoschedule on Project
[[Autoschedule on Project]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update task - tfs project type feature new triger v3]] | `task.prfinish` | 🟡 conditional | steps 1-3 limited to type_in '1' (blocked); only the 'update duration and fixed duration' action has no type filter, so it fires only if the action is run on a Feature/SW Project with TFS flags open |
| [[Update task - tfs project type On going new trigert v3]] | `task.prfinish` | 🟡 conditional | same as above: only the untyped duration action, and only if someone runs it on an On Going (3/6) project with team-resource tasks; normally blocked |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.prfinish` | 🟡 conditional | only when the project's delivery task (proj_term1=4039) finish moves |

### Copying tasks from On Going to Feature Not transfer correctly - TIFULI
[[Copying tasks from On Going to Feature Not transfer correctly - TIFULI]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[create task - tfs project type feature]] | `task.__create__` | 🟡 conditional | fires only if the destination feature already has move_yn=0 (the repair case after the Non Active job reset it); copies carry tfs_tasknum and the target GEL does not check it, so it would create a DUPLICATE Azure work item and overwrite p_tfs_tasknum |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | 🟡 conditional | only a copied delivery task with proj_term1=4039 and origin_fin set (create clause) |

### creat baseline and duration - tifuli
[[creat baseline and duration - tifuli]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update original delivery finish date]] | `task.origin_fin` | 🟡 conditional | XOG writes Origin_fin = prfinish for all tasks of active project_type 1/2/8 projects (APPROVED/Termination); fires on delivery tasks (RFD set, not No) whose origin_fin actually changes |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.origin_fin` | 🟡 conditional | RFD=4039 tasks whose Original Finish changes in the XOG write |

### Create task from feature template to project feature test
[[Create task from feature template to project feature test]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[create task - tfs project type feature]] | `task.__create__` | 🟡 conditional | copyTasksTo runs before the bad SQL, so creates happen. Fires when the target feature has move_yn=0 (blocked for a moved feature). The target does real work only if the feature already has tfs_num, which is possible because this is on demand on an existing feature: it then pushes each copied leaf task to Azure DevOps |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | 🟡 conditional | only the copied delivery task, and only if it keeps proj_term1=4039 and a non-null Original Finish |

### Create task in feature -Job
[[Create task in feature -Job]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.proj_term1` | 🟢 fires | update clause RFD=4039 and RFD != RFD[PV] holds, no object filter; BUG: target then PUTs /projects with the Features template id, so its write fails (no-op) |

### Feature Backlog
[[Feature Backlog]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update Blueprint by Project Type]] ➕ | `project.__create__ (project_type)` | 🟢 fires | REST POST /projects with p_Project_type=4 is a project create with Project Type != null |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.proj_term1` | 🟢 fires | after POSTing the 'SW MS Release' milestone, a REST PUT sets p_proj_term1=4039, changed from null; the update clause (RfD = 4039 and RfD != prev) holds. Only when the backlog has SW_MS != 0 |
| [[create task - tfs project type feature]] ➕ | `task.__create__ (sub-project link task in project_browse)` | 🟡 conditional | when the backlog has project_browse, a POST /projects/{project_browse}/tasks {subProjectId} creates a task in the parent. Fires if that parent is type 2/7 with move_yn=0. The new project's own task POSTs depend on its type_in, which the script never sets |
| [[Update Customer Territory in Project]] ➕ | `project.__create__ (customer_camtek)` | 🟡 conditional | fires on the create when the backlog row has Customer_camtek (sent as p_Customer_camtek in the POST) |
| [[case3 create project type 14]] ➕ | `project.__create__ (project_type)` | ❔ unclear | create-event processes keyed on the Project Type label (Option, Integrated Option, Cost Reduction / Internal R&D). To settle: the PROJECT_TYPE label of code 4 |
| [[Current Phase Termination Markup change]] | `task.proj_term1` | ❔ unclear | Ready For Delivery changes on a Project-object task, but the condition also needs parent type_in = 'Project' (1). Feature Backlog never sets type_in (only p_Project_type 4). To settle: check the type_in default or odf_ca_inv.type_in of a backlog-created project |
| [[Open New Project case 1.1]] ➕ | `project.__create__ (project_type)` | ❔ unclear | create-event processes keyed on the Project Type label (Option, Integrated Option, Cost Reduction / Internal R&D). To settle: the PROJECT_TYPE label of code 4 |

### Feature Backlog new
[[Feature Backlog new]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[create task - tfs project type feature]] ➕ | `task.__create__` | 🟡 conditional | POST /projects/{Project_browse}/tasks into an existing project (feature_proj=1) that is a Feature/SW Project with move_yn=0 and tfs_num: each non-milestone SW task gets an Azure work item; a newly POSTed project has no type_in, so it is blocked |

### import task from feature to project
[[import task from feature to project]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[case4 current phase G0]] | `task.prpctcomplete` | 🟡 conditional | the PUT sets % to the template task's value; fires only for template tasks at 1 (copy must reset % to 0) that also carry Current Phase Mark = G0. Features templates are normally 0 % and unmarked |
| [[case4 part2 Ready for Delivery is yes]] | `task.prpctcomplete` | 🟡 conditional | only template tasks at 100 % that have Ready For Delivery set |
| [[change name by on leave in task]] | `task.__create__` | 🟡 conditional | copyTasksTo raises a create per copied task, but the create clause needs On Leave != null; fires only if a Features template task carries on_leave and the copy keeps it (not normal for templates) |
| [[create task - tfs project type feature]] | `task.__create__` | 🟡 conditional | fires for every copied task when the destination project is type_in 2/7 with move_yn=0; the script picks projects by ori_proc + cmtk_feature_status='4' (Completed) and no tasks, never by type_in, so Feature-type destinations get one ADO work item per imported task |
| [[create task - tfs project type On going]] | `task.__create__` | 🟡 conditional | only if the destination is type_in 3/6 and the copied task has TFS Active = 1 and no TFS number; unlikely for the Completed-feature scope the script selects |
| [[Current Phase complete]] | `task.prpctcomplete` | 🟡 conditional | only template tasks at 100 % that have a Current Phase Mark |
| [[Current Phase Termination Markup change]] | `task.prpctcomplete` | 🟡 conditional | only if the destination project is type_in 1 (Project) and the template task is at 100 % with no Mark; the script does not filter type_in |
| [[Population of the Validation field in the Features object On Going]] | `task.prpctcomplete` | 🟡 conditional | only if the destination is type_in 3/6, the template task is at 100 %, its Task Phase (copied) is In Progress, and the destination's valid_ready != 1 |
| [[process complete task report - mail for us]] | `task.prpctcomplete` | 🟡 conditional | branch 1 (1 to 0) is impossible; branch 2 only for a template task at 0.99 with no Phase Milestone whose new copy already has a TFS number |
| [[save baseline auto]] | `task.prpctcomplete` | 🟡 conditional | only template tasks at 100 % with Baseline Auto Save = Yes (status auto-completes) |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.prpctcomplete` | 🟡 conditional | only if the destination is type_in 6 (On Going CMM) and an RFD task's template is at 100 % |
| [[update actual by pct complete V2]] | `task.prpctcomplete` | 🟡 conditional | only a non-milestone leaf task whose template is at 100 %, in a destination whose type_in is not 2 (Feature) |
| [[Update task - tfs project type feature new triger v3]] | `task.prpctcomplete` | 🟡 conditional | destination must be type_in 2/7 with move_yn=0, and the new task must already hold a TFS number (written by create task - tfs project type feature during the 3 s sleep, a race), with admin_tfs = 1, flegtfs = 1, and template % different from the copied value |
| [[Update task - tfs project type On going new trigert v3]] | `task.prpctcomplete` | 🟡 conditional | same as the feature v3 edge, but needs a type_in 3/6 destination whose TFS number is already written by create task - tfs project type On going |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | 🟡 conditional | only copied tasks with Ready For Delivery = 4039 and Original Finish set start it |

### Move Gant to On Going Status 2 CMM- JOB
[[Move Gant to On Going Status 2 CMM- JOB]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[case4 current phase G0]] | `task.prpctcomplete` | 🟡 conditional | Needs Current Phase Mark on the copy, which is not expected on feature tasks. |
| [[case4 part2 Ready for Delivery is yes]] | `task.prpctcomplete` | 🟡 conditional | Fires for the delivery-task copy whose source is at 100%. |
| [[change name by on leave in task]] | `task.__create__` | 🟡 conditional | Only copies whose source has on_leave set, which is not expected. |
| [[create task - tfs project type On going]] | `task.__create__` | 🟡 conditional | Starts for copies without tfs_tasknum (Phase-End milestones are copied too) when delete_task=1. Real work happens only for leaf copies with no tfs_tasknum. |
| [[Current Phase complete]] | `task.prpctcomplete` | 🟡 conditional | Needs Current Phase Mark on the copy, which is not expected on feature tasks. |
| [[Population of the Validation field in the Features object On Going]] | `task.prpctcomplete` | 🟡 conditional | Fires for copies with source at 100%, Task Phase In Progress and master valid_ready != 1. |
| [[process complete task report - mail for us]] | `task.prpctcomplete` | 🟡 conditional | Fires for a source task at exactly 0.99 with tfs_tasknum and no phase_milestone. |
| [[save baseline auto]] | `task.prpctcomplete` | 🟡 conditional | Fires for copies with source at 100% and baseline_save Yes. |
| [[Turn on_off Ready For Customer by complete attribute]] | `task.prpctcomplete` | 🟡 conditional | The master is On Going CMM (6). Fires for the delivery-task copy (proj_term1 set, not No) whose source is at 100%. |
| [[update actual by pct complete V2]] | `task.prpctcomplete` | 🟡 conditional | Fires for leaf, non-milestone copies with source at 100%. |
| [[Update task - tfs project type On going new trigert v3]] | `task.prpctcomplete` | 🟡 conditional | Fires for copies with source pct > 0 that carry tfs_tasknum, with delete_task=1, admin_tfs=1, Is Task=1 and master flegtfs=1. |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | 🟡 conditional | Fires for the delivery-task copy with proj_term1=4039 and origin_fin set. |

### Move Gant to On Going Status 2- JOB
[[Move Gant to On Going Status 2- JOB]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[case4 current phase G0]] | `task.prpctcomplete` | 🟡 conditional | The PUT percentComplete=<source pct> on copies needs Current Phase Mark (G0 / not null) on the copy. That is a regular-project field and is not expected on feature tasks. |
| [[case4 part2 Ready for Delivery is yes]] | `task.prpctcomplete` | 🟡 conditional | Fires for the delivery-task copy (proj_term1 set) whose source is at 100%. The copy goes 0 -> 1. |
| [[change name by on leave in task]] | `task.__create__` | 🟡 conditional | Only copies whose source task has on_leave set, which is not expected in features. |
| [[create task - tfs project type On going]] | `task.__create__` | 🟡 conditional | The job copies ALL feature tasks, including the Phase-End milestones, which have no tfs_tasknum. Those copies start it if delete_task=1, but the script then skips milestones. A real ADO create happens only for leaf copies without tfs_tasknum. |
| [[Current Phase complete]] | `task.prpctcomplete` | 🟡 conditional | The PUT percentComplete=<source pct> on copies needs Current Phase Mark (G0 / not null) on the copy. That is a regular-project field and is not expected on feature tasks. |
| [[Population of the Validation field in the Features object On Going]] | `task.prpctcomplete` | 🟡 conditional | Fires for copies whose source is at 100%, with Task Phase In Progress and master valid_ready != 1. It is a singleton. |
| [[process complete task report - mail for us]] | `task.prpctcomplete` | 🟡 conditional | The job copies the exact source pct, so a source task at 0.99 that carries tfs_tasknum and has no phase_milestone matches clause 2. Clause 1 (1 -> 0) cannot match. |
| [[save baseline auto]] | `task.prpctcomplete` | 🟡 conditional | Fires for copies with source at 100% and baseline_save = Yes. Status Completed at 100% is inferred. |
| [[update actual by pct complete V2]] | `task.prpctcomplete` | 🟡 conditional | Fires for leaf, non-milestone copies whose source is at 100%. |
| [[Update task - tfs project type On going new trigert v3]] | `task.prpctcomplete` | 🟡 conditional | Fires for every copy whose source pct > 0 that carries tfs_tasknum, with delete_task=1, admin_tfs=1, Is Task=1 and master flegtfs=1. |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | 🟡 conditional | Fires for the delivery-task copy carrying proj_term1=4039 with origin_fin set. |

### Move Gant to On Going Status 3 CMM- JOB
[[Move Gant to On Going Status 3 CMM- JOB]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[case4 current phase G0]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: needs Current Phase Mark on the copy, which is not expected on feature tasks. |
| [[case4 part2 Ready for Delivery is yes]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: same % copy-back as Status 2 CMM. Fires for the delivery-task copy with source at 100%. |
| [[change name by on leave in task]] | `task.__create__` | 🟡 conditional | Only copies whose source has on_leave set, which is not expected. |
| [[create task - tfs project type On going]] | `task.__create__` | 🟡 conditional | Starts for copies without tfs_tasknum (Phase-End milestones are copied too) when delete_task=1. Real work happens only for leaf copies lacking tfs_tasknum. |
| [[Current Phase complete]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: needs Current Phase Mark on the copy, which is not expected on feature tasks. |
| [[Population of the Validation field in the Features object On Going]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: fires for copies with source at 100%, Task Phase In Progress and master valid_ready != 1. |
| [[process complete task report - mail for us]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: fires for a source task at exactly 0.99 with tfs_tasknum and no phase_milestone. |
| [[save baseline auto]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: fires for copies with source at 100% and baseline_save Yes. |
| [[Turn on_off Ready For Customer by complete attribute]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: the master is On Going CMM (6). Fires for the delivery-task copy whose source is at 100%. |
| [[update actual by pct complete V2]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: fires for leaf, non-milestone copies with source at 100%. |
| [[Update task - tfs project type On going new trigert v3]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: fires for copies with source pct > 0 that carry tfs_tasknum, with delete_task=1, admin_tfs=1, Is Task=1 and master flegtfs=1. |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | 🟡 conditional | Fires for the delivery-task copy with proj_term1=4039 and origin_fin set. |

### Move Gant to On Going Status 3- JOB
[[Move Gant to On Going Status 3- JOB]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[case4 current phase G0]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: needs Current Phase Mark on the copy, which is not expected on feature tasks. |
| [[case4 part2 Ready for Delivery is yes]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: Status 3 jobs have the same PUT percentComplete=<source pct> as Status 2. Fires for the delivery-task copy whose source is at 100%. |
| [[change name by on leave in task]] | `task.__create__` | 🟡 conditional | Only copies whose source has on_leave set, which is not expected. |
| [[create task - tfs project type On going]] | `task.__create__` | 🟡 conditional | Starts for copies without tfs_tasknum (Phase-End milestones are copied too) when delete_task=1. Real ADO create happens only for leaf copies lacking tfs_tasknum. |
| [[Current Phase complete]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: needs Current Phase Mark on the copy, which is not expected on feature tasks. |
| [[Population of the Validation field in the Features object On Going]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: fires for copies with source at 100%, Task Phase In Progress and master valid_ready != 1. |
| [[process complete task report - mail for us]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: fires for a source task at exactly 0.99 with tfs_tasknum and no phase_milestone. |
| [[save baseline auto]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: fires for copies with source at 100% and baseline_save Yes. |
| [[update actual by pct complete V2]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: fires for leaf, non-milestone copies with source at 100%. |
| [[Update task - tfs project type On going new trigert v3]] ➕ | `task.prpctcomplete` | 🟡 conditional | Missed: fires for copies with source pct > 0 that carry tfs_tasknum, with delete_task=1, admin_tfs=1, Is Task=1 and master flegtfs=1. |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | `task.__create__` | 🟡 conditional | Fires for the delivery-task copy with proj_term1=4039 and origin_fin set. |

### Update field from feature to on going
[[Update field from feature to on going]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update task - tfs project type On going new trigert v3]] ➕ | `task.commitment_date` | 🟡 conditional | writer also PUTs p_commitment_date and p_parent_Feat_stat on hammock tasks (no admin_tfs gate); fires where values differ and TFS flags are open |
| [[Update task - tfs project type On going new trigert v3]] ➕ | `task.parent_feat_stat` | 🟡 conditional | writer also PUTs p_commitment_date and p_parent_Feat_stat on hammock tasks (no admin_tfs gate); fires where values differ and TFS flags are open |

### Update field from feature to on going - tifuli
[[Update field from feature to on going - tifuli]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update task - tfs project type On going new trigert v3]] | `task.valid_ready1` | 🟡 conditional | hammock tasks whose valid_ready1 differs from the feature's valid_ready, with TFS number, delete_task=1, admin_tfs=1, flegtfs=1, Is Task=1 |

### Update project source fiels in On going
[[Update project source fiels in On going]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update task - tfs project type On going new trigert v3]] | `task.project_source` | 🟡 conditional | hammock tasks whose project_source differs, with TFS flags open and Is Task=1 |

### update qa in summery task in on going - Once
[[update qa in summery task in on going - Once]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[Update task - tfs project type On going new trigert v3]] | `task.ready_for_qa_task` | 🟡 conditional | hammock tasks whose value differs, Is Task=1, TFS flags open (writes all linked tasks of all features) |

### הוספת אבני דרך לפיצ'רים קיימים
[[הוספת אבני דרך לפיצ'רים קיימים]] · on-demand (run by hand / action)

| Starts | Via | Verdict | Why |
|---|---|---|---|
| [[create task - tfs project type feature]] | `task.__create__` | 🟡 conditional | starts for features with move_yn=0 (writer does not check move_yn), but tasks are isMilestone=true and the target GEL filters prismilestone=0, so no work item is created |

