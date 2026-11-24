---
title: "Open New Project case 1.1"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["new_prj_1_1"]
process_code: "new_prj_1_1"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: create
schedule: []
prd_stage: none
watches: ["project.project_type"]
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Open New Project case 1.1.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Open New Project case 1.1

Camtek **Active** process · object **Project** · auto-start on **create** of Project (one instance per event)

> Creates a manual action item ('ai') that asks the assignees to act on the newly opened project.

## Trigger
Start condition (verbatim from dev):
```
( ( ( Project Project Type = 'Integrated Option' ) or ( Project Project Type = 'Option' ) ) or ( Project Project Type = 'Cost Reduction' ) )
```

In words: Starts when a Project of type Integrated Option, Option or Cost Reduction is created.

## What it does
### New open Project (manual)
Creates a manual action item ('ai') that asks the assignees to act on the newly opened project. The export shows the action-item fields (subject, description, priority, assignees, 'Make Action Item and attached objects available to other Steps') but not the assignee values.
- **Targets:** n/a (manual action, no query)
- **Hard-coded:** page text mentions 'Option, Int Options, and Cost Reduction notification - Camtek'
- **Issues (agent-reported, verify in the XML):**
  - Assignees are not visible in the export, so the recipients cannot be confirmed
  - The step page text lists notification options; whether they are enabled is not visible in the export

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Open New Project case 1.1.gel.xml` — 0 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
