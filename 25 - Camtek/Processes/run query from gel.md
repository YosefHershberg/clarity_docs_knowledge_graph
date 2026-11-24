---
title: "run query from gel"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["runQuery"]
process_code: "runQuery"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: []
writes_sql: ["prj_temp_circ_dep_chk.rows"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/run query from gel.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# run query from gel

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Runs an unconditional SQL DELETE on the temporary table prj_temp_circ_dep_chk.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Runs on demand only; no entry in _Scheduled Jobs.xml.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `prj_temp_circ_dep_chk.rows`

## What it does
### gel (custom script)
Runs an unconditional SQL DELETE on the temporary table prj_temp_circ_dep_chk. It is a cleanup helper for the circular-dependency check temp table. No REST or XOG calls.
- **Targets:** all rows of prj_temp_circ_dep_chk (no WHERE)
- **Writes:** `prj_temp_circ_dep_chk (temp table).rows` = deleted [SQL, no event]
- **Hard-coded:** table name prj_temp_circ_dep_chk
- **Issues (agent-reported, verify in the XML):**
  - DELETE has no WHERE clause; intended as a temp-table reset but would wipe the table if anything else uses it
  - Process is named as a generic query runner but only does this one delete

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/run query from gel.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
