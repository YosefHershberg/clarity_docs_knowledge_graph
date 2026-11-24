---
title: "Update original delivery finish date - job"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["UpdateOriginalDeliveryFinisjob"]
process_code: "UpdateOriginalDeliveryFinisjob"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["0 2 * * 0,1,2,3,4"]
prd_stage: E
watches: []
writes_events: ["project.original_da"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update original delivery finish date - job.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update original delivery finish date - job

Camtek **Active** process · object **none** · scheduled job `0 2 * * 0,1,2,3,4` (≈ 17:00 local, job Scheduled) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Logs in and runs two selections.

## Trigger
No auto-start. Started by its scheduled job.

In words: Runs at 02:00 Sunday to Thursday via _Scheduled Jobs.xml job 5179617 (status Scheduled, process_code UpdateOriginalDeliveryFinisjob).

## What it does
### gel (custom script)
Logs in and runs two selections. The first takes active projects that have a task with proj_term1 = 4039 whose origin_fin date (YYYY-MM-DD) differs from the project's original_da, and PUTs p_Original_Da with the task's origin_fin. The second takes projects with original_da not null and no marker task, and PUTs p_Original_Da as an empty string. The XOG session is logged out at the end.
- **Targets:** projects with prtask/odf_ca_task proj_term1 = 4039 and NULLIF date mismatch on original_da; projects with original_da not null and NOT EXISTS marker task
- **Writes:** `Project.original_da (p_Original_Da)` = origin_fin of the marker task (selection 1) or empty string (selection 2) [REST]
- **Calls:** REST PUT ppm/rest/v1/projects (bulk d array), one per row; XOG Logout via soap:invoke
- **Hard-coded:** task marker proj_term1 = 4039; run schedule Sun-Thu 02:00
- **Issues (agent-reported, verify in the XML):**
  - Selection 1 has no DISTINCT, so a project with several marker tasks gets several PUTs and the last one wins.
  - Selection 2 clears the date with an empty string rather than JSON null.
  - Both SQL selections run outside the core:catch, so a query error aborts the action.
  - Overlaps with the auto-start update original delivery finish date process, which writes the same attribute.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update original delivery finish date - job.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
