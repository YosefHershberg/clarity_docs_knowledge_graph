---
title: "Population of the Validation - AI"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Population_Validation_AI"]
process_code: "Population_Validation_AI"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: E
watches: ["project.is_active", "project.population_of_va"]
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Population of the Validation - AI.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Population of the Validation - AI

Camtek **Active** process · object **Project** · auto-start on **update** of Project · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Manual action-item step that is started when the AI value is NO.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( Project Population of the Validation - AI = 'NO' ) or ( Project Population of the Validation - AI = 'YES' ) ) and ( Project Population of the Validation - AI != Project Population of the Validation - AI [Previous Value] ) ) and ( Project Active = 1 ) )
```

In words: Fires on Project update when 'Population of the Validation - AI' changes to YES or NO while the project is active; singleton (no new run if one is already running).

Flow: START post-conditions: YES goes to step SEND_AI_YES (5213861), NO goes to step Send_AI_NO (5213860), any other value goes to FINISH.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `project.population_of_va` ← [[Population of the Validation - JOB]]

## What it does
### SEND AI NO (manual)
Manual action-item step that is started when the AI value is NO. The action item is assigned to Dmitri Dobritski with the default message text. No GEL and no data writes.
- **Targets:** n/a (manual action on thisProject)
- **Calls:** creates an action item
- **Hard-coded:** assignee Dmitri Dobritski
- **Issues (agent-reported, verify in the XML):**
  - Step id 5213861 is named SEND_AI_ES while its action is SEND AI YES; the name is misspelled.

### SEND AI YES (manual)
Manual action-item step started when the AI value is YES. Assigned to Dmitri Dobritski. No GEL and no data writes.
- **Targets:** n/a (manual action on thisProject)
- **Calls:** creates an action item
- **Hard-coded:** assignee Dmitri Dobritski
- **Issues (agent-reported, verify in the XML):**
  - Assignee is a hardcoded person name in the process definition.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Population of the Validation - AI.gel.xml` — 0 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
