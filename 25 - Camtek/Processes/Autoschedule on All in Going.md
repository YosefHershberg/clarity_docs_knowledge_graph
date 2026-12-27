---
title: "Autoschedule on All in Going"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Auto_in_going_all"]
process_code: "Auto_in_going_all"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["0 9 * * *"]
prd_stage: B
watches: []
writes_events: ["project.schedule", "task.prmuststart"]
writes_sql: ["project.flegtfs"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Autoschedule on All in Going.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Autoschedule on All in Going

Camtek **Active** process · object **none** · scheduled job `0 9 * * *` (≈ 00:00 local, job Scheduled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Sets odf_ca_inv.flegtfs = 0 by SQL UPDATE for every non-template investment with type_in='3' (On Going Feature).

> [!info] The main script changed on 2026-12-27, in prod and dev
> The *gel* section below describes the dev export of 2026-11-24. See [[#Current version (since 2026-12-27)]] for what runs now.

## Trigger
No auto-start. Started by its scheduled job.

In words: No auto-start condition. Runs from the scheduled job 'Execute a Process - Autoschedule on All in Going' (job 5217652, cron '0 9 * * *', daily 09:00).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.flegtfs`

## What it does
### turn off (custom script)
Sets odf_ca_inv.flegtfs = 0 by SQL UPDATE for every non-template investment with type_in='3' (On Going Feature). This flag is used to mute the TFS triggers while the autoschedule runs. No REST or XOG call.
- **Targets:** inv.is_active=1 AND inv.odf_template=0 AND ocp.type_in='3'
- **Writes:** `Investment (odf_ca_inv).flegtfs` = 0 [SQL, no event]
- **Hard-coded:** type_in = '3'
- **Issues (agent-reported, verify in the XML):**
  - SQL UPDATE bypasses audit and events, so process triggers never see the flag change (this is intended but means no record of it in the audit trail).
  - Set is done per row inside a loop with no transaction; a partial failure leaves some investments muted.

### gel (custom script)
Logs into XOG as admin. For each non-template type_in='3' investment with pct<1 and not locked: (1) PUTs mustStartOnDate = today T00:00:00 on pristask=1 tasks with 0% complete that have no predecessor, or whose predecessors are finished before today with none not started, or that have a past SNET. (2) For every task with a tfs_tasknum, PATCHes the Azure work item with Clarity.TargetDate = prfinish and Clarity.StartDate = prstart, before the autoschedule runs. (3) STEP 2.5 clears mustStartOnDate on pct>0 tasks with an MSO and no SNET/predecessor, and on pct=0 tasks with an MSO whose predecessor finishes after today. (4) POSTs SubmitAutoscheduleJobFast with start = SCHEDULE_START.
- **Targets:** inv.is_active=1 AND inv.odf_template=0 AND inv.inv_percent_complete<1 AND ocp.type_in='3' AND id NOT IN PRLOCK; tasks: pristask=1 with the STEP 1 predecessor/SNET logic; TFS list: odf_ca_task.tfs_tasknum NOT NULL and <>'', prismilestone=0, pristask=1
- **Writes:** `Task.mustStartOnDate` = today T00:00:00 (STEP 1); empty (STEP 2.5) [REST] · `Project.schedule (autoschedule run)` = SubmitAutoscheduleJobFast start = SCHEDULE_START [REST]
- **Azure DevOps:** POST dev.azure.com/AzCamtek/Falcon/_apis/wit/workitems/{tfs_tasknum} with X-HTTP-Method-Override PATCH; add /fields/Clarity.TargetDate = prfinish and /fields/Clarity.StartDate = prstart, for every task with a TFS number (all tasks on every run).
- **Calls:** PUT /ppm/rest/v1/projects/{id}/tasks/{taskId}; Azure DevOps PATCH (via POST override); POST /niku/odata/SubmitAutoscheduleJobFast
- **Hard-coded:** login as 'admin'; type_in = '3'; AzCamtek/Falcon org and project; api-version 7.1-preview.3; link object 'projects'
- **Issues (agent-reported, verify in the XML):**
  - TFS dates are read and pushed BEFORE the autoschedule POST in the same run, so Azure receives pre-schedule dates.
  - TFS PATCH is sent for every task with a TFS number on every run; there is no changed-only filter.
  - TFS JSON body is built by string substitution of raw date values with no escaping or null check.
  - prjGson.get('id').getAsInt() throws when Azure returns an error body, aborting the investment loop.
  - Same variable name TasksToSetMustStartOn is reused for STEP 2.5, so the STEP 1 result set is overwritten.
  - Start date sent to autoschedule is SCHEDULE_START, not today (variable named today_formatted).
  - Hard-coded Bearer token in the script (redacted in export).

### turn On (custom script)
Waits 30 seconds (Thread.sleep 30000), then sets odf_ca_inv.flegtfs = 1 by SQL UPDATE for every non-template type_in='3' investment, re-enabling the TFS triggers.
- **Targets:** inv.is_active=1 AND inv.odf_template=0 AND ocp.type_in='3'
- **Writes:** `Investment (odf_ca_inv).flegtfs` = 1 [SQL, no event]
- **Calls:** Thread.sleep(30000)
- **Hard-coded:** sleep 30000 ms; type_in = '3'
- **Issues (agent-reported, verify in the XML):**
  - The 30 second sleep is a timing guess, not a wait for the autoschedule to finish; TFS triggers can resume while jobs are still running.
  - Flag is set to 1 for all type_in='3' rows, including any not touched by this run.

## Current version (since 2026-12-27)
Source: **told by Yosef**, 2026-12-27 (uploaded to both environments; not read back from Clarity). Only the main script (action *gel*) changed. *turn off* and *turn On* are as before.

| Main script | prod | dev |
|---|---|---|
| Must Start On PUTs (STEP 1 and 2.5) | Clarity API key from `ODF_CA_API_TOKEN` (`active = 1`, `api_id = 'clarity_p'`; key in `p_key`, `x-api-ppm-client` value in `client`) | Clarity API key, hard-coded |
| Autoschedule POST (`/niku/odata/...`) | internal `admin` session | internal `admin` session |
| Azure DevOps date updates | yes, key from `ODF_CA_API_TOKEN` (`api_id = 'tfs'`) | **none**: Yosef does not want dev to call Azure |
| Script file | `25 - Camtek/GEL Scripts/Prod/Autoschedule on All in Going.gel.xml` | `25 - Camtek/GEL Scripts/Autoschedule on All in Going - clarity token (dev test).gel.xml` |

- The dev file in git still has the Azure block, switched off with `sendToAzure` = 0, and placeholders instead of keys. The version made for dev has the block removed.
- Never commit the dev script with a real key in it.
- Previous prod script: `25 - Camtek/GEL Scripts/Prod/Autoschedule on All in Going (until 2026-12-27).gel.xml`.
- A failed PUT is still logged as `ERROR`, so one 502 can still stop the process before **turn On** (see [[#Known failure: one 502 leaves the TFS flag off]]).

## Prod compared with dev (before 2026-12-27)
Source: **prod** scripts pasted by Yosef 2026-12-27, compared by reading with the **dev** export of 2026-11-24. The process settings were not checked. The differences below other than authentication still apply.
- **turn off** and **turn On**: same code, including the 30 s sleep.
- **gel**: one functional difference. Prod reads the Azure DevOps key from the custom object table `ODF_CA_API_TOKEN` (`'Bearer ' || p_key`, where `active = 1` and `api_id = 'tfs'`, first row used); dev has the key hard-coded. The script does not check that a row was found.
- The dev comment "in prod change to odf_ca_project" was **not** applied: prod also joins `odf_ca_inv` for `type_in`.
- Both environments use `CURRENT_DATE`, the DB server's date (Australia/Melbourne, according to a comment in the prod script of [[Autoschedule on All Projects]]). The nightly run at 00:00 Israel time gets the right date; a manual run after about 15:00 Israel time (winter) gets tomorrow's date.
- The order (Azure dates sent before the autoschedule), the single catch around the whole loop and the missing overdue-task step are the same in prod.

## Known failure: one 502 leaves the TFS flag off
Source: **prod**, process messages read 2026-12-27. Both runs in status Error (2026-10-08, instance 7850703, and 2026-12-24, instance 8014967) show the same pattern. The runs of 2026-12-25, 26 and 27 completed.
- One `PUT .../tasks/{id}` for Must Start On got HTTP 502 from Clarity. The script logged it with `gel:log level="ERROR"` and carried on. Both runs then submitted the autoschedule.
- The action then ended with `BPM-0545: An error occurred when executing custom action`, with no script exception. Inferred cause: Clarity marks an action as failed when its script logged an ERROR. Not found in Broadcom's documentation.
- The process stopped at that action, so **turn On** never ran. `flegtfs` should therefore stay 0 until the next successful run (inferred, not checked in the database). Until then the v3 trigger does not send task edits on On Going Features to Azure DevOps.
- The version in use since 2026-12-27 changes only the login of the PUTs, so it does not prevent this failure. Logging the failed PUT as `WARN` instead of `ERROR` was suggested to Yosef and is not in it.
- Batching, **set aside by Yosef** on 2026-12-27: `25 - Camtek/GEL Scripts/Prod/Autoschedule on All in Going - batched.gel.xml`. Sends "must start on" in batches of 25 tasks per PUT and logs a failed batch as `WARN`. It has no retries, by Yosef's decision (2026-12-27: a 502 may mean that the server is overloaded). It also sets `flegtfs` back to 1 itself if the autoschedule request or the script fails.
- Dev copy for testing it: `25 - Camtek/GEL Scripts/Autoschedule on All in Going - batched (dev test).gel.xml`. The Azure token is a placeholder to fill in inside Clarity only, and `sendToAzure` is 0, so the test does not write to the live Azure project.
- Batch format: `PUT /ppm/rest/v1/projects/{id}/tasks` with `{"d":[{"_internalId":…,"mustStartOnDate":"…"}]}` and the header `x-api-force-patch: true`. [[BC Autoschedule on All Projects]] sends the same request in dev, with one task per call; more than one task per call is not confirmed in Clarity.
- Prod runs daily at 00:00 local (the 2026-10-08 run shows 01:00), 14 to 24 minutes in December. The job definition itself was not opened.

## Source
Dev export of 2026-11-24, before the change of 2026-12-27. Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Autoschedule on All in Going.gel.xml` — 3 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
