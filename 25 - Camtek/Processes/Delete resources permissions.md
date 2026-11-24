---
title: "Delete resources permissions"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: ["DeleteResourcesPermissions"]
process_code: "DeleteResourcesPermissions"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: []
writes_sql: ["user.resourceeditfinancial"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Delete resources permissions.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Delete resources permissions

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Selects the distinct managers of all resources (manager_id not null and not 1) and the id of the CMN_SEC_GROUPS group with group_code 'ResourceEditFinancial'.

## Trigger
No auto-start. Run by hand (or by another process).

In words: No primary object and no scheduled job found; runs on demand.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `user.resourceeditfinancial`

## What it does
### gel (custom script)
Selects the distinct managers of all resources (manager_id not null and not 1) and the id of the CMN_SEC_GROUPS group with group_code 'ResourceEditFinancial'. For each manager it logs in to XOG, POSTs a form to the legacy UI action nmc.userInstanceRightsRemoveAction (id = manager user id, resourceId = manager resource id, principal USER, body rightId = group id) with the session cookie, logs the response, and logs out of XOG.
- **Targets:** distinct MANAGER_R (srm_resources joined on user_id = USER_R.manager_id) where USER_R.manager_id is not null and not 1
- **Writes:** `User instance rights.ResourceEditFinancial group membership (removed)` = right removed from each manager [other (legacy UI form POST, nmc.userInstanceRightsRemoveAction), no event]
- **Calls:** UI form POST /niku/nu?uitk.vxml.form=1&action=nmc.userInstanceRightsRemoveAction; XOG login and logout per row
- **Hard-coded:** group code 'ResourceEditFinancial'; manager_id 1 excluded; principal USER
- **Issues (agent-reported, verify in the XML):**
  - Removes the financial edit right from every manager in the organisation on each run; this is a security-sensitive change with no confirmation, scoping or audit step.
  - Uses a legacy UI action with a session cookie instead of the REST or XOG API, so it is fragile across releases.
  - Financial_info.rows[0].id is used without a row-count check.
  - XOG session is opened and closed for each manager row.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Delete resources permissions.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
