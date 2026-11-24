---
title: "create action item on project 1.3"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["create_Acion_item_by_manager"]
process_code: "create_Acion_item_by_manager"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: []
writes_events: ["project.test_resources"]
writes_sql: ["project.test_projec_this_nul"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/create action item on project 1.3.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# create action item on project 1.3

Camtek **Active** process · object **Project** · auto-start on **update** of Project

> Logs in to XOG and runs SQL that returns the SRM resource ids of the managers (srm_resources.manager_id mapped to user_id) of the project's team members, where the team member has a role or a defined team, as a quoted comma list.

## Trigger
**No start condition** — starts on every update event of the object.

In words: Fires on every update of a Project (no start condition is set); singleton is true so a second run does not start while one is running.

Flow: START runs the gel action. Post-conditions: if Project.thisProject test projec this null = 1 go to FINISH; if != 1 go to send_action_item. send_action_item runs a manual Action Item step (assignees 'test resources') and then a gel action, then FINISH.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.test_projec_this_nul`

## What it does
### GEL (custom script)
Logs in to XOG and runs SQL that returns the SRM resource ids of the managers (srm_resources.manager_id mapped to user_id) of the project's team members, where the team member has a role or a defined team, as a quoted comma list. If that list is null it sets odf_ca_project.test_projec_this_nul = 1, otherwise 0. It then PUTs /ppm/rest/v1/projects with a body of p_test_resources = [manager ids] and _internalId = project id.
- **Targets:** managers (SRM_RESOURCES.ID) of MANAGER_ID values for PRTEAM members of gel_objectInstanceId with PR.prIsRole = 1 or DEFINED_TEAM_ID not null and MANAGER_ID not null
- **Writes:** `Project.test_projec_this_nul` = 1 if no manager found, else 0 [SQL, no event] · `Project.test_resources` = JSON array of manager resource ids [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects; XOG login and logout
- **Issues (agent-reported, verify in the XML):**
  - Runs on every Project update with no condition, and its own REST PUT writes a Project attribute, so the process re-fires itself after each run (singleton stops only concurrent runs).
  - Attribute names p_test_resources and test_projec_this_nul and the assignee group 'test resources' look like test leftovers.
  - MANGER_ID.rows[0] is dereferenced without a row-count check.
  - Log line prjGson is referenced but this script defines prjGson1.
  - XOG login and logout are performed only around a REST call.

### action (manual)
A manual Action Item step with subject and assignees 'test resources', available actions Approved, Rejected, Done, Escalate, Resolved and Resubmit, and an option to make the item available to other steps. It is reached only when the START post-condition finds a manager (test_projec_this_nul != 1).
- **Targets:** not applicable (manual step)
- **Calls:** Action Item notification to assignees
- **Hard-coded:** assignees group 'test resources'
- **Issues (agent-reported, verify in the XML):**
  - Assignee is a test group name, not a project role.

### gel (custom script)
Logs in to XOG and writes the log line 'send action item'. It performs no data change and no REST call.
- **Targets:** not applicable
- **Calls:** XOG login
- **Issues (agent-reported, verify in the XML):**
  - No-op script: it only logs, so the step adds an XOG login with no effect.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/create action item on project 1.3.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
