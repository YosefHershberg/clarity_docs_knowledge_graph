---
title: "Population of the Validation field in the Features object - job"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Population_validation_job"]
process_code: "Population_validation_job"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: E
watches: []
writes_events: []
writes_sql: ["features.valid_ready"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Population of the Validation field in the Features object - job.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Population of the Validation field in the Features object - job

Camtek **Active** process · object **none** · on demand / manual (no primary object) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Runs one SQL UPDATE that sets odf_ca_features.valid_ready = 1 for every features row whose valid_ready is 0, that has at least one prtask in the same investment with feature_status '2', and that has no such task below 100 percent complete.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No start condition. Run on demand; no matching entry was found in _Scheduled Jobs.xml.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `features.valid_ready`

## What it does
### gel (custom script)
Runs one SQL UPDATE that sets odf_ca_features.valid_ready = 1 for every features row whose valid_ready is 0, that has at least one prtask in the same investment with feature_status '2', and that has no such task below 100 percent complete.
- **Targets:** odf_ca_features.valid_ready = 0 AND EXISTS(task feature_status '2') AND NOT EXISTS(task feature_status '2' AND prpctcomplete <> 1)
- **Writes:** `Features.valid_ready` = 1 [SQL, no event]
- **Calls:** sql:update on odf_ca_features
- **Hard-coded:** feature_status '2'
- **Issues (agent-reported, verify in the XML):**
  - Direct SQL: no events, no process triggers, no audit, so [Previous Value] conditions do not see the change.
  - Sets the flag only to 1; it never resets it.
  - The sql:update result variable is named tasksData (copy-paste name).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Population of the Validation field in the Features object - job.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
