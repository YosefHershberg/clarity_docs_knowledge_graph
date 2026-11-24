---
title: "Retry Process error"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Retry_Process_error"]
process_code: "Retry_Process_error"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: []
writes_sql: ["bpm.retry"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Retry Process error.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Retry Process error

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Mints an admin XOG session, then selects every BPM run process in status BPM_PIS_ERROR.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Runs on demand only; no entry in _Scheduled Jobs.xml.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `bpm.retry`

## What it does
### gel (custom script)
Mints an admin XOG session, then selects every BPM run process in status BPM_PIS_ERROR. For each one it POSTs a form-encoded request to the UI action bpm.updateForRetry using the session cookie. Logs the process id, the response and the response code.
- **Targets:** bpm_run_processes WHERE status_code='BPM_PIS_ERROR' (all rows)
- **Writes:** `BPM process instance.retry (via UI action)` = retry requested [UI form POST (niku/nu bpm.updateForRetry), no event]
- **Calls:** POST /niku/nu?action=bpm.updateForRetry&process_instance_id={id} per failed instance
- **Issues (agent-reported, verify in the XML):**
  - Retries every BPM_PIS_ERROR instance with no filter on process or age, so it can re-run unrelated failures
  - Uses a hardcoded UI session uuid; the request depends on UI internals
  - Response is parsed as JSON but the form action likely returns HTML; the parse result is unused
  - No error handling if a POST fails

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Retry Process error.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
