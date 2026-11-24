---
title: "Update Blueprint by Project Type"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["updBlueprintByProjectType"]
process_code: "updBlueprintByProjectType"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: createupdate
schedule: []
prd_stage: none
watches: ["project.project_type"]
writes_events: ["project.blueprint"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update Blueprint by Project Type.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update Blueprint by Project Type

Camtek **Active** process · object **Project** · auto-start on **createupdate** of Project

> Each routed step applies a system action on project.thisProject.

## Trigger
Start condition (verbatim from dev):
```
for Create ( Project Project Type != null ) Start Condition for Update ( Project Project Type != Project Project Type [Previous Value] )
```

In words: Starts on project create when Project Type is set, or on update when Project Type changes.

Flow: START post-conditions route on Project Type to step 1 (Option), 2 (Integrated Option), 3 (an [Invalid Expression] route), 4 (SW Project), 6 (Production Support), 7 (EOL\Components Shortage), 8 (Cost Reduction), 9 (Jigs & Testers), 10 (Conclusion), 11 (Feasibility), 12 (Field Support); the route list continues past what was extracted, so the full map is not confirmed here. Each routed step runs one system action named updBlueprint (or updbluprint15/16/18). There is no gel script.

## What it does
### updBlueprint (per step; updbluprint15/16/18 on steps 15/16/18) (system action)
Each routed step applies a system action on project.thisProject. The action page lists the project and investment baseline, lock all attributes, set % complete and many Set-attribute items (for example Set Blueprint, Set Camtek Investment Type, Set Delivery Finish Date). The export does not capture the values set, so the effective changes cannot be confirmed from the XML.
- **Targets:** project.thisProject (triggering project)
- **Writes:** `Project.Blueprint-related attributes (many; values not exported)` = per blueprint definition [SystemAction]
- **Calls:** system action: apply blueprint / lock attributes / baseline
- **Hard-coded:** Project Type labels used as route conditions
- **Issues (agent-reported, verify in the XML):**
  - Route 3 is '[Invalid Expression]' in the export, so one Project Type path is broken
  - Steps 15, 16 and 18 use different names (updbluprint15 etc.), which makes maintenance harder
  - Each routed action sets many attributes; values cannot be verified from the export
  - Changing Project Type re-applies the blueprint and can overwrite project settings

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update Blueprint by Project Type.gel.xml` — 0 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
