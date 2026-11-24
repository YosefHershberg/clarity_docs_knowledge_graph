---
title: "Update field from feature to on going - tifuli"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Update_field_from_feature"]
process_code: "Update_field_from_feature"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: E
watches: []
writes_events: ["task.feat_init1", "task.valid_ready1"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update field from feature to on going - tifuli.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update field from feature to on going - tifuli

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Logs in, then selects every task with feat_int set in projects with type_in 3 or 6, together with the feature's feat_init and a boolean of its valid_ready flag.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No start condition and no matching entry in _Scheduled Jobs.xml; runs on demand.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.valid_ready1` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]

## What it does
### gel (custom script)
Logs in, then selects every task with feat_int set in projects with type_in 3 or 6, together with the feature's feat_init and a boolean of its valid_ready flag. For each row it PUTs p_valid_ready1 and p_feat_init1 on the task in its on-going project, with no change detection and no logout.
- **Targets:** all tasks with odf_ca_task.feat_int not null in projects with type_in 3/6, joined to the feature's odf_ca_project
- **Writes:** `Task.p_valid_ready1` = feature valid_ready as the string 'true' or 'false' [REST] · `Task.p_feat_init1` = feature feat_init id as a quoted string, or null [REST]
- **Calls:** REST PUT ppm/rest/v1/projects/{ongoingId}/tasks/{prid}
- **Hard-coded:** type_in '3','6'
- **Issues (agent-reported, verify in the XML):**
  - feat_init is not checked for active users, unlike Update feature properties for task in On Going, which blanks inactive initiators.
  - Every linked task is rewritten on each run.
  - p_valid_ready1 is sent as a quoted boolean string.
  - No XOG logout is performed.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update field from feature to on going - tifuli.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
