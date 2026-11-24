---
title: "Create task in feature -Job"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Create_task_in_feature_Job"]
process_code: "Create_task_in_feature_Job"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["task.name", "task.proj_term1"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Create task in feature -Job.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Create task in feature -Job

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Logs in to XOG and selects all odf_ca_features ids except three hard-coded ids.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object and no scheduled job found; runs on demand over all features.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `task.proj_term1` → [[Current Phase Termination Markup change]], [[Release date Feature when edit task]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update original delivery finish date]], [[case4 part2 Ready for Delivery is yes]], [[אכלוס שדה Success at first time ברמת פרויקט]]

## What it does
### gel (custom script)
Logs in to XOG and selects all odf_ca_features ids except three hard-coded ids. For each feature it runs five role queries (SW Engineer, SW QA, System, Customer Support, Application) that return the team assignment (T<teamId>) or pool resource (R<resourceId>) for a fixed resource id, using the hardbook/softbook permission check. It then POSTs 11 standard tasks to /ppm/rest/v1/custFeaturess/{featureId}/tasks, each with p_feature_status 2 or 3, p_fea_bug 1 and one assignedResources entry, and the last task (SW MS Release) is a milestone. It finally PUTs p_proj_term1 = '4039' on the milestone task.
- **Targets:** odf_ca_features where id not in (5138283, 5138312, 5138244)
- **Writes:** `Task.name, p_feature_status, p_fea_bug, assignedResources, isMilestone` = 11 standard task rows per feature [REST] · `Task.p_proj_term1` = 4039 [REST]
- **Calls:** REST POST /ppm/rest/v1/custFeaturess/{id}/tasks (11 per feature); REST PUT /ppm/rest/v1/custFeaturess/{id}/tasks/{taskId}; XOG login and logout
- **Hard-coded:** resource ids 5063443, 5063446, 5063429, 5063432, 5059408; user_id 1 and object_id 664 in permission checks; permission codes ResourceHardBook / ResourceSoftBook; excluded feature ids 5138283, 5138312, 5138244; lookup id 4039 (p_proj_term1)
- **Issues (agent-reported, verify in the XML):**
  - Not idempotent: every run adds 11 more tasks to every feature.
  - rows[0] is used on each role query without a row-count check; if one role returns nothing, the exception stops the loop and the remaining features are skipped.
  - Feature selection has no status filter, so all features are processed.
  - Task response codes are not checked; the _internalId parse fails if a POST fails.
  - Task name 'System Validation on Privet Branch' contains a typo (Private).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Create task in feature -Job.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
