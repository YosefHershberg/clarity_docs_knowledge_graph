---
title: "Update name millstone when change feature status"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Update_name_millstone"]
process_code: "Update_name_millstone"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: A
watches: ["project.cmtk_feature_status", "project.is_active", "project.type_in"]
writes_events: ["task.name"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update name millstone when change feature status.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update name millstone when change feature status

Camtek **Active** process · object **Project** · auto-start on **update** of Project · PRD [[Feature Lifecycle#Stage A — Open and manage a feature as a feature|stage A]]

> Logs in and selects the feature project's tasks with phase_milestone 1 or 2.

## Trigger
Start condition (verbatim from dev):
```
( ( ( Project Camtek Investment Type = 'Feature' ) and ( Project Feature Status != Project Feature Status [Previous Value] ) ) and ( Project Active = 1 ) )
```

In words: Fires when an active Feature-type project's Feature Status changes.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `project.cmtk_feature_status` ← [[Change feature status in project by prcompleate on going - JOB]], [[Move Gant to On Going]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]]

## What it does
### gel (custom script)
Logs in and selects the feature project's tasks with phase_milestone 1 or 2. It builds a new name for each: 'Ready For Validation - TFS No. <tfs_num> Status <status name>' for phase 1, or 'Feature Completion - TFS No. <tfs_num> Status <status name>' for phase 2, where the status name is looked up from CAMTEK_FEATURE_STATUS. It PUTs the new name on each milestone task and parses the response for _internalId.
- **Targets:** tasks of the feature project with odf_ca_task.phase_milestone in ('1','2')
- **Writes:** `Task (phase milestone).name` = 'Ready For Validation - TFS No. X Status Y' or 'Feature Completion - TFS No. X S [REST]
- **Calls:** REST PUT ppm/rest/v1/projects/{featureId}/tasks/{taskId}
- **Hard-coded:** phase_milestone '1' and '2' labels; lookup type CAMTEK_FEATURE_STATUS; language 'en'
- **Issues (agent-reported, verify in the XML):**
  - If tfs_num is null the concatenation is null and the name is sent as an empty string.
  - The response is parsed with prjGson1._internalId.getAsInt() with no guard, so an error response throws inside the loop.
  - Only quotes and backslashes are escaped in the status name; other characters are not JSON-escaped.
  - No XOG logout is performed.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update name millstone when change feature status.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
