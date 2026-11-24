---
title: "sent email to manager project"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["sent_mail_to_manager_project"]
process_code: "sent_mail_to_manager_project"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: []
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/sent email to manager project.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# sent email to manager project

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Skips the run when today is a non-working day per the FTE calendar function.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Runs on demand only; no entry in _Scheduled Jobs.xml.

## What it does
### gel (custom script)
Skips the run when today is a non-working day per the FTE calendar function. Otherwise it finds the managers of projects whose tasks had assigned_resources, prstart, prfinish or prduration audited in the last 24 hours, and for each distinct manager builds an HTML list of those projects (code, name, priority, type, % complete) and sends it by gel:email.
- **Targets:** cmn_audits JOIN prtask JOIN inv_investments (MANAGER_ID) JOIN srm_resources WHERE object_code='task' AND attribute_code IN (assigned_resources, prstart, prfinish, prduration) AND last_updated_date >= NOW()-24h AND is_active=1
- **Calls:** gel:email to each project manager
- **Hard-coded:** sender 'username@mailserver.com' (placeholder); subject 'Updated Projects'; link host cppm10245.clarityppm.saas.broadcom.com; parameter to_mail default 'user@mail.com'
- **Issues (agent-reported, verify in the XML):**
  - Sender address is a placeholder, so mail may not deliver
  - The to_mail parameter is defined but never used; mail goes to the managers
  - Not scheduled; the 24h window only matches if run daily, otherwise changes are missed or emailed twice
  - The projects query is repeated per manager instead of being joined once
  - Link host is hardcoded to the SaaS dev instance

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/sent email to manager project.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
