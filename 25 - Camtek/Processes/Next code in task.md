---
title: "Next code in task"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Next_code_in_task"]
process_code: "Next_code_in_task"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["task.prexternalid"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Next code in task.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Next code in task

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Selects every task with prexternalid IS NULL whose project is an active project investment.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No start condition and no primary object; runs on demand (no scheduled job references it).

## What it does
### gel (custom script)
Selects every task with prexternalid IS NULL whose project is an active project investment. For each task it computes the next TSK code (MAX numeric suffix of existing TSK% prexternalid values + 1, zero-padded to 8 digits) and PUTs /ppm/rest/v1/projects/{project}/tasks/{task} with code = that value. The next number is recomputed from the database for every task.
- **Targets:** prtask t JOIN inv_investments i ON i.id = t.prprojectid AND i.odf_object_code = 'project' WHERE prexternalid IS NULL ORDER BY prid.
- **Writes:** `Task.code (prexternalid)` = next TSK######## value [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects/{projectId}/tasks/{taskId} with body {code}; XOG login (no logout)
- **Hard-coded:** prefix 'TSK'; 8-digit padding; odf_object_code 'project'; header x-api-force-patch true
- **Issues (agent-reported, verify in the XML):**
  - CAST(SUBSTRING(prexternalid FROM 4) AS INT) runs over every TSK code, so one non-numeric TSK value stops the run
  - PUT response is only logged; a failed PUT leaves the number free, so the next task is given the same code
  - Applies to every project's tasks with no code, not only Camtek features
  - XOG login without logout

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Next code in task.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
