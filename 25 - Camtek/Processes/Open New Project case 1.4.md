---
title: "Open New Project case 1.4"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["new_prj_1_4"]
process_code: "new_prj_1_4"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: createupdate
schedule: []
prd_stage: none
watches: ["project.current_phase", "project.project_type"]
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Open New Project case 1.4.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Open New Project case 1.4

Camtek **Active** process · object **Project** · auto-start on **createupdate** of Project

> Creates a manual action item for the manager to update the project after the phase is set to G1.

## Trigger
Start condition (verbatim from dev):
```
for Create ( ( ( ( Project Project Type = 'Integrated Option' ) or ( Project Project Type = 'Option' ) ) or ( Project Project Type = 'Cost Reduction' ) ) and ( Project Current Phase = 'G1' ) ) Start Condition for Update ( ( ( ( ( Project Project Type = 'Integrated Option' ) or ( Project Project Type = 'Option' ) ) or ( Project Project Type = 'Cost Reduction' ) ) and ( Project Current Phase = 'G1' ) ) and ( Project Current Phase != Project Current Phase [Previous Value] ) )
```

In words: Starts when a Project of type Integrated Option, Option or Cost Reduction is created in phase G1, or its phase changes to G1.

## What it does
### Manager Update (manual)
Creates a manual action item for the manager to update the project after the phase is set to G1. The export shows only generic action-item fields.
- **Targets:** n/a (manual action, no query)
- **Issues (agent-reported, verify in the XML):**
  - Assignees and message are not visible in the export

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Open New Project case 1.4.gel.xml` — 0 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
