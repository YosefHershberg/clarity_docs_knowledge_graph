---
title: "Update feature properties for task in On Going"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Update_feature_propertiesV3"]
process_code: "Update_feature_propertiesV3"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: E
watches: ["project.cmtk_feature_status", "project.commitment_date", "project.customer_camtek", "project.feat_init", "project.move_yn", "project.name", "project.odf_assoc_parent", "project.project_priority", "project.project_source", "project.sw_version", "project.type_in", "project.valid_ready"]
writes_events: ["task.commitment_date", "task.cust_ready1", "task.customer_camtek", "task.feat_init1", "task.feature_priority", "task.name", "task.orig_tfstask", "task.parent_feat_stat", "task.parentest_", "task.project_source", "task.sw_version", "task.valid_ready1"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update feature properties for task in On Going.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Update feature properties for task in On Going

Camtek **Active** process · object **Project** · auto-start on **update** of Project · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Logs in and reads the feature project's tfs_num, name, formatted commitment date, feature status, SW version, priority, orig_tfs, initiator (blanked when the user is not ACTIVE or LOCK), customer, valid_ready and cust_ready flags, parent, and project source.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( ( Project Moved To On Going = 1 ) and ( ( ( ( ( ( ( Project Feature Status != Project Feature Status [Previous Value] ) or ( Project Commitment Date != Project Commitment Date [Previous Value] ) ) or ( Project SW Version != Project SW Version [Previous Value] ) ) or ( Project Ready for Validation != Project Ready for Validation [Previous Value] ) ) or ( Project Feature Initiator != Project Feature Initiator [Previous Value] ) ) or ( Project Project Initiator != Project Project Initiator [Previous Value] ) ) or ( Project Project Priority != Project Project Priority [Previous Value] ) ) ) or ( Project Customer != Project Customer [Previous Value] ) ) or ( Project Project Name != Project Project Name [Previous Value] ) ) or ( ( Project Parent != Project Parent [Previous Value] ) and ( Project Camtek Investment Type = 'Feature' ) ) ) or ( Project SW Version != Project SW Version [Previous Value] ) )
```

In words: Fires on a project update when (Moved To On Going = 1 and one of feature status, commitment date, SW version, ready for validation, feature initiator, project initiator or priority changed), or when customer changed, or when name changed, or when parent changed on a Feature, or when SW version changed. Only the first group is gated by Moved To On Going.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `project.cmtk_feature_status` ← [[Change feature status in project by prcompleate on going - JOB]], [[Move Gant to On Going]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]]
- `project.feat_init` ← [[Create task from feature template to project feature V1]], [[Create task from feature template to project feature test]]
- `project.move_yn` ← [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move Gant to On Going Status 3 CMM- JOB]], [[Move Gant to On Going Status 3- JOB]], [[Move project feature to Non Active and create tasks - JOB]]
- `project.name` ← [[Feature Backlog new]]
- `project.valid_ready` ← [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]]

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.commitment_date` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]
- `task.parent_feat_stat` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]
- `task.project_source` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]
- `task.valid_ready1` → [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]]

## What it does
### gel (custom script)
Logs in and reads the feature project's tfs_num, name, formatted commitment date, feature status, SW version, priority, orig_tfs, initiator (blanked when the user is not ACTIVE or LOCK), customer, valid_ready and cust_ready flags, parent, and project source. It also runs an assigned_group query whose result is never used. It then selects every task whose odf_ca_task.feat_int equals this project id and PUTs each one: name (feature name for summary rows, pristask 0; unchanged for leaf rows) plus the feature-derived p_ fields (valid_ready1, cust_ready1, feat_init1, SW_version, Feature_priority, commitment_date, parent_Feat_stat, orig_tfstask, Customer_camtek, parenTest_, project_source).
- **Targets:** tasks where odf_ca_task.feat_int = this project id (all rows, no change detection)
- **Writes:** `Task.name (summary rows only)` = feature name, regex-stripped of quotes and backslashes [REST] · `Task.p_valid_ready1` = feature valid_ready as the string 'true' or 'false' [REST] · `Task.p_cust_ready1` = feature cust_ready as a raw boolean [REST] · `Task.p_feat_init1` = feature initiator id if the user is active, else null [REST] · `Task.p_SW_version` = feature sw_version or null [REST] · `Task.p_Feature_priority` = feature project_priority or null [REST] · `Task.p_commitment_date` = commitment date as yyyy-MM-ddT00:00:00, or empty string [REST] · `Task.p_parent_Feat_stat` = feature cmtk_feature_status or null [REST] · `Task.p_orig_tfstask` = feature orig_tfs or empty string [REST] · `Task.p_Customer_camtek` = feature customer_camtek (only when not empty) [REST] · `Task.p_parenTest_` = feature parent_id or null [REST] · `Task.p_project_source` = feature project_source or null [REST]
- **Calls:** REST PUT ppm/rest/v1/projects/{prprojectid}/tasks/{prid}, one per linked task
- **Hard-coded:** admin login; p_parenTest_ attribute name; name regex strips quotes, backslash and tabs
- **Issues (agent-reported, verify in the XML):**
  - Operator precedence: the customer, name, parent-on-feature and SW-version clauses sit outside the Moved To On Going gate, so they fire for projects that are not on-going.
  - SW Version is tested twice in the condition.
  - Boolean types are mixed: valid_ready is sent as a quoted string while cust_ready is sent as a raw boolean.
  - assigned_group is queried and never used.
  - Every linked task is rewritten on each trigger, with no change detection.
  - No XOG logout is performed.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update feature properties for task in On Going.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
