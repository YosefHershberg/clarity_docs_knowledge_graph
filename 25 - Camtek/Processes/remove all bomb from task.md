---
title: "remove all bomb from task"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["remove_all_bomb_from_task"]
process_code: "remove_all_bomb_from_task"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["task.name"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/remove all bomb from task.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# remove all bomb from task

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Mints an admin XOG session, selects critical tasks (PRISCRITICAL=1) whose name contains the bomb marker, computes the name with that marker removed, and PUTs the cleaned name to each task through REST.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Runs on demand only; no entry in _Scheduled Jobs.xml.

## What it does
### gel (custom script)
Mints an admin XOG session, selects critical tasks (PRISCRITICAL=1) whose name contains the bomb marker, computes the name with that marker removed, and PUTs the cleaned name to each task through REST. Logs the response and logs out.
- **Targets:** prtask WHERE PRISCRITICAL=1 AND prname LIKE '%&#x1F4A5;%'
- **Writes:** `Task.name` = existing name with the bomb marker removed [REST]
- **Calls:** PUT /ppm/rest/v1/projects/{projectId}/tasks/{taskId} per matching task
- **Hard-coded:** bomb marker text '&#x1F4A5;' (HTML entity string, not the emoji character)
- **Issues (agent-reported, verify in the XML):**
  - The SQL matches the literal text '&#x1F4A5;'. If names contain the emoji character itself the query matches nothing; verify which form the names use
  - Log line 'NO TASK NAME' references rowQ outside the loop, so it logs an empty value
  - Name is not JSON-escaped in the body
  - Failed PUTs are only logged

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/remove all bomb from task.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
