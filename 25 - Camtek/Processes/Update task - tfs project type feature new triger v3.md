---
title: "Update task - tfs project type feature new triger v3"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Update_task_projectnewtrigerv3"]
process_code: "Update_task_projectnewtrigerv3"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: A
watches: ["parent.flegtfs", "parent.move_yn", "parent.odf_object_code", "parent.type_in", "task.admin_tfs", "task.commitment_date", "task.delete_task", "task.description", "task.parent_feat_stat", "task.prfinish", "task.pristask", "task.prname", "task.project_source", "task.prpctcomplete", "task.prstart", "task.prstatus", "task.ready_for_qa_task", "task.task_poc", "task.task_priority", "task.tfs_tasknum", "task.valid_ready1"]
writes_events: ["task.prstatus", "task.tfs_update"]
writes_sql: ["task.admin_tfs"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update task - tfs project type feature new triger v3.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update task - tfs project type feature new triger v3

Camtek **Active** process · object **Task** · auto-start on **update** of Task (one instance per event) · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> Logs in, then selects the triggering task (prid = gel_objectInstanceId) with its feature and project data, restricted to type_in 2 or 7 and move_yn = 0.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( ( ( ( ( ( Investment (Task Parent) Moved To On Going = 0 ) and ( Task TFS Number != null ) ) and ( Task TFS Number != '' ) ) and ( Task TFS Active/Non Active = 1 ) ) and ( Task Admin TFS monitoring = 1 ) ) and ( Investment (Task Parent) fleg task tfs = 1 ) ) and ( Investment (Task Parent) Object = 'Project' ) ) and ( ( Investment (Task Parent) Camtek Investment Type = 'Feature' ) or ( Investment (Task Parent) Camtek Investment Type = 'SW Project' ) ) ) and ( Task Is Task = 1 ) ) and ( ( ( ( ( ( ( ( ( ( ( ( ( Task Name != Task Name [Previous Value] ) or ( Task Start != Task Start [Previous Value] ) ) or ( Task Finish != Task Finish [Previous Value] ) ) or ( Task Status != Task Status [Previous Value] ) ) or ( Task % Complete != Task % Complete [Previous Value] ) ) or ( Task Feature Status != Task Feature Status [Previous Value] ) ) or ( Task Task POC != Task Task POC [Previous Value] ) ) or ( Task Task Priority != Task Task Priority [Previous Value] ) ) or ( Task Description != Task Description [Previous Value] ) ) or ( Task Ready For Validation != Task Ready For Validation [Previous Value] ) ) or ( Task Ready For QA != Task Ready For QA [Previous Value] ) ) or ( Task Project Request != Task Project Request [Previous Value] ) ) or ( Task Commitment Date != Task Commitment Date [Previous Value] ) ) )
```

In words: Fires on a task update for a feature or SW project (not moved to On Going, TFS monitoring on) when any tracked field changed.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.commitment_date` ← [[Commitment date -JOB]], [[Update feature properties for task in On Going]]
- `task.parent_feat_stat` ← [[Update feature properties for task in On Going]]
- `task.prfinish` ← [[Autoschedule on All Projects]], [[Autoschedule on All Projects - new]], [[Autoschedule on Project]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Update project feature from task summery project On Going -JOB]]
- `task.project_source` ← [[Update feature properties for task in On Going]], [[Update project source fiels in On going]]
- `task.prpctcomplete` ← [[Change complete to 100 in On Leave tasks - JOB]], [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]], [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]], [[import task from feature to project]]
- `task.prstart` ← [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]]
- `task.prstatus` ← [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Task Complete Process - job]], [[Update task - tfs project type On going new trigert v3]], [[update actual by pct complete - ALL]], [[update actual by pct complete V2]]
- `task.ready_for_qa_task` ← [[update qa in summery task in on going - Once]], [[update qa in tasks in on going]]
- `task.tfs_tasknum` ← [[Create task from feature template to project feature V1]], [[TFS - delete task from project type On Going]], [[TFS - delete task from project type feature]], [[create task - tfs project type On going]], [[create task - tfs project type feature]]
- `task.valid_ready1` ← [[Update feature properties for task in On Going]], [[Update field from feature to on going - tifuli]], [[create task - tfs project type On going]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.prstatus` → [[Update task - tfs project type On going new trigert v3]], [[save baseline auto]]

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `task.admin_tfs`

## What it does
### Update (custom script)
Logs in, then selects the triggering task (prid = gel_objectInstanceId) with its feature and project data, restricted to type_in 2 or 7 and move_yn = 0. It reads cmn_audits for a prstatus change in the last 30 seconds. It POSTs a JSON Patch to the Azure work item with the same fields as the job, adds ReadyForQA and ReadyForValidation flags, and adds TaskStatus only when a recent prstatus audit exists. If a task POC name exists it POSTs a second patch to set POCAssignedTo on the work item returned by the first call. It then sets admin_tfs=0, PUTs p_tfs_update and, when TFS returned a Completed/Started/Not started status, writes status 2/1/0 or percentComplete 1 back to the task, then sets admin_tfs=1.
- **Targets:** prtask t join odf_ca_task ot on t.prid=ot.id join odf_ca_project p on p.id=t.prprojectid join inv_investments i on i.id=p.id join odf_ca_inv ci on ci.id=i.id where t.prid = trigger task and t.prismilestone=0 and pristask=1 and p.tfs_num not null and ot.tfs_tasknum not null and ot.tfs_tasknum != '' and ci.type_in in ('2','7') and ci.move_yn=0
- **Writes:** `Task.admin_tfs` = 0 then 1 (loop guard) [SQL, no event] · `Task.p_tfs_update` = current timestamp [REST] · `Task.status / percentComplete` = 0 (Not started), 1 (Started), or percentComplete 1 (Completed), taken from the T [REST]
- **Azure DevOps:** POST workitems/{tfs_tasknum} JSON Patch: System.Title, Clarity.Idstr, Clarity.TargetDate, Clarity.StartDate, Clarity.PercentComplete, System.Description, Clarity.TaskPriority, System.State, Clarity.ReleaseDate, Clarity.ProjectRequest, Clarity.ReadyforQA, Clarity.ReadyForValidation, Clarity.TaskStatus (only when a recent prstatus audit exists); POST workitems/{returned id} JSON Patch: System.Title, Clarity.POCAssignedTo (only when task POC name is non-empty)
- **Calls:** Azure DevOps POST dev.azure.com/AzCamtek/Falcon/_apis/wit/workitems/{id} (twice); REST PUT /ppm/rest/v1/projects/{project}/tasks/{task}
- **Hard-coded:** login user 'admin'; Azure org AzCamtek, project Falcon, api-version 7.1-preview.3; type_in values '2','7'; move_yn = 0; 30-second audit window; Feature Status id '3' (In Progress) with valid_ready1 = 1 mapped to RESOLVED (in the On Going variant only)
- **Issues (agent-reported, verify in the XML):**
  - The SELECT does not include parent_feat_stat, but the script never uses it in this variant; the RESOLVED branch from the On Going variant is absent here, so there is no equivalent to check.
  - Logs auditsPrstatus.rows[0] fields unconditionally before checking the row count; if no audit row exists, this reads an empty result.
  - Only the initial login is wrapped in a catch; any exception after admin_tfs=0 leaves monitoring disabled for that task.
  - taskStatus is read from the TFS response only when no recent prstatus audit exists; when an audit exists, taskStatus is unset and no status writeback occurs.
  - Status writeback (status/percentComplete) re-fires task triggers; the admin_tfs=0 guard is the only loop suppression and it is an SQL write (not an event).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update task - tfs project type feature new triger v3.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
