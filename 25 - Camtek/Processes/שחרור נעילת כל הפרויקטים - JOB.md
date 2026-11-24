---
title: "שחרור נעילת כל הפרויקטים - JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["UnlockProjectJOB"]
process_code: "UnlockProjectJOB"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["10 14 * * *"]
prd_stage: B
watches: []
writes_events: []
writes_sql: ["project.lock"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/שחרור נעילת כל הפרויקטים - JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# שחרור נעילת כל הפרויקטים - JOB

Camtek **Active** process · object **none** · scheduled job `10 14 * * *` (≈ 05:10 local, job Scheduled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Mints an XOG session, then selects every project lock (prlock rows for SRM_PROJECTS) with the lock owner and project details.

## Trigger
No auto-start. Started by its scheduled job.

In words: Daily at 14:10 via scheduled job.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.lock`

## What it does
### gel (custom script)
Mints an XOG session, then selects every project lock (prlock rows for SRM_PROJECTS) with the lock owner and project details. For each lock it POSTs a form request to the UI action security.clearLocks to release it.
- **Targets:** prlock JOIN srm_resources JOIN inv_investments JOIN odf_ca_inv WHERE prtablename='SRM_PROJECTS'
- **Writes:** `Project lock (prlock).lock row` = cleared [UI form POST (niku/nu security.clearLocks), no event]
- **Calls:** POST /niku/nu?action=security.clearLocks per locked project
- **Hard-coded:** selitem=1
- **Issues (agent-reported, verify in the XML):**
  - Clears every project lock, including locks held by users who are editing right now
  - Depends on UI action internals and a hardcoded UI session uuid
  - Lock name passed as one_proj.PRNAME while the query selects lowercase prname; verify the value is populated
  - Response is parsed but not checked

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/שחרור נעילת כל הפרויקטים - JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
