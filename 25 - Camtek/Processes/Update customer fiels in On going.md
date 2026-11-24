---
title: "Update customer fiels in On going"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Update_customer"]
process_code: "Update_customer"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: E
watches: []
writes_events: ["task.customer_camtek"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update customer fiels in On going.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update customer fiels in On going

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Logs in, then selects every on-going task (odf_ca_task.feat_int not null) whose project has type_in 3 or 6, together with the feature's customer_camtek.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No start condition and no matching entry in _Scheduled Jobs.xml; runs on demand.

## What it does
### gek (custom script)
Logs in, then selects every on-going task (odf_ca_task.feat_int not null) whose project has type_in 3 or 6, together with the feature's customer_camtek. For each row it PUTs p_Customer_camtek on that task in its on-going project, with no change detection.
- **Targets:** odf_ca_task with feat_int not null, joined to prtask, odf_ca_inv (type_in 3/6) and odf_ca_project of the feature (feat_int = p.id)
- **Writes:** `Task.customer_camtek (p_Customer_camtek)` = customer_camtek of the linked feature, sent as a quoted string (empty when null) [REST]
- **Calls:** REST PUT ppm/rest/v1/projects/{ongoingId}/tasks/{taskId}
- **Hard-coded:** admin login; type_in '3','6'
- **Issues (agent-reported, verify in the XML):**
  - Every linked task is rewritten on every run, with no change detection.
  - A null customer is sent as an empty string, and the value is inserted into JSON without escaping.
  - The session is never logged out and the response is parsed but not checked.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update customer fiels in On going.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
