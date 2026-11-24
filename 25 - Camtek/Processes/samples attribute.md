---
title: "samples attribute"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["samples_attribute"]
process_code: "samples_attribute"
mode: Active
primary_object: "Samples"
trigger: auto-start
start_event: create
schedule: []
prd_stage: none
watches: []
writes_events: ["project.samples_in_project"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/samples attribute.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# samples attribute

Camtek **Active** process · object **Samples** · auto-start on **create** of Samples (one instance per event)

> Selects the parent project of the triggering Samples record and the list of all Samples under that project.

## Trigger
**No start condition** — starts on every create event of the object.

In words: Auto-starts on Samples create or update (event type confirmed only as Create/Update options in export; no start condition text).

## What it does
### gel (custom script)
Selects the parent project of the triggering Samples record and the list of all Samples under that project. It builds an XOG NikuDataBus project write (action write, projectID = project code) whose CustomInformation ColumnValue samples_in_project lists every sample id, then sends it to the XOG endpoint. Logs out afterwards.
- **Targets:** odf_ca_samples rows sharing odf_parent_id with the triggering sample (gel_objectInstanceId), joined to active inv_investments
- **Writes:** `Project.samples_in_project` = list of sample ids under the project [XOG]
- **Calls:** SOAP XOG write to /niku/xog (project write)
- **Hard-coded:** XML header version 16.3.0.1516; datasource schema ref ../xsd/nikuxog_project.xsd
- **Issues (agent-reported, verify in the XML):**
  - XOG result is only logged; a failed write goes unnoticed
  - The XML is built with gel:parse and sent with gel:include; if no rows exist nothing is sent and only a warning is logged
  - The project is identified by code, so duplicate codes would target the wrong project
  - Writing a multi-value list to a custom attribute through XOG should be verified in dev

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/samples attribute.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
