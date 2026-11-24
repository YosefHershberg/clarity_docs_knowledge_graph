---
title: "Update Customer Territory in Project"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["upd_c_territory_prj"]
process_code: "upd_c_territory_prj"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: createupdate
schedule: []
prd_stage: none
watches: ["project.customer_camtek"]
writes_events: ["project.territory_cam"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update Customer Territory in Project.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update Customer Territory in Project

Camtek **Active** process · object **Project** · auto-start on **createupdate** of Project

> Finds the active TERRITORY_CAM lookup codes that match the project's customer (and department, when the project has one).

## Trigger
Start condition (verbatim from dev):
```
for Create ( Project Customer != null ) Start Condition for Update ( Project Customer != Project Customer [Previous Value] )
```

In words: Starts on project create when Customer is set, or on update when Customer changes.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.territory_cam` → [[TFS update project type feature and change name &status task v1]]

## What it does
### gel (custom script)
Finds the active TERRITORY_CAM lookup codes that match the project's customer (and department, when the project has one). If exactly one match is found it PUTs p_territory_cam to that code. If more than one match, it PUTs p_territory_cam = null. If none match, it makes no write.
- **Targets:** CMN_LOOKUPS_V (TERRITORY_CAM, en, active) WHERE lookup_code IN (odf_ca_customers.territory_cam matched on customer_camtek and department_cam for the project)
- **Writes:** `Project.p_territory_cam` = lookup code if exactly one match; null if multiple; unchanged if none [REST]
- **Calls:** PUT /ppm/rest/v1/projects with d:[{p_territory_cam, _internalId}]
- **Hard-coded:** lookup type TERRITORY_CAM; language 'en'
- **Issues (agent-reported, verify in the XML):**
  - When no customer row matches, the old territory is left in place (stale value)
  - An ambiguous match clears the territory silently
  - The join condition 'customer_camtek is null or equal' can match many customers when the project has no customer
  - Response is not checked

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update Customer Territory in Project.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
