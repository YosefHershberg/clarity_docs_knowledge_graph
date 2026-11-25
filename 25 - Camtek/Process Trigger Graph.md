---
title: "Process Trigger Graph"
type: camtek-index
client: camtek
tags:
  - camtek
  - reference
  - dev
aliases:
  - Trigger Graph
  - Process to process triggers
  - Who starts whom
canonical: true
audience: dev
domain: client
---

# Process Trigger Graph

Every case where one Camtek **process or scheduled job causes another process to start** in dev. Built 2026-11-25 from the 2026-11-24 dev export: all 158 processes were scanned for writes through an event-raising path (REST, XOG, `copyTasksTo`, system action) to an attribute that an **Active auto-start** process watches. Each candidate edge was then checked against the writer's GEL (which objects it selects, which codes it writes, gate flags and their order) and the target's full start condition.

> [!warning] Trust level
> Verdicts were derived by AI agents reading the code and the conditions; **nothing was run in dev**. Treat 🟢 as "the code and the condition match", not as observed. Rules applied: [[Trigger Map#1. Rules that decide whether a write starts a process]] and [[Trigger Map#2. The gate flags]]. Writers that only change data by SQL never appear here, because SQL raises no event.

## Summary

| Verdict | Candidate edges | Edges the attribute match missed | Total |
|---|---|---|---|
| 🟢 fires | 19 | 1 | 20 |
| 🟡 conditional | 146 | 49 | 195 |
| ❔ unclear | 8 | 2 | 10 |
| ⛔ blocked | 240 | 7 | 247 |
| **all** | 413 | 59 | 472 |

- 🟢 **fires**: the write and the condition match for the objects the writer touches.
- 🟡 **conditional**: fires only for some objects or data (the *Why* column says which).
- ❔ **unclear**: depends on something the export cannot show; [[#3. Open questions]] says what settles it.
- ⛔ **blocked**: cannot fire (scope, value, gate, ordering). Listed in [[Process Trigger Graph - Blocked]].
- Per-writer detail with the exact condition of every edge: [[Process Trigger Graph - By Writer]].
- ➕ = an edge the attribute-name match did not find; added during verification.

Besides attribute events there are two more ways one thing starts another:
- **Job → job:** [[Autoschedule on All Projects]], [[Autoschedule on All in Going]] and [[Autoschedule on All in Going cmm]] submit Clarity's own Autoschedule job per project (OData `SubmitAutoscheduleJobFast`). No script starts an *Execute a Process* job directly.
- **Subprocess:** [[save baseline auto]] has one subprocess step, *duration*. The export does not name the called process; it is almost certainly [[duration and finish on task by baseline - task]] (process version 5073080 right after save baseline auto's 5073079, and its GEL action id 5136539 sits between save baseline auto's actions; confidence ≈ 90 %). That process XOG-writes `Origin_fin` / `Origin_dur` on every task of the project when none has `origin_fin` yet.

Times are Camtek local (cron − 9 h, see [[Trigger Map#6. Schedules]]).

## 1. What can start each process

Reverse view of [[Process Trigger Graph - By Writer]] (blocked edges left out). 🟢 / 🟡 / ❔ as above; *(job)*, *(auto)*, *(on-demand)* = kind of writer.

| Process | Can be started by |
|---|---|
| [[אכלוס שדה Success at first time ברמת פרויקט]] | 🟢 [[Create task in feature -Job]] *(on-demand)* · 🟢 [[Feature Backlog]] *(on-demand)* · 🟡 [[Autoschedule on All Projects]] *(job)* · 🟡 [[Change status from TFS to clatiry task of project On Going- JOB]] *(job)* · 🟡 [[Move project feature to Non Active and create tasks - JOB]] *(job)* · 🟡 [[update actual by pct complete - ALL]] *(job)* · 🟡 [[Update milestone on in Going and CMM]] *(job)* · 🟡 [[Create task from feature template to project feature V1]] *(auto)* · 🟡 [[Hold in Task]] *(auto)* · 🟡 [[Hold in task - feature]] *(auto)* · 🟡 [[Move feature and task when change Feature Type]] *(auto)* · 🟡 [[Move Gant to On Going]] *(auto)* · 🟡 [[update actual by pct complete V2]] *(auto)* · 🟡 [[Autoschedule on Project]] *(on-demand)* · 🟡 [[Copying tasks from On Going to Feature Not transfer correctly - TIFULI]] *(on-demand)* · 🟡 [[creat baseline and duration - tifuli]] *(on-demand)* · 🟡 [[Create task from feature template to project feature test]] *(on-demand)* · 🟡 [[import task from feature to project]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3- JOB]] *(on-demand)* · ❔ [[Update project feature from task summery project On Going -JOB]] *(job)* |
| [[Update task - tfs project type On going new trigert v3]] | 🟡 [[Commitment date -JOB]] *(job)* · 🟡 [[update actual by pct complete - ALL]] *(job)* · 🟡 [[Update milestone on in Going and CMM]] *(job)* · 🟡 [[Hold in Task]] *(auto)* · 🟡 [[Move Gant to On Going]] *(auto)* · 🟡 [[update actual by pct complete V2]] *(auto)* · 🟡 [[Update feature properties for task in On Going]] *(auto)* · 🟡 [[update qa in tasks in on going]] *(auto)* · 🟡 [[Autoschedule on Project]] *(on-demand)* · 🟡 [[import task from feature to project]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3- JOB]] *(on-demand)* · 🟡 [[Update field from feature to on going]] *(on-demand)* · 🟡 [[Update field from feature to on going - tifuli]] *(on-demand)* · 🟡 [[Update project source fiels in On going]] *(on-demand)* · 🟡 [[update qa in summery task in on going - Once]] *(on-demand)* |
| [[save baseline auto]] | 🟡 [[Change status from TFS to clatiry task of project On Going- JOB]] *(job)* · 🟡 [[Move project feature to Non Active and create tasks - JOB]] *(job)* · 🟡 [[Population of the Validation - JOB]] *(job)* · 🟡 [[Update milestone on in Going and CMM]] *(job)* · 🟡 [[Update project feature from task summery project On Going -JOB]] *(job)* · 🟡 [[Hold in Task]] *(auto)* · 🟡 [[Move Gant to On Going]] *(auto)* · 🟡 [[Population of the Validation field in the Features object On Going]] *(auto)* · 🟡 [[Update task - tfs project type feature new triger v3]] *(auto)* · 🟡 [[Update task - tfs project type On going new trigert v3]] *(auto)* · 🟡 [[import task from feature to project]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3- JOB]] *(on-demand)* |
| [[case4 current phase G0]] | 🟡 [[Change status from TFS to clatiry task of project On Going- JOB]] *(job)* · 🟡 [[Move project feature to Non Active and create tasks - JOB]] *(job)* · 🟡 [[Population of the Validation - JOB]] *(job)* · 🟡 [[Update milestone on in Going and CMM]] *(job)* · 🟡 [[Update project feature from task summery project On Going -JOB]] *(job)* · 🟡 [[Move Gant to On Going]] *(auto)* · 🟡 [[Population of the Validation field in the Features object On Going]] *(auto)* · 🟡 [[import task from feature to project]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3- JOB]] *(on-demand)* |
| [[case4 part2 Ready for Delivery is yes]] | 🟡 [[Change status from TFS to clatiry task of project On Going- JOB]] *(job)* · 🟡 [[Move project feature to Non Active and create tasks - JOB]] *(job)* · 🟡 [[Population of the Validation - JOB]] *(job)* · 🟡 [[Update milestone on in Going and CMM]] *(job)* · 🟡 [[Move Gant to On Going]] *(auto)* · 🟡 [[Population of the Validation field in the Features object On Going]] *(auto)* · 🟡 [[import task from feature to project]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3- JOB]] *(on-demand)* · ❔ [[Update project feature from task summery project On Going -JOB]] *(job)* |
| [[Current Phase complete]] | 🟡 [[Change status from TFS to clatiry task of project On Going- JOB]] *(job)* · 🟡 [[Move project feature to Non Active and create tasks - JOB]] *(job)* · 🟡 [[Population of the Validation - JOB]] *(job)* · 🟡 [[Update milestone on in Going and CMM]] *(job)* · 🟡 [[Update project feature from task summery project On Going -JOB]] *(job)* · 🟡 [[Move Gant to On Going]] *(auto)* · 🟡 [[Population of the Validation field in the Features object On Going]] *(auto)* · 🟡 [[import task from feature to project]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3- JOB]] *(on-demand)* |
| [[update actual by pct complete V2]] | 🟢 [[Change complete to 100 in On Leave tasks - JOB]] *(job)* · 🟢 [[Change status from TFS to clatiry task of project On Going- JOB]] *(job)* · 🟡 [[Hold in Task]] *(auto)* · 🟡 [[Move Gant to On Going]] *(auto)* · 🟡 [[Update task - tfs project type feature new triger v3]] *(auto)* · 🟡 [[Update task - tfs project type On going new trigert v3]] *(auto)* · 🟡 [[import task from feature to project]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3- JOB]] *(on-demand)* |
| [[Population of the Validation field in the Features object On Going]] | 🟡 [[Change status from TFS to clatiry task of project On Going- JOB]] *(job)* · 🟡 [[Update milestone on in Going and CMM]] *(job)* · 🟡 [[Hold in Task]] *(auto)* · 🟡 [[Move Gant to On Going]] *(auto)* · 🟡 [[Update task - tfs project type On going new trigert v3]] *(auto)* · 🟡 [[import task from feature to project]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3- JOB]] *(on-demand)* |
| [[Update task - tfs project type feature new triger v3]] | 🟡 [[Autoschedule on All Projects]] *(job)* · 🟡 [[Population of the Validation - JOB]] *(job)* · 🟡 [[update actual by pct complete - ALL]] *(job)* · 🟡 [[Hold in Task]] *(auto)* · 🟡 [[Population of the Validation field in the Features object On Going]] *(auto)* · 🟡 [[Population of the Validation field in the Features object On Going - change No]] *(auto)* · 🟡 [[update actual by pct complete V2]] *(auto)* · 🟡 [[Update feature properties for task in On Going]] *(auto)* · 🟡 [[Autoschedule on Project]] *(on-demand)* · 🟡 [[import task from feature to project]] *(on-demand)* |
| [[process complete task report - mail for us]] | 🟢 [[Population of the Validation - JOB]] *(job)* · 🟢 [[Population of the Validation field in the Features object On Going - change No]] *(auto)* · 🟡 [[Move project feature to Non Active and create tasks - JOB]] *(job)* · 🟡 [[import task from feature to project]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3- JOB]] *(on-demand)* · ❔ [[Change status from TFS to clatiry task of project On Going- JOB]] *(job)* |
| [[create task - tfs project type feature]] | 🟢 [[Create task from feature template to project feature V1]] *(auto)* · 🟡 [[Hold in Task]] *(auto)* · 🟡 [[Copying tasks from On Going to Feature Not transfer correctly - TIFULI]] *(on-demand)* · 🟡 [[Create task from feature template to project feature test]] *(on-demand)* · 🟡 [[Feature Backlog]] *(on-demand)* · 🟡 [[Feature Backlog new]] *(on-demand)* · 🟡 [[import task from feature to project]] *(on-demand)* · 🟡 [[הוספת אבני דרך לפיצ'רים קיימים]] *(on-demand)* |
| [[create task - tfs project type On going]] | 🟡 [[Hold in Task]] *(auto)* · 🟡 [[Move feature and task when change Feature Type]] *(auto)* · 🟡 [[Move Gant to On Going]] *(auto)* · 🟡 [[import task from feature to project]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3- JOB]] *(on-demand)* |
| [[change name by on leave in task]] | 🟡 [[Move project feature to Non Active and create tasks - JOB]] *(job)* · 🟡 [[Move Gant to On Going]] *(auto)* · 🟡 [[import task from feature to project]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3- JOB]] *(on-demand)* |
| [[Turn on_off Ready For Customer by complete attribute]] | 🟡 [[Change status from TFS to clatiry task of project On Going- JOB]] *(job)* · 🟡 [[Update milestone on in Going and CMM]] *(job)* · 🟡 [[Move Gant to On Going]] *(auto)* · 🟡 [[Update task - tfs project type On going new trigert v3]] *(auto)* · 🟡 [[import task from feature to project]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 2 CMM- JOB]] *(on-demand)* · 🟡 [[Move Gant to On Going Status 3 CMM- JOB]] *(on-demand)* |
| [[Update feature properties for task in On Going]] | 🟢 [[Change feature status in project by prcompleate on going - JOB]] *(job)* · 🟢 [[Update milestone on in Going and CMM]] *(job)* · 🟢 [[Update project feature from task summery project On Going -JOB]] *(job)* · 🟢 [[Move Gant to On Going]] *(auto)* · 🟡 [[Population of the Validation - JOB]] *(job)* · 🟡 [[Population of the Validation field in the Features object On Going]] *(auto)* · 🟡 [[Population of the Validation field in the Features object On Going - change No]] *(auto)* |
| [[TFS update project type feature and change name &status task v1]] | 🟢 [[Update milestone on in Going and CMM]] *(job)* · 🟢 [[Update project feature from task summery project On Going -JOB]] *(job)* · 🟢 [[Move Gant to On Going]] *(auto)* · 🟡 [[Change feature status in project by prcompleate on going - JOB]] *(job)* · 🟡 [[update delivery finish date - Job]] *(job)* · 🟡 [[Update Customer Territory in Project]] *(auto)* |
| [[Update name millstone when change feature status]] | 🟢 [[Change feature status in project by prcompleate on going - JOB]] *(job)* · 🟢 [[Update milestone on in Going and CMM]] *(job)* · 🟢 [[Update project feature from task summery project On Going -JOB]] *(job)* · 🟢 [[Move Gant to On Going]] *(auto)* |
| [[Current Phase was complete]] | 🟡 [[Population of the Validation - JOB]] *(job)* · 🟡 [[Population of the Validation field in the Features object On Going - change No]] *(auto)* · ❔ [[Change status from TFS to clatiry task of project On Going- JOB]] *(job)* |
| [[Availability percentage calculation by project manager p Balance]] | 🟡 [[case4 current phase G0]] *(auto)* · 🟡 [[case4 part2 Ready for Delivery is yes]] *(auto)* |
| [[Current Phase Termination Markup change]] | 🟡 [[import task from feature to project]] *(on-demand)* · ❔ [[Feature Backlog]] *(on-demand)* |
| [[PM Balance object resource]] | 🟢 [[Availability percentage calculation by project manager p Balance]] *(auto)* · 🟡 [[Availability percentage calculation by project manager PC]] *(auto)* |
| [[Population of the Validation field in the Features object On Going - change No]] | 🟡 [[create task - tfs project type On going]] *(auto)* · ❔ [[Change status from TFS to clatiry task of project On Going- JOB]] *(job)* |
| [[case2 and 3 completed 100]] | 🟡 [[Update project feature from task summery project On Going -JOB]] *(job)* |
| [[case3 create project type 14]] | ❔ [[Feature Backlog]] *(on-demand)* |
| [[Machine type update from task object - TFS]] | 🟡 [[Machine type update from project object]] *(auto)* |
| [[Mail to manager project Delivery Finish date]] | 🟡 [[update delivery finish date - Job]] *(job)* |
| [[Open New Project case 1.1]] | ❔ [[Feature Backlog]] *(on-demand)* |
| [[Population of the Validation - AI]] | ❔ [[Population of the Validation - JOB]] *(job)* |
| [[Population of the Validation field in the Features object]] | 🟡 [[Hold in task - feature]] *(auto)* |
| [[Release date Feature when edit task]] | 🟡 [[Hold in task - feature]] *(auto)* |
| [[Update Blueprint by Project Type]] | 🟢 [[Feature Backlog]] *(on-demand)* |
| [[Update Customer Territory in Project]] | 🟡 [[Feature Backlog]] *(on-demand)* |
| [[Update original delivery finish date]] | 🟡 [[creat baseline and duration - tifuli]] *(on-demand)* |
| [[update qa in tasks in on going]] | 🟡 [[Ready For QA - JOB]] *(job)* |
| [[update Task when Completed change]] | ❔ [[Change status from TFS to clatiry task of project On Going- JOB]] *(job)* |

## 2. What the check found

### Chains that change the picture in [[Trigger Map]]
- **[[Autoschedule on All Projects]] pushes SW Project dates to Azure DevOps.** It selects `type_in in ('1','7')` and never closes `flegtfs` or `admin_tfs`, so its finish-date and duration PUTs on **SW Project (7)** tasks that have a TFS number start [[Update task - tfs project type feature new triger v3]], twice a day.
- **Feature Status writers fire only on a real change.** [[Update milestone on in Going and CMM]] writes 4 on every run, but only the first run changes the value; later runs start nothing. The fan-out (name milestones, TFS state, hammock copies, one *v3* per hammock task) comes from [[Update project feature from task summery project On Going -JOB]] (→ 3), [[Change feature status in project by prcompleate on going - JOB]] (2 ⇄ 3) and the reopen branch of [[Move Gant to On Going]] (→ 3, written before `copyTasksTo`, so the new hammock copies are not reached).
- **[[Change complete to 100 in On Leave tasks - JOB]] starts only [[update actual by pct complete V2]].** It writes Team Investment (`cmn_team_inv`) tasks; V2 has its own `cmn_team_inv` branch. Every other % watcher needs a Project / Features parent, an On Going type, a Mark, Ready For Delivery or Baseline Auto Save.
- **[[Population of the Validation - JOB]] and [[Population of the Validation field in the Features object On Going - change No]]** reset the feature's Development Phase End milestone from 100 % to 0 %, which starts [[process complete task report - mail for us]] (its 1 → 0 branch has no other clause).
- **No loops.** Every self-loop and mutual loop between the two *Population … On Going* processes is blocked: both write % only on the feature's milestone (type 2) and both start only on type 3/6 tasks. [[Move Gant to On Going]] cannot restart itself (`move_yn` is already 1 when it writes the status).
- **`create task - tfs project type feature` is never started by the move scripts.** All five *Move Gant* writers set `move_yn = true` before they create tasks, and the copies land in type 3/6.
- **[[Feature Backlog]]** creates projects that start [[Update Blueprint by Project Type]] ➕ and, with a customer, [[Update Customer Territory in Project]] ➕; it sets Ready For Delivery 4039 on the *SW MS Release* milestone, which starts [[אכלוס שדה Success at first time ברמת פרויקט]].
- **Subprocess:** [[save baseline auto]] → [[duration and finish on task by baseline - task]] (≈ 90 %, see the summary).

### Bugs found in the code (none fixed)
| Process | Problem | Evidence |
|---|---|---|
| [[Move Gant to On Going]] | `and phase_milestone is null or phase_milestone = ''` has no parentheses: any task in the whole database with `phase_milestone = ''` would be PUT, copied and DELETEd through the feature's URL. Latent unless such values exist. | gel :464, :631, :703, :820 and the reopen twins |
| [[Move Gant to On Going]] (reopen) | sets 100 % on every copy whose source % is not 0 (partial tasks too) and on the new hammock parent | gel :1725–1739 |
| *Move Gant to On Going Status 2/3 (CMM) - JOB* ×4 | never DELETE the source feature tasks (the main script does) and copy the Phase-End milestones too; their process notes list the wrong writes (`task.prstart` on Status 2, no `prpctcomplete` on Status 3) | diff against the main script |
| [[Update project feature from task summery project On Going -JOB]] | compares each hammock with the **master's** dates and % (`inv_investments` joined on `t.prprojectid`), so it PUTs every hammock on every run; the Development Phase End query is a `MAX()` and always returns one row, so that milestone's finish is PUT every run (blank when no task is In Progress); can move a Completed (4) feature back to 3 | gel :63, :297 |
| [[Update milestone on in Going and CMM]] | writes Completed (4) on every run, overwriting Hold / Rejected | gel :241 |
| [[Move project feature to Non Active and create tasks - JOB]] | guard `${projectFrom.getRowCount() != 0}` tests an undefined variable; GEL's lenient JEXL makes it `null != 0` = true, so the loop always runs (the guard is a no-op). Also filters on status `'7'`, which is not in the lookup, and reads `SummeryTasksDelete.rows[0]` unguarded | gel :69, :372 |
| [[TFS update project type feature and change name &status task v1]] | the Feature Status clause sits outside the TFS Number / Financial Status guard, so any status change starts it, even without `tfs_num` | start condition |
| [[Population of the Validation field in the Features object On Going - change No]] | uses `TaskUC.rows[0]` without a row-count check; a feature with no `phase_milestone = '1'` task errors **after** the `valid_ready` PUT has gone through | gel :137–147 |
| [[Population of the Validation field in the Features object On Going]] | the start condition checks the **hammock's** Ready for Validation, the script writes the **feature's**; the condition never closes, only the SQL guard (`flegsendmailvalid`) prevents repeats | condition vs gel |
| [[Create task from feature template to project feature V1]] / *… test* | invalid SQL `p.feat_init is null then ,` in the ChangeCode query, right after `copyTasksTo`; renumbering, assignment and the project PUT never run (whether V1's later actions still run is unconfirmed) | gel :194 / :189 |
| [[TFS - delete task from project type feature]] / *… On Going* | `delete_task = 0 and tfs_tasknum != '' or tfs_tasknum != null and …`: the `!= null` branch is never true, so the object-code and `type_in` filters are silently dropped (harmless only because the start condition already limits the tasks) | gel WHERE |
| [[Hold in Task]] | copies the task including the original's `tfs_tasknum`; later updates to the copy ("… Continue", dates) are pushed to the **original** Azure work item | gel |
| *Copying tasks from On Going to Feature Not transfer correctly - TIFULI* | `copyTasksTo` into a feature whose `move_yn` is already 0 makes [[create task - tfs project type feature]] create a duplicate work item (it never checks `tfs_tasknum`) | gel |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | PUTs `/projects/{id}` with a Features-object id, so it silently fails for Features tasks (hit by *Create task in feature -Job* and [[Hold in task - feature]]) | gel |
| [[Feature Backlog]] | never sets `type_in` (only `p_Project_type` 4) | gel |
| singleton targets | [[PM Balance object resource]], [[Update feature properties for task in On Going]] and [[process complete task report - mail for us]] are singleton; bulk writers (*Availability … PC*, the Population JOB) can drop events while one instance runs | start options |

## 3. Open questions
Each one is settled by one check in dev.

| Question | Edges it decides | How to settle |
|---|---|---|
| Does a REST PUT of status 0/1 on a 100 % task make Clarity lower `prpctcomplete`? | [[Change status from TFS to clatiry task of project On Going- JOB]] → [[Current Phase was complete]], *… On Going - change No*, [[process complete task report - mail for us]], [[update Task when Completed change]], the reopen half of [[Turn on_off Ready For Customer by complete attribute\|Turn on/off Ready For Customer]] | the task's `prpctcomplete` audit trail after a TFS reopen |
| Is `population_of_va` a string or a lookup with 1 = YES, 2 = NO? | [[Population of the Validation - JOB]] → [[Population of the Validation - AI]] (blocked if string, fires if lookup; the daily SQL reset to `'0'` and the YES/NO step names suggest it was meant to fire). The Trigger Map's "never YES/NO, so it does not start" assumes a string. | Administration › Objects › Project › attribute `population_of_va` |
| Do the phase-end milestones (`phase_milestone` 1/2) carry Ready For Delivery 4039? | *Update project feature … -JOB* → [[אכלוס שדה Success at first time ברמת פרויקט]], [[case4 part2 Ready for Delivery is yes]] | `SELECT proj_term1 FROM odf_ca_task WHERE phase_milestone IN ('1','2')` |
| What `type_in` does a backlog-created project get, and what is the label of Project Type code 4? | [[Feature Backlog]] → [[Current Phase Termination Markup change]], [[Open New Project case 1.1]], [[case3 create project type 14]] | `odf_ca_inv.type_in` of one backlog project; the PROJECT_TYPE lookup |
| Do the date changes made by Clarity's own Autoschedule job raise process events? | the three Autoschedule jobs → task date watchers | one autoschedule run on a test project, then its process instances |
| Does `copyTasksTo` copy custom attributes and reset % to 0? | most `task.__create__` and % edges of the *Move Gant* family | one real move in dev and the copies' values |
| Is the `admin_tfs` loop guard evaluated before the script's SQL reset? | every *v3* edge marked blocked by `admin_tfs` | process instances of *Update task - tfs … v3* after a *Change status from TFS* run |

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[Process and Job Catalog]] · [[GEL Script Index]] · [[_MOC Camtek]]
