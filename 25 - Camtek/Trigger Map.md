---
title: Camtek Trigger Map
tags:
  - camtek
  - reference
  - dev
aliases:
  - Trigger Map
  - Process Triggers
  - Camtek Triggers
  - Trigger Chains
canonical: true
client: camtek
audience: dev
domain: client
---

# Camtek Trigger Map

What starts each feature-flow process, and **which other processes and jobs can cause that start**. Source: **dev**, extracted 2026-11-24 — start conditions copied verbatim from each process's Start Options, writes read from the GEL (files in `GEL Scripts/`, index in [[GEL Script Index]]). Where this note and the spec disagree, this note wins.

## 1. Rules that decide whether a write starts a process

| Write path | Raises an object event? | Seen by `[Previous Value]`? | Used in Camtek for |
|---|---|---|---|
| UI edit, REST `/ppm/rest/v1/...` PUT/PATCH/POST/DELETE | **yes** | yes (attribute must be in the Audit Trail) | almost every script — all writes go through REST with a minted admin session |
| REST `private/copyTasksTo/{target}` | **yes** — a *create* event per copied task | — | template → feature, feature → hammock, hammock → feature |
| XOG write | yes | yes | *Current Phase …* processes, [[samples attribute]] |
| Direct SQL `UPDATE odf_ca_*` / `prtask` | **no** | **no** | mute flags (`flegtfs`, `admin_tfs`, `flegsendmailvalid`), `remaining_effort`, `prototype_order`, `is_private_branch`, dev clean-ups |

Consequences:
- A process watching an attribute **never** reacts to a job that writes it by SQL. Example: [[Sum Etc Feature]] writes `remaining_effort` by SQL, so nothing keyed on ETC fires.
- The scripts exploit this: they flip a gate flag **by SQL** (no event) and then write by **REST** (event) so the event is evaluated while the gate is closed.
- Every auto-start process below is *singleton* ("do not start a new process if one is already running") unless marked *multi*: *Create task from feature template … V1*, the two *create task - tfs …*, *TFS update project type feature … v1* and the two *Update task - tfs … v3* run one instance per event.

## 2. The gate flags

| Flag | Where | Checked by | Closed (0) by | Re-opened (1) by | Risk |
|---|---|---|---|---|---|
| `flegtfs` "fleg task tfs" | `odf_ca_inv` of the **master / feature** | both *Update task - tfs … v3* (`Investment (Task Parent) fleg task tfs = 1`) | SQL in [[Autoschedule on All in Going]] / *… cmm* (and the On Hold *AutoscheduleDate* jobs) before autoscheduling | same scripts, SQL, after a fixed 30 s / 50 s sleep | autoschedule date changes are **never pushed to Azure DevOps** (the scripts push TFS dates *before* the autoschedule POST); a failure mid-run leaves the master muted |
| `admin_tfs` "Admin TFS monitoring" | `odf_ca_task` | both *Update task - tfs … v3* (`Task Admin TFS monitoring = 1`) | SQL immediately before the script's own REST PUT in [[Change status from TFS to clatiry task of project On Going- JOB]] and inside both *v3* triggers | SQL right after the PUT | this is the **dev loop guard** — the spec's "set `delete_task` False, update, set True" is *not* what dev does. A failure between the two SQL statements leaves that task permanently out of sync |
| `move_yn` "Moved To On Going" | `odf_ca_inv` of the feature | [[Move Gant to On Going]] (= 0), [[Update feature properties for task in On Going]] (= 1), [[create task - tfs project type feature]], *Update task - tfs project type feature … v3*, *TFS - delete task …* (parent = 0) | [[Move project feature to Non Active and create tasks - JOB]] (REST, written **last**, after the copy-back and deletes) | [[Move Gant to On Going]] and the four *Move Gant … Status 2/3 - JOB* (REST, written **before** `copyTasksTo`) | no rollback: if the copy fails, the feature is flagged as moved with its tasks still at home |
| `type_in` "Camtek Investment Type" | `odf_ca_inv` | nearly every condition (Feature = 2, On Going Feature = 3, On Going CMM = 6, SW Project = 7, Project = 1) | — | — | population switch, see [[Camtek Data Model]] |
| `flegsendmailvalid` | `odf_ca_project` | the two *Population of the Validation … On Going* scripts (internal, not a start condition) | SQL | SQL | prevents double mail |

## 3. Trigger table — feature project (Project object)

| Watched attribute (label → id) | Process that starts (condition summary) | Who can cause it ⚡ = raises the event |
|---|---|---|
| create of a Project with `type_in = Feature` | [[Create task from feature template to project feature V1]] (create, multi) | UI create from template · [[Feature Backlog]] / [[Feature Backlog new]] (REST POST project) ⚡ |
| **Feature Status** `cmtk_feature_status` → Active, and `move_yn = 0` | [[Move Gant to On Going]] — step **Type active** | UI · [[Change feature status in project by prcompleate on going - JOB]] sets 2 ⚡ (blocked: those features already have `move_yn = 1`) |
| **Reopen** `reopen` → 1 while status ∈ {Completed, Hold, Rejected}, `move_yn = 0` | [[Move Gant to On Going]] — step **Type Reopened** (script *Copy reopened*: same move, then sets status **3 In Progress**) | UI only (no script writes `reopen`) |
| Feature Status (any change), `type_in = Feature`, active | [[Update name millstone when change feature status]] | UI · [[Update milestone on in Going and CMM]] (→4) ⚡ · *Update project feature from task summery … -JOB* (→3) ⚡ · *Change feature status … - JOB* (→3/2) ⚡ · *Move Gant* reopen (→3) ⚡ |
| Feature Status, name, parent, start, finish, Ready For Delivery `release_date_string`, description, customer, territory, priority, SW Version, Project Initiator, manager, Original TFS Number, Commitment Date — with `tfs_num` filled and **Financial Status unchanged** | [[TFS update project type feature and change name &status task v1]] (multi) → pushes Feature work item, renames child work items, pushes `System.State` | UI · all Feature Status writers above ⚡ · *Create task from feature template … V1* (`release_date_string`) ⚡ · [[update delivery finish date - Job]] (`release_date_string`) ⚡ · *Update project feature … -JOB* (schedule start/finish) ⚡ |
| `move_yn = 1` **and** a change in Feature Status, Commitment Date, SW Version, Ready for Validation, Feature Initiator, Project Initiator, Project Priority — **or** (ungated) Customer, Project Name, Parent, SW Version | [[Update feature properties for task in On Going]] → REST-writes copies onto the hammock and its tasks | as above, plus *Population of the Validation …* (→ `valid_ready`) ⚡. **Precedence bug (verified from the condition text):** the Customer / Name / Parent / SW-Version clauses sit outside the `move_yn = 1` gate, so they fire for features not in On Going too |
| Machine Type `machine_type`, `type_in = Feature` | [[Machine type update from project object]] → REST-writes `p_machine_type` on every task ⚡ | UI |
| Ready For QA `ready_for_qa`, Feature, active | [[update qa in tasks in on going]] → REST-writes `p_ready_for_qa_task` on hammock tasks ⚡ | UI · [[Ready For QA - JOB]] ⚡ |
| Feature Type `feature_type` crossing the CMM ⇄ non-CMM boundary, active, `tfs_num` filled | [[Move feature and task when change Feature Type]] → `copyTasksTo` the other master, DELETE from the old one | UI |
| Population of the Validation - AI `population_of_va` → YES/NO | [[Population of the Validation - AI]] | UI. [[Population of the Validation - JOB]] writes `'1'/'2'` by REST and `'0'` by SQL — **never 'YES'/'NO'**, so the JOB does not start the AI process |

## 4. Trigger table — tasks

| Watched attribute | Process that starts | Who can cause it |
|---|---|---|
| **create** of a task in a Feature / SW Project with parent `move_yn = 0` | [[create task - tfs project type feature]] (multi) → Azure *Clarity Task* + `p_tfs_tasknum`, `p_feature_status = 2` | UI · `copyTasksTo` in *Create task from feature template … V1* ⚡ · its "Create milestone" POSTs ⚡ (no-op for milestones) · *Copying tasks from On Going to Feature … TIFULI* ⚡ |
| **create** of a task in On Going (3/6), `delete_task = 1`, no TFS number | [[create task - tfs project type On going]] (multi) → copies feature attrs from the hammock, creates the work item | UI. `copyTasksTo` by *Move Gant* does **not** fire it usefully — the copies carry `tfs_tasknum` |
| Name, Start, Finish, Status, % Complete, Feature Status (`parent_feat_stat`), Task POC, Task Priority, Description, Ready For Validation (`valid_ready1`), Ready For QA (`ready_for_qa_task`), Project Request, Commitment Date — with `tfs_tasknum`, `delete_task = 1`, **`admin_tfs = 1`**, parent **`flegtfs = 1`**, `Is Task = 1` | [[Update task - tfs project type feature new triger v3]] (parent Feature/SW Project, `move_yn = 0`) and [[Update task - tfs project type On going new trigert v3]] (parent 3/6) — both multi | UI · [[Update feature properties for task in On Going]] ⚡ (so **every feature-status/commitment/SW change fans out to one TFS update per hammock task**) · [[update qa in tasks in on going]] ⚡ · *Update milestone on in Going* ⚡ · *update actual by pct complete V2 / - ALL* (status, finish) ⚡ · autoschedule REST PUTs ⚡ (muted by `flegtfs` only in the On Going jobs). *Change status from TFS … JOB* writes are muted by `admin_tfs` |
| TFS Active/Non Active `delete_task` → 0 (with TFS number, parent `move_yn = 0`) | [[TFS - delete task from project type feature]] / *… On Going* → deletes the work item, clears `tfs_tasknum`, `linktotfs` | UI · [[Hold in task - feature]], [[הוספת אבני דרך לפיצ'רים קיימים]] ⚡ |
| Tool Required / Machine Type (with TFS number, Feature or On Going) | [[Machine type update from task object - TFS]] → Azure `Camtek.MachineType` | UI · [[Machine type update from project object]] ⚡ |
| % Complete → 100 %, Task Phase In Progress, task in On Going, feature not yet Ready for Validation | [[Population of the Validation field in the Features object On Going]] → if all In-Progress tasks are 100 %: feature `valid_ready = true`, Dev-Phase-End milestone 100 %, mail | UI · *Change status from TFS … JOB* (Completed → 100 %) ⚡ · [[Change complete to 100 in On Leave tasks - JOB]] ⚡ |
| % Complete leaves 100 %, or Task Phase / Feature Internal Link changes to an In-Progress 0 % task | *… On Going - change No* → `valid_ready = false`, milestone 0 % | UI · *Change status from TFS … JOB* ⚡ |
| % Complete → 100 %, `Is Task`, not milestone, parent type ≠ Feature | [[update actual by pct complete V2]] → Camtek Actual on assignments, ETC 0, status Completed, finish today | UI · *Change status from TFS … JOB* ⚡ · *Change complete to 100 in On Leave …* ⚡ |
| % Complete leaves 100 % on an On Going task | [[update Task when Completed change]] → assignment loading pattern reset | UI · *Change status from TFS … JOB* ⚡ |
| % Complete crosses 100 % on the Ready-For-Delivery task in **On Going CMM** | [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]] → feature `cust_ready` | UI · [[Update milestone on in Going and CMM]] ⚡ |
| Finish of a Ready-For-Delivery task in the **Features** (template) object | [[Release date Feature when edit task]] → Features `release_date_string` | UI on templates only |

## 5. Chains worth knowing (verified against the code unless marked)

1. **Close a feature** — [[Update milestone on in Going and CMM]] (job) finds a hammock at 100 %, completes its last milestone ⚡ and sets the feature to **Completed (4)** ⚡ → in parallel: *Update name millstone…* renames the phase milestones, *TFS update project type feature … v1* pushes `System.State`, *Update feature properties…* stamps `parent_feat_stat = 4` on every hammock task ⚡ → one *Update task - tfs … On going v3* per task. The hammock itself is brought home later by [[Move project feature to Non Active and create tasks - JOB]] (it selects features with `move_yn = 1` and status 4 Completed, 5 Rejected, 6 Hold or 7 — no `is_active` test), which copies back ⚡, deletes ⚡ and only then sets `move_yn = false` ⚡ — so the copied-back tasks do **not** start [[create task - tfs project type feature]] (parent still `move_yn = 1` when they are created).
2. **TFS status comes back** — [[Change status from TFS to clatiry task of project On Going- JOB]] (every 10 min) closes `admin_tfs` by SQL, PUTs status / % / dates ⚡, re-opens `admin_tfs`. The outbound *v3* trigger is muted, but the % change still starts [[update actual by pct complete V2]] (inferred) and the *Population of the Validation … On Going* pair; their own REST writes (status, finish) then reach the *v3* trigger with `admin_tfs` re-opened, so the work item is updated a second time from Clarity.
3. **Activate a feature** — UI sets Feature Status = Active → [[Move Gant to On Going]] (sets `move_yn = true` first, then builds the hammock and `copyTasksTo` the master). Because `move_yn` is already 1 when the copies are created, [[create task - tfs project type feature]] does not fire; [[create task - tfs project type On going]] does not fire either (copies carry `tfs_tasknum`).
4. **Feature becomes In Progress** — [[Change feature status in project by prcompleate on going - JOB]] and *Update project feature from task summery … -JOB* both write status 3 ⚡ → chain 1's fan-out (name milestones, TFS state, hammock copies, one TFS update per task).
5. **Autoschedule** — *Autoschedule on All in Going / cmm*: SQL `flegtfs = 0` → push TFS dates → autoschedule → sleep → SQL `flegtfs = 1`. Task date changes made by the autoschedule raise events while the gate is closed, so Azure DevOps keeps the **pre-schedule** dates until the next manual edit. [[Autoschedule on All Projects]] has no such gate (regular projects have no TFS triggers).
6. **Self-retrigger risks** — five auto-start processes have **no start condition** and run on every event of their object: [[create action item on project 1.3]] (Project update — and it REST-writes the project, `p_test_resources`), [[שליחת התראה למשתמשים בסיום פרויקט]] (Project update), [[Prototype order]], [[samples attribute]], [[priority attribute in risk object - triger risk]] (create). [[Open New Project case 1.2]] has an empty condition for both create and update.

## 6. Schedules

Cron expressions are stored on each *Execute a Process* job (`_Scheduled Jobs.xml`). The UI's *Next Run* column shown on 2026-11-01 was **9 h earlier** than the cron hour (e.g. *Move project feature … - JOB* cron `0 12 * * *` showed 03:00; [[Add Icon Task When Critical - JOB]] `9 17` showed 08:09). The spec's times (02:30, 03:00 …) match the *displayed* times, so read cron hours minus 9 h as local time. Thirteen scripts compute "now" as `now() - interval '9 hours'` (e.g. [[Hold in Task]], [[update actual by pct complete V2]]; [[Autoschedule on Project]] alone uses `- 7 hours` for `last_auto_run`), which points the same way: the server clock runs 9 h ahead of Camtek local time. Confirm before relying on it.

| Job (process) | Cron | ≈ local (cron − 9 h) | Status / process mode |
|---|---|---|---|
| [[Change status from TFS to clatiry task of project On Going- JOB]] | `*/10 * * * *` | every 10 min | Scheduled / Active |
| [[Update Assigned Resources by Camtek Investment Type]] | `*/2 0-5,14-23 * * *` | every 2 min except ≈ 21:00–04:59 | Scheduled / Active |
| Change feature status in project by prcompleate on going – JOB | `0 10,13,16 * * *` | 01:00, 04:00, 07:00 | Scheduled / Active |
| [[Update project feature from task summery project On Going -JOB]] | `50 4 * * *` | 19:50 | **Waiting** / Active |
| Update milestone on in Going (*… and CMM*) | weekly, every day | 02:30 (displayed) | Scheduled / Active |
| [[Move project feature to Non Active and create tasks - JOB]] | `0 12 * * *` | 03:00 | Scheduled / Active |
| Autoschedule on All in Going / cmm | `0 9` / `0 11` | 00:00 / 02:00 | Scheduled / Active |
| [[Autoschedule on All Projects]] | `0 5,12 * * *` | 20:00, 03:00 | Scheduled / Active (the "- new" copy is Paused and defaults to `dry_run = 1`) |
| Unlock Projects after Autoschedule (×2), שחרור נעילת כל הפרויקטים - JOB | `30 9,13,6` · `15 11` · `10 14` | 00:30, 04:30, 21:30 · 02:15 · 05:10 | Scheduled / Active |
| [[update delivery finish date - Job]] | `20 22,17 * * *` | 13:20, 08:20 | Scheduled / Active |
| Population of the Validation - JOB · ready for qa -JOB | `30 2` · `42 2` | 17:30 · 17:42 | Scheduled / Active |
| [[update actual by pct complete - ALL]] | weekly Sun–Fri | 03:45 (displayed) | Scheduled / Active |
| Feature Size of project New- JOB · Sum Etc Feature | `40 14` · `10 15` | 05:40 · 06:10 | Scheduled / Active |

**Jobs that point at On Hold processes** (the job runs, the process does not start): [[Update assigned_resources from task to TFS - JOB]] (`43 */3`), [[update etc from clarity to tfs]] (`0 16,20,0`), [[Task Complete Process - job]] (`49 3`), *AutoscheduleDate - job new* (`30 3,12`), [[Adjustments in the TFS system _ Duplicate - JOB|Adjustments in the TFS system : Duplicate - JOB]] (`23 23`); paused: [[Change status from TFS to clatiry - JOB]] (old version). The eight *Move Gant to On Going Status 2/3 (Delete) (CMM) - JOB* processes have **no** job — they are run by hand.

Full job list: [[Process and Job Catalog#E. Scheduled jobs]].

## Verified findings
Checked by hand in the XML (2026-11-24):
- [[Move Gant to On Going]] has **two** scripts: *Type Active* and *Copy reopened* (reopen branch); see [[On Going Feature Project]].
- [[Create task from feature template to project feature V1]] and *… test* contain invalid SQL (`p.feat_init is null then ,`) in a step that runs **after** `copyTasksTo`.
- [[case4 current phase G0]]: the start condition tests `Current Phase – Mark = 'G0'`, the SQL tests `current_phase_new_ = '2'`.
- [[TFS - delete task from project type feature]]: `delete_task = 0 and tfs_tasknum != '' or tfs_tasknum != null` (unparenthesised OR).
- [[Move project feature to Non Active and create tasks - JOB]] tests `${projectFrom.getRowCount()}` but never defines `projectFrom`.
- [[reset_psw]] (Active, on demand) runs `UPDATE cmn_sec_users SET pwd = admin's pwd, salt = admin's salt` for other users — a dev-only tool that must never reach prod.
- Azure DevOps is called with a hard-coded `Authorization: Bearer <key>` in 37 places (not Basic, not a parameter); several processes also carry a Clarity REST API JWT as a parameter default, and four scripts carry a literal UI session id. All redacted in the vault copies — **rotate them**.

Related: [[GEL Script Index]] · [[GEL Script Index]] · [[Feature Lifecycle]] · [[On Going Feature Project]] · [[TFS Integration]] · [[Process and Job Catalog]]
