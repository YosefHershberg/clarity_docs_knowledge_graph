---
title: "Prototype order - job"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Prototype_order_job"]
process_code: "Prototype_order_job"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: []
writes_sql: ["project.prototype_order"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Prototype order - job.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Prototype order - job

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Recounts odf_ca_prototype rows for every project and updates odf_ca_project.prototype_order only where the stored value differs from the count (projects with a NULL stored value are included).

## Trigger
No auto-start. Run by hand (or by another process).

In words: No start condition and no primary object; runs on demand (no scheduled job in _Scheduled Jobs.xml references it).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.prototype_order`

## What it does
### gel (custom script)
Recounts odf_ca_prototype rows for every project and updates odf_ca_project.prototype_order only where the stored value differs from the count (projects with a NULL stored value are included). Runs across all projects on each run.
- **Targets:** odf_ca_project pr WHERE pr.id NOT IN (projects whose prototype_order equals their prototype count); count per project from odf_ca_prototype.odf_parent_id.
- **Writes:** `Project.prototype_order` = actual prototype count [SQL, no event]
- **Issues (agent-reported, verify in the XML):**
  - Full-table recount on every run
  - Direct SQL: no process triggers and no audit

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Prototype order - job.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
