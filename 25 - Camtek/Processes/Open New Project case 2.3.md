---
title: "Open New Project case 2.3"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["new_prj_2_3"]
process_code: "new_prj_2_3"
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
gel_file: "25 - Camtek/GEL Scripts/Open New Project case 2.3.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Open New Project case 2.3

Camtek **Active** process · object **Project** · auto-start on **createupdate** of Project

> Creates a manual action item for the manager to update the project once it reaches phase G3.

## Trigger
Start condition (verbatim from dev):
```
for Create ( ( ( ( Project Project Type = 'EOL\Components Shortage' ) or ( Project Project Type = 'Production Support' ) ) or ( Project Project Type = 'Field Support' ) ) and ( Project Current Phase = 'G3' ) ) Start Condition for Update ( ( ( ( ( Project Project Type = 'EOL\Components Shortage' ) or ( Project Project Type = 'Production Support' ) ) or ( Project Project Type = 'Field Support' ) ) and ( Project Current Phase = 'G3' ) ) and ( Project Current Phase != Project Current Phase [Previous Value] ) )
```

In words: Starts when a Project of type EOL Components Shortage, Production Support or Field Support is created in phase G3, or its phase changes to G3.

## What it does
### Manager Update (manual)
Creates a manual action item for the manager to update the project once it reaches phase G3. The export shows only generic action-item fields.
- **Targets:** n/a (manual action, no query)
- **Issues (agent-reported, verify in the XML):**
  - Assignees and message are not visible in the export

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Open New Project case 2.3.gel.xml` — 0 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
