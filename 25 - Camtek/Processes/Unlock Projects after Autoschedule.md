---
title: "Unlock Projects after Autoschedule"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["unlock_prj"]
process_code: "unlock_prj"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["30 9,13,6 * * *", "15 11 * * *"]
prd_stage: B
watches: []
writes_events: []
writes_sql: ["project.lock"]
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Unlock Projects after Autoschedule.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24
audience: dev
domain: client
---

# Unlock Projects after Autoschedule

Camtek **Active** process · object **none** · scheduled job `30 9,13,6 * * *` (≈ 00:30, 04:30, 21:30 local, job Scheduled); `15 11 * * *` (≈ 02:15 local, job Scheduled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Waits 240 seconds, then reads prlock rows for SRM_PROJECTS with prname 'prImportExport' whose owner resource id is 1 or 5073401 (joined to inv_investments and odf_ca_inv).

## Trigger
No auto-start. Started by its scheduled job.

In words: No start condition. Runs from two scheduled jobs with process code unlock_prj: cron 30 9,13,6 * * * and cron 15 11 * * * (both status Scheduled).

## Silent SQL writes
Written by direct SQL — raises **no** event, starts nothing: `project.lock`

## What it does
### gel (custom script)
Waits 240 seconds, then reads prlock rows for SRM_PROJECTS with prname 'prImportExport' whose owner resource id is 1 or 5073401 (joined to inv_investments and odf_ca_inv). If any exist it emails the list to three Proceed addresses. For each row it POSTs to the Clarity UI endpoint niku/nu with action=security.clearLocks, using a fixed session uuid and the project id as selitem_recordid.
- **Targets:** prlock.prtablename = 'SRM_PROJECTS' AND prname = 'prImportExport' AND srm_resources.id IN (1, 5073401)
- **Writes:** `Project.lock (prlock row)` = cleared via clearLocks UI action [REST, no event]
- **Calls:** POST {XOGURL}/niku/nu?action=security.clearLocks; gel:email 'List of locks projects' to hillelc, YaaraD and AmitS at proceed.co.il
- **Hard-coded:** resource ids 1 and 5073401; prname 'prImportExport'; email recipients hillelc@proceed.co.il;YaaraD@proceed.co.il;AmitS@proceed.co.il; sender camtek@proceed.co.il; sleep 240000 ms
- **Issues (agent-reported, verify in the XML):**
  - Security: the clearLocks request carries a fixed session uuid and a token-style parameter with a literal value; this is a hardcoded credential-like pattern and should be removed or moved to configuration.
  - ~~The loop's ${one_proj.NAME}/PRNAME values are empty or error.~~ Wrong: the prod log of 2026-12-28 shows them filled in (row columns are not case-sensitive).
  - The row-count check for the empty-list branch sits inside the email body, so it never runs.
  - Depends on an undocumented UI action (security.clearLocks) and on the CSS and HTML of a Hebrew email (charset windows-1255).
  - Fixed 240 s wait is a timing assumption about autoschedule completion.
  - Session id is logged at INFO level (debug_flag defaults to 1).

## Known failure: the 00:30 run ends in BPM-0704
Source: **prod**, process messages read 2026-12-28. The prod script Yosef pasted that day matches the dev export (compared by reading; the export hides the session uuid).

- Runs of 2026-12-25, 27 and 28 at 00:30 failed (instances 8016741, 8019917, 8020771), all with `JellyTagException ... <core:new> null`, caused by a `NullPointerException` in `InputStreamReader`. All other runs from 2026-12-24 to 28 completed.
- Same course each time: project `CL00001708` (*On Going Feature*, id 5183026) is found locked at 00:34, the `security.clearLocks` POST is sent, and the script fails at 00:49. So the request got no usable answer for 15 minutes.
- Why it shows as a null pointer: the script then calls `getErrorStream()`, which returns null, and passes it to `InputStreamReader`. Reproduced outside Clarity with Apache Jelly 1.0.1, both with a dropped connection and with an empty 504 reply. Which of the two happens in prod is not known, because Jelly hides the exception.
- **Autoschedule was still running** on that project at 00:34 on all three failed nights. [[Autoschedule on All in Going]] only submits it (`SubmitAutoscheduleJobFast` returns at once; it creates an *Autoschedule Investment* job, see below), but the Global Audit Trail (object Task, changed by Administrator) shows when it writes the new Start/Finish dates. Read in **prod** 2026-12-28, a few *QA ...* tasks of *On Going Feature* per night:

| Night | Submitting process ended | Dates written | 00:30 unlock run |
|---|---|---|---|
| 19 Dec | 00:14 (typical that week, not read for this night) | 00:17 | not checked |
| 22 Dec | 00:17 | 00:24 | not checked |
| 23 Dec | 00:18 | 00:27 | not checked |
| 24 Dec | status Error | 00:35 | completed 00:35, a minute later than usual |
| 25 Dec | 00:23 | 00:46 | failed 00:49 |
| 26 Dec | 00:24 | no date changes found | completed 00:34 |
| 27 Dec | 00:24 | 00:47 to 00:48 | failed 00:49 |
| 28 Dec | 00:25 | 00:51 | failed 00:49 |

- That the running autoschedule makes `clearLocks` wait was inferred from this match; the server logs now support it strongly (see below). On 26 December the unlock went through; whether that autoschedule had nothing to change or was cut short by the unlock is not known.
- **Could another process have written those dates?** Unlikely. Between 00:25 and the date changes, the prod process list for 27 and 28 December (read 2026-12-28; 25 December not checked) shows only this process, [[Update predecssor_]], [[Cross Dependency Count Field]], [[Update assigned_resources from task to TFS - JOB]] and the 10-minute [[Change status from TFS to clatiry task of project On Going- JOB]]. By their dev scripts, only the last one writes Start/Finish, and it sends the current time (Clarity stores it as today at 08:00/17:00), while the 00:51 changes move hundreds of tasks to dates into January 2027, and summary durations too, in one minute. The [[Update task - tfs project type On going new trigert v3]] runs start with or after the date changes. The audit names only Administrator, so a REST call from outside Clarity is not ruled out.
- The autoschedule itself is getting slower: about 3 to 9 minutes from submit to date changes on 19 to 23 December, 23 to 26 minutes on 25 to 28 December. Cause not known.
- **Task audit of 28 December, 00:10 to 00:51 read in full (prod):** up to 00:24 only `Admin TFS monitoring` changes, 00:25 to 00:50 nothing, then all Start/Finish/Duration changes at 00:51. So no dates changed while the submitting process ran.
- **The Modern UI audit agrees (prod, read 2026-12-28):** project > *Audit* > *Attributes*, filtered to `Attribute = Start` and `Changed Date = 28 Dec 2026`, lists 1,572 rows. Sorted by date: two at 16:40 on 27 December, then all at 00:51, then seven at 10:53 to 11:00. None between 00:24 and 00:50. Only Start was checked there. The date filter includes the previous afternoon, and the grid can take over a minute to load.
- **The background run is a job:** Classic › Reports and Jobs › Scheduled Jobs, Job Type *Autoschedule Investment*, one non-recurring job per project and submit (146,704 of them in prod on 2026-12-28). *On Going Feature* on 28 December is job 5497273, start hour 00, Completed. The page shows no end time. The job log (Jobs › Log) is empty for it.
- Exact duration: [[PRJ_TENTATIVE_SCHEDULES]] has `CREATED_DATE`, `PUBLISHED_DATE` and `AUTOSCHEDULE_JOB_ID`, but by the [[Jobs Reference]] the tentative plan is deleted when *Publish After Scheduling* is on, as it is here, so the row is probably gone. Not checked.
- After the failed run of 2026-12-28, the 02:15 run found no locked projects.
- HTTP 200 returns an HTML page, not JSON, and does not prove that the lock was removed.

### Checked in the prod server logs (2026-12-30)
Source: **prod**, *Server: Logs* (`security.logs`), files `app-access-2026-12-25` to `-30` on both app servers. Log times are UTC+11, so subtract 9 hours for Israel time. The last number before the session is the duration in milliseconds, and the line is written when the request ends. Times below are Israel time.

| Night | Submit answered (took) | `clearLocks` sent | `clearLocks` finished on the server | Waited | Dates written (audit) |
|---|---|---|---|---|---|
| 25 Dec | 00:23:25 (5.5 s) | 00:34:02 | 00:46:09 | 12 min 7 s | 00:46 |
| 26 Dec | 00:23:46 (5.7 s) | 00:34:03 | 00:34:03 | 0.2 s | none found |
| 27 Dec | 00:23:54 (9.0 s) | 00:34:06 | 00:48:02 | 13 min 56 s | 00:47 to 00:48 |
| 28 Dec | 00:24:32 (7.8 s) | 00:34:03 | 00:51:33 | 17 min 30 s | 00:51 |
| 29 Dec | 00:27:11 (6.4 s) | 00:34:03 | 01:01:06 | 27 min 3 s | not checked |

- **Asynchronous: confirmed.** The submit call returns in 5 to 9 seconds, and the dates are written 23 to 27 minutes later. The background log shows *Autoschedule Investment* (`autosched_project`) running as separate jobs on the background server.
- **`clearLocks` waits for the autoschedule: strongly supported.** On all three nights that were compared it finished in the same minute as the date changes, however long that took. With no date changes (26 December) it took 0.2 s.
- On 26 December the submit answer had a different size (1,142 bytes, 1,106 on the other nights), so that autoschedule may have been refused. The text of the answer is not in the log.
- **Not proven:** no log line names what `clearLocks` waits for. A database lock held by the autoschedule until it saves is the likely reason. The background logs reach back only to 02:53 on 30 December, so the job's own start and end for these nights are gone.
- **Open point:** on 25 and 27 December the server finished with HTTP 200 at 00:46 and 00:48, but the script still failed at 00:49, 15 minutes after sending. So the answer did not reach the script; a connection cut on the way is likely, not proven.
- The `app-ca` log has many `Lock prImportExport held by user 1 requested by user 1` lines, but they do not name the job that holds the lock.

**Decision (Yosef, 2026-12-28): the script is not being changed for now**, and the drafted fix was deleted (it is in git history, commit 8d1d5a6). It limited the wait for `clearLocks` to 2 minutes, logged a failed request as `WARN` and went on, and listed projects still locked at the end.

Still open: moving the 00:30 run to 01:30, so that it starts after the autoschedule has finished (on 28 December the dates were written at 00:51). Suggested, not decided.

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Unlock Projects after Autoschedule.gel.xml` — 1 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
