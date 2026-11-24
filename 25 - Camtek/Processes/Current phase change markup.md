---
title: "Current phase change markup"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Current_Phase_Change_Markup"]
process_code: "Current_Phase_Change_Markup"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["task.current_phase_new_"]
writes_events: ["project.current_pha"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Current phase change markup.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Current phase change markup

Camtek **Active** process · object **Task** · auto-start on **update** of Task

> Runs one SQL query for the triggering task's project.

## Trigger
Start condition (verbatim from dev):
```
( Task Current Phase – Mark != Task Current Phase – Mark [Previous Value] )
```

In words: Fires when a task's Current Phase Mark changes.

## What it does
### gel (custom script)
Runs one SQL query for the triggering task's project. It finds the first top-level task (lowest WBS sequence) that has a Current Phase Mark, is not complete, and whose project current_pha is not '11'. If that task is complete it uses the Mark of the next incomplete marked top-level task; if none exists it returns '10' when a completed task with proj_term1 4039 exists, else NULL. It then logs in to XOG and imports the project with custom column current_pha set to that result (or to an empty value when the query returns no row).
- **Targets:** top-level tasks (pristask = 1) of gel_objectInstanceId's project with current_phase_new_ not null, ordered by prwbssequence, limit 1
- **Writes:** `Project.current_pha` = Mark of the first open top-level task, or '10' (termination), or empty if no row [XOG]
- **Calls:** XOG project import (SOAP); XOG logout
- **Hard-coded:** project current_pha exclusion '11'; termination lookup id 4039; termination phase '10'
- **Issues (agent-reported, verify in the XML):**
  - When no matching task row exists, the fallback writes an empty current_pha, which clears the project phase.
  - Uses PostgreSQL LIMIT syntax in a query otherwise written with Oracle-style TO_CHAR.
  - Runs on the same Task update events as Current Phase complete, so both can write the same Project attribute.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Current phase change markup.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
