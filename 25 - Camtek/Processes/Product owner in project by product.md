---
title: "Product owner in project by product"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Product_owner"]
process_code: "Product_owner"
mode: Active
primary_object: "Products"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["products.product_owner_manager"]
writes_events: []
writes_sql: ["project.prod_owner"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Product owner in project by product.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Product owner in project by product

Camtek **Active** process · object **Products** · auto-start on **update** of Products

> Runs one SQL UPDATE that sets odf_ca_project.prod_owner for every project that is a child (parent_id) of the changed product, using odf_ca_products_camtek.prod_owner of that product.

## Trigger
Start condition (verbatim from dev):
```
( Products Product Owner/Manager != Products Product Owner/Manager [Previous Value] )
```

In words: Starts when a Product's Product Owner/Manager changes.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.prod_owner`

## What it does
### gel (custom script)
Runs one SQL UPDATE that sets odf_ca_project.prod_owner for every project that is a child (parent_id) of the changed product, using odf_ca_products_camtek.prod_owner of that product. The product is identified by gel_objectInstanceId.
- **Targets:** INV_INVESTMENTS i_project JOIN INV_INVESTMENTS i_product ON i_product.id = i_project.parent_id JOIN odf_ca_products_camtek oc_pro WHERE i_product.id = gel_objectInstanceId; updates odf_ca_project where id = i_project.id.
- **Writes:** `Project.prod_owner` = product owner of the parent product [SQL, no event]
- **Issues (agent-reported, verify in the XML):**
  - Direct SQL: no process triggers fire on the projects and the change bypasses audit
  - Child investments are not filtered to projects in the join; the effective filter is the odf_ca_project update target

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Product owner in project by product.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
