---
title: "Unlock Projects after Autoschedule"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["unlock_prj"]
process_code: "unlock_prj"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["30 9,13,6 * * *", "15 11 * * *"]
prd_stage: B
watches: []
writes_events: []
writes_sql: ["project.lock"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Unlock Projects after Autoschedule.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Unlock Projects after Autoschedule

Camtek **Active** process · object **none** · scheduled job `30 9,13,6 * * *` (≈ 00:30, 04:30, 21:30 local, job Scheduled); `15 11 * * *` (≈ 02:15 local, job Scheduled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Waits 240 seconds, then reads prlock rows for SRM_PROJECTS with prname 'prImportExport' whose owner resource id is 1 or 5073401 (joined to inv_investments and odf_ca_inv).

## Trigger
No auto-start. Started by its scheduled job.

In words: No start condition. Runs from two scheduled jobs with process code unlock_prj: cron 30 9,13,6 * * * and cron 15 11 * * * (both status Scheduled).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.lock`

## What it does
### gel (custom script)
Waits 240 seconds, then reads prlock rows for SRM_PROJECTS with prname 'prImportExport' whose owner resource id is 1 or 5073401 (joined to inv_investments and odf_ca_inv). If any exist it emails the list to three Proceed addresses. For each row it POSTs to the Clarity UI endpoint niku/nu with action=security.clearLocks, using a fixed session uuid and the project id as selitem_recordid.
- **Targets:** prlock.prtablename = 'SRM_PROJECTS' AND prname = 'prImportExport' AND srm_resources.id IN (1, 5073401)
- **Writes:** `Project.lock (prlock row)` = cleared via clearLocks UI action [REST, no event]
- **Calls:** POST {XOGURL}/niku/nu?action=security.clearLocks; gel:email 'List of locks projects' to hillelc, YaaraD and AmitS at proceed.co.il
- **Hard-coded:** resource ids 1 and 5073401; prname 'prImportExport'; email recipients hillelc@proceed.co.il;YaaraD@proceed.co.il;AmitS@proceed.co.il; sender camtek@proceed.co.il; sleep 240000 ms
- **Issues (agent-reported, verify in the XML):**
  - Security: the clearLocks request carries a fixed session uuid and a token-style parameter with a literal value; this is a hardcoded credential-like pattern and should be removed or moved to configuration.
  - The loop references ${PRTABLENAME} and ${PRNAME} and one_proj.NAME/PRNAME, which the query does not define (it returns prtablename, prname and lowercase columns); the values are empty or the script errors.
  - The row-count check for the empty-list branch sits inside the email body, so it never runs.
  - Depends on an undocumented UI action (security.clearLocks) and on the CSS and HTML of a Hebrew email (charset windows-1255).
  - Fixed 240 s wait is a timing assumption about autoschedule completion.
  - Session id is logged at INFO level (debug_flag defaults to 1).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Unlock Projects after Autoschedule.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
