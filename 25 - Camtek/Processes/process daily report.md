---
title: "process daily report"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["process_daily_report"]
process_code: "process_daily_report"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["weekly", "weekly"]
prd_stage: none
watches: []
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/process daily report.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# process daily report

Camtek **Active** process · object **none** · scheduled job Weekly: ; On: Sunday Monday Tuesday Wednesday Thursday ; Months: All; Hours: 23; Minutes: 00; Recur Until: 31/07/25 (job Completed); Weekly: ; On: Sunday Monday Tuesday Wednesday Thursday ; Months: All; Hours: 06; Minutes: 00; Recur Until: None (job Scheduled)

> Queries BPM run processes: those in BPM_PIS_ERROR started in the last 24 hours, and those in BPM_PIS_RUNNING started between 1 and 24 hours ago, grouped by process id, code, English name and status, with a count.

## Trigger
No auto-start. Started by its scheduled job.

In words: No start condition; runs on a weekly schedule (Sunday to Thursday at 06:00 per the active job in _Scheduled Jobs.xml), not on an object event.

## What it does
### gel (custom script)
Queries BPM run processes: those in BPM_PIS_ERROR started in the last 24 hours, and those in BPM_PIS_RUNNING started between 1 and 24 hours ago, grouped by process id, code, English name and status, with a count. Sends one RTL HTML email from camtek@proceed.co.il to five recipients listing each process with status, counter, and a link to the Clarity process-instance page filtered by process code and status. An empty result still sends the email with an empty-row message.
- **Targets:** bpm_def_processes JOIN bpm_def_process_versions JOIN cmn_captions_nls (table BPM_DEF_PROCESSES, en) JOIN bpm_def_stages JOIN bpm_run_processes WHERE (error, start >= now - 24h) OR (running, 1h <= age <= 24h), GROUP BY process.
- **Calls:** gel:email to five recipients
- **Hard-coded:** recipients mayad@proceed.co.il; YaaraD@proceed.co.il; MayC@proceed.co.il; AmitS@proceed.co.il; hillelc@proceed.co.il; sender camtek@proceed.co.il; 24-hour window and 1-hour running threshold; language_code 'en'
- **Issues (agent-reported, verify in the XML):**
  - COUNT(bdp.id) counts joined rows (one per stage of the version per run), so the 'Initiated Counter' is inflated compared with the number of runs
  - Footer uses ${g_code}, which the script never sets, so it renders empty
  - The debug parameter is declared but does not gate the send
  - Email is sent even when the result is empty

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/process daily report.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
