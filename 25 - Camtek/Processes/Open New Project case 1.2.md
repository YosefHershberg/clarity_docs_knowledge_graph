---
title: "Open New Project case 1.2"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["new_prj_1_2"]
process_code: "new_prj_1_2"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: createupdate
schedule: []
prd_stage: none
watches: []
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Open New Project case 1.2.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Open New Project case 1.2

Camtek **Active** process · object **Project** · auto-start on **createupdate** of Project

> Creates a manual action item for the manager to update the project after the trigger.

## Trigger
Start condition (verbatim from dev):
```
for Create Start Condition for Update
```

In words: The export has no start condition element, so as exported it starts on every create or update of a Project; check the start condition in Clarity.

## What it does
### Manager Update (manual)
Creates a manual action item for the manager to update the project after the trigger. The export shows only generic action-item fields with no message or assignee values.
- **Targets:** n/a (manual action, no query)
- **Issues (agent-reported, verify in the XML):**
  - No start condition in the export, so the process fires on every Project create and update (likely a missing condition)
  - Assignees and message are not visible in the export

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Open New Project case 1.2.gel.xml` — 0 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
