---
title: "Autoschedule on All Projects - new 11-26 v2"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["Auto_prj_all_new_v2", "Autoschedule on All Projects - new 11/26 v2"]
process_code: "Auto_prj_all_new_v2"
mode: Active
primary_object: "none"
trigger: job
source: prod, read 2026-12-30
audience: dev
domain: client
---

# Autoschedule on All Projects - new 11/26 v2

**Prod** process, code `Auto_prj_all_new_v2`. By its messages it is a later version of [[Autoschedule on All Projects - new]] (dev export, v5.3). Its script was not read; differences from dev are not known, except that failures are logged as `WARN`. Runs at 20:00 and 03:00 Israel time; first run in the list 2026-11-18.

## Slowdown of the 03:00 run (December 2026)
Source: **prod**, read 2026-12-30: *Initiated Processes*, process messages, `app-access` logs of both app servers, job log.

| 03:00 run | Duration (min) | Median task PUT |
|---|---|---|
| 19 Nov to 13 Dec | 21 to 27 | not in the logs (they start 15 Dec) |
| 14, 15, 16 Dec | 31, 43, 56 | 15 Dec 0.8 s, 16 Dec 1.2 s |
| 17 to 20 Dec | 24 to 26 | 0.3 s |
| 21, 22, 23 Dec | 29, 36, 42 | 0.4, 0.6, 0.7 s |
| 24 to 26 Dec | 59, 70, 71 | 1.2 to 1.4 s |
| 27, 28, 29 Dec | 89, 91, 97 | 1.5, 1.9, 2.0 s |
| 30 Dec | 127 | 2.7 s |

Medians are from one app server; the other was read for 17, 20, 25 and 30 December and agrees.

- **Not more work.** Task PUTs in the 03:00 window: 1,996 on 20 December, 2,238 on 30 December (+12 %), while the time per PUT went up about ten times.
- **Where the time goes on 30 December:** Must Start On, 686 tasks, 03:00 to 03:30; finish date, 1,549 tasks, 03:30 to 04:50; autoschedule submits, 167 projects, 04:50 to 05:06; Team durations about 1 minute.
- **Not only this process.** Task PUTs from other sources slow down the same way all day. `SubmitAutoscheduleJobFast`, `GET projects/{id}`, `GET` of a task and `private/investmentInfo` got slower too. Requests that do not touch projects or tasks did not.
- **Sudden recovery:** on 16 December at 15:06 the PUT time fell from about 1.7 s to 0.35 s within a minute on one app server. The other was equally slow at 15:01 and also fast that evening (its exact minute was not read). So the cause is shared, which points to the database rather than one app server.
- **Ruled out:** no job in the job log matches 15:06, no job is stuck in *Processing*, and *Delete Process Instance* (28 December, 17:00) did not help.
- **Likely cause, not proven:** dead rows piling up in tables used by task updates, not cleaned by PostgreSQL, with a cleanup on 16 December. It needs database access or Broadcom to confirm. Which table is not known.
- The process log table holds 4.9 million informational messages (*Health Report*, flagged red). No link to this slowdown was found.

Related: [[Autoschedule on All Projects - new]] · [[Autoschedule on All Projects]] · [[Unlock Projects after Autoschedule]] · [[Custom Autoschedule]] · [[_MOC Camtek]]
