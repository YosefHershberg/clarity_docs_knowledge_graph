---
title: "Population of the Validation - JOB"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Population_of_the_Validation_J"]
process_code: "Population_of_the_Validation_J"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["30 2 * * *"]
prd_stage: E
watches: []
writes_events: ["project.population_of_va", "project.valid_ready", "task.prpctcomplete"]
writes_sql: ["project.population_of_va"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Population of the Validation - JOB.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Population of the Validation - JOB

Camtek **Active** process · object **none** · scheduled job `30 2 * * *` (≈ 17:30 local, job Scheduled) · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Finds feature projects with valid_ready = 0 and a TFS number whose On Going tasks (type_in 3 or 6, pristask = 1, linked by feat_int, feature_status = '2' In Progress) are all at 100 percent.

## Trigger
No auto-start. Started by its scheduled job.

In words: No start condition. Runs daily at 02:30 from the scheduled job 'Population of the Validation - JOB' (cron 30 2 * * *, status Scheduled). Its three actions are Turn On, Turn Off and Reset.

## Can start
Auto-start processes that watch an attribute this process writes through REST/XOG/copyTasksTo (candidates — the full condition must also hold):
- `project.population_of_va` → [[Population of the Validation - AI]]
- `project.valid_ready` → [[Update feature properties for task in On Going]]
- `task.prpctcomplete` → [[Current Phase Termination Markup change]], [[Current Phase complete]], [[Current Phase was complete]], [[Population of the Validation field in the Features object]], [[Population of the Validation field in the Features object On Going]], [[Population of the Validation field in the Features object On Going - change No]], [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]], [[Update task - tfs project type On going new trigert v3]], [[Update task - tfs project type feature new triger v3]], [[case4 current phase G0]], [[case4 part2 Ready for Delivery is yes]], [[process complete task report - mail for us]], [[save baseline auto]], [[update Task when Completed change]], [[update actual by pct complete V2]]

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.population_of_va`

## What it does
### Turn On (custom script)
Finds feature projects with valid_ready = 0 and a TFS number whose On Going tasks (type_in 3 or 6, pristask = 1, linked by feat_int, feature_status = '2' In Progress) are all at 100 percent. For each it PUTs p_valid_ready = true and p_Population_of_Va = '1' on the project collection, sets the Development Phase End milestone (phase_milestone 1) to percentComplete 1, and sends an email.
- **Targets:** odf_ca_project.valid_ready = 0 AND tfs_num not empty AND On Going tasks feature_status = '2' AND pristask = 1, GROUP BY p.id HAVING no task with prpctcomplete <> 1
- **Writes:** `Project.valid_ready` = true [REST] · `Project.population_of_va` = '1' [REST] · `Task.percentComplete (phase_milestone 1)` = 1 [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects (d array); REST PUT projects/{id}/tasks/{milestone}; gel:email to dmitrid@camtek.com
- **Hard-coded:** login user 'admin'; email dmitrid@camtek.com, from username@mailserver.com; greeting 'Dear Dobritski Dmitri'; type_in '3','6'; feature_status '2'; phase_milestone '1'; population value '1'
- **Issues (agent-reported, verify in the XML):**
  - Writes population_of_va values '1','2','0' but the Population of the Validation - AI process reacts only to 'YES'/'NO' on the same attribute (per the data model label). Verify whether the two are the same attribute; if so the AI process does not react to these writes.
  - The GROUP BY p.id selects the non-aggregated p.tfs_num; this is valid only on databases that accept functional dependency on the primary key (for example PostgreSQL), not on Oracle or SQL Server.
  - Email is sent on every run for each newly ready project, with no dedupe; the recipient is hardcoded.
  - Session id is written to the process log at INFO level (debug_flag defaults to 1).

### Turn Off (custom script)
Finds feature projects with valid_ready = 1 and a TFS number that have at least one On Going pristask = 1 task in feature_status '2' not at 100 percent. For each it PUTs p_valid_ready = false and p_Population_of_Va = '2', sets the Development Phase End milestone to percentComplete 0, and sends a 'no longer Ready for Validation' email.
- **Targets:** odf_ca_project.valid_ready = 1 AND tfs_num not empty AND On Going tasks feature_status = '2' AND pristask = 1, GROUP BY p.id HAVING count of prpctcomplete < 1 is at least 1
- **Writes:** `Project.valid_ready` = false [REST] · `Project.population_of_va` = '2' [REST] · `Task.percentComplete (phase_milestone 1)` = 0 [REST]
- **Calls:** REST PUT /ppm/rest/v1/projects (d array); REST PUT projects/{id}/tasks/{milestone} percentComplete 0; gel:email to dmitrid@camtek.com
- **Hard-coded:** email dmitrid@camtek.com, from username@mailserver.com; greeting 'Dear Dobritski Dmitri'; population value '2'; percentComplete 0; phase_milestone '1'
- **Issues (agent-reported, verify in the XML):**
  - Population value '2' is written to the same attribute that the AI process uses (see Turn On); the AI process will not react to it.
  - Hardcoded recipient and greeting.

### Reset (custom script)
Runs a direct SQL UPDATE that sets Population_of_Va to '0' on every odf_ca_project row whose value is '1' or '2'. It does not go through REST, so no triggers fire.
- **Targets:** Population_of_Va IN ('1','2')
- **Writes:** `Project.population_of_va` = '0' [SQL, no event]
- **Calls:** sql:update on odf_ca_project
- **Hard-coded:** values '1','2','0'
- **Issues (agent-reported, verify in the XML):**
  - Direct SQL bypasses events and audit, so [Previous Value] conditions do not see the change and no triggers fire.
  - Reset is not scoped to a project list; it resets all projects with '1' or '2'.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Population of the Validation - JOB.gel.xml` — 3 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
