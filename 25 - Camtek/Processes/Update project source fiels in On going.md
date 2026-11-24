---
title: "Update project source fiels in On going"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Update_project_source"]
process_code: "Update_project_source"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: E
watches: []
writes_events: ["task.project_source"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update project source fiels in On going.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update project source fiels in On going

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Logs in, then selects every on-going task linked to a feature (feat_int not null, project type_in 3 or 6) together with the feature's project_source.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No start condition and no matching entry in _Scheduled Jobs.xml; runs on demand.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.project_source` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]

## What it does
### gel (custom script)
Logs in, then selects every on-going task linked to a feature (feat_int not null, project type_in 3 or 6) together with the feature's project_source. For each row it PUTs p_project_source on the task in its on-going project, with no change detection and no logout.
- **Targets:** all tasks with odf_ca_task.feat_int not null in type_in 3/6 projects, joined to the feature's odf_ca_project
- **Writes:** `Task.project_source (p_project_source)` = feature project_source as a quoted string (empty when null) [REST]
- **Calls:** REST PUT ppm/rest/v1/projects/{ongoingId}/tasks/{taskId}
- **Hard-coded:** type_in '3','6'
- **Issues (agent-reported, verify in the XML):**
  - Every linked task is rewritten on each run.
  - A lookup value is sent as a quoted string; the lookup id must be accepted in that form.
  - No XOG logout is performed.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update project source fiels in On going.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
