---
title: "Release date Feature when edit task"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Release_date_Feature_edit"]
process_code: "Release_date_Feature_edit"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: A
watches: ["parent.odf_object_code", "task.prfinish", "task.proj_term1"]
writes_events: ["features.release_date_string"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Release date Feature when edit task.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Release date Feature when edit task

Camtek **Active** process · object **Task** · auto-start on **update** of Task · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> Looks up the triggering task (prid = trigger) where proj_term1 = 4039 and builds release_date from prfinish: day before 20 gives the same month, day 20 or later gives next month, both formatted as 'Month YYYY'.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( Investment (Task Parent) Object = 'Features' ) and ( Task Finish != Task Finish [Previous Value] ) ) and ( Task Ready For Delivery != 'No' ) ) and ( Task Ready For Delivery != null ) )
```

In words: Fires when a delivery task (Ready For Delivery set) in a Features investment changes its finish date.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.prfinish` ← [[Autoschedule on All Projects]], [[Autoschedule on All Projects - new]], [[Autoschedule on Project]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Update project feature from task summery project On Going -JOB]]
- `task.proj_term1` ← [[Create task in feature -Job]], [[Feature Backlog]]

## What it does
### gel (custom script)
Looks up the triggering task (prid = trigger) where proj_term1 = 4039 and builds release_date from prfinish: day before 20 gives the same month, day 20 or later gives next month, both formatted as 'Month YYYY'. It PUTs p_Release_date_string with that text on custFeaturess for the task's project id.
- **Targets:** prtask.prid = trigger task AND odf_ca_task.proj_term1 = 4039
- **Writes:** `Features.release_date_string (Ready For Delivery (Month Year))` = 'Month YYYY' computed from task finish [REST]
- **Calls:** REST PUT /ppm/rest/v1/custFeaturess (d array)
- **Hard-coded:** proj_term1 = 4039 (lookup id); day cutoff 20; login user 'admin'
- **Issues (agent-reported, verify in the XML):**
  - Log lines use task_Delivery.rows[0] before the getRowCount check, so an empty result raises an error.
  - The December branch is identical to the general branch (redundant).
  - TO_CHAR with 'Month' pads the month name to fixed width in PostgreSQL, so the stored string may carry trailing spaces.
  - Uses PostgreSQL-only syntax (INTERVAL, TO_CHAR).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Release date Feature when edit task.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
