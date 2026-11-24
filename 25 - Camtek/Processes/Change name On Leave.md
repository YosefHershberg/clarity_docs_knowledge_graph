---
title: "Change name On Leave"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Change_name_On_Leave"]
process_code: "Change_name_On_Leave"
mode: Active
primary_object: "On Leave"
trigger: auto-start
start_event: create
schedule: []
prd_stage: none
watches: ["on_leave.resource_name"]
writes_events: ["on.name"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Change name On Leave.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Change name On Leave

Camtek **Active** process · object **On Leave** · auto-start on **create** of On Leave (one instance per event)

> Opens an XOG session as admin through UserSessionControllerFactory and reads the triggering On Leave record (gel_objectInstanceId) with SQL, joining odf_ca_on_leave to srm_resources on user_id to get the resource full_name.

## Trigger
Start condition (verbatim from dev):
```
( On Leave Resource Name != null )
```

In words: Fires on an On Leave record when its Resource Name is set.

## What it does
### gel (custom script)
Opens an XOG session as admin through UserSessionControllerFactory and reads the triggering On Leave record (gel_objectInstanceId) with SQL, joining odf_ca_on_leave to srm_resources on user_id to get the resource full_name. It builds a JSON body with name = full_name and _internalId = On Leave id and PUTs it to /ppm/rest/v1/custOnLeaves with x-api-force-patch. It logs the response and then logs out of XOG.
- **Targets:** odf_ca_on_leave.id = gel_objectInstanceId (the record that fired the process)
- **Writes:** `On Leave.name` = srm_resources.full_name of the linked resource [REST]
- **Calls:** REST PUT /ppm/rest/v1/custOnLeaves; XOG logout (SOAP)
- **Hard-coded:** XOG login user admin; XOG endpoint from ../config/properties.xml webServerInstance app
- **Issues (agent-reported, verify in the XML):**
  - XML event attribute is create but the raw trigger text lists Create/Update; if update events fire, the process re-fires on its own REST PUT (no previous-value guard).
  - full_name is inserted into the JSON body without escaping, so a name containing a double quote breaks the body.
  - REST response is only logged, not checked for failure.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Change name On Leave.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
