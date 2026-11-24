---
title: "put icon critical task - tifuli"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["put_icon_critical_task"]
process_code: "put_icon_critical_task"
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
gel_file: "25 - Camtek/GEL Scripts/put icon critical task - tifuli.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# put icon critical task - tifuli

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Mints an admin XOG session, then selects tasks flagged PRISCRITICAL=1 in project investments whose name does not already start with the bullet character.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Runs on demand only; no entry in _Scheduled Jobs.xml.

## What it does
### gel (custom script)
Mints an admin XOG session, then selects tasks flagged PRISCRITICAL=1 in project investments whose name does not already start with the bullet character. For each task it PUTs the name prefixed with a bullet to the task through REST and logs the JSON response. Logs out the XOG session at the end.
- **Targets:** prtask WHERE PRISCRITICAL=1 AND prname NOT LIKE '●%' AND investment odf_object_code='project'
- **Writes:** `Task.name` = '●' + existing task name [REST]
- **Calls:** PUT /ppm/rest/v1/projects/{projectId}/tasks/{taskId} per critical task
- **Hard-coded:** bullet prefix '●'
- **Issues (agent-reported, verify in the XML):**
  - HTTP response code is read but failures are not acted on; errors are only logged as JSON
  - Task name is not JSON-escaped in the request body (quotes or backslashes in names break the payload)
  - Session id is logged at INFO level
  - Not scheduled, so the icon only appears when run manually

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/put icon critical task - tifuli.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
