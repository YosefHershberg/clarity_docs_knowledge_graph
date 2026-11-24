---
title: "Hold in Task"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["holdInTask"]
process_code: "holdInTask"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["parent.odf_object_code", "task.hold_task"]
writes_events: ["task.copy", "task.dependencies", "task.name"]
writes_sql: []
creates_tasks: true
gel_file: "25 - Camtek/GEL Scripts/Hold in Task.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Hold in Task

Camtek **Active** process · object **Task** · auto-start on **update** of Task

> Loads the held task and its active parent project (odf_ca_inv, odf_ca_project, PRTASK, INV_INVESTMENTS).

## Trigger
Start condition (verbatim from dev):
```
( ( ( Task Hold Task = 1 ) and ( Task Hold Task [Previous Value] != 1 ) ) and ( Investment (Task Parent) Object = 'Project' ) )
```

In words: Starts when a Task's Hold Task flag changes to 1 and its parent investment is a Project.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task create` → [[change name by on leave in task]], [[create task - tfs project type On going]], [[create task - tfs project type feature]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### gel (custom script)
Loads the held task and its active parent project (odf_ca_inv, odf_ca_project, PRTASK, INV_INVESTMENTS). POSTs /ppm/rest/v1/copy/projects/{project}/tasks with resourceIDs = [held task] and copySameTypeChildren 0 to create a copy, then sleeps 4 s and locates the copy (same project and name, latest CREATED_DATE). Dependencies are re-created on the copy: successors (PRDEPENDENCY where predecessor = held task) and predecessors (where successor = held task) through taskDependencies POSTs with the copied dependencyType and depRelationship '1'. The copy is then PUT with name = original name + ' Continue', startDate = tomorrow, finishDate = held task's finish, and etc = the copy's prduration from ODF_TASK_V2.
- **Targets:** PRTASK WHERE prid = gel_objectInstanceId, joined to active project investments; copy = PRTASK in same project with the same name and MAX(CREATED_DATE).
- **Writes:** `Task.copy of held task (created by copy endpoint)` = copy of held task, same project [REST] · `Task.dependencies on the copy` = dependencyType copied from PRDEPENDENCY, depRelationship '1' [REST] · `Task.name, startDate, finishDate, etc on the copy` = name = original + ' Continue'; startDate = tomorrow; finishDate = held task fini [REST]
- **Calls:** REST POST /ppm/rest/v1/copy/projects/{id}/tasks; REST POST /ppm/rest/v1/projects/{id}/tasks/{id}/taskDependencies (per dependency); REST PUT /ppm/rest/v1/projects/{id}/tasks/{id} (copy); util:sleep 4000 ms
- **Hard-coded:** suffix ' Continue'; 9-hour offset in NOW() - INTERVAL '9 hours'; depRelationship '1'; copySameTypeChildren 0; sleep 4000 ms; inv.ODF_OBJECT_CODE = 'project'
- **Issues (agent-reported, verify in the XML):**
  - Copy is found by name plus latest CREATED_DATE; a same-named task created during the 4 s sleep can be picked instead
  - Task name is interpolated into SQL text without escaping; names containing an apostrophe break the query
  - Copy may inherit Hold Task = 1 if custom attributes are copied, which would re-fire this same trigger (not verified)
  - PUT responses are only logged; the dependency and rename steps run even if an earlier POST failed
  - Timezone handled by a fixed 9-hour shift

### gel2 (custom script)
Logs in to XOG, reads the held task again (odf_ca_inv / PRTASK by gel_objectInstanceId), and PUTs the original task with name = original name + ' Before Hold', percentComplete '1.0000' (string) and finishDate = today (date from NOW() minus 9 hours). The ETC/prestsum/ETC_Save logic in the script is inside a comment block and does not run.
- **Targets:** PRTASK WHERE prid = gel_objectInstanceId in an active project investment.
- **Writes:** `Task.name, percentComplete, finishDate on the original task` = name + ' Before Hold'; percentComplete '1.0000'; finishDate = today [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects/{id}/tasks
- **Hard-coded:** suffix ' Before Hold'; percentComplete '1.0000'; 9-hour offset
- **Issues (agent-reported, verify in the XML):**
  - percentComplete is sent as a quoted string
  - Original task is renamed on every hold, so repeated holds stack suffixes
  - XOG login with no logout in this script

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Hold in Task.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
