---
title: "Mange Calender resource- create"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Mange_Calender_resource_crea"]
process_code: "Mange_Calender_resource_crea"
mode: Active
primary_object: "On Leave"
trigger: auto-start
start_event: create
schedule: []
prd_stage: none
watches: ["on_leave.active", "on_leave.finish_date", "on_leave.resource_name", "on_leave.start_date"]
writes_events: ["on.name", "task.task"]
writes_sql: ["resource.exception"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Mange Calender resource- create.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Mange Calender resource- create

Camtek **Active** process · object **On Leave** · auto-start on **create** of On Leave (one instance per event)

> Reads the resource full name for the leave (srm_resources joined on user_id = resorce_name) and PUTs /ppm/rest/v1/custOnLeaves with name = that full name on the On Leave record.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( On Leave Resource Name != null ) and ( On Leave Start Date != null ) ) and ( On Leave Finish Date != null ) ) and ( On Leave Active = 1 ) ) and ( On Leave Start Date <= On Leave Finish Date ) )
```

In words: Starts when an active On Leave record with a resource and start/finish dates (start on or before finish) is created.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `resource.exception`

## What it does
### change name (custom script)
Reads the resource full name for the leave (srm_resources joined on user_id = resorce_name) and PUTs /ppm/rest/v1/custOnLeaves with name = that full name on the On Leave record. The action logs in to XOG and logs out at the end.
- **Targets:** odf_ca_on_leave OL JOIN srm_resources R ON R.user_id = OL.resorce_name WHERE OL.id = gel_objectInstanceId.
- **Writes:** `On Leave.name` = resource full name [REST]
- **Calls:** REST PUT /ppm/rest/v1/custOnLeaves; XOG login and Logout
- **Issues (agent-reported, verify in the XML):**
  - Rename fires an update event on On Leave; the Mange Calender resource update trigger (Active change) does not match, so no loop
  - A reference to an undefined SuperException variable is used in a check

### non_work (custom script)
Same calendar logic as the update process: crv_calendar_fct days with FTE conversion not '1' are grouped by month and each month POSTs projmgr.makeNonWorkday to the /niku/nu UI action for calendar 9 and the resource. The XOG logout is inside the per-month loop.
- **Targets:** On Leave row with generate_series of leave days where FTE conversion <> '1'.
- **Writes:** `Resource calendar.exception days in calendar 9` = non-work day [REST, no event]
- **Calls:** POST /niku/nu?action=projmgr.makeNonWorkday (UI action); XOG SOAP Logout (inside loop)
- **Hard-coded:** calendarid 9; baseCalendar=Standard
- **Issues (agent-reported, verify in the XML):**
  - XOG logout inside the loop
  - Schema name spliced into SQL text

### Create task (custom script)
Same task-creation logic as the update process, but the task name is the lookup caption for the leave type (cmn_lookups_v, lookup_type ON_LEAVE, on_le). POSTs /ppm/rest/v1/custCmnTeamInvs/{team}/tasks with p_leave_id, dates, assignedResources (first assignable id), isLocked true and p_on_leave.
- **Targets:** odf_ca_on_leave l JOIN srm_resources r JOIN odf_ca_resource cr JOIN inv_investments (cmn_team_inv) WHERE l.id = gel_objectInstanceId; assignable IDs as in the update process.
- **Writes:** `Task.task on team investment: name, p_leave_id, startDate, finishDate, assignedResources, isLocked, p_on_leave` = name = ON_LEAVE lookup caption [REST]
- **Calls:** REST POST /ppm/rest/v1/custCmnTeamInvs/{teamId}/tasks
- **Hard-coded:** lookup_type 'ON_LEAVE'; isLocked true; permission object_id 664; user_id = 1 in security checks
- **Issues (agent-reported, verify in the XML):**
  - assignedResources uses rows[0] only; a missing assignee breaks the call
  - Task name source differs from the update process (lookup here, fixed text there)

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Mange Calender resource- create.gel.xml` — 3 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
