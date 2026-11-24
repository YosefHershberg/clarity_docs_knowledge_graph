---
title: "Availability percentage calculation by project manager p Balance"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["AvailabilityPercentageCalculP"]
process_code: "AvailabilityPercentageCalculP"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["project.camtek_proj_stat", "project.current_phase", "project.is_template", "project.on_tool", "project.project_priority", "project.project_scale"]
writes_events: ["project.project_balance"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Availability percentage calculation by project manager p Balance.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Availability percentage calculation by project manager p Balance

Camtek **Active** process · object **Project** · auto-start on **update** of Project

> Logs in, then runs the same calc join restricted to the triggering project (I.ID = gel_objectInstanceId), also returning camtek_proj_stat and inv_percent_complete.

## Trigger
Start condition (verbatim from dev):
```
( ( ( Project Template != 1 ) and ( ( ( ( Project Project Scale != Project Project Scale [Previous Value] ) or ( Project Project Priority != Project Project Priority [Previous Value] ) ) or ( Project Current Phase != Project Current Phase [Previous Value] ) ) or ( Project On Tool != Project On Tool [Previous Value] ) ) ) or ( ( Project Camtek Status != Project Camtek Status [Previous Value] ) and ( Project Template != 1 ) ) )
```

In words: Fires when a non-template project's scale, priority, phase, on-tool or Camtek Status changes.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `project.camtek_proj_stat` ← [[case4 current phase G0]], [[case4 part2 Ready for Delivery is yes]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.project_balance` → [[PM Balance object resource]]

## What it does
### GEL (custom script)
Logs in, then runs the same calc join restricted to the triggering project (I.ID = gel_objectInstanceId), also returning camtek_proj_stat and inv_percent_complete. If a row exists and the status is Completed, REJECTED or ON_HOLD, or the percent is 0, it writes p_Project_Balance = "0". If a row exists otherwise, it writes RESULT. If no row exists, it writes null. Each write is a REST PUT on the projects collection with _internalId = the trigger project.
- **Targets:** INV_INVESTMENTS I join odf_ca_project P on I.ID=P.ID join odf_ca_projcalc PC on the four scale/phase/priority/tool keys where IS_ACTIVE=1 and ODF_OBJECT_CODE='project' and odf_template != 1 and I.ID = trigger project
- **Writes:** `Project.p_Project_Balance` = "0" (string) when Completed/REJECTED/ON_HOLD or percent 0; RESULT when active; n [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects (collection, body d[] with _internalId)
- **Hard-coded:** login user 'admin'; camtek_proj_stat ids 'Completed', 'REJECTED', 'ON_HOLD'; value "0" sent as a string
- **Issues (agent-reported, verify in the XML):**
  - The zero value is sent as the string "0" while RESULT is sent as a number; typing is inconsistent across the three branches.
  - p_Project_Balance is not in this trigger's condition, so the write should not re-fire it; this is consistent with a one-way write.
  - Copy-paste comments ('insert id created of tfs') do not describe the action.
  - No check of the REST response beyond logging; no logout.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Availability percentage calculation by project manager p Balance.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
