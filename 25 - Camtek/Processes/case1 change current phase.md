---
title: "case1 change current phase"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["case1_change_current_phase"]
process_code: "case1_change_current_phase"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["project.current_phase", "project.project_type"]
writes_events: ["project.unknown"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/case1 change current phase.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# case1 change current phase

Camtek **Active** process · object **Project** · auto-start on **update** of Project

> A systemActionProperties action on project.thisProject (action id camtek_status_is_termination).

## Trigger
Start condition (verbatim from dev):
```
( ( ( Project Current Phase = 'Closure Process' ) and ( Project Current Phase != Project Current Phase [Previous Value] ) ) and ( ( ( ( ( ( ( Project Project Type = 'Cost Reduction' ) or ( Project Project Type = 'EOL\Components Shortage' ) ) or ( Project Project Type = 'Field Support' ) ) or ( Project Project Type = 'Integrated Option' ) ) or ( Project Project Type = 'Jigs & Testers' ) ) or ( Project Project Type = 'Option' ) ) or ( Project Project Type = 'Production Support' ) ) )
```

In words: Fires when a project's current phase changes to Closure Process and its type is one of Cost Reduction, EOL Components Shortage, Field Support, Integrated Option, Jigs and Testers, Option or Production Support.

## What it does
### camtek status is termination (system action)
A systemActionProperties action on project.thisProject (action id camtek_status_is_termination). The export is truncated inside the action's property list, so the attribute value it sets cannot be read from this file; the action name indicates it sets the project to a termination status.
- **Targets:** thisProject (the triggering project)
- **Writes:** `Project.unknown (action name suggests Camtek Status = Termination)` = unverified [SystemAction]
- **Hard-coded:** project types list in the condition; phase 'Closure Process'
- **Issues (agent-reported, verify in the XML):**
  - The export truncates the system action's property list, so the written attribute and value are not confirmed.
  - If the action sets Camtek Status, it re-fires the Availability p Balance trigger, which recalculates the project balance.
  - The condition uses 'EOL\\Components Shortage' with a literal backslash; verify it matches the stored lookup label exactly.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/case1 change current phase.gel.xml` — 0 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
