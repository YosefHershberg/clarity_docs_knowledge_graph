---
title: "Commitment date -JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Commitment_datejob"]
process_code: "Commitment_datejob"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["12 6 * * *"]
prd_stage: none
watches: []
writes_events: ["task.commitment_date"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Commitment date -JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Commitment date -JOB

Camtek **Active** process · object **none** · scheduled job `12 6 * * *` (≈ 21:12 local, job Scheduled)

> SQL selects tasks that belong to a feature (odf_ca_task.feat_int) whose parent project has a commitment date, restricted to investments with type_in 6 or 3.

## Trigger
No auto-start. Started by its scheduled job.

In words: Scheduled Execute a Process job (job 5407071) at cron 12 6 * * * (daily 06:12).

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.commitment_date` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]

## What it does
### gel (job)
SQL selects tasks that belong to a feature (odf_ca_task.feat_int) whose parent project has a commitment date, restricted to investments with type_in 6 or 3. It keeps only tasks whose commitment_date is empty or differs by day from the feature's commitment_date. For each row it PUTs /ppm/rest/v1/projects/{prprojectid}/tasks/{prid} with p_commitment_date set to the feature's date formatted as yyyy-MM-ddT00:00:00. Logs the HTTP result per task.
- **Targets:** tasks (prtask.prid) with odf_ca_task.feat_int not null, investment type_in in ('6','3'), and commitment_date null or not equal (by day) to the feature's odf_ca_project.commitment_date, where that commitment_date is not null
- **Writes:** `Task.commitment_date` = commitment_date of the feature (odf_ca_project) as yyyy-MM-ddT00:00:00 [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects/{prjId}/tasks/{taskId}
- **Hard-coded:** type_in values '6' and '3'
- **Issues (agent-reported, verify in the XML):**
  - The else branch that writes an empty p_commitment_date can never run, because the WHERE clause already requires op.commitment_date is not null.
  - TO_CHAR format string is database-specific.
  - No failure handling; a non-200 response is logged and the loop continues.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Commitment date -JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
