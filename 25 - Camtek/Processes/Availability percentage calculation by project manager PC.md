---
title: "Availability percentage calculation by project manager PC"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["AvailabilityPercentageCalculPC"]
process_code: "AvailabilityPercentageCalculPC"
mode: Active
primary_object: "Project Manager Calculation"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["project_manager_calculation.current_phase", "project_manager_calculation.on_tool", "project_manager_calculation.priority_tool", "project_manager_calculation.project_priority", "project_manager_calculation.project_scale", "project_manager_calculation.scale_phase"]
writes_events: ["project.project_balance"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Availability percentage calculation by project manager PC.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Availability percentage calculation by project manager PC

Camtek **Active** process · object **Project Manager Calculation** · auto-start on **update** of Project Manager Calculation

> Logs in, then selects every active non-template project that matches the triggering calculation row (PC.ID = gel_objectInstanceId) on scale, phase, priority and on_tool.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( ( Project Manager Calculation On Tool != Project Manager Calculation On Tool [Previous Value] ) or ( Project Manager Calculation Project Scale != Project Manager Calculation Project Scale [Previous Value] ) ) or ( Project Manager Calculation Project Priority != Project Manager Calculation Project Priority [Previous Value] ) ) or ( Project Manager Calculation Current Phase != Project Manager Calculation Current Phase [Previous Value] ) ) or ( Project Manager Calculation Scale+Phase != Project Manager Calculation Scale+Phase [Previous Value] ) ) or ( Project Manager Calculation Priority+Tool != Project Manager Calculation Priority+Tool [Previous Value] ) )
```

In words: Fires when a Project Manager Calculation row's key attributes change.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.project_balance` → [[PM Balance object resource]]

## What it does
### GEL (custom script)
Logs in, then selects every active non-template project that matches the triggering calculation row (PC.ID = gel_objectInstanceId) on scale, phase, priority and on_tool. For each matching project it writes p_Project_Balance: "0" if the status is Completed, REJECTED or ON_HOLD or percent is 0, otherwise RESULT. Each write is a REST PUT on the projects collection with that project's _internalId.
- **Targets:** INV_INVESTMENTS I join odf_ca_project P on I.ID=P.ID join odf_ca_projcalc PC on the four keys where IS_ACTIVE=1 and ODF_OBJECT_CODE='project' and odf_template != 1 and PC.ID = trigger calc row
- **Writes:** `Project.p_Project_Balance` = "0" (string) or RESULT, per matching project [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects (collection, body d[] with _internalId)
- **Hard-coded:** login user 'admin'; camtek_proj_stat ids 'Completed', 'REJECTED', 'ON_HOLD'; value "0" sent as a string
- **Issues (agent-reported, verify in the XML):**
  - One calc row change updates every project that shares its keys, so the fan-out can be large and is not bounded.
  - No per-project error handling or response check; a failing PUT is only logged.
  - Zero is sent as a string while RESULT is numeric.
  - Copy-paste comments do not describe the action; no logout.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Availability percentage calculation by project manager PC.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
