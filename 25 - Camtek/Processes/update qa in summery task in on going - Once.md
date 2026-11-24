---
title: "update qa in summery task in on going - Once"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["updateQaOnce"]
process_code: "updateQaOnce"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: E
watches: []
writes_events: ["task.ready_for_qa_task"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/update qa in summery task in on going - Once.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# update qa in summery task in on going - Once

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Logs in, then selects every on-going task linked to a feature (feat_int not null, project type_in 3 or 6) with the feature's ready_for_qa value.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No start condition and no matching entry in _Scheduled Jobs.xml; runs on demand. The name says Once, so it appears to be a one-time backfill.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.ready_for_qa_task` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]

## What it does
### gel (custom script)
Logs in, then selects every on-going task linked to a feature (feat_int not null, project type_in 3 or 6) with the feature's ready_for_qa value. For each row it PUTs p_ready_for_qa_task on the task in its on-going project. The task selection is not limited to summary tasks, despite the process name.
- **Targets:** all tasks with odf_ca_task.feat_int not null in type_in 3/6 projects, joined to the feature's odf_ca_project.ready_for_qa
- **Writes:** `Task.ready_for_qa_task (p_ready_for_qa_task)` = feature ready_for_qa raw value sent as a quoted string [REST]
- **Calls:** REST PUT ppm/rest/v1/projects/{ongoingId}/tasks/{taskId}
- **Hard-coded:** type_in '3','6'
- **Issues (agent-reported, verify in the XML):**
  - The raw database value (for example 1, 0 or empty) is quoted into a boolean attribute, so the value may be rejected or misread.
  - The name says summary task, but there is no pristask filter, so all linked tasks are written.
  - No guard prevents a re-run; the recurring version is the auto-start update in project QA process.
  - No XOG logout is performed.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/update qa in summery task in on going - Once.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
