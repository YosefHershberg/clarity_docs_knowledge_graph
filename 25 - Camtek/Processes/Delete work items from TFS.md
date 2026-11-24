---
title: "Delete work items from TFS"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["deleteWorkItem"]
process_code: "deleteWorkItem"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: A
watches: []
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Delete work items from TFS.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Delete work items from TFS

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> Runs a SQL VALUES list of 12 hardcoded work item ids (71011, 71013, 71021, 71019, 71015, 71014, 71018, 71012, 71016, 71020, 71022, 71017).

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object and no scheduled job; runs on demand only.

## What it does
### delete (custom script)
Runs a SQL VALUES list of 12 hardcoded work item ids (71011, 71013, 71021, 71019, 71015, 71014, 71018, 71012, 71016, 71020, 71022, 71017). For each id it issues an Azure DevOps DELETE on workitems/{id}?api-version=7.1 with a bearer token, logs the response and parses the returned id. It makes no Clarity writes.
- **Targets:** fixed VALUES list of 12 literal ids
- **Azure DevOps:** DELETE workitems/{id} for each of the 12 ids
- **Calls:** DELETE dev.azure.com/AzCamtek/Falcon/_apis/wit/workitems/{id}?api-version=7.1
- **Hard-coded:** 12 literal work item ids 71011-71022; Azure DevOps org AzCamtek, project Falcon
- **Issues (agent-reported, verify in the XML):**
  - The id list is hardcoded and not linked to Clarity tasks, so odf_ca_task.tfs_tasknum values pointing at deleted items are not cleared and the delete_task flag is not updated.
  - Response codes are logged but not acted on; the script assumes a JSON body with id on every call.
  - Without destroy=true, Azure DevOps normally soft-deletes to the recycle bin; the script does not state which behaviour is wanted.
  - No confirmation; the process is Active and on demand, so a re-run repeats the deletes.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Delete work items from TFS.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
