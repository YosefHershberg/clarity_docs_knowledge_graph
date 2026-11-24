---
title: "Product owner in project by product -project"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Product_owner_project"]
process_code: "Product_owner_project"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: createupdate
schedule: []
prd_stage: none
watches: ["project.odf_assoc_parent", "project.type_in"]
writes_events: []
writes_sql: ["project.prod_owner"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Product owner in project by product -project.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Product owner in project by product -project

Camtek **Active** process · object **Project** · auto-start on **createupdate** of Project

> Runs one SQL UPDATE that sets odf_ca_project.prod_owner of the triggering project to the Product Owner of its parent product (odf_ca_products_camtek.prod_owner), joining on the parent_id chain.

## Trigger
Start condition (verbatim from dev):
```
for Create ( ( Project Parent != null ) and ( Project Camtek Investment Type = 'Project' ) ) Start Condition for Update ( ( Project Parent != Project Parent [Previous Value] ) and ( Project Camtek Investment Type = 'Project' ) )
```

In words: Starts when a Project of Camtek investment type Project is created with a parent, or its parent changes.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.prod_owner`

## What it does
### gel (custom script)
Runs one SQL UPDATE that sets odf_ca_project.prod_owner of the triggering project to the Product Owner of its parent product (odf_ca_products_camtek.prod_owner), joining on the parent_id chain.
- **Targets:** INV_INVESTMENTS i_project JOIN i_product ON i_product.id = i_project.parent_id JOIN odf_ca_products_camtek WHERE i_project.id = gel_objectInstanceId.
- **Writes:** `Project.prod_owner` = parent product's prod_owner (may be NULL) [SQL, no event]
- **Issues (agent-reported, verify in the XML):**
  - Direct SQL: no process triggers and no audit
  - Writes NULL when the parent product has no owner, overwriting any manual value

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Product owner in project by product -project.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
