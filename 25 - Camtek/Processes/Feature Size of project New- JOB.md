---
title: "Feature Size of project New- JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["FeatureSizeOfProject_NewJOB"]
process_code: "FeatureSizeOfProject_NewJOB"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["40 14 * * *"]
prd_stage: B
watches: []
writes_events: ["project.feature_size", "project.total_original_etc"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Feature Size of project New- JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Feature Size of project New- JOB

Camtek **Active** process · object **none** · scheduled job `40 14 * * *` (≈ 05:40 local, job Scheduled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Logs in to XOG. Sums original_etc (NULLIF to 0, COALESCE to 0) over the pristask = 1 tasks of On Going projects (type_in in ('3','6')) grouped by odf_ca_task.feat_int, which is the Feature project.

## Trigger
No auto-start. Started by its scheduled job.

In words: No primary object, so no auto-start. Scheduled job 5365455 (Feature Size of project New- JOB), cron 40 14 daily, status Scheduled.

## What it does
### gel (custom script)
Logs in to XOG. Sums original_etc (NULLIF to 0, COALESCE to 0) over the pristask = 1 tasks of On Going projects (type_in in ('3','6')) grouped by odf_ca_task.feat_int, which is the Feature project. The sum is bucketed: below 5 gives '1' (S), 5 to 20 gives '2' (M), above gives '3' (L). Rows are kept when the feature's feature_size differs from the bucket or total_original_etc differs from the sum. Each kept row is PUT to ppm/rest/v1/projects with p_feature_size and p_total_original_etc, then the XOG session is logged out.
- **Targets:** odf_ca_task.feat_int IS NOT NULL AND pristask = 1 AND odf_ca_inv.type_in in ('3','6'), grouped by feat_int, kept where feature_size or total_original_etc differs
- **Writes:** `Project (Feature).feature_size` = '1' / '2' / '3' from summed original ETC [REST] · `Project (Feature).total_original_etc` = sum of original_etc of its On Going tasks [REST]
- **Calls:** PUT ppm/rest/v1/projects (d array); SOAP xog Logout
- **Hard-coded:** type_in '3' and '6'; ETC buckets 5 and 20; XOG login user admin
- **Issues (agent-reported, verify in the XML):**
  - The only active writer of feature_size among the batch: the duration-based sibling is cancelled, so verify no other process writes p_feature_size.
  - Bucket gap: the SQL uses '< 5', 'BETWEEN 5 AND 20', else '3', so a sum strictly between 20 and 21 (for example 20.5) falls to 'L' with no explicit rule for it.
  - Per-row PUT with no error check inside the loop; a failure is logged once by the catch and the rest of the rows are skipped.
  - Writes are limited by the changed-rows filter; the SOAP logout runs after the catch on both the success and error paths.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Feature Size of project New- JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
