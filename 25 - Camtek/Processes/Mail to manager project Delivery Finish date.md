---
title: "Mail to manager project Delivery Finish date"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - auto-start
aliases: ["mail_to_managerProject"]
process_code: "mail_to_managerProject"
mode: Active
primary_object: "Project"
trigger: auto-start
start_event: update
schedule: []
prd_stage: E
watches: ["project.delivery_finish_date", "project.is_active", "project.type_in"]
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Mail to manager project Delivery Finish date.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Mail to manager project Delivery Finish date

Camtek **Active** process · object **Project** · auto-start on **update** of Project · PRD [[Feature Lifecycle#Stage E — Managing the hammock: Clarity processes|stage E]]

> Reads mailServer host and defaultSenderAddress from properties.xml and the app server URL.

## Trigger
Start condition (verbatim from dev):
```
( ( ( Project Camtek Investment Type = 'Project' ) and ( Project Delivery Finish Date > Project Delivery Finish Date [Previous Value] ) ) and ( Project Active = 1 ) )
```

In words: Fires when an active Project (type Project) has its Delivery Finish Date moved later. Singleton.

## Can be started by
Processes whose event-raising writes hit an attribute this process watches (computed from agent-reported writes — candidates; UI edits can always start it):
- `project.delivery_finish_date` ← [[update delivery finish date - Job]]

## What it does
### gel (custom script)
Reads mailServer host and defaultSenderAddress from properties.xml and the app server URL. Looks up the project's manager (inv_investments.manager_id) joined to srm_resources for email and name, and to odf_ca_project for commitment_date and delivery_finish_date (formatted DD-MM-YYYY). If a manager row is found, sends an HTML email via gel:email to that manager with subject 'Delivery Finish date Update - Project {name}' stating the updated delivery date. If no row is found it logs a warning. It writes nothing to Clarity.
- **Targets:** inv_investments.id = project (INNER JOIN odf_ca_project and srm_resources on manager_id)
- **Calls:** gel:email to manager
- **Hard-coded:** From address username@mailserver.com (overrides properties defaultSenderAddress); unused default recipient user@mail.com; Project type 'Project' (type_in 1)
- **Issues (agent-reported, verify in the XML):**
  - The From address is a hardcoded placeholder instead of the parsed v_mail_from, so mail may be sent from an address the mail server rejects or that is not the system sender.
  - Fires on every save where the delivery date has moved later, with no de-duplication; repeated edits send repeated mails.
  - Moving the date earlier does not notify, so an advance of the date is silent.
  - Body HTML places paragraphs directly inside a table element, which renders inconsistently in mail clients.
  - Inner join to srm_resources means a project without a manager email gets no mail and only a warning is logged.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Mail to manager project Delivery Finish date.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
