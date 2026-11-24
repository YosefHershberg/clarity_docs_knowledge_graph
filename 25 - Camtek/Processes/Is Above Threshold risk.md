---
title: "Is Above Threshold risk"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["IsAboveThresholdrisk"]
process_code: "IsAboveThresholdrisk"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["21 4 * * *"]
prd_stage: none
watches: []
writes_events: []
writes_sql: ["project.is_above_threshold"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Is Above Threshold risk.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Is Above Threshold risk

Camtek **Active** process · object **none** · scheduled job `21 4 * * *` (≈ 19:21 local, job Scheduled)

> Logs in to XOG (UserSessionControllerFactory, user admin) but makes no XOG call and does not log out.

## Trigger
No auto-start. Started by its scheduled job.

In words: No start condition; runs as a scheduled job daily at 04:21 (job 'is above Thresholed', process code IsAboveThresholdrisk).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.is_above_threshold`

## What it does
### gel (custom script)
Logs in to XOG (UserSessionControllerFactory, user admin) but makes no XOG call and does not log out. Runs one SQL UPDATE on odf_ca_project setting is_above_threshold to 1 when any RISK row in odf_risk_v2 linked to the SRM project (pk_id = srm_projects.id, table_name SRM_PROJECTS) has is_above_threshold = 1, otherwise 0. Only rows whose value differs are updated.
- **Targets:** odf_ca_project rows whose id = srm_projects.id, where is_above_threshold IS DISTINCT FROM the computed value; project_type IN ('1','2','4','8','11','14','18','19') and odf_ca_inv.type_in = '1' are applied only through JOINs with no key to the project row.
- **Writes:** `Project.is_above_threshold` = 1 if any linked RISK has is_above_threshold = 1, else 0 [SQL, no event]
- **Calls:** XOG session created for admin (not used, not logged out); gel:log of updated row count
- **Hard-coded:** project types 1,2,4,8,11,14,18,19; type_in '1'; type_code 'RISK'; table_name 'SRM_PROJECTS'
- **Issues (agent-reported, verify in the XML):**
  - The odf_ca_project and odf_ca_inv JOINs have no key to the project being updated, so they act as existence filters only; project_type and type_in do not restrict the project that is updated, and the join can multiply rows
  - Direct SQL UPDATE: no process triggers fire and the change is not audited
  - XOG session is created but never used or logged out
  - Recomputes all matching projects on every run

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Is Above Threshold risk.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
