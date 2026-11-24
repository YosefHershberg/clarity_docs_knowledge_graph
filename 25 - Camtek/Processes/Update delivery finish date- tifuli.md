---
title: "Update delivery finish date- tifuli"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["update_delivery_finish_date_ti"]
process_code: "update_delivery_finish_date_ti"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["5 5 * * *"]
prd_stage: E
watches: []
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update delivery finish date- tifuli.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update delivery finish date- tifuli

Camtek **Active** process · object **none** · scheduled job `5 5 * * *` (≈ 20:05 local, job Scheduled) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

## Trigger
No auto-start. Started by its scheduled job.

## What it does
*Not analysed — read the GEL file below.*

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update delivery finish date- tifuli.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
