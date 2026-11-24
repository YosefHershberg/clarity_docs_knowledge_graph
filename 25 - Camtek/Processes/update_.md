---
title: "update_"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: []
process_code: "update_"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: []
writes_sql: ["project.bool_test"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/update_.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# update_

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Runs an unconditional SQL UPDATE setting odf_ca_project.bool_test to 0.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Runs on demand only; no entry in _Scheduled Jobs.xml.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.bool_test`

## What it does
### update (custom script)
Runs an unconditional SQL UPDATE setting odf_ca_project.bool_test to 0. No REST or XOG calls and no WHERE clause.
- **Targets:** all rows of odf_ca_project (no WHERE)
- **Writes:** `Project (odf_ca_project).bool_test` = 0 [SQL, no event]
- **Hard-coded:** attribute bool_test
- **Issues (agent-reported, verify in the XML):**
  - No WHERE clause: sets bool_test=0 on every project. Looks like a test artifact; remove or restrict it
  - Direct SQL bypasses audit and triggers

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/update_.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
