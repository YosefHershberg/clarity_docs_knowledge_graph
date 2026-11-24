---
title: "PM Balance object resource all data"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["PM_Balance_object_resource_all"]
process_code: "PM_Balance_object_resource_all"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["resource.pm_balance"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/PM Balance object resource all data.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# PM Balance object resource all data

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Logs in to XOG, sums project_balance per manager across all active, non-template projects with the listed camtek_proj_stat values, and loops over the result.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No start condition and no primary object; runs on demand (no scheduled job references it).

## What it does
### gel (custom script)
Logs in to XOG, sums project_balance per manager across all active, non-template projects with the listed camtek_proj_stat values, and loops over the result. For each manager resource it PUTs /ppm/rest/v1/resources with p_pm_balance = that sum.
- **Targets:** odf_ca_project P JOIN INV_INVESTMENTS INV JOIN SRM_RESOURCES S ON S.USER_ID = INV.MANAGER_ID, filtered by IS_ACTIVE, odf_template, camtek_proj_stat and non-null balance, GROUP BY S.ID.
- **Writes:** `Resource.p_pm_balance` = SUM(project_balance) per manager [REST]
- **Calls:** REST PUT /ppm/rest/v1/resources per manager; XOG login (admin); no logout
- **Hard-coded:** camtek_proj_stat list; odf_template != 1
- **Issues (agent-reported, verify in the XML):**
  - Managers with no qualifying project are not in the result, so their stale p_pm_balance is never reset to zero
  - XOG login without logout
  - One REST PUT per manager with no batching

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/PM Balance object resource all data.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
