---
title: "Delete TFS num from project & task - DEV ONLY !"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Delete_TFs_num"]
process_code: "Delete_TFs_num"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: A
watches: []
writes_events: []
writes_sql: ["project.tfs_num", "task.tfs_tasknum"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Delete TFS num from project & task - DEV ONLY !.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Delete TFS num from project & task - DEV ONLY !

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> Logs in to XOG (admin session), then runs two unfiltered SQL UPDATE statements: odf_ca_project.tfs_num = '' for every project row and odf_ca_task.tfs_tasknum = '' for every task row.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object and no scheduled job; runs on demand only.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.tfs_num`, `task.tfs_tasknum`

## What it does
### gel (custom script)
Logs in to XOG (admin session), then runs two unfiltered SQL UPDATE statements: odf_ca_project.tfs_num = '' for every project row and odf_ca_task.tfs_tasknum = '' for every task row. It logs the session id. It makes no REST or Azure DevOps call and does not touch the TFS side.
- **Targets:** no WHERE clause: all rows in odf_ca_project and odf_ca_task
- **Writes:** `Project.tfs_num` = '' (empty string) [SQL, no event] · `Task.tfs_tasknum` = '' (empty string) [SQL, no event]
- **Hard-coded:** XOG login user admin; process name marks it DEV ONLY
- **Issues (agent-reported, verify in the XML):**
  - No WHERE clause: every project and task loses its TFS link in whatever database it runs against; the DEV ONLY label is not enforced by the script.
  - Clears to empty string rather than NULL, so checks such as tfs_num IS NOT NULL (used by create_task_project and V1) still treat the row as linked.
  - SQL bypasses audit and process triggers, so the change is silent to Clarity processes.
  - No confirmation or transaction guard; the process is Active and can be started by anyone who can run it.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Delete TFS num from project & task - DEV ONLY !.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
