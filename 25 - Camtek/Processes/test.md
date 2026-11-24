---
title: "test"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["test1"]
process_code: "test1"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/test.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# test

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Runs two recursive CTE queries over prdependency that walk successor chains and keep paths without repeats, returning rows where the path returns to its start (a dependency cycle).

## Trigger
No auto-start. Run by hand (or by another process).

In words: Runs on demand only; no entry in _Scheduled Jobs.xml.

## What it does
### gel (custom script)
Runs two recursive CTE queries over prdependency that walk successor chains and keep paths without repeats, returning rows where the path returns to its start (a dependency cycle). It logs the row count and the first row's fields. It writes nothing.
- **Targets:** prdependency recursive walk WHERE next_task = start_task (cycles); second query joins prtask on prid for prexternalid
- **Issues (agent-reported, verify in the XML):**
  - Logs rows[0] without checking row count, so it errors when no cycle exists
  - Unbounded recursion on large dependency graphs (no depth limit)
  - Logic is a read-only diagnostic; keep it in a test process only

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/test.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
