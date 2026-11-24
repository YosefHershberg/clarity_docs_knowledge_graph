---
title: "Update task - tfs project type On going new - job"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["UpdateTaskTfsProjectTypeOnGJOB"]
process_code: "UpdateTaskTfsProjectTypeOnGJOB"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: D
watches: []
writes_events: ["task.tfs_update"]
writes_sql: ["task.admin_tfs"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update task - tfs project type On going new - job.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update task - tfs project type On going new - job

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage D — Managing the hammock: TFS processes|stage D]]

> Logs in with the admin session.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object; runs on demand (or from a scheduled job, not verified here).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `task.admin_tfs`

## What it does
### GEL (custom script)
Logs in with the admin session. Selects all non-milestone WBS tasks of On Going Feature (type_in 3) and On Going CMM (type_in 6) investments that have a TFS task number. For each row it POSTs a JSON Patch to the Azure work item (same field set as the feature job; the title uses the linked feature name from inv_investments via feat_int). It then sets admin_tfs=0, PUTs p_tfs_update to the Clarity task, and sets admin_tfs=1.
- **Targets:** prtask t join odf_ca_task ot on t.prid=ot.id join odf_ca_project p on p.id=t.prprojectid join inv_investments i on i.id=p.id join odf_ca_inv ci on ci.id=i.id where t.prismilestone=0 and pristask=1 and ot.tfs_tasknum is not null and ot.tfs_tasknum != '' and ci.type_in in ('3','6')
- **Writes:** `Task.admin_tfs` = 0 then 1 (loop guard) [SQL, no event] · `Task.p_tfs_update` = current timestamp [REST]
- **Azure DevOps:** POST workitems/{tfs_tasknum} JSON Patch: System.Title (task name - feature name), Clarity.Idstr, Clarity.TargetDate, Clarity.StartDate, Clarity.PercentComplete, System.Description, Clarity.TaskPriority, System.State, Clarity.ReleaseDate, Clarity.ProjectRequest, Clarity.TaskStatus, Clarity.ReadyforQA, Clarity.ReadyForValidation
- **Calls:** Azure DevOps POST dev.azure.com/AzCamtek/Falcon/_apis/wit/workitems/{id}; REST PUT /ppm/rest/v1/projects/{project}/tasks/{task}
- **Hard-coded:** login user 'admin'; Azure org AzCamtek, project Falcon, api-version 7.1-preview.3; type_in values '3','6'
- **Issues (agent-reported, verify in the XML):**
  - Unlike the feature job, this query has no tfs_num filter on the project and no move_yn filter.
  - No try/catch around the loop; a failed Azure POST aborts the run and leaves admin_tfs=0 on the current task.
  - Azure responses are parsed without checking success; errors are only logged.
  - Does not write the status writeback used by the trigger version, so state can differ between the job and trigger paths.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update task - tfs project type On going new - job.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
