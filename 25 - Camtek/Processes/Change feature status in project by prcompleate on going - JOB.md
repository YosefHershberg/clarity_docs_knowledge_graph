---
title: "Change feature status in project by prcompleate on going - JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["ChangeFeatureStatusProject"]
process_code: "ChangeFeatureStatusProject"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["0 10,13,16 * * *"]
prd_stage: E
watches: []
writes_events: ["project.cmtk_feature_status"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Change feature status in project by prcompleate on going - JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Change feature status in project by prcompleate on going - JOB

Camtek **Active** process · object **none** · scheduled job `0 10,13,16 * * *` (≈ 01:00, 04:00, 07:00 local, job Scheduled) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Logs into XOG as admin.

## Trigger
No auto-start. Started by its scheduled job.

In words: No auto-start condition. Runs from the scheduled job 'Execute a Process - Change feature status in project by prcompleate on going – JOB' (job 5228072, cron '0 10,13,16 * * *', 10:00, 13:00 and 16:00 daily).

Flow: two sequential actions in START, no branching: 'Chnage to in progress' (Active to In Progress) then 'Change to active' (In Progress to Active). Then FINISH.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.cmtk_feature_status` → [[Move Gant to On Going]], [[TFS update project type feature and change name &status task v1]], [[Update feature properties for task in On Going]], [[Update name millstone when change feature status]]

## What it does
### Chnage to in progress (custom script)
Logs into XOG as admin. Selects hammock summary rows (pristask=0) in On Going Feature (type_in 3) and On Going CMM (type_in 6) investments whose linked feature task has parent_feat_stat='2' (Active) and a non-null feat_int, and where some task in the same project with the same feat_int has pristask=1, for_sta=0 and pct>0. For each such row it PUTs p_cmtk_feature_status = '3' (In Progress) to /ppm/rest/v1/projects with body {d:[{p_cmtk_feature_status, _internalId: feat_int}]}, using feat_int as the feature's internal id. It logs the response and parses _internalId.
- **Targets:** ci.type_in IN ('3','6') AND i.is_active=1 AND t.pristask=0 AND ct.parent_feat_stat='2' AND ct.feat_int IS NOT NULL AND EXISTS(task with same feat_int, pristask=1, for_sta=0, pct>0) 
- **Writes:** `Project (feature).p_cmtk_feature_status (cmtk_feature_status)` = '3' (In Progress) [REST]
- **Calls:** PUT /ppm/rest/v1/projects (collection body with _internalId)
- **Hard-coded:** status literals '2' (Active) and '3' (In Progress); type_in ('3','6'); login as 'admin'
- **Issues (agent-reported, verify in the XML):**
  - Join JOIN prtask t ON t.prprojectid = i.id has no pristask filter in the outer query, so a hammock with several non-task rows yields duplicate PUTs for the same feature in one run.
  - The condition ct.parent_feat_stat NOT IN ('5','6') repeats the test already implied by '= 2', so it has no effect.
  - NullPointerException risk: prjGson1._internalId.getAsInt() throws when the response has no _internalId (error body), aborting the loop.
  - Action name typo 'Chnage to in progress'.
  - Status is written on the feature from the hammock's task progress, so a feature status flips as soon as any linked hammock task has progress >0 regardless of its finish or validation state.

### Change to active (custom script)
Logs into XOG as admin. Selects hammock summary rows (pristask=0) in On Going Feature (type_in 3) and On Going CMM (type_in 6) investments whose linked feature task has parent_feat_stat='3' (In Progress), a non-null feat_int, and no task in the same project with the same feat_int that has pristask=1, for_sta=0 and pct>0. For each such row it PUTs p_cmtk_feature_status = '2' (Active) to /ppm/rest/v1/projects with _internalId = feat_int.
- **Targets:** ci.type_in IN ('3','6') AND i.is_active=1 AND t.pristask=0 AND ct.parent_feat_stat='3' AND ct.feat_int IS NOT NULL AND NOT EXISTS(task with same feat_int, pristask=1, for_sta=0, pct>0)
- **Writes:** `Project (feature).p_cmtk_feature_status (cmtk_feature_status)` = '2' (Active) [REST]
- **Calls:** PUT /ppm/rest/v1/projects (collection body with _internalId)
- **Hard-coded:** status literals '3' (In Progress) and '2' (Active); type_in ('3','6'); login as 'admin'
- **Issues (agent-reported, verify in the XML):**
  - Same duplicate-PUT risk from the unfiltered summary-row join.
  - Same NPE on _internalId parse when the response is an error body.
  - Redundant NOT IN ('5','6') clause.
  - The two actions are mutually exclusive by the EXISTS / NOT EXISTS test, so a feature can move at most one step per run; a feature that goes 2 to 3 and back to 2 within one day can still be missed by the 10/13/16 schedule.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Change feature status in project by prcompleate on going - JOB.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
