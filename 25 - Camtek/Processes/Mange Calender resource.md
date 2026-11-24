---
title: "Mange Calender resource"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Mange_Calender_resource"]
process_code: "Mange_Calender_resource"
mode: Active
primary_object: "On Leave"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["on_leave.active", "on_leave.finish_date", "on_leave.resource_name", "on_leave.start_date"]
writes_events: ["task.task"]
writes_sql: ["resource.exception"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Mange Calender resource.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Mange Calender resource

Camtek **Active** process · object **On Leave** · auto-start on **update** of On Leave

> Finds the leave's calendar days through the schema function crv_calendar_fct (schema looked up in pg_proc), keeping days whose FTE conversion is not '1', grouped by month.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( On Leave Active != On Leave Active [Previous Value] ) and ( On Leave Resource Name != null ) ) and ( On Leave Start Date != null ) ) and ( On Leave Finish Date != null ) ) and ( On Leave Start Date <= On Leave Finish Date ) )
```

In words: Starts when an On Leave record's Active flag changes and it has a resource, start and finish date with start on or before finish.

Flow: START routes on On Leave Active: Active = 1 goes to step non_work; Active = 0 goes to step remove_non_work; otherwise it continues to FINISH. Each routed step runs its calendar action and then its task action.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `resource.exception`

## What it does
### gel_remove_non_work (custom script)
Finds the leave's calendar days through the schema function crv_calendar_fct (schema looked up in pg_proc), keeping days whose FTE conversion is not '1', grouped by month. For each month it POSTs to the /niku/nu UI action projmgr.makeWorkday for calendar 9 and the resource id to set those days back to working. The XOG logout is inside the per-month loop.
- **Targets:** odf_ca_on_leave OL JOIN srm_resources R ON user_id = OL.resorce_name, generate_series over start to finish, WHERE OL.ID = gel_objectInstanceId and FTE conversion <> '1'.
- **Writes:** `Resource calendar.exception days (&dayN=on) in calendar 9` = work day [REST, no event]
- **Calls:** POST /niku/nu?action=projmgr.makeWorkday (UI action, not /ppm/rest); XOG SOAP login and Logout (logout inside loop)
- **Hard-coded:** calendarid 9; baseCalendar=Standard; crv_calendar_fct arguments 'DAYS', 'DEFAULT', 'FTE_CALENDAR'
- **Issues (agent-reported, verify in the XML):**
  - XOG Logout is inside the per-month loop, so later iterations reuse a session that was already logged out (verify)
  - Calendar write is a UI action call, not an object event, so the fires flag is set to false
  - Schema name is spliced into SQL text from a query result

### delete task (custom script)
Finds task(s) whose leave_id equals the leave's code (odf_ca_on_leave.code), then DELETEs /ppm/rest/v1/custCmnTeamInvs/{project}/tasks/{task} using the first row only.
- **Targets:** prtask t JOIN odf_ca_task ot ON ot.id = t.prid WHERE leave_id = (code of On Leave gel_objectInstanceId).
- **Writes:** `Task.task deleted` = delete [REST]
- **Calls:** REST DELETE /ppm/rest/v1/custCmnTeamInvs/{projectId}/tasks/{taskId}
- **Hard-coded:** custCmnTeamInvs resource path
- **Issues (agent-reported, verify in the XML):**
  - Only rows[0] is deleted; if several tasks carry the same leave code the rest remain
  - Response code is checked only for 200 for logging

### non_work (custom script)
Same calendar logic as the remove path, but POSTs projmgr.makeNonWorkday for each month of leave days (FTE conversion not '1') to mark them as non-work for the resource on calendar 9. The XOG logout is inside the per-month loop.
- **Targets:** as in the remove path: On Leave row with generate_series of leave days where FTE conversion <> '1'.
- **Writes:** `Resource calendar.exception days (&dayN=on) in calendar 9` = non-work day [REST, no event]
- **Calls:** POST /niku/nu?action=projmgr.makeNonWorkday (UI action); XOG SOAP login and Logout (logout inside loop)
- **Hard-coded:** calendarid 9; baseCalendar=Standard
- **Issues (agent-reported, verify in the XML):**
  - XOG Logout inside the loop (see remove path)
  - Schema name spliced into SQL text

### create task (custom script)
Reads the leave's resource, team (odf_ca_resource.team_custom) and dates. Collects assignable IDs (team task IDs 'T<prid>' and resource IDs 'R<id>' for resources holding ResourceHardBook/ResourceSoftBook on object 664 and with assgn_pool set) and POSTs a task to /ppm/rest/v1/custCmnTeamInvs/{team}/tasks named 'On Leave' with p_leave_id = leave code, startDate/finishDate, assignedResources = the first assignable id, isLocked true and p_on_leave = on_le.
- **Targets:** odf_ca_on_leave l JOIN srm_resources r ON user_id = l.resorce_name JOIN odf_ca_resource cr JOIN inv_investments (cmn_team_inv) WHERE l.id = gel_objectInstanceId; assignable IDs via prteam, prj_resources and the security views.
- **Writes:** `Task.task on team investment: name, p_leave_id, startDate, finishDate, assignedResources, isLocked, p_on_leave` = name 'On Leave'; p_on_leave = on_le [REST]
- **Calls:** REST POST /ppm/rest/v1/custCmnTeamInvs/{teamId}/tasks
- **Hard-coded:** task name 'On Leave'; isLocked true; permission object_id 664; permission codes ResourceHardBook, ResourceSoftBook; user_id = 1 in security checks
- **Issues (agent-reported, verify in the XML):**
  - assignedResources uses the first assignable id only; if the query returns no rows, rows[0] is null and the call fails
  - Task name is fixed text here, while the create-process uses the lookup name for the same kind of task
  - Security checks are hardcoded to user_id 1 and object 664

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Mange Calender resource.gel.xml` — 4 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
