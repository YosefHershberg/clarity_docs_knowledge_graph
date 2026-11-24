---
title: "Update Ready For QA - Once"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Update_Ready_For_QA_Once"]
process_code: "Update_Ready_For_QA_Once"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: E
watches: []
writes_events: []
writes_sql: ["task.is_private_branch"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update Ready For QA - Once.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update Ready For QA - Once

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Logs in with the admin session but never uses the session (dead code).

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object and no start condition; runs only when started manually (or by a job, not verified here).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `task.is_private_branch`

## What it does
### gel (custom script)
Logs in with the admin session but never uses the session (dead code). Runs one SQL UPDATE that sets odf_ca_task.is_private_branch = 1 for every task whose project-level investment has type_in 3 or 6 and whose task name is 'QA Validation on Private Branch'. Logs the row count.
- **Targets:** odf_ca_task joined to prtask t (t.prid = odf_ca_task.id) joined to odf_ca_inv ci (ci.id = t.prprojectid) where ci.type_in in ('3','6') and t.PRNAME = 'QA Validation on Private Branch'
- **Writes:** `Task.is_private_branch` = 1 (unconditional) [SQL, no event]
- **Hard-coded:** login user 'admin' (unused); type_in values '3','6'; task name 'QA Validation on Private Branch'
- **Issues (agent-reported, verify in the XML):**
  - Direct SQL does not raise events, so the is_private_branch change fires no process triggers and no TFS sync; TFS state stays stale until another task change occurs.
  - Sets the flag to 1 unconditionally, overwriting any value set to 0 earlier; it is not idempotent in the sense of preserving state.
  - Session login block is executed but its result is never used.
  - Column name is_private_branch does not match the 'Ready For QA' label; the data model says is_private_branch drives Ready For QA, so this sets that driver directly.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update Ready For QA - Once.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
