---
title: "Update field from feature to on going"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["update_field"]
process_code: "update_field"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: E
watches: []
writes_events: ["task.name", "task.parent_link", "task.sw_version", "task.tfs_parent"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update field from feature to on going.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update field from feature to on going

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Logs in, selects the distinct feature ids (feat_int) of tasks in projects with type_in 3 or 6, and for each feature reads its tfs_num, name, commitment date, status, SW version, priority and orig_tfs.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No start condition and no matching entry in _Scheduled Jobs.xml; runs on demand.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.tfs_parent` → [[TFS - delete task from project type On Going]]

## What it does
### gel (custom script)
Logs in, selects the distinct feature ids (feat_int) of tasks in projects with type_in 3 or 6, and for each feature reads its tfs_num, name, commitment date, status, SW version, priority and orig_tfs. It then PUTs every task linked to that feature (odf_ca_task.feat_int), setting name (summary rows get the feature name), p_tfs_parent, p_SW_version, p_Feature_priority, p_commitment_date, p_parent_Feat_stat, p_orig_tfstask and p_parent_link (the Clarity project URL). It does not log out.
- **Targets:** distinct odf_ca_task.feat_int over tasks in type_in 3/6 projects; then all tasks where feat_int equals the feature id
- **Writes:** `Task.name (summary rows only)` = feature name [REST] · `Task.p_tfs_parent` = feature tfs_num or null [REST] · `Task.p_SW_version / p_Feature_priority / p_commitment_date / p_parent_Feat_stat / p_orig_tfstask` = copied from the feature (null or empty when unset) [REST] · `Task.p_parent_link` = XOG host + /pm/#/project/{featureId}/details [REST]
- **Calls:** REST PUT ppm/rest/v1/projects/{prprojectid}/tasks/{prid}, one per linked task
- **Hard-coded:** admin login; type_in '3','6'; URL fragment /pm/#/project/ and /details
- **Issues (agent-reported, verify in the XML):**
  - Overlaps with Update feature properties for task in On Going, which writes several of the same p_ attributes on the same tasks.
  - assigned_group is queried and never used.
  - Every linked task is rewritten on each run, with no change detection.
  - No XOG logout is performed.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update field from feature to on going.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
