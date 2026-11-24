---
title: "Update original etc by ETC"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["update_original_etc"]
process_code: "update_original_etc"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["14 6 * * *"]
prd_stage: none
watches: []
writes_events: []
writes_sql: ["task.original_etc"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update original etc by ETC.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update original etc by ETC

Camtek **Active** process · object **none** · scheduled job `14 6 * * *` (≈ 21:14 local, job Scheduled)

> First, for tasks in investments with type_in 3 or 6 that have feat_int set, it sets original_etc to the current ETC sum when the stored value is null or lower, so the value only ratchets up.

## Trigger
No auto-start. Started by its scheduled job.

In words: Daily at 06:14 via scheduled job.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `task.original_etc`

## What it does
### gel (custom script)
First, for tasks in investments with type_in 3 or 6 that have feat_int set, it sets original_etc to the current ETC sum when the stored value is null or lower, so the value only ratchets up. Second, for parent tasks (pristask=1 with a parenttask link in the same investment types) it sets original_etc to the sum of its children's original_etc. It makes no REST or XOG calls.
- **Targets:** odf_ca_task JOIN prtask JOIN odf_ca_inv (type_in IN ('3','6')) LEFT JOIN ODF_TASK_V2; parent roll-up via ODF_TASK_V2.parenttask
- **Writes:** `Task (odf_ca_task).original_etc` = current ETC sum when null or lower [SQL, no event] · `Task (odf_ca_task).original_etc (parent)` = sum of child original_etc (0 when none) [SQL, no event]
- **Hard-coded:** type_in codes 3 and 6
- **Issues (agent-reported, verify in the XML):**
  - original_etc only ratchets up, so a lower ETC is never reflected
  - Parent roll-up overwrites parents even when the first update did not touch them
  - Direct SQL bypasses audit and triggers
  - No error handling beyond the logicserror log

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update original etc by ETC.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
