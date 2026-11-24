---
title: "change resource name"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["change_resource_name"]
process_code: "change_resource_name"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["user.username"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/change resource name.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# change resource name

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Logs in to XOG once at the top, then selects every SRM resource except unique_name 'admin' (unique_name, email, first_name, last_name).

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object and no auto-start; runs on demand over all resources.

## What it does
### gel (custom script)
Logs in to XOG once at the top, then selects every SRM resource except unique_name 'admin' (unique_name, email, first_name, last_name). For each row it opens a new XOG session (init as admin), builds an XOG user import (Header action write, objectType user) with userName = email, oldUserName = unique_name, userUid = unique_name and the personal name fields, posts it to /niku/xog over SOAP, and logs out. The loop runs once per resource.
- **Targets:** SRM_RESOURCES where unique_name != 'admin' (all resources)
- **Writes:** `User.userName / emailAddress / firstName / lastName` = userName = email; personal fields from SRM_RESOURCES [XOG]
- **Calls:** XOG user import (SOAP /niku/xog); XOG login and logout per row
- **Hard-coded:** XOG login user admin; exclusion unique_name 'admin'
- **Issues (agent-reported, verify in the XML):**
  - Rewrites userName to the email address for every non-admin user on every run, a bulk identity change with no filter for users already converted.
  - A new XOG login and logout is performed for each resource row, so N sessions are opened.
  - The counter variable is reset to 0 each iteration and logs no useful value.
  - XOG errors are logged as WARN only; the process does not stop or report which users failed.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/change resource name.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
