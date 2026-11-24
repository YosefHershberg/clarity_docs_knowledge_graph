---
title: "Availability percentage calculation by project manager JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["AvailabilityPercentageCalcJOB"]
process_code: "AvailabilityPercentageCalcJOB"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: []
writes_sql: ["project.project_balance"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Availability percentage calculation by project manager JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Availability percentage calculation by project manager JOB

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Logs in with the admin session.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object; runs on demand (or from a scheduled job, not verified here).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.project_balance`

## What it does
### gel (custom script)
Logs in with the admin session. Runs one SQL join of active, non-template projects to the Project Manager Calculation table (odf_ca_projcalc) on scale, phase, priority and on_tool, computing RESULT = sca_pha * prio_too. For every row it PUTs the RESULT to the project's p_Project_Balance via the collection endpoint /ppm/rest/v1/projects with _internalId. No status or percent-complete check is applied.
- **Targets:** INV_INVESTMENTS I join odf_ca_project P on I.ID=P.ID join odf_ca_projcalc PC on P.project_scale=PC.project_scale and P.current_pha=PC.current_pha and P.project_priority=PC.project_priority and P.on_tool=PC.on_tool where IS_ACTIVE=1 and ODF_OBJECT_CODE='project' and odf_template != 1
- **Writes:** `Project.p_Project_Balance` = sca_pha * prio_too (unquoted number) [REST, no event]
- **Calls:** REST PUT /ppm/rest/v1/projects (collection, body d[] with _internalId)
- **Hard-coded:** login user 'admin'
- **Issues (agent-reported, verify in the XML):**
  - Writes RESULT for every matching project, including Completed, REJECTED and ON_HOLD projects and projects at 0 percent; the trigger version of this calculation zeroes those cases, so the job and the trigger disagree.
  - The join has no DISTINCT or uniqueness guard on odf_ca_projcalc; duplicate calc rows would yield multiple PUTs for the same project.
  - Copy-paste comment ('insert id created of tfs in clarity in project') does not describe the action.
  - Responses are not checked; no logout.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Availability percentage calculation by project manager JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
