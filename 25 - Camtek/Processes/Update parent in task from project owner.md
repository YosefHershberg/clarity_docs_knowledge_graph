---
title: "Update parent in task from project owner"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Update_parent"]
process_code: "Update_parent"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: []
writes_sql: ["task.parentest_"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update parent in task from project owner.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update parent in task from project owner

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> A single SQL UPDATE sets odf_ca_task.parentest_ for tasks in type_in 3/6 investments.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Runs on demand only; no entry in _Scheduled Jobs.xml.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `task.parentest_`

## What it does
### gel (custom script)
A single SQL UPDATE sets odf_ca_task.parentest_ for tasks in type_in 3/6 investments. The value is the parent_id of the investment that the task's feat_int links to (inv_investments.parent_id of the feature investment).
- **Targets:** odf_ca_task linked by feat_int to odf_ca_inv/inv_investments, tasks whose investment has type_in IN ('3','6')
- **Writes:** `Task (odf_ca_task).parentest_` = parent_id of linked feature investment [SQL, no event]
- **Hard-coded:** type_in codes 3 and 6
- **Issues (agent-reported, verify in the XML):**
  - The name says 'project owner', but the code copies inv_investments.parent_id of the feature, so the name does not match the logic
  - No row-count check; direct SQL bypasses audit and triggers
  - Not scheduled; must be run manually

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update parent in task from project owner.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
