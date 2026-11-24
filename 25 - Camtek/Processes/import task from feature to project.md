---
title: "import task from feature to project"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["imp_tsk_feature_to_prj"]
process_code: "imp_tsk_feature_to_prj"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["task.copied", "task.prpctcomplete"]
writes_sql: []
creates_tasks: true
gel_file: "25 - Camtek/GEL Scripts/import task from feature to project.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# import task from feature to project

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Finds active projects linked to a feature (odf_ca_project.ori_proc = feature code) with cmtk_feature_status = '4' and no tasks yet, excluding project code CL00001221.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No start condition and no primary object; runs on demand (no scheduled job in _Scheduled Jobs.xml references it).

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.prpctcomplete` → [[Current Phase Termination Markup change]], [[Current Phase complete]], [[Current Phase was complete]], [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[case4 current phase G0]], [[case4 part2 Ready for Delivery is yes]], [[process complete task report - mail for us]], [[save baseline auto]], [[update Task when Completed change]], [[update actual by pct complete V2]]
- `task create` → [[change name by on leave in task]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### gel (custom script)
Finds active projects linked to a feature (odf_ca_project.ori_proc = feature code) with cmtk_feature_status = '4' and no tasks yet, excluding project code CL00001221. For each, it reads the feature's tasks ordered by prwbssequence, PUTs /ppm/rest/v1/private/copyTasksTo/{project} with srcProjectID and srcTaskIDList, and sleeps 3 s. It then finds tasks created in the last minute on the project whose name matches a feature task and PUTs each one's percentComplete to the feature task's value, sleeping 1 s between updates.
- **Targets:** odf_ca_project p JOIN inv_investments (project) JOIN inv_investments (features, code = p.ori_proc) LEFT JOIN prtask WHERE prid IS NULL and cmtk_feature_status = '4'; feature tasks = prtask WHERE prprojectid = feature id.
- **Writes:** `Task.copied feature tasks (name, dates, structure)` = copies of all feature tasks [copyTasksTo] · `Task.percentComplete` = percentComplete of the matching feature task [REST]
- **Calls:** PUT /ppm/rest/v1/private/copyTasksTo/{projectId}; PUT /ppm/rest/v1/projects/{projectId}/tasks/{taskId} (percentComplete); Thread.sleep 3000 ms and 1000 ms
- **Hard-coded:** cmtk_feature_status = '4'; excluded project code 'CL00001221'; odf_object_code 'features'; sleep 3000 ms and 1000 ms; creation window of 1 minute
- **Issues (agent-reported, verify in the XML):**
  - Name-based match (ft.prname = pt.prname) can match several feature tasks with the same name
  - A failed copyTasksTo is logged but the percent update loop still runs (it then finds nothing new)
  - Fixed sleeps and a 1-minute creation window make the run timing-dependent
  - Only projects with zero tasks are processed, so partially copied projects are skipped on rerun

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/import task from feature to project.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
