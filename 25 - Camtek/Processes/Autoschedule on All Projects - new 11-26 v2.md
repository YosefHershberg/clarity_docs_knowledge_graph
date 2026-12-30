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

### Other processes that got slower
Source: **prod**, *Initiated Processes*, all runs of the server days 18 and 30 December (each from 15:00 Israel time the day before; 30 December until about 13:00). Minutes, from times shown to the minute. 18 December is the baseline: fast task updates and a similar number of triggered runs. 20 December was also read, but few triggered runs start on weekend nights.

| Process | 18 Dec | 30 Dec |
|---|---|---|
| [[Autoschedule on All in Going]] (00:00) | 15 | 35 |
| [[Autoschedule on All in Going cmm]] (02:00) | 3 | 15 |
| [[Update Assigned Resources by Camtek Investment Type Retro -V2]] (21:30) | 3 | 32 |
| [[Update project feature from task summery project On Going -JOB]] (19:50) | 4 | 28 |
| [[Update delivery finish date- tifuli]] (20:05) | 1 | 18 |
| [[Update milestone on in Going and CMM]] | under 1 | 6 |
| [[update etc from clarity to tfs]] (3 runs) | under 1 | 5 each |
| [[Update original etc by ETC]] | under 1 | 4 |
| [[Update task - tfs project type On going new trigert v3]] | 1,050 runs, longest 1 | 1,355 runs, average 2.4, longest 10 |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | 245 runs, longest 1 | 273 runs, average 2.2, longest 10 |

- [[Update Assigned Resources by Camtek Investment Type]] (every 2 minutes): many runs of 2 to 5 minutes on 30 December, and one of 93 minutes (09:46 to 11:19). Why that one took so long was not checked.
- Run time includes waiting in the queue, so triggered processes can look slow because others run at the same time.
- Processes that make few or no task updates did not change.

### Same dates in all of them
Source: **prod**, *Initiated Processes*, every run from 7 to 30 December. Minutes per run, by start date.

| Process | to 13 | 14 | 15 | 16 | 17-20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| This process (03:00) | 23-24 | 31 | 43 | 56 | 24-26 | 29 | 36 | 42 | 59 | 70 | 71 | 89 | 91 | 97 | 127 |
| Autoschedule on All in Going (00:00) | 13-14 | 15 | 18 | 20 | 14-15 | 14 | 17 | 18 | error | 23 | 24 | 24 | 25 | 27 | 35 |
| Assigned Resources Retro -V2 (21:30) | 2-6 | 9 | 10 | 3 | 2-3 | 5 | 7 | 11 | 15 | 15 | 15 | 17 | 21 | 32 | - |
| Update project feature from task summery (19:50) | 3-4 | 8 | 12 | 4 | 3-4 | 6 | 8 | 12 | 17 | 18 | 17 | 19 | 23 | 28 | - |
| Update delivery finish date- tifuli (20:05) | 1 | 4 | 5 | 1 | 1 | 2 | 3 | 5 | 9 | 10 | 12 | 13 | 15 | 18 | - |
| update etc from clarity to tfs (3 a day, longest) | 0 | 3 | 3 | 3 | 0 | 1 | 1 | 2 | 3 | 3 | 3 | 3 | 4 | 5 | 5 |

- Two waves: 14 to 16 December, and from 21 December on. The evening runs of 16 December were fast again, which fits the recovery at 15:06 that day.
- *All in Going* on 21 December: 14 minutes at 00:00; a second run started by a user at 09:47 took 17.
- *Update original etc by ETC* follows the same dates (0 to 1, then 2, 0, and up to 4).
- Weaker match: *All in Going cmm* stayed at 3 to 6 until 29 December and jumped to 15 on 30 December. *Update milestone on in Going and CMM* was 0 every night and 6 only on 30 December. Both ran while most of that night's *trigert v3* runs were active (01:20 to 02:50), so overlap is a likely extra reason.

### Not caused by more updates at month end
Source: **prod**, `app-access` logs of both app servers together, and *Initiated Processes*, read 2026-12-30. Each cell: number of task PUTs / median time in seconds, by log day.

| Process | 15 Dec | 18 Dec | 20 Dec | 23 Dec | 26 Dec | 28 Dec | 30 Dec |
|---|---|---|---|---|---|---|---|
| This process, 03:00 | 1,944 / 0.85 | 2,005 / 0.32 | 1,996 / 0.26 | 2,099 / 0.70 | 2,152 / 1.43 | 2,180 / 1.88 | 2,238 / 2.66 |
| Autoschedule on All in Going, 00:00 | 414 / 0.73 | 395 / 0.26 | 391 / 0.19 | 398 / 0.71 | 390 / 1.71 | 387 / 1.86 | 436 / 3.05 |

- *Update project feature from task summery* (19:50): 708 task PUTs on 17 December (4 minutes) and 692 on 29 December (28 minutes), plus 335 and 320 project PUTs. In between: 703 on 15 December (0.85 s each, 12 minutes) and 711 on 23 December (0.88 s, 12 minutes).
- *Assigned Resources Retro -V2* (21:30): 10 and 12 batch PUTs on the same two evenings, about 17 s against 159 s each. In between: 10 on 15 December (58 s) and 11 on 23 December (53 s).
- *Update original etc by ETC* went from 0 to 4 minutes; by its dev script it uses only SQL, no REST.
- **End of November was not slow:** from 25 November to 2 December the scheduled processes took their normal times (this process 22 to 27 minutes, All in Going 13 to 14, Retro 3 to 5, task summery 3 to 4, etc processes 0 to 1).
- Requests were matched to processes by time window and login, because the log does not name the process.

The other slower processes, same source and method. Each cell: updates / median time per update in seconds / run time in minutes.

| Process | 15 Dec | 17-18 Dec (fast) | 23 Dec | 29-30 Dec |
|---|---|---|---|---|
| Update delivery finish date- tifuli (20:05) | 334 / 1.0 / 5 | 342 / 0.2 / 1 | 333 / 1.1 / 5 | 322 / 3.8 / 18 |
| Autoschedule on All in Going cmm (02:00) | 100 / 0.7 / 4 | 94 / 0.3 / 3 | 90 / 0.6 / 4 | 79 / 3.7 / 15 |
| Update task - tfs ... On going new trigert v3 | 1,342 runs / 1.8 / average 0.8 | 1,050 runs / 0.5 / average 0.1 | 1,196 runs / 1.6 / average 0.9 | 1,355 runs / 6.5 / average 2.4 |
| Success at first time | 274 runs / not separated / average 0.7 | 245 runs / not separated / average 0.1 | 257 runs / not separated / average 0.8 | 273 runs / not separated / average 2.2 |

- *Update Assigned Resources by Camtek Investment Type* sometimes has a very large run, on other days too: 599 updates on 15 December (16 minutes), 1,682 on 22 December (23), 1,356 on 23 December (27), 1,428 on 30 December (93). A second one on 30 December, started 12:02, had sent 1,345 updates by 13:31.
- The *trigert v3* time per update comes from all logins that sent one or two task updates, so a few from other processes are included.
- Not countable in this log: *update etc from clarity to tfs* and *Update original etc by ETC*, which by their dev scripts write to Clarity with SQL only. *Update milestone on in Going and CMM* sends only a handful of updates.

Related: [[Autoschedule on All Projects - new]] · [[Autoschedule on All Projects]] · [[Unlock Projects after Autoschedule]] · [[Custom Autoschedule]] · [[_MOC Camtek]]
