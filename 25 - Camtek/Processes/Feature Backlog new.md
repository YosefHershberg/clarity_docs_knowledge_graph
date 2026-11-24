---
title: "Feature Backlog new"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Feature_Backlog_new"]
process_code: "Feature_Backlog_new"
mode: Active
primary_object: "Feature Backlog"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["features.backlog", "project.name", "task.name"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Feature Backlog new.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Feature Backlog new

Camtek **Active** process · object **Feature Backlog** · on demand / manual

> Reads the odf_ca_backlog row for the triggering record (feature_proj, Project_browse, new_proj, feature_prio and the sw_*/validation flags).

## Trigger
No auto-start. Run by hand (or by another process).

In words: No start condition; runs on demand (no scheduled job in _Scheduled Jobs.xml references it).

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.name` → [[TFS update project type feature and change name &status task v1]], [[Update feature properties for task in On Going]]

## What it does
### gel (custom script)
Reads the odf_ca_backlog row for the triggering record (feature_proj, Project_browse, new_proj, feature_prio and the sw_*/validation flags). If no project code is set yet, it POSTs /ppm/rest/v1/projects to create a project named from name_project with p_PROJECT_PRIORITY = feature_prio, then reads that project's code via SQL. It POSTs a feature-level task (feature_description) under the project, then for each non-zero flag POSTs a child task under it. Finally it imports a backlog customObjectInstance through XOG SOAP (proj_id, proj_link, feature_stat) and logs out of XOG.
- **Targets:** odf_ca_backlog WHERE id = gel_objectInstanceId; child-task list = the non-zero sw_*/validation columns of that row.
- **Writes:** `Project.name, p_PROJECT_PRIORITY` = new project named from new_proj (or name of linked project); priority = feature_ [REST] · `Task.name (feature task), then child tasks with parentTask, p_feature_status, p_fea_bug` = feature_description; child names listed in summary; p_feature_status 2 for dev f [REST] · `Features.backlog customObjectInstance: proj_id, proj_link, feature_stat` = project code; XOG /pm/#/project/<id>/details link; feature_stat 3 [XOG]
- **Calls:** REST POST /ppm/rest/v1/projects (only when no project code); REST POST /ppm/rest/v1/projects/{id}/tasks (feature task, then one per non-zero flag); XOG SOAP import of customObjectInstance backlog; XOG Logout
- **Hard-coded:** task names: SW Development, SW Development on Tool, SW Integration on tool, SW Automated Test, System Validation on RC branch, Application/Support Validation on RC branch, SW QA Validation on Rel branch, SW Merge to Release version, SW QA Validation on Rel Branch, SW MS Release; p_feature_status 2 and 3; p_fea_bug 1; feature_stat 3; XOG header version 16.3.0.1516
- **Issues (agent-reported, verify in the XML):**
  - REST responses are parsed but a failed POST does not stop the rest of the script
  - Child-task body is a shared variable rebuilt per flag inside the loop; correctness depends on the if-chain covering every flag name
  - feature_status values are hardcoded, not derived from the backlog status
  - CAST(Project_browse AS INTEGER) assumes the column holds an integer id

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Feature Backlog new.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
