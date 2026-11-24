---
title: "AutoscheduleDate - job"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["AutoscheduleDate_job"]
process_code: "AutoscheduleDate_job"
mode: On Hold
primary_object: "none"
trigger: job
start_event: none
schedule: ["30 12,23 * * *", "30 3,12 * * *"]
prd_stage: B
watches: []
writes_events: ["project.autoschedule"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/AutoscheduleDate - job.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# AutoscheduleDate - job

Camtek **On Hold** process · object **none** · scheduled job `30 12,23 * * *` (≈ 03:30, 14:30 local, job Cancelled); `30 3,12 * * *` (≈ 18:30, 03:30 local, job Scheduled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Logs in with the admin session.

## Trigger
No auto-start. Started by its scheduled job.

In words: No primary object; runs on demand (currently On Hold).

## What it does
### gel (custom script)
Logs in with the admin session. Selects active, non-template projects with auto_auto = 1 that have a task updated today (prtask.last_updated_date = CURRENT_DATE). For each project it PUTs mode scheduleRealtime with the current timestamp to /ppm/rest/v1/private/autoschedule/{id}, then PUTs mode publish, and logs the returned internal id. No TFS calls and no flag changes.
- **Targets:** inv_investments i join odf_ca_project op on op.id=i.id where i.is_active=1 and i.odf_object_code='project' and op.Auto_Auto=1 and i.id in (select prprojectid from prtask where DATE(last_updated_date)=CURRENT_DATE)
- **Writes:** `Project.autoschedule (scheduleRealtime, then publish)` = current timestamp [REST]
- **Calls:** REST PUT /ppm/rest/v1/private/autoschedule/{project id} (scheduleRealtime, then publish)
- **Hard-coded:** login user 'admin'; Auto_Auto = 1 gate
- **Issues (agent-reported, verify in the XML):**
  - Log messages say 'Project created with id' and 'publish' inconsistently with the actual PUT operations; copied from a create template.
  - Responses are not checked; a non-200 is logged but the run continues.
  - Filter uses DATE(last_updated_date) = CURRENT_DATE, which is evaluated per row and can prevent use of an index on last_updated_date.
  - No XOG logout (unlike Arrange Task By Date).
  - Process is On Hold, so it does not currently run.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/AutoscheduleDate - job.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
