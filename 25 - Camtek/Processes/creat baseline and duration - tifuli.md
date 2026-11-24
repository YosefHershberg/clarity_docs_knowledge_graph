---
title: "creat baseline and duration - tifuli"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["creat_baseline_duration_tifuli"]
process_code: "creat_baseline_duration_tifuli"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["project.baseline", "task.origin_fin"]
writes_sql: ["project.bool_test"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/creat baseline and duration - tifuli.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# creat baseline and duration - tifuli

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Logs in to XOG and selects project investments that are active, not templates, not bool_test = 1, with camtek_proj_stat APPROVED or Termination, project_type in ('1','2','8'), finished_allocating = 1, excluding five hard-coded ids.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object and no scheduled job found; runs on demand as a one-time migration.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.origin_fin` → [[Update original delivery finish date]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.bool_test`

## What it does
### gel (custom script)
Logs in to XOG and selects project investments that are active, not templates, not bool_test = 1, with camtek_proj_stat APPROVED or Termination, project_type in ('1','2','8'), finished_allocating = 1, excluding five hard-coded ids. For each project it POSTs /ppm/rest/v1/projects/{id}/baselines named 'Migration <date>'; on HTTP 200 it runs SQL setting odf_ca_project.bool_test = 1, then PUTs the new baseline with currentRevision true. Then, for each task of that project (prtask joined to inv_investments), it opens a new XOG session and imports Origin_fin (prfinish) and Origin_dur (prduration) as custom task columns by internalTaskID, logging out after each.
- **Targets:** INV_INVESTMENTS projects with odf_ca_project.bool_test != 1, camtek_proj_stat in ('APPROVED','Termination'), is_template = 0, project_type in ('1','2','8'), finished_allocating = 1, id not in (5111247,5111320,5111248,5111335,5111323)
- **Writes:** `Project.baseline (new baseline, currentRevision true)` = name 'Migration <CURRENT_DATE>' [REST] · `Project.bool_test` = 1 [SQL, no event] · `Task.Origin_fin, Origin_dur` = prfinish and prduration of each task [XOG]
- **Calls:** REST POST /ppm/rest/v1/projects/{id}/baselines; REST PUT /ppm/rest/v1/projects/{id}/baselines/{baselineId}; XOG project import per task; XOG login and logout per task
- **Hard-coded:** excluded investment ids 5111247, 5111320, 5111248, 5111335, 5111323; project_type values '1','2','8'; baseline name prefix 'Migration '
- **Issues (agent-reported, verify in the XML):**
  - bool_test is set to 1 before the XOG task import runs, so a failed import is never retried because the project no longer matches the selection.
  - Re-running on the same day creates a second baseline with the same name.
  - Direct SQL update of odf_ca_project bypasses audit and process triggers.
  - A new XOG login and logout is performed for every task.
  - The baseline POST does not stop the flow on non-200 responses; it still parses the response and continues.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/creat baseline and duration - tifuli.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
