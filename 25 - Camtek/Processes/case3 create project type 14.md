---
title: "case3 create project type 14"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["create_project_type14"]
process_code: "create_project_type14"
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
gel_file: "25 - Camtek/GEL Scripts/case3 create project type 14.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# case3 create project type 14

Camtek **Active** process · object **Project** · auto-start on **create** of Project (one instance per event)

> A stepManualAction creating an action item with subject text 'Guy Notification for Internal R&D' and assignee 'Guy'.

## Trigger
Start condition (verbatim from dev):
```
( Project Project Type = 'Internal R&D' )
```

In words: Fires when a new project of type Internal R&D is created.

## What it does
### AI (manual)
A stepManualAction creating an action item with subject text 'Guy Notification for Internal R&D' and assignee 'Guy'. No script logic.
- **Targets:** none (manual action item)
- **Calls:** Action item to assignee 'Guy'
- **Hard-coded:** assignee 'Guy' (named person); subject 'Guy Notification for Internal R&D'
- **Issues (agent-reported, verify in the XML):**
  - Assignee is a hard-coded named person rather than a role or lookup.
  - Process name says 'type 14' but the condition tests the type label 'Internal R&D'.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/case3 create project type 14.gel.xml` — 0 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
