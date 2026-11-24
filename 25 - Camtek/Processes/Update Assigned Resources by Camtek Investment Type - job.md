---
title: "Update Assigned Resources by Camtek Investment Type - job"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["upd_assig_res_CMM_JOB"]
process_code: "upd_assig_res_CMM_JOB"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: B
watches: []
writes_events: ["task.ass_res_feature"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update Assigned Resources by Camtek Investment Type - job.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update Assigned Resources by Camtek Investment Type - job

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Logs in and runs a one-shot reconciliation across all active projects with type_in 3, 6 or 7 that are not locked.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No start condition and no matching entry in _Scheduled Jobs.xml; runs on demand.

## What it does
### gel (custom script)
Logs in and runs a one-shot reconciliation across all active projects with type_in 3, 6 or 7 that are not locked. For each feature-level task (pristask 1, non-milestone) it compares the string of distinct assigned resource ids with the stored ass_res_feature multi-value list in ODF_MULTI_VALUED_LOOKUPS. For mismatches only, it PUTs p_ass_res_feature as a JSON array of quoted resource ids, or an empty array when no resources remain.
- **Targets:** prtask pristask=1 and prismilestone=0 in active type_in 3/6/7 projects not in PRLOCK, filtered to rows where the assignment list differs from odf_multi_valued_lookups attribute ass_res_feature
- **Writes:** `Task.p_ass_res_feature` = JSON array of distinct assigned resource ids (only for tasks where the stored li [REST]
- **Calls:** REST PUT ppm/rest/v1/projects/{prprojectid}/tasks/{prid}, one request per task
- **Hard-coded:** admin login; type_in '3','6','7'; object 'project' only
- **Issues (agent-reported, verify in the XML):**
  - There is no time window, so every in-going feature task is compared and possibly rewritten on each run.
  - No srm_resources join, so inactive resources are included in the assignment list and re-added to the feature.
  - Comparison relies on string_agg ordering of ids; a stored list with the same members in another order would be treated as different.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update Assigned Resources by Camtek Investment Type - job.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
