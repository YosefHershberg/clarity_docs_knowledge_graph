---
title: "Copy staff to project staff on project"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["CopyStaff"]
process_code: "CopyStaff"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["project.project_staff"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Copy staff to project staff on project.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Copy staff to project staff on project

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Logs in to XOG and runs one SQL statement over all investments that are not in PRLOCK.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object and no scheduled job found in _Scheduled Jobs.xml; runs on demand.

## What it does
### gel (custom script)
Logs in to XOG and runs one SQL statement over all investments that are not in PRLOCK. For each, it builds the desired staff list as a JSON array of resource ids: active, non-hidden team members from prteam, the project manager (resolved through srm_resources.user_id), and active members of security groups with group_code in ('10','14','13'). It compares that list (sorted, distinct) with the existing project_staff values in ODF_MULTI_VALUED_LOOKUPS and returns only the projects where they differ. For each, it PUTs /ppm/rest/v1/projects/{id} with p_project_staff set to the array.
- **Targets:** inv_projects / INV_INVESTMENTS rows not in PRLOCK where the computed staff set differs from ODF_MULTI_VALUED_LOOKUPS object 'project' attribute 'project_staff'
- **Writes:** `Project.project_staff` = JSON array of resource ids (team + manager + group members) [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects/{id}
- **Hard-coded:** security group codes '10', '14', '13'
- **Issues (agent-reported, verify in the XML):**
  - Header comment describes an autoschedule procedure that this script does not perform (copy-paste).
  - Logs reference Qpredecssor, which is not defined in this script.
  - The query is not limited by investment type or template status, so every unlocked investment is compared on each run.
  - Relies on PostgreSQL array and JSON functions (array_agg, json_array_elements_text, ||).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Copy staff to project staff on project.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
