---
title: "Adjustments in the TFS system : Duplicate - JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Adjustments in the TFS system : Duplicate - JOB", "Adjustments_in_the_TFS_system"]
process_code: "Adjustments_in_the_TFS_system"
mode: On Hold
primary_object: "none"
trigger: job
start_event: none
schedule: ["23 23 * * *"]
prd_stage: A
watches: []
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Adjustments in the TFS system _ Duplicate - JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Adjustments in the TFS system : Duplicate - JOB

Camtek **On Hold** process · object **none** · scheduled job `23 23 * * *` (≈ 14:23 local, job Scheduled) · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> Logs into XOG as admin (the session id is never used and there is no logout).

## Trigger
No auto-start. Started by its scheduled job.

In words: No auto-start condition. A scheduled job 'Execute a Process - Adjustments in the TFS system : Duplicate - JOB' (job 5192628, status Scheduled, cron '23 23 * * *') still points at this process, which is in On Hold mode.

## What it does
### Duplicate_Forward (custom script)
Logs into XOG as admin (the session id is never used and there is no logout). Selects active features (odf_ca_features joined to inv_investments, odf_object_code='features') that have both tfs_num and orig_tfs populated. For each row it POSTs with X-HTTP-Method-Override PATCH to the Azure DevOps work item tfs_num, adding a System.LinkTypes.Duplicate-Forward relation that points to work item orig_tfs_number. It parses the returned id and logs it. No Clarity writes.
- **Targets:** i.is_active=1 AND i.odf_object_code='features' AND p.tfs_num IS NOT NULL AND p.tfs_num<>'' AND p.orig_tfs<>'' AND p.orig_tfs IS NOT NULL
- **Azure DevOps:** POST https://dev.azure.com/AzCamtek/Falcon/_apis/wit/workitems/{tfs_num}?api-version=7.1-preview.3&bypassRules=true with X-HTTP-Method-Override: PATCH; body op=add path=/relations/- rel=System.LinkTypes.Duplicate-Forward url=.../workItems/{orig_tfs_number}
- **Calls:** Azure DevOps work item PATCH (sent as POST with override header); XOG login (no logout)
- **Hard-coded:** Azure org/project AzCamtek/Falcon; api-version 7.1-preview.3; object code 'features'
- **Issues (agent-reported, verify in the XML):**
  - CAST(orig_tfs AS numeric) fails on any non-numeric orig_tfs value, which aborts the whole loop.
  - No check for an existing Duplicate-Forward relation, so each daily run adds the same relation again (relations accumulate).
  - prjGson.get('id').getAsInt() throws NullPointerException when Azure returns an error body, aborting the loop.
  - Error branch logs the error stream but the code then still reads the stream as the success body.
  - Process is On Hold but a daily scheduled job still runs it; confirm whether the job is intended.
  - Bearer token is hard-coded in the script instead of a process parameter or a secret store.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Adjustments in the TFS system _ Duplicate - JOB.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
