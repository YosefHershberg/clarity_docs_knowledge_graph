---
title: "Autoschedule on All Features"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Auto_feature_all"]
process_code: "Auto_feature_all"
mode: On Hold
primary_object: "none"
trigger: job
start_event: none
schedule: ["weekly"]
prd_stage: B
watches: []
writes_events: ["project.schedule", "task.prmuststart"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Autoschedule on All Features.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Autoschedule on All Features

Camtek **On Hold** process · object **none** · scheduled job Weekly: ; On: Sunday Monday Tuesday Wednesday Thursday ; Months: All; Hours: 22; Minutes: 00; Recur Until: None (job Cancelled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Logs into XOG as admin.

## Trigger
No auto-start. Started by its scheduled job.

In words: No auto-start condition. Process is On Hold. Its weekly scheduled job (job 5217654, Sun-Thu 22:00) is Cancelled, so it runs only on demand.

## What it does
### gel (custom script)
Logs into XOG as admin. Selects active non-template feature investments (odf_ca_inv.type_in='2') with inv_percent_complete<1 that are not in PRLOCK. For each feature: STEP 1 PUTs mustStartOnDate = today T00:00:00 on tasks with pristask=1, 0% complete and no predecessor. STEP 2 clears mustStartOnDate on tasks with 0<pct<1, no predecessor and a constraint_mso set. STEP 3 POSTs SubmitAutoscheduleJobFast with start set to the feature's SCHEDULE_START (formatted DD/MM/YYYY, %2F encoded), constraints off, publish on.
- **Targets:** inv.is_active=1 AND inv.odf_template=0 AND inv.inv_percent_complete<1 AND ocp.type_in='2' AND inv.id NOT IN PRLOCK; per feature: STEP1 pristask=1, pct=0, no PRDEPENDENCY successor link; STEP2 0<pct<1, constraint_mso NOT NULL, no PRDEPENDENCY successor link
- **Writes:** `Task.mustStartOnDate` = today (ISO) + T00:00:00 for STEP 1; empty string for STEP 2 [REST] · `Project (feature).schedule (autoschedule run)` = SubmitAutoscheduleJobFast with start = SCHEDULE_START of the feature [REST]
- **Calls:** PUT /ppm/rest/v1/projects/{id}/tasks/{taskId} (mustStartOnDate); POST /niku/odata/SubmitAutoscheduleJobFast
- **Hard-coded:** login as 'admin'; type_in = '2' (feature); link object 'projects'; autoschedule options backward=false, constraints=false, honorConstraintsOnStarted=false, publishAfterScheduling=true
- **Issues (agent-reported, verify in the XML):**
  - Variable named today_formatted actually holds the investment SCHEDULE_START, so the autoschedule start is the schedule start, not today. Easy to misread.
  - Any logic exception sits in one core:catch around the whole investment loop, so one failing feature stops processing of all remaining features.
  - TO_CHAR of a NULL SCHEDULE_START yields NULL and the start value is sent empty.
  - PUT response codes are checked only for 200 and logged; the response body is not read on success.
  - Process is On Hold and its only job is cancelled, so it has no active trigger.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Autoschedule on All Features.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
