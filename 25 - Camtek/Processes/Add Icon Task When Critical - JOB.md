---
title: "Add Icon Task When Critical - JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Icon_Task_Critical_JOB"]
process_code: "Icon_Task_Critical_JOB"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["9 17 * * *"]
prd_stage: none
watches: []
writes_events: ["task.name"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Add Icon Task When Critical - JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Add Icon Task When Critical - JOB

Camtek **Active** process · object **none** · scheduled job `9 17 * * *` (≈ 08:09 local, job Scheduled)

> Logs into XOG as admin to obtain a session.

## Trigger
No auto-start. Started by its scheduled job.

In words: No auto-start condition (no primary object). Runs from the scheduled job 'Add Icon Task When Critical - JOB' (job 5288722, status Scheduled, cron '9 17 * * *', daily 17:09).

## What it does
### GEL (custom script)
Logs into XOG as admin to obtain a session. Selects tasks (pristask=1) of active Project investments (odf_ca_inv.type_in = '1') whose name prefix does not match PRISCRITICAL: critical tasks without the bullet prefix, and non-critical tasks that still carry it. For each row it builds the new name (adds or strips the bullet prefix), JSON-escapes it, and PUTs name and _internalId to /ppm/rest/v1/projects/{project}/tasks/{task} with x-api-force-patch. It logs the parsed response, then calls XOG Logout.
- **Targets:** inv.odf_object_code='project' AND ci.type_in='1' AND inv.is_active=1 AND t.pristask=1 AND ((PRISCRITICAL=1 AND prname NOT LIKE bullet%) OR (PRISCRITICAL=0 AND prname LIKE bullet%))
- **Writes:** `Task.name (prname)` = bullet prefix added when PRISCRITICAL=1, removed when PRISCRITICAL=0 [REST]
- **Calls:** PUT /ppm/rest/v1/projects/{projectID}/tasks/{taskID}; XOG Logout (SOAP xog:Logout)
- **Hard-coded:** type_in = '1'; bullet character U+25CF used as the critical marker; XOG base URL read from ../config/properties.xml
- **Issues (agent-reported, verify in the XML):**
  - Logout runs only after the loop; if the DB connect fails the session is never logged out (the DB-failure branch does not log out).
  - Response of each PUT is parsed with JsonParser even on non-200; an error body that is not a JSON object throws and aborts the remaining rows (the whole loop sits in one core:catch).
  - Name change fires Task-level REST events for every critical task on every run; no changed-only guard beyond the SQL filter.
  - SQL uses Postgres-specific SUBSTRING(... FROM 2) and '||' concatenation, so the query is not portable to Oracle.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Add Icon Task When Critical - JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
