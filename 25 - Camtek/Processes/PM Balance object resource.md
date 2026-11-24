---
title: "PM Balance object resource"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["PM_Balance_object_resource"]
process_code: "PM_Balance_object_resource"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["project.is_active", "project.is_template", "project.manager_id", "project.project_balance"]
writes_events: ["resource.pm_balance"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/PM Balance object resource.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# PM Balance object resource

Camtek **Active** process · object **Project** · auto-start on **update** of Project

> Logs in to XOG, then sums project_balance for the triggering project's manager: all active, non-template projects of that manager with camtek_proj_stat in ('Termination','APPROVED','initiated') and a non-null balance, grouped by the manager's SRM resource id.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( Project Project Balance != Project Project Balance [Previous Value] ) or ( Project Manager != Project Manager [Previous Value] ) ) and ( Project Active = 1 ) ) and ( Project Template != 1 ) )
```

In words: Starts when an active, non-template Project's Project Balance or Manager changes.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `project.project_balance` ← [[Availability percentage calculation by project manager PC]], [[Availability percentage calculation by project manager p Balance]]

## What it does
### gel (custom script)
Logs in to XOG, then sums project_balance for the triggering project's manager: all active, non-template projects of that manager with camtek_proj_stat in ('Termination','APPROVED','initiated') and a non-null balance, grouped by the manager's SRM resource id. If a row is found it PUTs /ppm/rest/v1/resources with d = [{p_pm_balance: sum, _internalId: resource id}] and logs the response.
- **Targets:** odf_ca_project P JOIN INV_INVESTMENTS INV JOIN SRM_RESOURCES S ON S.USER_ID = INV.MANAGER_ID WHERE INV.MANAGER_ID IN (managers of gel_objectInstanceId) and the active/template/status filters, GROUP BY S.ID.
- **Writes:** `Resource.p_pm_balance` = SUM(project_balance) of the manager's qualifying projects [REST]
- **Calls:** REST PUT /ppm/rest/v1/resources (bulk d array); XOG login (admin); no logout
- **Hard-coded:** camtek_proj_stat list ('Termination','APPROVED','initiated'); odf_template != 1
- **Issues (agent-reported, verify in the XML):**
  - Only the new manager is recalculated; when the Manager changes, the previous manager's total is not refreshed
  - XOG login without logout
  - PUT response is only logged

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/PM Balance object resource.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
