---
title: "Mail to manager project change commitment date"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["mail_to_managerProjectcommitme"]
process_code: "mail_to_managerProjectcommitme"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: none
watches: ["project.commitment_date", "project.is_active", "project.type_in"]
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Mail to manager project change commitment date.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Mail to manager project change commitment date

Camtek **Active** process · object **Project** · auto-start on **update** of Project

> Reads mail host, sender and app URL from properties.xml.

## Trigger
Start condition (verbatim from dev):
```
( ( ( Project Camtek Investment Type = 'Project' ) and ( Project Commitment Date != Project Commitment Date [Previous Value] ) ) and ( Project Active = 1 ) )
```

In words: Starts when an active Project of Camtek investment type Project has its commitment date changed.

## What it does
### gel (custom script)
Reads mail host, sender and app URL from properties.xml. Selects the triggering project's manager (INV_INVESTMENTS.MANAGER_ID joined to SRM_RESOURCES.user_id) with name, code, commitment date formatted DD-MM-YYYY and delivery finish date. If a manager row exists it sends an HTML email with subject 'Commitment Update - Project <name>' stating the new commitment date. No Clarity data is written.
- **Targets:** INV_INVESTMENTS.id = gel_objectInstanceId joined to odf_ca_project (cp.id = i.id) and SRM_RESOURCES (user_id = MANAGER_ID).
- **Calls:** gel:email to the project manager
- **Hard-coded:** sender 'username@mailserver.com' (placeholder); default recipient 'user@mail.com' (parameter not used); subject prefix 'Commitment Update'
- **Issues (agent-reported, verify in the XML):**
  - Sender is a placeholder; the mailServer defaultSenderAddress read from properties.xml is not used
  - Greeting builds the name as last_name + first_name
  - delivery_finish_date is selected but not used
  - No check on whether the manager email is empty before sending

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Mail to manager project change commitment date.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
