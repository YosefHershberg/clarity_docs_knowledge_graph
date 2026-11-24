---
title: "copy name in customer object"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["copy_name_in_customer_object"]
process_code: "copy_name_in_customer_object"
mode: Active
primary_object: "Customers"
trigger: auto-start
start_event: createupdate
schedule: []
prd_stage: none
watches: ["customers.customer"]
writes_events: ["customers.name"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/copy name in customer object.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# copy name in customer object

Camtek **Active** process · object **Customers** · auto-start on **createupdate** of Customers

> Logs in to XOG and runs SQL that looks up the active 'en' name of the CAMTEK_CUST lookup whose code equals the record's customer_camtek, for the triggering record (gel_objectInstanceId).

## Trigger
Start condition (verbatim from dev):
```
for Create ( Customers Customer != null ) Start Condition for Update ( Customers Customer != Customers Customer [Previous Value] )
```

In words: Fires when a Customers record is created with a Customer value, or when its Customer value changes.

## What it does
### gel (custom script)
Logs in to XOG and runs SQL that looks up the active 'en' name of the CAMTEK_CUST lookup whose code equals the record's customer_camtek, for the triggering record (gel_objectInstanceId). It PUTs /ppm/rest/v1/custCustomerss with a body of name = lookup name and _internalId = customer id, using the x-api-association-key header. It logs the response and logs out.
- **Targets:** odf_ca_customers.id = gel_objectInstanceId joined to CMN_LOOKUPS_V on customer_camtek = lookup_code, LOOKUP_TYPE 'CAMTEK_CUST', language 'en', is_active = 1
- **Writes:** `Customers.name` = CAMTEK_CUST lookup name for the customer code [REST]
- **Calls:** REST PUT /ppm/rest/v1/custCustomerss; XOG logout (SOAP)
- **Hard-coded:** LOOKUP_TYPE 'CAMTEK_CUST'; language 'en'; x-api-association-key obaTodos~ideas~include_descendants
- **Issues (agent-reported, verify in the XML):**
  - Log messages say 'Project created with id' (copy-paste from another process).
  - Only double quotes are escaped in the name; backslashes are not.
  - The customer PUT is not checked for a non-200 response.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/copy name in customer object.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
