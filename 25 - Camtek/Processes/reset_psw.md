---
title: "reset_psw"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - on-demand
aliases: []
process_code: "reset_psw"
mode: Active
primary_object: "none"
trigger: on-demand
start_event: none
schedule: []
prd_stage: none
watches: []
writes_events: []
writes_sql: ["user.pwd"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/reset_psw.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# reset_psw

Camtek **Active** process · object **none** · on demand / manual (no primary object)

> Runs a single direct SQL UPDATE on cmn_sec_users that copies the password hash and salt of the admin user onto every user except admin and xog.

## Trigger
No auto-start. Run by hand (or by another process).

In words: Runs on demand only; no entry in _Scheduled Jobs.xml.

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `user.pwd`

## What it does
### gel (custom script)
Runs a single direct SQL UPDATE on cmn_sec_users that copies the password hash and salt of the admin user onto every user except admin and xog. No REST or XOG calls are made. The row count is logged.
- **Targets:** cmn_sec_users WHERE user_name NOT IN ('admin','xog')
- **Writes:** `User (cmn_sec_users).pwd, salt` = copied from the admin row [SQL, no event]
- **Hard-coded:** usernames 'admin' and 'xog' excluded
- **Issues (agent-reported, verify in the XML):**
  - CRITICAL: sets every other user's password hash and salt to the admin account's values. Direct SQL bypasses audit and triggers. Remove it or restrict it before any further run
  - Not scheduled, but it is Active and runnable by anyone with process execute rights

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/reset_psw.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
