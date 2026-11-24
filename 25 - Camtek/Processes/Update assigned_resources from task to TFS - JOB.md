---
title: "Update assigned_resources from task to TFS - JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["UpdateAssignedResourcesTfs"]
process_code: "UpdateAssignedResourcesTfs"
mode: On Hold
primary_object: "none"
trigger: job
start_event: none
schedule: ["43 */3 * * *"]
prd_stage: B
watches: []
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update assigned_resources from task to TFS - JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update assigned_resources from task to TFS - JOB

Camtek **On Hold** process · object **none** · scheduled job `43 */3 * * *` (≈  local, job Scheduled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Logs in, then selects non-milestone leaf tasks with a TFS number that are active in TFS (delete_task 1, admin_tfs 1).

## Trigger
No auto-start. Started by its scheduled job.

In words: Scheduled every 3 hours at minute 43 via _Scheduled Jobs.xml job 5263564 (status Scheduled, cron 43 */3 * * *), but the process itself is in mode On Hold.

## What it does
### gel (custom script)
Logs in, then selects non-milestone leaf tasks with a TFS number that are active in TFS (delete_task 1, admin_tfs 1). The project filter is type_in 2 or 7 with move_yn 0, or type_in 3 or 6. A task qualifies if its latest assigned_resources audit or its creation falls in the last 3 h 30 min. For each row with a non-empty assignee email it sends an Azure DevOps work item PATCH setting System.Title to 'task name - feature name' and System.AssignedTo to the email. It parses the returned id.
- **Targets:** prtask pristask=1, prismilestone=0 joined to odf_ca_task (tfs_tasknum not null, delete_task=1, admin_tfs=1), odf_ca_project, odf_ca_inv (type_in 2/7 with move_yn=0, or 3/6), with latest CMN_AUDITS assigned_resources in 3h30 or created in 3h30; assignee = one PRASSIGNMENT email
- **Azure DevOps:** POST (X-HTTP-Method-Override PATCH) dev.azure.com/AzCamtek/Falcon/_apis/wit/workitems/{tfs_tasknum}?api-version=7.1-preview.3&bypassRules=true: op add /fields/System.Title = '<task name> - <feature name>'; same request: op add /fields/System.AssignedTo = <one assignee email>
- **Calls:** Azure DevOps work item PATCH via POST with method override
- **Hard-coded:** Azure DevOps org AzCamtek, project Falcon; API version 7.1-preview.3; window 3h30; type_in 2/7 with move_yn 0 and 3/6
- **Issues (agent-reported, verify in the XML):**
  - Process mode is On Hold while the job is Scheduled; confirm whether the job actually runs.
  - Assignee is taken with LIMIT 1 and no ORDER BY, so AssignedTo is arbitrary when a task has several assignees.
  - The 3h30 window against a 3-hour cron means consecutive runs overlap and the same PATCH is resent.
  - Title is overwritten from Clarity on every run for each matched task.
  - On a non-200 response the error stream is read, then prjGson.get('id') is dereferenced without a null check, which throws and ends the run.
  - The full result JSON and request URL are logged at INFO level.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update assigned_resources from task to TFS - JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
