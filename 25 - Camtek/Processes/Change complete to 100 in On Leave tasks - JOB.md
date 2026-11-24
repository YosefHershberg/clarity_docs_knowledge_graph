---
title: "Change complete to 100 in On Leave tasks - JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Change_complate_100_OnLeave"]
process_code: "Change_complate_100_OnLeave"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["56 12 * * *"]
prd_stage: none
watches: []
writes_events: ["task.prpctcomplete"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Change complete to 100 in On Leave tasks - JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Change complete to 100 in On Leave tasks - JOB

Camtek **Active** process · object **none** · scheduled job `56 12 * * *` (≈ 03:56 local, job Scheduled)

> Selects tasks whose odf_ca_task.on_leave is set, whose prpctcomplete is not 1, whose finish date is on or before the DB current date, in active investments of odf_object_code 'cmn_team_inv' that are not locked.

## Trigger
No auto-start. Started by its scheduled job.

In words: No auto-start condition. Runs from the scheduled job 'Execute a Process - Change complete to 100 in On Leave tasks - JOB' (job 5291393, cron '56 12 * * *', daily 12:56).

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.prpctcomplete` → [[Current Phase Termination Markup change]], [[Current Phase complete]], [[Current Phase was complete]], [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[case4 current phase G0]], [[case4 part2 Ready for Delivery is yes]], [[process complete task report - mail for us]], [[save baseline auto]], [[update Task when Completed change]], [[update actual by pct complete V2]]

## What it does
### GEL (custom script)
Selects tasks whose odf_ca_task.on_leave is set, whose prpctcomplete is not 1, whose finish date is on or before the DB current date, in active investments of odf_object_code 'cmn_team_inv' that are not locked. For each, it PUTs percentComplete = 1 to /ppm/rest/v1/custCmnTeamInvs/{project}/tasks/{task} and logs the parsed response. It does not check the response code and does not log out.
- **Targets:** (ot.on_leave IS NOT NULL AND ot.on_leave<>'') AND t.prpctcomplete<>1 AND DATE(t.prfinish) <= CURRENT_DATE AND i.is_active=1 AND i.odf_object_code='cmn_team_inv' AND i.id NOT IN PRLOCK
- **Writes:** `Task.percentComplete` = 1 (100%) [REST]
- **Calls:** PUT /ppm/rest/v1/custCmnTeamInvs/{projectId}/tasks/{taskId}
- **Hard-coded:** object code 'cmn_team_inv'; custom object path custCmnTeamInvs; percentComplete 1
- **Issues (agent-reported, verify in the XML):**
  - DATE(prfinish) <= CURRENT_DATE uses the DB server date (Australia/Melbourne), not the Israel business date.
  - No response-code check: the success stream is read on any code, and the parsed body is logged as success.
  - The REST path is custCmnTeamInvs (custom object), so if a task's investment is not of that object the PUT fails; the join on odf_object_code guards this but a mismatch would fail silently.
  - Session is never logged out.
  - Comment says 'Put status from Unapproved to Submitted for Approval', which does not match the code (it sets percentComplete); stale comment.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Change complete to 100 in On Leave tasks - JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
