---
title: "Change status from TFS to clatiry - JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["ChangeStatusTFSToClarityJOB"]
process_code: "ChangeStatusTFSToClarityJOB"
mode: On Hold
primary_object: "none"
trigger: job
start_event: none
schedule: ["*/10 * * * *"]
prd_stage: D
watches: []
writes_events: ["task.prpctcomplete", "task.prstatus", "task.tfs_update"]
writes_sql: ["task.admin_tfs"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Change status from TFS to clatiry - JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Change status from TFS to clatiry - JOB

Camtek **On Hold** process · object **none** · scheduled job `*/10 * * * *` (≈  local, job Paused) · PRD [[Feature Lifecycle#Stage D — Managing the hammock: TFS processes|stage D]]

> Logs in to XOG as admin via UserSessionControllerFactory.

## Trigger
No auto-start. Started by its scheduled job.

In words: No primary object, so no auto-start. Run by scheduled job 5192627 (Change status from TFS to clatiry - JOB), cron every 10 minutes, status Paused.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.prpctcomplete` → [[Current Phase Termination Markup change]], [[Current Phase complete]], [[Current Phase was complete]], [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[case4 current phase G0]], [[case4 part2 Ready for Delivery is yes]], [[process complete task report - mail for us]], [[save baseline auto]], [[update Task when Completed change]], [[update actual by pct complete V2]]
- `task.prstatus` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[save baseline auto]]

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `task.admin_tfs`

## What it does
### gel (custom script)
Logs in to XOG as admin via UserSessionControllerFactory. Calls the Azure DevOps WIQL endpoint for ClarityTask work items changed in the last 10 minutes (UTC now minus 10 min), then fetches them in chunks of 200 via workitems?ids. For each item that has Clarity.TaskStatus and Clarity.Idstr, it finds the matching odf_ca_task (tfs_tasknum = work item id, prexternalid = Clarity.Idstr) joined to prtask and odf_ca_features, and maps Not Started / Started / Completed to prstatus 0 / 1 / 2. When the status differs, it sets admin_tfs = 0 by SQL, PUTs the task through ppm/rest/v1/custFeaturess/{project}/tasks/{task} with p_tfs_update and either status or percentComplete = 1 (Completed), then sets admin_tfs = 1 by SQL.
- **Targets:** odf_ca_task.tfs_tasknum = work item id AND prtask.prexternalid = Clarity.Idstr AND prstatus is not null (features object path only)
- **Writes:** `Task.admin_tfs` = 0 before the PUT, 1 after it [SQL, no event] · `Task.p_tfs_update` = current timestamp (CURRENT_DATE_) [REST] · `Task.status` = 0 / 1 (Not Started / Started), only when result is not 2 [REST] · `Task.percentComplete` = 1 when result is 2 (Completed) [REST]
- **Azure DevOps:** WIQL POST: SELECT System.Id, Title, State, ChangedDate FROM WorkItems WHERE ChangedDate >= now-10min AND WorkItemType = ClarityTask; GET workitems?ids=... (chunks of 200), reads Clarity.TaskStatus and Clarity.Idstr
- **Calls:** REST PUT ppm/rest/v1/custFeaturess/{projectId}/tasks/{taskId}
- **Hard-coded:** Azure DevOps org AzCamtek, project Falcon; XOG login user admin; Status strings 'Not Started', 'Started', 'Completed'
- **Issues (agent-reported, verify in the XML):**
  - Writes admin_tfs = 0 by SQL before the PUT and resets it to 1 only on the success path; if the PUT or JSON parse throws, admin_tfs stays 0.
  - The PUT body is built by string concatenation with a hand-written comma prefix; a null or quoted status value would produce invalid JSON.
  - Non-200 responses are logged but the error stream is still parsed as JSON, which can throw.
  - The 10-minute WIQL window matches the 10-minute job cadence with no overlap guard, so runs can overlap or miss edge changes.
  - Uses the custFeaturess object path (features object) while its sibling process uses projects/; the two scripts drift apart if one is changed.
  - Bearer token is hardcoded in the script.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Change status from TFS to clatiry - JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
