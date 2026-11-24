---
title: "priority attribute in risk object - triger risk"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["priority_attribute_risk_triger"]
process_code: "priority_attribute_risk_triger"
mode: Active
primary_object: "Risk"
trigger: auto-start
start_event: create
schedule: []
prd_stage: none
watches: []
writes_events: ["risk.prioritycode"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/priority attribute in risk object - triger risk.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# priority attribute in risk object - triger risk

Camtek **Active** process · object **Risk** · auto-start on **create** of Risk (one instance per event)

> For the new risk (gel_objectInstanceId) reads the project priority from odf_ca_project (via RIM_RISKS_AND_ISSUES and inv_investments) and maps it: 5 gives HIGH, 1 or 2 gives MEDIUM, 3 or 4 (and any other value) gives LOW.

## Trigger
**No start condition** — starts on every create event of the object.

In words: The export has no start condition, so as exported it starts on every Risk create.

## What it does
### gel (custom script)
For the new risk (gel_objectInstanceId) reads the project priority from odf_ca_project (via RIM_RISKS_AND_ISSUES and inv_investments) and maps it: 5 gives HIGH, 1 or 2 gives MEDIUM, 3 or 4 (and any other value) gives LOW. It builds an XOG NikuDataBus risk write (action write, objectType risk, code and name = RIM_RISK_ISSUE_CODE, priorityCode, projectCode, ownerCode admin) and sends it through SOAP, wrapped in a catch, then logs out.
- **Targets:** RIM_RISKS_AND_ISSUES r JOIN inv_investments i (odf_object_code = 'project') JOIN odf_ca_project ocp WHERE ocp.project_priority IS NOT NULL AND r.id = gel_objectInstanceId.
- **Writes:** `Risk.priorityCode (and name/code set to RIM_RISK_ISSUE_CODE)` = HIGH / MEDIUM / LOW from project priority [XOG]
- **Calls:** XOG SOAP invoke with NikuDataBus risk write; XOG Logout
- **Hard-coded:** mapping 5 -> HIGH, 1-2 -> MEDIUM, 3-4 -> LOW; XOG header version 16.3.0.1516; ownerCode 'admin'; odf_object_code 'project'
- **Issues (agent-reported, verify in the XML):**
  - Name and code are both set to RIM_RISK_ISSUE_CODE, so the risk name is overwritten on every write
  - Any priority value outside 1-5 falls through to LOW
  - Action 'write' with the risk code updates an existing risk; if the code does not match an existing risk, XOG may create one, which could re-fire the Risk create trigger

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/priority attribute in risk object - triger risk.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
