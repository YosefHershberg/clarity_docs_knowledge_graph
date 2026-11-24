---
title: "test - buggy tasks"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["buggy_tasls"]
process_code: "buggy_tasls"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["task.prmuststart"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/test - buggy tasks.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# test - buggy tasks

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> A parameterised REST test for excluded tasks.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Runs on demand only; no entry in _Scheduled Jobs.xml.

## What it does
### gel (custom script)
A parameterised REST test for excluded tasks. It reads the listed task ids, logs their state, and for each one PUTs mustStartOnDate to today at mso_time (business timezone) when test_action=SET, or clears it otherwise. dry_run=1 only simulates. It logs before and after the MSO value.
- **Targets:** prtask JOIN inv_investments LEFT JOIN odf_task_v2 WHERE prid IN (test_tasks)
- **Writes:** `Task.mustStartOnDate (MSO)` = today at 08:00 (SET) or empty (other action) [REST]
- **Calls:** PUT /ppm/rest/v1/projects/{projectId}/tasks/{taskId} per task
- **Hard-coded:** default test task ids 5388948, 5377304, 5388950, 5388050; API client id 'p123'; business timezone Asia/Jerusalem; default mso_time 08:00:00
- **Issues (agent-reported, verify in the XML):**
  - Default parameters (test_action=SET, dry_run=0) write to real tasks when run without overrides
  - A bearer token is hardcoded in the script; it should be rotated and removed
  - The REST call uses a static token, not session minting, so it does not follow the project guidance
  - Test process left Active in a shared environment

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/test - buggy tasks.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
