---
title: "Turn on/off Ready For Customer by complete attribute"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["Turn on/off Ready For Customer by complete attribute", "turnOnoffReadyForCustomer"]
process_code: "turnOnoffReadyForCustomer"
mode: Active
primary_object: "Task"
trigger: auto-start
start_event: update
schedule: []
prd_stage: E
watches: ["parent.type_in", "task.proj_term1", "task.prpctcomplete"]
writes_events: ["project.cust_ready"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Turn on_off Ready For Customer by complete attribute.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Turn on/off Ready For Customer by complete attribute

Camtek **Active** process · object **Task** · auto-start on **update** of Task · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Looks up the triggering task where proj_term1 = 4039, its feature (feat_int) is feature_type 1 or 4 (CMM Feature or CMM Bug), and its project is type_in 6 and active.

## Trigger
Start condition (verbatim from dev):
```
( ( ( ( ( Project (Task Investment) Camtek Investment Type = 'On Going CMM' ) and ( Task Ready For Delivery != 'No' ) ) and ( Task Ready For Delivery != null ) ) and ( Task % Complete != Task % Complete [Previous Value] ) ) and ( ( ( Task % Complete = 1 ) and ( Task % Complete [Previous Value] != 1 ) ) or ( ( Task % Complete != 1 ) and ( Task % Complete [Previous Value] = 1 ) ) ) )
```

In words: Fires when the delivery task of an On Going CMM project crosses the 100 percent boundary in either direction.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `task.proj_term1` ← [[Create task in feature -Job]], [[Feature Backlog]]
- `task.prpctcomplete` ← [[Change complete to 100 in On Leave tasks - JOB]], [[Change status from TFS to clatiry - JOB]], [[Change status from TFS to clatiry task of project On Going- JOB]], [[Move Gant to On Going]], [[Move Gant to On Going Status 2 CMM- JOB]], [[Move Gant to On Going Status 2- JOB]], [[Move project feature to Non Active and create tasks - JOB]], [[Population of the Validation - JOB]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Update milestone on in Going and CMM]], [[Update project feature from task summery project On Going -JOB]], [[import task from feature to project]]

## What it does
### gel (custom script)
Looks up the triggering task where proj_term1 = 4039, its feature (feat_int) is feature_type 1 or 4 (CMM Feature or CMM Bug), and its project is type_in 6 and active. If the task is at 100 percent the result is true, otherwise false. If exactly one row matches it PUTs p_cust_ready with that result on the feature project.
- **Targets:** odf_ca_task.proj_term1 = 4039 AND p.feature_type IN ('4','1') AND oi.type_in = '6' AND i.is_active = 1 AND prid = trigger
- **Writes:** `Project.cust_ready (p_cust_ready)` = true when the delivery task is 100 percent, else false [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects (d array)
- **Hard-coded:** proj_term1 = 4039 (lookup id); feature_type '1','4'; type_in '6'; login user 'admin'
- **Issues (agent-reported, verify in the XML):**
  - Writes a SQL boolean into an unquoted JSON value; depends on driver rendering.
  - Skips the update silently when the lookup returns zero or more than one row (row count must equal 1).
  - Session id is logged at INFO level (debug_flag defaults to 1).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Turn on_off Ready For Customer by complete attribute.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
