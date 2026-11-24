---
title: "Autoschedule on All in Going cmm"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Auto_in_going_all_cmm"]
process_code: "Auto_in_going_all_cmm"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["0 11 * * *"]
prd_stage: B
watches: []
writes_events: ["project.schedule", "task.prmuststart"]
writes_sql: ["project.flegtfs"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Autoschedule on All in Going cmm.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Autoschedule on All in Going cmm

Camtek **Active** process · object **none** · scheduled job `0 11 * * *` (≈ 02:00 local, job Scheduled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Sets odf_ca_inv.flegtfs = 0 by SQL UPDATE for every non-template investment with type_in='6' (On Going CMM), logging each one.

## Trigger
No auto-start. Started by its scheduled job.

In words: No auto-start condition. Runs from the scheduled job 'Execute a Process - Autoschedule on All in Going cmm' (job 5217653, cron '0 11 * * *', daily 11:00).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.flegtfs`

## What it does
### turn off (custom script)
Sets odf_ca_inv.flegtfs = 0 by SQL UPDATE for every non-template investment with type_in='6' (On Going CMM), logging each one.
- **Targets:** inv.is_active=1 AND inv.odf_template=0 AND ocp.type_in='6'
- **Writes:** `Investment (odf_ca_inv).flegtfs` = 0 [SQL, no event]
- **Hard-coded:** type_in = '6'
- **Issues (agent-reported, verify in the XML):**
  - SQL UPDATE bypasses audit and events; the mute flag is invisible to triggers and to the audit trail.
  - No transaction around the per-row updates.

### gel (custom script)
Same logic as 'Autoschedule on All in Going' but for type_in='6' (On Going CMM). For each non-template type_in='6' investment with pct<1 and not locked: PUTs mustStartOnDate = today T00:00:00 for the STEP 1 task set; PATCHes Azure work items with Clarity.TargetDate/StartDate from prfinish/prstart for every task with a TFS number; runs STEP 2.5 (clear MSO); then POSTs SubmitAutoscheduleJobFast with start = SCHEDULE_START.
- **Targets:** inv.is_active=1 AND inv.odf_template=0 AND inv.inv_percent_complete<1 AND ocp.type_in='6' AND id NOT IN PRLOCK; same task predicates as the All in Going version
- **Writes:** `Task.mustStartOnDate` = today T00:00:00 (STEP 1); empty (STEP 2.5) [REST] · `Project.schedule (autoschedule run)` = SubmitAutoscheduleJobFast start = SCHEDULE_START [REST]
- **Azure DevOps:** PATCH Azure work items {tfs_tasknum}: add /fields/Clarity.TargetDate = prfinish and /fields/Clarity.StartDate = prstart, for all TFS-linked tasks before the autoschedule runs.
- **Calls:** PUT /ppm/rest/v1/projects/{id}/tasks/{taskId}; Azure DevOps PATCH (via POST override); POST /niku/odata/SubmitAutoscheduleJobFast
- **Hard-coded:** login as 'admin'; type_in = '6'; AzCamtek/Falcon org and project; api-version 7.1-preview.3
- **Issues (agent-reported, verify in the XML):**
  - Same ordering problem: Azure gets pre-autoschedule dates.
  - Same unguarded TFS PATCH on every run and NPE on error body in prjGson.get('id').
  - Same reuse of variable TasksToSetMustStartOn for STEP 2.5, and SCHEDULE_START passed as the start date.
  - Hard-coded Bearer token in the script (redacted in export).

### turn On (custom script)
Waits 50 seconds (Thread.sleep 50000), then sets odf_ca_inv.flegtfs = 1 by SQL UPDATE for every non-template type_in='6' investment and logs each one.
- **Targets:** inv.is_active=1 AND inv.odf_template=0 AND ocp.type_in='6'
- **Writes:** `Investment (odf_ca_inv).flegtfs` = 1 [SQL, no event]
- **Calls:** Thread.sleep(50000)
- **Hard-coded:** sleep 50000 ms; type_in = '6'
- **Issues (agent-reported, verify in the XML):**
  - Fixed 50 second sleep instead of waiting for the autoschedule to finish (see All in Going). Different from the 30 s used in the All in Going process.
  - Flag re-enabled for all type_in='6' rows regardless of whether the autoschedule step succeeded.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Autoschedule on All in Going cmm.gel.xml` — 3 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
