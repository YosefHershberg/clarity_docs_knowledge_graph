---
title: "case2 and 3 completed 100"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["case2_and_3_completed"]
process_code: "case2_and_3_completed"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["project.inv_percent_complete", "project.project_type"]
writes_events: ["project.unknown"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/case2 and 3 completed 100.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# case2 and 3 completed 100

Camtek **Active** process · object **Project** · auto-start on **update** of Project

> A systemActionProperties action on project.thisProject and actionitem.ActionItem-AI.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( Project Project Type = 'Feasibility' ) or ( Project Project Type = 'Internal R&D' ) ) and ( Project % Complete = 1 ) ) and ( Project % Complete != Project % Complete [Previous Value] ) )
```

In words: Fires when a Feasibility or Internal R&D project's % Complete changes to 1.

Flow: Two steps: START runs a system action then a manual action item; the system action leads to FINISH with no conditional routing defined in the export.

## What it does
### Camtek Status - Termination (system action)
A systemActionProperties action on project.thisProject and actionitem.ActionItem-AI. The export truncates the property list before the set values, so the written attribute and value cannot be confirmed; the action name indicates a Camtek Status set to termination.
- **Targets:** thisProject (the triggering project)
- **Writes:** `Project.unknown (action name suggests Camtek Status = Termination)` = unverified [SystemAction]
- **Hard-coded:** project types 'Feasibility' and 'Internal R&D'
- **Issues (agent-reported, verify in the XML):**
  - Written attribute and value are not visible in the export (truncated).
  - If it sets Camtek Status, it re-fires the Availability p Balance trigger.

### manger AI (manual)
A stepManualAction creating an action item (AI) with assignee role Manager. The export shows no subject or description text for the action item, so the message content is not captured.
- **Targets:** none (manual action item)
- **Calls:** Action item to Manager role
- **Issues (agent-reported, verify in the XML):**
  - Action item subject and description are empty in the export; the reviewer may receive an untitled item.
  - Process name says 'case2 and 3' but no logic for case 3 is visible in this process.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/case2 and 3 completed 100.gel.xml` — 0 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
