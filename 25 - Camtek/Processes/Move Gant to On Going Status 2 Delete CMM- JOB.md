---
title: "Move Gant to On Going Status 2 Delete CMM- JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["MoveGanttoOnGoingJOB2DeletCMM"]
process_code: "MoveGanttoOnGoingJOB2DeletCMM"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: C
watches: []
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Move Gant to On Going Status 2 Delete CMM- JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Move Gant to On Going Status 2 Delete CMM- JOB

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage C — Feature becomes a hammock|stage C]]

> Cleanup for CMM features moved by the Status 2 CMM job.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object, so no auto-start. Runs on demand. No entry found in _Scheduled Jobs.xml.

## What it does
### gel (custom script)
Cleanup for CMM features moved by the Status 2 CMM job. Selects features (type_in 2) with cmtk_feature_status = 2, move_yn = 1, feature_type in (1,4), not locked in PRLOCK. For each one it DELETEs every task in the feature project, with no filter, ordered by wbssequence.
- **Targets:** features type_in 2, cmtk_feature_status = 2, move_yn = 1, feature_type in ('1','4'), not in PRLOCK; then all prtask rows of the feature project
- **Writes:** `Task.(task delete)` = DELETE every task in each matching feature project, including the summary task c [REST]
- **Calls:** DELETE /ppm/rest/v1/projects/{feature}/tasks/{prid} for each task
- **Hard-coded:** type_in '2'; cmtk_feature_status '2'; feature_type '1','4'
- **Issues (agent-reported, verify in the XML):**
  - Deletes every task of the feature project, so the summary task that the move job POSTs is removed as well. Confirm this is intended.
  - No check that the copy to On Going succeeded before deleting; it relies only on move_yn = 1 being set by the move job, which is written before the copy.
  - Runs on every invocation for any feature still at move_yn = 1 and status 2, so it is repeated work (idempotent only because the set is empty after the first run).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Move Gant to On Going Status 2 Delete CMM- JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
