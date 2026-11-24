---
title: "Arrange Task By Date - project"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["Dependencies_between_tasksP"]
process_code: "Dependencies_between_tasksP"
mode: Active
primary_object: "Project"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: ["task.nextsibling"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Arrange Task By Date - project.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Arrange Task By Date - project

Camtek **Active** process · object **Project** · on demand / manual

> Logs in with the admin session and verifies the object is a Project with type_in 1.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Runs only when started manually (no start condition).

## What it does
### gel (custom script)
Logs in with the admin session and verifies the object is a Project with type_in 1. Reads the distinct WBS_PARSEQ levels of the project ordered deepest first. For each level it reads sibling tasks ordered by PRSTART and PRWBSSEQUENCE with lead and lag, and for each task whose next sibling differs from the current sibling it PUTs nextSibling (first task) or previousSibling (other tasks) to /ppm/rest/v1/projects/{id}/tasks/{prid}. Responses are parsed and logged. Finally it logs out the XOG session via SOAP.
- **Targets:** PRTASK prt with lead/lag over prid ordered by prstart, PRWBSSEQUENCE, joined to a subquery of prid/lead(prid) ordered by prwbssequence, where PRPROJECTID = project and WBS_PARSEQ = level
- **Writes:** `Task.nextSibling / previousSibling (task ordering)` = neighbouring task id from the lead/lag query [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects/{project}/tasks/{task} with nextSibling or previousSibling; SOAP xog Logout
- **Hard-coded:** login user 'admin'; type_in value '1' (only Projects)
- **Issues (agent-reported, verify in the XML):**
  - Sibling logic mixes orderings: lead/lag are ordered by prstart then PRWBSSEQUENCE, while the currentWBS lead used for the change test is ordered by prwbssequence only; the comparison can misjudge neighbours.
  - The object-name CASE mapping includes custCmnTeamInvs and custFeaturess branches that can never run because the query is restricted to type_in 1 and odf_object_code 'project'.
  - Responses are not checked; failures are silently ignored.
  - The restBody variable is reused across iterations and is set separately in each branch; a branch that does not run leaves the previous body in place.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Arrange Task By Date - project.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
