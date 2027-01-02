---
title: Camtek TFS Integration
tags:
  - camtek
  - dev
  - integrations
aliases:
  - TFS Integration
  - Azure DevOps Integration
  - Clarity to TFS
canonical: true
client: camtek
audience: dev
domain: client
---

# Camtek TFS (Azure DevOps) Integration

"TFS" in all Camtek material means **Azure DevOps Services**: organisation `AzCamtek`, project `Falcon` (`https://dev.azure.com/AzCamtek/Falcon`). Work items are created and updated by Clarity GEL processes over the Azure DevOps REST API (`_apis/wit/workitems`, `api-version=7.1-preview.3`, `bypassRules=true`). **dev:** every call sends a hard-coded `Authorization: Bearer <key>` literal (37 occurrences across the scripts; redacted in `GEL Scripts/`) — not Basic auth and not a process parameter. What starts each sync process, and what can cause that start, is in [[Trigger Map]].

> [!danger] Secrets
> The design document embeds a live PAT in plain text. It is deliberately **not** reproduced in this vault. Treat the spec file as sensitive and rotate the token if it has circulated.

> [!warning] No Azure DevOps sandbox
> There is no dev instance of Azure DevOps; dev Clarity processes hit the **live** Falcon project. Dev has the process [[Delete TFS num from project & task - DEV ONLY !]] to strip TFS numbers so real items are not touched, and the spec plans a *TFS -Data Cleanup job* to delete test work items. Be careful when testing anything that creates work items from dev.

## Work item types
| Clarity object | Azure DevOps work item type | Relation |
|---|---|---|
| Project (`type_in = 2`) | **Clarity Feature** | parent of its tasks (*Related Work › Child*) |
| Task (`Is Task = Yes`, `Milestone = No`, `delete_task = True`) | **Clarity Task** | child of the feature (*Related Work › Parent*). Title = `<task name> - <feature name>` |

Hammocks and milestones are never sent to TFS. A feature whose `orig_tfs` is set gets a *Duplicate of* link to that work item.

## Reading Falcon (verified in the live project, 2027-01-02)
Read-only survey with the `tfs` key. Source: **prod** Azure DevOps.
- **Names:** the work item types are `ClarityFeature` and `ClarityTask`, without a space.
- **Key access:** work items, iterations and teams. Repositories, pull requests, builds and pipelines return 401.
- **States:** go by state name, not by Azure's category. Backlog, On Hold, Completed and Rejected are all in the category *Removed*. "In work" = Active, In Progress or Reopened. `Hold` and `Reopened` occur although the type does not define them, and 2,821 Clarity Tasks have no state. Case varies (`RESOLVED` / `Resolved`).
- **Dates:** use `Microsoft.VSTS.Common.StateChangeDate`; the Activated, Resolved and Closed dates were empty in the sample. `Clarity.ReleaseDate` and `Camtek.ReleaseDate` are text. `Clarity.TargetDate` holds a time of day (mostly 17:00Z), so convert it to Israel time. Bugs and issues have no Clarity target date.
- **Who changed it:** one service account makes the last change on almost all Clarity items, so *Changed By* and *Changed Date* say little about people.
- **Limits:** a WIQL query fails above 20,000 results; `workitemsbatch` takes 200 ids.
- **Local dashboard:** a read-only Next.js app built on this is in `apps/camtek-azure-dashboard` on branch `claude/project-thread-pih07j`, installed in `Downloads\projects\camtek-azure-dashboard` on Yosef's computer.

## Field mapping — Clarity Feature (Project → TFS)
| TFS refname | TFS type | Clarity attribute | Notes |
|---|---|---|---|
| `System.Id` | Integer | `unique_code` Project ID | stored back into Clarity `tfs_num` |
| `System.Title` | String | `name` | also prefixed into all child task titles |
| `Clarity.startDate` | DateTime | `schedule_start` | |
| `Clarity.targetDate` | DateTime | `schedule_finish` | |
| `Camtek.ReleaseDate` | String/DateTime | `commitment_date` | spec history: previously `release_date_string`, changed by *Change releaseDate to commitment_date_string TFS* |
| `System.State` | String | `cmtk_feature_status` | **Resolved** when `valid_ready = Yes` and status = In Progress; also pushed to all child tasks |
| `System.Description` | String | `description` | |
| `Clarity.Custumer` / `Camtek.Customer` | String | `customer_camtek` | |
| `Clarity.Territory` / `Camtek.Territory` | String | `territory_cam` | |
| `Clarity.FeaturePriority` / `Microsoft.VSTS.Common.Priority` | String/Integer | `project_priority` | |
| `Camtek.ClarityVersions` / `Camtek.ClarityVersion` | String | `sw_version` | "Target & Version" |
| `System.AssignedTo` | String | `manager_id` Project Manager | blank if user missing in TFS |
| Related Work (Link) | Link | `related_feat` Related Features | |
| Clarity Parent / Area | String | `odf_assoc_parent` Parent, Machine Type | Area set only when previously empty |
| `ClarityProjectRequest` | String | `project_source` | |
| Duplicate of | Link | `orig_tfs` | |

Refnames appear with two spellings in the spec (create vs update tables); the update table is the later one. Verify against the Falcon process template before coding.

## Field mapping — Clarity Task (Task → TFS)
| TFS refname | Type | Clarity attribute | Notes |
|---|---|---|---|
| `System.Title` | String | `prname` + feature name | |
| `Clarity.startDate` | DateTime | `prstart` | |
| `Clarity.targetDate` | DateTime | `prfinish` | |
| Clarity task status | String | `prstatus` | read back by the 10-minute job |
| Clarity percent complete | Number | `prpctcomplete` | |
| `System.State` | String | feature `cmtk_feature_status` | Resolved rule as above |
| `System.AssignedTo` | String | `assigned_resources` (multi) | first/any missing user → blank |
| Task POC | Resource | `task_poc` | |
| `Clarity.TaskPriority` | String | `task_priority` | |
| Description | String | `description` | |
| `Clarity.ReleaseDate` | String | `release_date_string` | |
| `Clarity.ProjectRequest` | String | `project_source` | |
| `Clarity.ReadyForQA` | Boolean | `ready_for_qa_task` | |
| `Clarity.ReadyForValidation` | Boolean | `valid_ready1` | |
| Area | | `machine_type` | via *Machine type update …* processes (tasks with `tool_required`) |

## Sync rules
### Clarity → TFS (real time, trigger processes)
| Situation | Process (dev, Active) | Preconditions |
|---|---|---|
| Feature created from template | [[Create task from feature template to project feature V1]] → calls create | `type_in = 2` |
| Create TFS for existing feature (action) | *Tfs create feature in project object* (Draft in dev; the spec's action "Create: Clarity > TFS") | `tfs_num` empty |
| Feature attribute changed | [[TFS update project type feature and change name &status task v1]] | `tfs_num` filled |
| Task created / changed / copied — feature stage | [[Update task - tfs project type feature new triger v3]] (dev name; the "include also copy task" copy is history), [[create task - tfs project type feature]] | update: `tfs_tasknum` filled, `delete_task = 1`, **`admin_tfs = 1`**, parent **`flegtfs = 1`**, parent `type_in ∈ {Feature, SW Project}`, parent `move_yn = 0`, `Is Task = 1`, and one of 13 watched fields changed (name, start, finish, status, % complete, Feature Status, Task POC, Task Priority, description, Ready For Validation, Ready For QA, Project Request, Commitment Date). create: parent Feature/SW Project, `move_yn = 0` |
| Task created / changed / copied / moved — On Going stage | [[Update task - tfs project type On going new trigert v3]], [[create task - tfs project type On going]] | update: same as above with parent `type_in ∈ {3,6}` (no `move_yn` test). create: `delete_task = 1`, no `tfs_tasknum`, parent 3/6 |
| Task set Non Active | [[TFS - delete task from project type feature]] / *… On Going* | `tfs_tasknum` filled |
| Status changed vs other field | all update processes | Status change → copy **all** mapped fields; other change → copy all **except** Status |
| Copy of a task | update processes | `tfs_tasknum` cleared, `tfs_parent` taken from target feature/hammock, then normal create |
| Machine type / tool required | [[Machine type update from project object]], [[Machine type update from task object - TFS]] | |
| Assigned resources batch | [[Update assigned_resources from task to TFS - JOB]] (On Hold; scheduled 12:43) | |
| ETC | [[update etc from clarity to tfs]] (On Hold; scheduled 11:00) | |

### TFS → Clarity (scheduled)
[[Change status from TFS to clatiry task of project On Going- JOB]] — cron `*/10 * * * *` (every 10 minutes, dev). For each Clarity Task work item whose *Changed Date* is after the last run: compare TFS "Clarity Status" with Clarity `prstatus`. If different, apply the change — Not Started → status only; Started from Not Started → status + 1 % + `prstart = today`; Completed → status + 100 % + `prfinish = today` — and stamp `tfs_update`.

> [!warning] Spec vs dev — loop guard
> The spec mutes the outbound trigger by toggling `delete_task` False/True. **dev** does not touch `delete_task`: it runs `UPDATE odf_ca_task SET admin_tfs = 0` (SQL, no event) before the REST PUT and `SET admin_tfs = 1` after, and both *v3* update triggers require `admin_tfs = 1`. The *v3* triggers use the same trick around their own write-backs. A failure between the two SQL statements leaves the task muted. Other triggers on the same % change ([[update actual by pct complete V2]], *Population of the Validation … On Going*) still fire and their REST writes reach Azure DevOps afterwards — see [[Trigger Map#5. Chains worth knowing (verified against the code unless marked)]].

A Draft process *TFS - update prcomplete from tfs* would also pull % complete. The older [[Change status from TFS to clatiry - JOB]] is On Hold and its job is Paused.

### Muting during autoschedule
[[Autoschedule on All in Going]] / *… cmm* set the master's `flegtfs = 0` by SQL, push TFS dates (since 2026-12-27 *All in Going* does this in prod only), autoschedule, sleep, then set `flegtfs = 1`. Both *v3* triggers require the parent's `flegtfs = 1`, so the autoschedule's own date changes are **not** sent to Azure DevOps (the work items keep the pre-schedule dates until the next nightly run or manual edit; see [[Trigger Map]] chain 5).

### Reconciliation / one-offs
*Adjustments in the TFS system : Title & State / Duplicate* (fix titles, states, duplicate links), *Create Project type feature in tfs by ID - loop* (backfill features missing in TFS), [[Delete work items from TFS]] (Excel-driven delete), *Update work item Tfs from clarity tasks* (Draft, weekly reconciliation), *Insert Area field to TFS - tifuli*, *Update link tfs on project*, *Update Retro TFS Tasks*.

## Implementation notes
- Trigger scoping (spec: "list excluded attributes"). **dev:** the *v3* start conditions are an **inclusion** list — 13 watched fields OR-ed with `[Previous Value]` (see the table above). A new Task attribute therefore does *not* fire the sync; to sync it, add it to the condition **and** to the script's field mapping.
- Jobs still scheduled against **On Hold** processes (the job runs, nothing starts): [[Update assigned_resources from task to TFS - JOB]] (`43 */3 * * *`), [[update etc from clarity to tfs]] (`0 16,20,0 * * *`), [[Adjustments in the TFS system _ Duplicate - JOB|Adjustments in the TFS system : Duplicate - JOB]] (`23 23 * * *`).
- Mapped attributes must remain in the **Audit Trail**.
- Area paths are hard-coded per Feature Type. If an area is renamed in Azure DevOps, creation fails with 400 `TF401347` while the process still shows *Completed*. **prod**, 2026-12-31: DevOnly (code 5) still sends `Falcon\SysCalib`, but the area in use is `Falcon\DevOnly`. See [[Create task from feature template to project feature V1]].
- Deleting a task right after setting it Non Active can leave its Azure work item behind: the delete process fails with `BPM-0519` if the task is gone before it runs (**prod**, 2026-12-23). Wait until *TFS Number* is empty. See [[TFS - delete task from project type On Going]].
- Resource lookups to TFS users are by display name; unknown users leave `System.AssignedTo` blank rather than failing.
- The process stamps `tfs_update` (Clarity → TFS) and `tfsto_update` (TFS → Clarity) for troubleshooting.
- **prod** (script pasted by Yosef, 2026-12-27): [[Autoschedule on All in Going]] reads the Azure key from `ODF_CA_API_TOKEN` (columns used: `p_key`, `client`, `active`, `api_id`; row `api_id = 'tfs'`) instead of a hard-coded literal. The table also holds a Clarity REST key (`api_id = 'clarity_p'`), used in prod by [[Autoschedule on All Projects]] and, since 2026-12-27, [[Autoschedule on All in Going]]. [[TFS - delete task from project type On Going]] and [[TFS - delete task from project type feature]] also read the `tfs` row in prod. Other prod processes, and whether this object exists in dev, are not checked. No script in the 2026-11-24 dev export uses it.
- For *calling REST from GEL inside Clarity*, the vault's binding pattern is [[Calling REST from GEL]]. For **Azure DevOps**, dev scripts send a hard-coded `Bearer` key in every script — move it to one process parameter or a secured lookup, and rotate it (it is in the spec and in the dev scripts).

Related scripts: `GEL Scripts/` — e.g. *Update task - tfs project type On going new trigert v3.gel.xml*, *Change status from TFS to clatiry task of project On Going- JOB.gel.xml*; index in [[GEL Script Index]].

Related: [[Feature Lifecycle]] · [[Camtek Data Model]] · [[Process and Job Catalog]]
