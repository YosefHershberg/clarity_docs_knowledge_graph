---
title: "Update Assigned Resources by Camtek Investment Type"
type: camtek-process
client: camtek
tags:
  - camtek
  - process
  - job
aliases: ["upd_assig_res_CMM"]
process_code: "upd_assig_res_CMM"
mode: Active
primary_object: "none"
trigger: job
start_event: none
schedule: ["*/2 0-5,14-23 * * *"]
prd_stage: B
watches: []
writes_events: ["task.ass_res_feature", "task.ass_res_filter"]
writes_sql: []
creates_tasks: false
gel_file: "25 - Camtek/GEL Scripts/Update Assigned Resources by Camtek Investment Type.gel.xml"
source: dev cppm10245-dev, exported 2026-11-24, scripts updated 2026-12-27
audience: dev
domain: client
---

# Update Assigned Resources by Camtek Investment Type

Camtek **Active** process · object **none** · scheduled job `*/2 0-5,14-23 * * *` (≈  local, job Scheduled) · PRD [[Feature Lifecycle#Stage B — Custom Gantt management|stage B]]

> Logs in, then waits up to 15 one-second polls until some unlocked investment of type_in 3, 6 or 7 has changed in the last 2.5 minutes (the loop counter is never initialised).

## Trigger
No auto-start. Started by its scheduled job.

In words: No start condition. Runs every 2 minutes (cron */2 in hours 0-5 and 14-23) via _Scheduled Jobs.xml job 5223965 (status Scheduled, process_code upd_assig_res_CMM).

## What it does
### gel (custom script)
Logs in, then waits up to 15 one-second polls until some unlocked investment of type_in 3, 6 or 7 has changed in the last 2.5 minutes (the loop counter is never initialised). For each such project it runs two passes. Pass 1 takes non-milestone leaf tasks whose assigned_resources audit changed in the window and PUTs p_ass_res_feature with their active resource ids. Pass 2 takes summary tasks whose child tasks changed in the window and PUTs p_ass_res_feature with the active resources of incomplete children.
- **Targets:** inv_investments active non-template project joined to odf_ca_inv type_in in ('3','6','7'), not in PRLOCK, last_updated in last 2.5 min; then tasks of that project with pristask/prismilestone and CMN_AUDITS for assigned_resources
- **Writes:** `Task.p_ass_res_feature` = JSON array of active assigned resource ids (pass 1 and pass 2) [REST]
- **Calls:** REST PUT ppm/rest/v1/{projects|custCmnTeamInvs}/{id}/tasks/{tid} with x-api-rule-engine ui
- **Hard-coded:** login as admin; type_in '3','6','7'; time window 2.5 minutes; wait loop 15 polls; comment '--!!!!!! in prod change to odf_ca_project'
- **Issues (agent-reported, verify in the XML):**
  - counter is never initialised before the while loop, so the wait loop depends on undefined-variable behaviour.
  - The 2.5-minute window matches a 2-minute cron cadence, so consecutive runs overlap and a late run can miss or double-process changes.

### gel2 (custom script)
Same login and loop as gel but over investments of odf_object_code 'project' and 'cmn_team_inv', with no type_in filter in the selection. Pass 1 takes all leaf tasks updated in the window (no audit filter), left-joins assignments and keeps null resources, and PUTs p_ass_res_filter. Pass 2 takes summary tasks whose child tasks changed in the window (projects with type_in 1 are excluded) and PUTs p_ass_res_filter from active resources of incomplete children, or an empty list when there are none.
- **Targets:** as gel, plus cmn_team_inv investments; pass 1 uses prtask.last_updated_date only; pass 2 uses child tasks with last_updated_date in window
- **Writes:** `Task.p_ass_res_filter` = JSON array of assigned resource ids (pass 1 all leaf tasks; pass 2 summary tasks [REST]
- **Calls:** REST PUT ppm/rest/v1/{projects|custCmnTeamInvs}/{id}/tasks/{tid} with x-api-rule-engine ui
- **Hard-coded:** login as admin; time window 2.5 minutes; wait loop 15 polls; investment types project and cmn_team_inv; type_in <> '1' exclusion in pass 2
- **Issues (agent-reported, verify in the XML):**
  - Pass 1 has no audit filter, so every leaf task touched in the window is rewritten, not just those whose assignments changed.
  - Pass 1 keeps null resources (r.is_active is null), so tasks without assignments send empty-string entries in the array.
  - gel and gel2 both run in the same START step on the same 2-minute cadence and write different attributes (p_ass_res_feature vs p_ass_res_filter) on overlapping tasks.
  - The session is never logged out.

## Prod
- **Script**: both prod scripts matched the dev export of 2026-11-24 (compared by reading, not with a diff tool). Dev has had the 404 fix since 2026-12-27; prod does not have it yet. Source: **prod** scripts pasted by Yosef, 2026-12-27. The comment "in prod change to odf_ca_project" was not acted on; prod also joins `odf_ca_inv`.
- **Authentication**: the internal `admin` session for all Clarity calls, same in dev and prod.

### Known error: `Error : 404` in gel2
Source: **prod**, run 7908127 (2026-11-03 08:32) and the audit trail of feature CL00003426.

It is a race with the process that moves a feature's Gantt to On Going, not a wrong URL or a login problem:
1. The feature went from Backlog to Active at 08:32. The hammock (summary task) was created and its tasks were nested under it in the same minute.
2. gel2 picked up the feature. Its three leaf-task PUTs logged no error, and pass 2 then found the hammock.
3. By the time pass 2 read the children, it got no rows, so it built the empty-list PUT. The hammock and its tasks were deleted from the feature in the same minute, so the PUT returned 404.

The deletes match step 9 of [[Move Gant to On Going]] (see [[On Going Feature Project]]). The audit shows only the admin user, so the process name is inferred from the matching steps and time.

- `PRLOCK` does not prevent it: the script checks the lock only once, when it selects the investments, and no lock check covers the delete.
- Pass 2 logs any non-200 as `ERROR`, which leaves the step in error (BPM-0545). Pass 1 logs the same failure as `Warning`.
- The log does not show the URL or task id, so the task has to be worked out from the audit trail.

### Fix (in dev since 2026-12-27, not in prod)
In pass 2 of `gel` (one place) and `gel2` (two places), a non-200 answer now checks whether the task is still in `prtask` for that investment:
- 404 and the task is gone: logs `WARN` "Task … was deleted before the update - skipped", and the process goes on.
- Anything else: logs `ERROR` with the response code, task id and investment id, and the step still fails.

Also changed: the pass 1 warning shows the task and investment id, and the login message no longer writes the session ID to the log. The race itself is not removed; it no longer fails the run.

The same scripts work in prod, because both environments use the admin session. Saving a script sets the process to On Hold / Re-validation Required, so run *Validate All and Activate* after pasting both.

Tested in **dev** on 2026-12-27, in the copy `test_404_fix_assig_res` (left On Hold, can be deleted):

| Case | Run | Result |
|---|---|---|
| Task id that does not exist, all three places | 7965805 | real 404, `WARN`, Completed |
| Existing task, wrong URL (gel2, list branch) | 7965806 | `ERROR` 404 with task id, step failed (BPM-0545) |
| Scheduled run of the real process with the fix | 7966847 | Completed, "no need update" |

Not tested: a real delete during the run, and a successful PUT after the change (that code was not touched).

## Source
Full export (start options, steps, post-conditions, GEL; secrets redacted): `25 - Camtek/GEL Scripts/Update Assigned Resources by Camtek Investment Type.gel.xml` — 2 script(s).
Analysis text was written by an AI agent from that file; the start condition, schedule and file are exact.

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[GEL Script Index]] · [[_MOC Camtek]]
