---
title: "update etc from clarity to tfs"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["upd_etc_clariy_to_tfs"]
process_code: "upd_etc_clariy_to_tfs"
mode: On Hold
primary_object: "none"
trigger: job
start_event: none
schedule: ["0 16,20,0 * * *"]
prd_stage: none
watches: []
writes_events: []
writes_sql: ["azure.microsoft", "task.etc_tfs"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/update etc from clarity to tfs.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# update etc from clarity to tfs

Camtek **On Hold** process · object **none** · scheduled job `0 16,20,0 * * *` (≈ 07:00, 11:00, 15:00 local, job Scheduled)

> Selects tasks with a TFS task number whose stored etc_tfs differs from the rounded ETC sum (ODF_TASK_V2.prestsum).

## Trigger
No auto-start. Started by its scheduled job.

In words: Runs at 00:00, 16:00 and 20:00 via scheduled job. The process itself is On Hold while the job is still Scheduled.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `azure.microsoft`, `task.etc_tfs`

## What it does
### gel (custom script)
Selects tasks with a TFS task number whose stored etc_tfs differs from the rounded ETC sum (ODF_TASK_V2.prestsum). It updates odf_ca_task.etc_tfs in SQL for those rows, then for each row POSTs a JSON-patch 'add' on Microsoft.VSTS.Scheduling.RemainingWork with the ETC value to the Azure DevOps work item.
- **Targets:** odf_ca_task JOIN prtask JOIN odf_ca_inv LEFT JOIN ODF_TASK_V2 WHERE pristask=1 AND delete_task=1 AND tfs_tasknum IS NOT NULL AND tfs_tasknum<>'' AND etc_tfs differs from rounded ETC
- **Writes:** `Task (odf_ca_task).etc_tfs` = rounded ETC sum [SQL, no event] · `Azure DevOps work item.Microsoft.VSTS.Scheduling.RemainingWork` = ETC sum [REST (TFS), no event]
- **Azure DevOps:** update Task WI field Microsoft.VSTS.Scheduling.RemainingWork (ETC) on work item tfs_tasknum via POST
- **Calls:** POST https://dev.azure.com/AzCamtek/Falcon/_apis/wit/workitems/{tfs_tasknum}?api-version=7.1-preview.3&bypassRules=true
- **Hard-coded:** Azure org AzCamtek, project Falcon; api-version 7.1-preview.3; bypassRules=true
- **Issues (agent-reported, verify in the XML):**
  - Work item update is sent as POST; the Azure DevOps work item update API uses PATCH, so the call is likely to fail. Verify
  - etc_tfs is written before the TFS call, so a failed TFS update still marks the row as synced
  - Response is not checked; createdIdTP is parsed but unused
  - The delete_task=1 filter needs clarification (name suggests deleted tasks)
  - Process is On Hold but the scheduled job still runs at 00:00, 16:00 and 20:00

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/update etc from clarity to tfs.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
