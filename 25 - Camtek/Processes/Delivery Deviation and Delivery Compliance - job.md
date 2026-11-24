---
title: "Delivery Deviation and Delivery Compliance - job"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["update_for_report"]
process_code: "update_for_report"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["25 16 * * *"]
prd_stage: none
watches: []
writes_events: []
writes_sql: ["project.delivery_compliance", "project.delivery_deviation"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Delivery Deviation and Delivery Compliance - job.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Delivery Deviation and Delivery Compliance - job

Camtek **Active** process · object **none** · scheduled job `25 16 * * *` (≈ 07:25 local, job Scheduled)

> Runs four SQL UPDATE statements on odf_ca_project for investments with type_in '2' that are active.

## Trigger
No auto-start. Started by its scheduled job.

In words: Scheduled Execute a Process job (job 5351788, process code update_for_report) at cron 25 16 * * * (daily 16:25).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.delivery_compliance`, `project.delivery_deviation`

## What it does
### gel (custom script)
Runs four SQL UPDATE statements on odf_ca_project for investments with type_in '2' that are active. It sets delivery_compliance = 1 when both dates are set and delivery_finish_date minus commitment_date is under 5 days, and then sets delivery_compliance = 0 for rows flagged 1 whose dates are missing or 5 days or more. It sets delivery_deviation = 1 when the difference is over 4 days, and resets it to 0 for flagged rows whose dates are missing or 4 days or fewer. Row counts are logged.
- **Targets:** odf_ca_project joined to inv_investments where type_in = '2' and is_active = 1, filtered by the date difference (EXTRACT DAY of delivery_finish_date - commitment_date) and by current flag values
- **Writes:** `Project.delivery_compliance` = 1 if difference < 5 days, else 0 [SQL, no event] · `Project.delivery_deviation` = 1 if difference > 4 days, else 0 [SQL, no event]
- **Hard-coded:** type_in '2'; thresholds 5 days (compliance) and 4 days (deviation)
- **Issues (agent-reported, verify in the XML):**
  - Header comment is copy-pasted from an autoschedule script and does not describe this logic.
  - Direct SQL updates bypass audit and process triggers, so [Previous Value] conditions do not see these changes.
  - Rows with null dates are only reset when already flagged 1; they are not set to a defined value otherwise.
  - The error log lines print the update result variables, not the error.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Delivery Deviation and Delivery Compliance - job.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
