---
title: "Prototype order"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Prototype_order"]
process_code: "Prototype_order"
mode: Active
primary_object: "Prototype Order"
trigger: auto-start
start_event: create
schedule: []
prd_stage: none
watches: []
writes_events: []
writes_sql: ["project.prototype_order"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Prototype order.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Prototype order

Camtek **Active** process · object **Prototype Order** · auto-start on **create** of Prototype Order (one instance per event)

> Counts the prototype rows that share the new prototype's odf_parent_id and writes that count to odf_ca_project.prototype_order for the parent via one SQL UPDATE.

## Trigger
**No start condition** — starts on every create event of the object.

In words: The export has no start condition, so as exported it starts on every Prototype Order create.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.prototype_order`

## What it does
### gel (custom script)
Counts the prototype rows that share the new prototype's odf_parent_id and writes that count to odf_ca_project.prototype_order for the parent via one SQL UPDATE.
- **Targets:** odf_ca_prototype pp WHERE pp.odf_parent_id IN (parent of gel_objectInstanceId), grouped by parent; updates odf_ca_project where id = parent id.
- **Writes:** `Project.prototype_order` = COUNT of odf_ca_prototype rows with the same odf_parent_id [SQL, no event]
- **Issues (agent-reported, verify in the XML):**
  - Direct SQL: no process triggers and no audit
  - Only a create trigger: deleting a prototype does not recount prototype_order
  - Assumes odf_parent_id is the project id

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Prototype order.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
