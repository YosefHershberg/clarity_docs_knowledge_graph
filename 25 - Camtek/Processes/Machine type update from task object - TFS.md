---
title: "Machine type update from task object - TFS"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["MachineTypeUpdateTask"]
process_code: "MachineTypeUpdateTask"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: A
watches: ["parent.type_in", "task.machine_type", "task.pristask", "task.tfs_tasknum", "task.tool_required"]
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Machine type update from task object - TFS.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Machine type update from task object - TFS

Camtek **Active** process · object **Task** · auto-start on **update** of Task · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> Selects this task (prid = the triggering task) when it has a TFS number and is not a phase milestone, with its machine_type code and tool_required flag, and resolves the MACHINE_TYPE name.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( ( Task Tool Required != Task Tool Required [Previous Value] ) and ( Task TFS Number != null ) ) and ( Task TFS Number != '' ) ) and ( ( ( Project (Task Investment) Camtek Investment Type = 'Feature' ) or ( Project (Task Investment) Camtek Investment Type = 'On Going CMM' ) ) or ( Project (Task Investment) Camtek Investment Type = 'On Going Feature' ) ) ) and ( Task Is Task = 1 ) ) or ( ( ( ( ( ( ( ( Task Tool Required = 1 ) and ( Task Machine Type != null ) ) and ( Task Machine Type [Previous Value] = null ) ) and ( Task TFS Number != null ) ) and ( Task TFS Number != '' ) ) and ( ( ( Project (Task Investment) Camtek Investment Type = 'Feature' ) or ( Project (Task Investment) Camtek Investment Type = 'On Going CMM' ) ) or ( Project (Task Investment) Camtek Investment Type = 'On Going Feature' ) ) ) and ( Task Is Task = 1 ) ) and ( Task Machine Type != Task Machine Type [Previous Value] ) ) )
```

In words: Fires on task update when Tool Required changes (TFS number set, parent Feature or On Going CMM or On Going Feature), or when Tool Required is 1 and Machine Type is newly set and changed (same parent types). Singleton.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.machine_type` ← [[Machine type update from project object]]
- `task.tfs_tasknum` ← [[Create task from feature template to project feature V1]], [[TFS - delete task from project type On Going]], [[TFS - delete task from project type feature]], [[create task - tfs project type On going]], [[create task - tfs project type feature]]

## What it does
### Copy value Machin type to TFS (custom script)
Selects this task (prid = the triggering task) when it has a TFS number and is not a phase milestone, with its machine_type code and tool_required flag, and resolves the MACHINE_TYPE name. It PATCHes (POST with X-HTTP-Method-Override) the ADO work item with Camtek.MachineType = the machine type name when tool_required = 1, or an empty string when tool_required = 0. Clarity is not written.
- **Targets:** prtask.prid = triggering task AND pristask = 1 AND phase_milestone blank AND tfs_tasknum not null and not blank (no investment-type filter in the SQL)
- **Azure DevOps:** PATCH workitems/{tfs_tasknum}: add /fields/Camtek.MachineType = name (tool_required 1) or '' (tool_required 0)
- **Calls:** PATCH ADO workitems/{tfs_tasknum} (method override)
- **Hard-coded:** Azure DevOps org AzCamtek, project Falcon, api-version 7.1-preview.3
- **Issues (agent-reported, verify in the XML):**
  - The investment-type restriction lives only in the start condition; the SQL joins the investment tables but does not filter on them.
  - Clears Camtek.MachineType with an empty string when tool_required = 0, while the project-side process never clears it; the two paths disagree.
  - The start condition repeats the Machine Type != Previous Value test in both branches, which is hard to verify and easy to break.
  - Bearer token is hardcoded in the script.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Machine type update from task object - TFS.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
