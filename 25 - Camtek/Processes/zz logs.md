---
title: "zz logs"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["zz_logs"]
process_code: "zz_logs"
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
gel_file: "25 - Camtek/GEL Scripts/zz logs.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# zz logs

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Logs 'T1', then invokes com.niku.bpm.engine.BPMException.throwException, which is meant to raise an exception.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Runs on demand only; no entry in _Scheduled Jobs.xml.

## What it does
### gel (custom script)
Logs 'T1', then invokes com.niku.bpm.engine.BPMException.throwException, which is meant to raise an exception. It logs 'T2' only if nothing was thrown. It is a test harness that deliberately creates a process error.
- **Calls:** BPMException.throwException (intentional)
- **Issues (agent-reported, verify in the XML):**
  - Intentionally throws a BPM error, so it leaves an error row that Retry Process error picks up (see chain below)
  - Active in a shared environment; keep it out of production

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/zz logs.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
