---
title: "Ready For QA - JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Ready_For_QA"]
process_code: "Ready_For_QA"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["42 2 * * *"]
prd_stage: E
watches: []
writes_events: ["project.ready_for_qa"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Ready For QA - JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Ready For QA - JOB

Camtek **Active** process · object **none** · scheduled job `42 2 * * *` (≈ 17:42 local, job Scheduled) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Finds feature projects with a TFS number that have On Going tasks (type_in 3 or 6) marked is_private_branch = 1.

## Trigger
No auto-start. Started by its scheduled job.

In words: No start condition. Runs daily at 02:42 from the scheduled job 'Execute a Process - ready for qa -JOB' (cron 42 2 * * *, status Scheduled).

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.ready_for_qa` → [[update qa in tasks in on going]]

## What it does
### gel (custom script)
Finds feature projects with a TFS number that have On Going tasks (type_in 3 or 6) marked is_private_branch = 1. The reference date pb_prstart is the MAX start of those private-branch tasks. The flag is set to true when ready_for_qa = 0 and no non-private-branch On Going task with prfinish up to pb_prstart is below 100 percent; it is set to false when ready_for_qa = 1 and such a task exists. Each row is written with a REST PUT p_ready_for_qa.
- **Targets:** tfs_num not empty AND On Going type_in IN ('3','6') AND is_private_branch = 1 with prstart not null, then the two branch conditions on ready_for_qa and non-private-branch tasks with prfinish <= pb_prstart
- **Writes:** `Project.ready_for_qa` = true or false (per row) [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects (d array, p_ready_for_qa)
- **Hard-coded:** login user 'admin'; type_in '3','6'; is_private_branch = 1
- **Issues (agent-reported, verify in the XML):**
  - p_ready_for_qa is rendered from a SQL CASE returning a boolean into an unquoted JSON value; this depends on the JDBC driver rendering true/false.
  - The comment describes the cutoff as the task finish date, but the code uses MAX(prstart) of the private-branch tasks as pb_prstart; the naming is ambiguous.
  - No error handling beyond the outer catch; no per-row result check.
  - Comments are in Hebrew and the query has commented-out debug predicate (--AND p.id = ...).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Ready For QA - JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
