---
title: "Move feature and task when change Feature Type"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["MoveFeatureAndTask"]
process_code: "MoveFeatureAndTask"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: C
watches: ["project.feature_type", "project.is_active", "project.tfs_num", "project.type_in"]
writes_events: []
writes_sql: []
creates_tasks: true
gel_file: "25 - Camtek/GEL Scripts/Move feature and task when change Feature Type.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Move feature and task when change Feature Type

Camtek **Active** process · object **Project** · auto-start on **update** of Project · PRD [[Feature Lifecycle#Stage C — Feature becomes a hammock|stage C]]

> Logs in to XOG as admin via UserSessionControllerFactory and reads the XOG URL from properties.xml.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( Project Camtek Investment Type = 'Feature' ) and ( Project Active = 1 ) ) and ( ( ( ( ( ( Project Feature Type = 'Configurator' ) or ( Project Feature Type = 'Secs Gem' ) ) or ( Project Feature Type = 'DevOnly' ) ) or ( Project Feature Type = null ) ) and ( ( Project Feature Type [Previous Value] = 'CMM Bug' ) or ( Project Feature Type [Previous Value] = 'CMM Feature' ) ) ) or ( ( ( ( ( Project Feature Type [Previous Value] = 'Configurator' ) or ( Project Feature Type [Previous Value] = 'Secs Gem' ) ) or ( Project Feature Type [Previous Value] = 'DevOnly' ) ) or ( Project Feature Type [Previous Value] = null ) ) and ( ( Project Feature Type = 'CMM Bug' ) or ( Project Feature Type = 'CMM Feature' ) ) ) ) ) and ( Project TFS Number != '' ) ) and ( Project TFS Number != null ) )
```

In words: Fires on update of an active Feature that has a TFS number when its Feature Type moves between the CMM group (CMM Bug, CMM Feature) and the non-CMM group (Configurator, Secs Gem, DevOnly, empty), in either direction. Start option AUTO_START, singleton true.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `project.tfs_num` ← [[Create task from feature template to project feature V1]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task create` → [[change name by on leave in task]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### gel (custom script)
Logs in to XOG as admin via UserSessionControllerFactory and reads the XOG URL from properties.xml. Selects level-1 tasks (prwbslevel=1) in On Going projects (type_in 3 or 6) whose feat_int points at this feature, and resolves the destination investment: active type_in 6 when the feature type is 1 or 4 (CMM), otherwise active type_in 3. Calls copyTasksTo on the destination with srcProjectID = the On Going project and the task list built from rows[0] only. If the copy returns 200, it re-selects all feature tasks in that On Going project and DELETEs each one from the On Going project.
- **Targets:** odf_ca_task.feat_int = this feature AND prtask.prwbslevel = 1 AND On Going project type_in in (3,6); cleanup query: same feature AND On Going project id = ID_OnGoing (no level filter)
- **Writes:** `Task.(task copy)` = copyTasksTo of the level-1 task rows[0].prid, excludeChildren false, from On Goi [REST] · `Task.(task delete)` = DELETE /projects/{ID_OnGoing}/tasks/{prid} for every feature task found in the O [REST]
- **Calls:** PUT /ppm/rest/v1/private/copyTasksTo/{destination investment id} (srcProjectID = On Going project); DELETE /ppm/rest/v1/projects/{ID_OnGoing}/tasks/{prid} per task, gated on copy HTTP 200
- **Hard-coded:** type_in '6' (On Going CMM destination for feature_type 1 or 4); type_in '3' (On Going destination otherwise); feature_type '1' and '4' (CMM); XOG URL from ../config/properties.xml webServerInstance app
- **Issues (agent-reported, verify in the XML):**
  - Copy body uses only projectData.rows[0].prid, but the cleanup query has no prwbslevel filter and the DELETE loop runs over all matching rows. A second level-1 task in the On Going project would be deleted without being copied.
  - Guard (prjGsonPutT != null or prjGsonPutT != '') is always true at that point, so it adds nothing beyond the HTTP 200 check.
  - Scalar subquery for ID_MOVE_TO_OnGing has no ORDER BY and errors if more than one active type_in 3 or 6 investment exists.
  - Debug logging writes the minted session id and login to the Clarity log when debug_flag is not 0.
  - Feature id is string-interpolated into SQL via gel_objectInstanceId (internal id, low risk, but not parameterised).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Move feature and task when change Feature Type.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
