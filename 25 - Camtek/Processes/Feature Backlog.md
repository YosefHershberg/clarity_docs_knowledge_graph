---
title: "Feature Backlog"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Feature_Backlog"]
process_code: "Feature_Backlog"
mode: Active
primary_object: "Feature Backlog"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["project.new", "project.proj_id", "project.sub", "project.territory_cam", "task.name", "task.proj_term1"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Feature Backlog.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Feature Backlog

Camtek **Active** process · object **Feature Backlog** · on demand / manual

> Reads the Feature Backlog record (odf_ca_backlog by gel_objectInstanceId) and POSTs a new project to /ppm/rest/v1/projects with name, description, p_Project_type 4, p_SW_version, optional p_Customer_camtek, associatedParent and p_PROJECT_PRIORITY.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Started on demand from a Feature Backlog custom object instance (ON_DEMAND, no start condition).

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.territory_cam` → [[TFS update project type feature and change name &status task v1]]
- `task.proj_term1` → [[Current Phase Termination Markup change]], [[Release date Feature when edit task]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update original delivery finish date]], [[case4 part2 Ready for Delivery is yes]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### gel (custom script)
Reads the Feature Backlog record (odf_ca_backlog by gel_objectInstanceId) and POSTs a new project to /ppm/rest/v1/projects with name, description, p_Project_type 4, p_SW_version, optional p_Customer_camtek, associatedParent and p_PROJECT_PRIORITY. It then PUTs p_territory_cam and p_department_cam on the new project and, if a parent project is set on the backlog record, POSTs the new project as a sub-project under it. It creates a summary task named '<name> Feature' and, for each non-zero SW/validation field on the record, creates a task with a fixed assignee (and status 2 or 3); the SW MS field creates a milestone that gets p_proj_term1 = 4039. It then reads the milestone's finish date, derives a release month string (day under 20 uses that month, otherwise the next month), and PUTs it to p_Release_date_string. If no error occurred, it writes proj_id, proj_link and feature_stat = 3 back to the backlog custom object through XOG.
- **Targets:** odf_ca_backlog where id = gel_objectInstanceId; for task creation, the non-zero fields of that same row (UNION ALL over 10 columns); release date from prtask joined to odf_ca_task with proj_term1 = 4039 for the new project
- **Writes:** `Project.new project (name, description, p_Project_type, p_SW_version, p_Customer_camtek, associatedParent, p_PROJECT_PRIORITY)` = created from backlog fields [REST] · `Project.p_territory_cam, p_department_cam, p_Release_date_string` = from backlog record and milestone finish date [REST] · `Project.sub-project link` = new project under parent project_browse [REST] · `Task.name, parentTask, p_feature_status, p_fea_bug, assignedResources, isMilestone` = summary task plus one task per non-zero field [REST] · `Task.p_proj_term1` = 4039 on the SW MS Release milestone [REST] · `Feature Backlog.proj_id, proj_link, feature_stat` = new project code, project details URL, 3 [XOG]
- **Calls:** REST POST /ppm/rest/v1/projects; REST PUT /ppm/rest/v1/projects; REST POST /ppm/rest/v1/projects/{parent}/tasks (sub-project); REST POST /ppm/rest/v1/projects/{new}/tasks (summary and tasks); REST PUT /ppm/rest/v1/projects/{new}/tasks/{milestone}; XOG customObjectInstance write for backlog
- **Hard-coded:** p_Project_type 4; assignee resource ids R5063407, R5068401, R5063414, R5063416, R5066431; lookup id 4039; feature_stat 3; task names for each field
- **Issues (agent-reported, verify in the XML):**
  - Not idempotent: each run creates another project and task set.
  - Response codes are not checked after the project POST; _internalId.getAsInt fails if the POST fails, which aborts the script before the backlog write-back.
  - The release-date query logs task_Delivery.rows[0] before checking the row count, so an empty result raises an error and skips the backlog write-back.
  - TO_CHAR 'Month' pads the month name, so p_Release_date_string can contain trailing spaces.
  - Variables Project_browse (new project id) and project_browse (backlog parent) differ only by case and are easy to confuse.
  - Task assignees are fixed resource ids, unlike Create task in feature -Job which resolves them by role.
  - The task list is not the same as the list in Create task in feature -Job (for example 'Application/Support Validation' is one task here and two there).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Feature Backlog.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
