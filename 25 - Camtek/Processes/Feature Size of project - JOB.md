---
title: "Feature Size of project - JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["FeatureSizeOfProject_JOB"]
process_code: "FeatureSizeOfProject_JOB"
mode: On Hold
primary_object: "none"
trigger: job
start_event: none
schedule: ["40 16 * * *"]
prd_stage: B
watches: []
writes_events: ["project.feature_size", "project.project_duration"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Feature Size of project - JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Feature Size of project - JOB

Camtek **On Hold** process · object **none** · scheduled job `40 16 * * *` (≈ 07:40 local, job Cancelled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Logs in to XOG, then selects Project investments with type_in = '2' (Feature) and computes project_duration = schedule_finish::date - schedule_start::date.

## Trigger
No auto-start. Started by its scheduled job.

In words: No primary object, so no auto-start. Scheduled job 5355134 (Feature Size of project - JOB), cron 40 16 daily, status Cancelled, so it does not run. Superseded by 'Feature Size of project New- JOB'.

## What it does
### GEL (custom script)
Logs in to XOG, then selects Project investments with type_in = '2' (Feature) and computes project_duration = schedule_finish::date - schedule_start::date. Feature size is mapped from duration: <= 7 days gives '1' (S), 8 to 28 gives '2' (M), >= 29 gives '3' (L). Every row is PUT to ppm/rest/v1/projects as a d array with p_project_duration, p_feature_size and _internalId. A catch wraps the loop, and a SOAP Logout closes the XOG session.
- **Targets:** inv_investments.odf_object_code = 'project' AND odf_ca_inv.type_in = '2' (all matching rows, no change filter)
- **Writes:** `Project.project_duration` = finish minus start in days (sent as a string) [REST] · `Project.feature_size` = '1' / '2' / '3' (S / M / L) [REST]
- **Calls:** PUT ppm/rest/v1/projects (d array); SOAP xog Logout
- **Hard-coded:** type_in '2'; thresholds 7 / 28 / 29 days; lookup ids '1' '2' '3' for S / M / L; XOG login user admin
- **Issues (agent-reported, verify in the XML):**
  - Writes every feature project on every run with no changed-only filter.
  - The Hebrew comment says 'less than 7' for S but the code uses <= 7, so a 7-day project is S; the spec has no rule for exactly 7 days, so the code fills a gap the spec leaves open.
  - Null schedule dates give a null duration and a null size, which are then sent as the string 'null' in the JSON body.
  - Superseded by 'Feature Size of project New- JOB' (ETC-based) and its job is cancelled.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Feature Size of project - JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
