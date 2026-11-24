---
title: "testh"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: []
process_code: "testh"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["task.ass_res_filter"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/testh.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# testh

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Waits up to 15 rounds (Thread.sleep between checks) until no project or team investment is locked in PRLOCK.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Runs on demand only; no entry in _Scheduled Jobs.xml.

## What it does
### gel (custom script)
Waits up to 15 rounds (Thread.sleep between checks) until no project or team investment is locked in PRLOCK. Then, for active investments with recent updates in the last 8 days and id > 5285323, it PUTs p_ass_res_filter on each recently updated task with the list of assigned resource ids. For parent tasks (pristask=0) it sets p_ass_res_filter from the resources assigned to their child tasks (empty list when there are none).
- **Targets:** inv_investments JOIN odf_Ca_inv WHERE is_active=1 AND odf_template=0 AND odf_object_code IN (project, cmn_team_inv) AND id NOT IN PRLOCK; tasks with last_updated_date in 8 days
- **Writes:** `Task.p_ass_res_filter` = list of assigned resource ids (empty list for parents with none) [REST]
- **Calls:** PUT /ppm/rest/v1/{projects|custCmnTeamInvs}/{investmentId}/tasks/{taskId}
- **Hard-coded:** investment id floor 5285323; 8-day recency window; 15 wait rounds; in-line comment: change odf_Ca_inv to odf_ca_project in prod
- **Issues (agent-reported, verify in the XML):**
  - The join is to odf_Ca_inv but the comment says it should be odf_ca_project in prod; check before promoting
  - Id floor and window make the run non-repeatable
  - Wait loop uses Thread.sleep inside a gel script
  - The writes are filtered only by recency, so each run rewrites the same tasks
  - Responses are only checked on the happy path

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/testh.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
