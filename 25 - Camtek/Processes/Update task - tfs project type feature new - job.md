---
title: "Update task - tfs project type feature new - job"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["UpdateTaskTfsProjectTypeFetJOB"]
process_code: "UpdateTaskTfsProjectTypeFetJOB"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: A
watches: []
writes_events: ["task.tfs_update"]
writes_sql: ["task.admin_tfs"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update task - tfs project type feature new - job.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update task - tfs project type feature new - job

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> Logs in with the admin session.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object; runs on demand (or from a scheduled job, not verified here).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `task.admin_tfs`

## What it does
### GEL (custom script)
Logs in with the admin session. Selects all non-milestone WBS tasks (pristask=1, prismilestone=0) of Feature (type_in 2) and SW Project (type_in 7) investments whose project has a TFS number and whose task has a TFS task number. For each row it POSTs a JSON Patch to the Azure DevOps work item, writing title, Clarity id, dates, percent complete, description, priority, feature status (as System.State), commitment date, project request, task status and the Ready For QA / Ready For Validation flags. It then sets odf_ca_task.admin_tfs=0 (SQL), PUTs p_tfs_update = current timestamp to the Clarity task via REST, and sets admin_tfs=1 again.
- **Targets:** prtask t join odf_ca_task ot on t.prid=ot.id join odf_ca_project p on p.id=t.prprojectid join inv_investments i on i.id=p.id join odf_ca_inv ci on ci.id=i.id where t.prismilestone=0 and pristask=1 and p.tfs_num is not null and ot.tfs_tasknum is not null and ot.tfs_tasknum != '' and ci.type_in in ('2','7')
- **Writes:** `Task.admin_tfs` = 0 then 1 (loop guard) [SQL, no event] · `Task.p_tfs_update` = current timestamp (CURRENT_DATE_) [REST]
- **Azure DevOps:** POST workitems/{tfs_tasknum} with JSON Patch (PATCH override): System.Title, Clarity.Idstr, Clarity.TargetDate, Clarity.StartDate, Clarity.PercentComplete, System.Description, Clarity.TaskPriority, System.State (feature status name), Clarity.ReleaseDate, Clarity.ProjectRequest, Clarity.TaskStatus, Clarity.ReadyforQA, Clarity.ReadyForValidation
- **Calls:** Azure DevOps POST dev.azure.com/AzCamtek/Falcon/_apis/wit/workitems/{id}; REST PUT /ppm/rest/v1/projects/{project}/tasks/{task}
- **Hard-coded:** login user 'admin'; Azure org AzCamtek, project Falcon, api-version 7.1-preview.3, bypassRules=true; type_in values '2','7'
- **Issues (agent-reported, verify in the XML):**
  - No try/catch around the loop; if the Azure POST fails, the NPE on prjGsonAllData.get('id') aborts the whole run and leaves admin_tfs=0 on the current task (monitoring silently disabled for that task).
  - The 'if PutIdT != null' guard is meaningless because getAsInt() throws before the check.
  - Description is escaped only for quotes, backslash, angle brackets and newlines; other control characters are not escaped, so JSON can break.
  - Does not filter move_yn (the trigger version does), so moved features are also pushed to TFS by this job.
  - Error responses are parsed as success payloads; failures are only logged.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update task - tfs project type feature new - job.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
