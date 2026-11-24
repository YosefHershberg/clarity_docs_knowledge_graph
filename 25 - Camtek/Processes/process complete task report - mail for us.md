---
title: "process complete task report - mail for us"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["process_complete_task_report"]
process_code: "process_complete_task_report"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["task.phase_milestone", "task.prpctcomplete", "task.tfs_tasknum"]
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/process complete task report - mail for us.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# process complete task report - mail for us

Camtek **Active** process · object **Task** · auto-start on **update** of Task

> Loads the triggering task (only when last_updated_by = 1, the admin user, and not a milestone) with its project, TFS number, admin, fleg, delete and move flags, and the completion percent (rounded x100).

## Trigger
Start condition (verbatim from dev):
```
( ( ( Task % Complete = 0 ) and ( Task % Complete [Previous Value] = 1 ) ) or ( ( ( ( ( ( Task % Complete = 0.99 ) and ( Task % Complete != Task % Complete [Previous Value] ) ) and ( Task Phase Milestone = null ) ) and ( ( Task Phase Milestone != 'Development Phase End' ) and ( Task Phase Milestone != 'Validation Phase End' ) ) ) and ( Task TFS Number != '' ) ) and ( Task TFS Number != null ) ) )
```

In words: Starts when a task's % Complete drops from 1 to 0, or changes to 0.99 on a non-milestone task with a TFS number and a phase other than Development Phase End or Validation Phase End.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.prpctcomplete` ← [[Change complete to 100 in On Leave tasks - JOB]], [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]], [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]], [[import task from feature to project]]
- `task.tfs_tasknum` ← [[Create task from feature template to project feature V1]], [[TFS - delete task from project type On Going]], [[TFS - delete task from project type feature]], [[create task - tfs project type On going]], [[create task - tfs project type feature]]

## What it does
### Send email (custom script)
Loads the triggering task (only when last_updated_by = 1, the admin user, and not a milestone) with its project, TFS number, admin, fleg, delete and move flags, and the completion percent (rounded x100). If rows exist and the debug parameter is 0 (default), it sends an RTL HTML table email from camtek@proceed.co.il (display name 'Camtek system') to four recipients. The subject is a fixed Hebrew phrase meaning incorrect completion percentage update, followed by the percent value of the first row. No Clarity data is written.
- **Targets:** prtask t JOIN odf_ca_task ot ON ot.id = t.prid JOIN inv_investments i JOIN odf_ca_inv oi WHERE i.is_active = 1 AND t.prid = gel_objectInstanceId AND t.last_updated_by = 1 AND t.prIsMilestone <> 1.
- **Calls:** gel:email to four recipients
- **Hard-coded:** recipients mayad@proceed.co.il; YaaraD@proceed.co.il; MayC@proceed.co.il; AmitS@proceed.co.il; sender camtek@proceed.co.il; last_updated_by = 1; phase names 'Development Phase End' and 'Validation Phase End'; % Complete 0.99; 7-hour timestamp offset
- **Issues (agent-reported, verify in the XML):**
  - Only tasks last updated by user id 1 are reported (hardcoded user)
  - Email is sent unless the debug parameter is set to 1 (default 0), so the default configuration sends mail
  - logicserror is referenced but no catch variable is set in this script
  - Subject uses only the first row's completion value

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/process complete task report - mail for us.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
