---
title: GEL Script Index
type: camtek-index
client: camtek
tags:
  - camtek
  - reference
  - dev
aliases:
  - Camtek GEL Scripts
  - Camtek Process Index
  - Camtek process list
canonical: true
audience: dev
domain: client
---

# GEL Script Index

All 158 processes exported from **dev** on 2026-11-24 (every Active process + On Hold processes that a job still calls). Each row links to a **process note** in `Processes/` (trigger, can-be-started-by, can-start, what it does, issues) whose frontmatter is greppable (`watches:`, `writes_events:`, `writes_sql:`, `trigger:`, `schedule:`, `prd_stage:`). The raw export is `GEL Scripts/<same name>.gel.xml` — read it only when the exact code is needed.

| Process | Mode | Object | Trigger | Stage | Purpose |
|---|---|---|---|---|---|
| [[Add Icon Task When Critical - JOB]] | Active | — | job `9 17 * * *` |  | Logs into XOG as admin to obtain a session. |
| [[Adjustments in the TFS system _ Duplicate - JOB|Adjustments in the TFS system : Duplicate - JOB]] | On Hold | — | job `23 23 * * *` | A | Logs into XOG as admin (the session id is never used and there is no logout). |
| [[Arrange Task By Date - project]] | Active | Project | manual |  | Logs in with the admin session and verifies the object is a Project with type_in 1. |
| [[Autoschedule on All Features]] | On Hold | — | job `weekly` | B | Logs into XOG as admin. |
| [[Autoschedule on All in Going]] | Active | — | job `0 9 * * *` | B | Sets odf_ca_inv.flegtfs = 0 by SQL UPDATE for every non-template investment with type_in='3' (On Going Feature). |
| [[Autoschedule on All in Going cmm]] | Active | — | job `0 11 * * *` | B | Sets odf_ca_inv.flegtfs = 0 by SQL UPDATE for every non-template investment with type_in='6' (On Going CMM), logging each one. |
| [[Autoschedule on All Projects]] | Active | — | job `0 5,12 * * *` | B | Logs into XOG as admin for the autoschedule POST, and uses a REST API key (jwt_token, x-api-ppm-client p123) for the task PUTs. |
| [[Autoschedule on All Projects - new]] | Active | — | job `0 5,12 * * *` | B | Replacement for 'Autoschedule on All Projects' (v5.3, 15/11/2026). |
| [[Autoschedule on Project]] | Active | Project | manual | B | Single-project version of the All Projects logic for the instance in gel_objectInstanceId, restricted to type_in='1' (project only, not type 7) with camtek_proj_stat not REJECTED/ON_HOLD and not locked. |
| [[AutoscheduleDate - all feature job]] | On Hold | — | job `0 3 * * 0,1,2,3,4` | B | Logs in with the admin session. |
| [[AutoscheduleDate - feature job]] | On Hold | — | job `*/10 * * * *` | B | Same pipeline as the all-feature job (flegtfs mute, autoschedule scheduleRealtime and publish, Azure date patch, p_tfs_update per task, flegtfs=1, feature cmtk status sync), but the feature selection excludes completed features (inv_percent_complete < 1). |
| [[AutoscheduleDate - job]] | On Hold | — | job `30 12,23 * * *`, `30 3,12 * * *` | B | Logs in with the admin session. |
| [[Availability percentage calculation by project manager JOB]] | Active | — | manual |  | Logs in with the admin session. |
| [[Availability percentage calculation by project manager p Balance]] | Active | Project | auto update |  | Logs in, then runs the same calc join restricted to the triggering project (I.ID = gel_objectInstanceId), also returning camtek_proj_stat and inv_percent_complete. |
| [[Availability percentage calculation by project manager PC]] | Active | Project Manager Calculation | auto update |  | Logs in, then selects every active non-template project that matches the triggering calculation row (PC.ID = gel_objectInstanceId) on scale, phase, priority and on_tool. |
| [[BC Autoschedule on All Projects]] | Active | — | manual | B | Logs into XOG as admin and re-logs in after 7 minutes. |
| [[case1 change current phase]] | Active | Project | auto update |  | A systemActionProperties action on project.thisProject (action id camtek_status_is_termination). |
| [[case2 and 3 completed 100]] | Active | Project | auto update |  | A systemActionProperties action on project.thisProject and actionitem.ActionItem-AI. |
| [[case3 create project type 14]] | Active | Project | auto create |  | A stepManualAction creating an action item with subject text 'Guy Notification for Internal R&D' and assignee 'Guy'. |
| [[case4 current phase G0]] | Active | Task | auto update |  | Logs in, then selects the project of the triggering task where the project type is '10', the task's current_phase_new_ is '2', and prpctcomplete = 1. |
| [[case4 part2 Ready for Delivery is yes]] | Active | Task | auto update |  | Logs in, then selects the project of the triggering task where project_type = '10', proj_term1 = 4039 and prpctcomplete = 1. |
| [[Change complete to 100 in On Leave tasks - JOB]] | Active | — | job `56 12 * * *` |  | Selects tasks whose odf_ca_task.on_leave is set, whose prpctcomplete is not 1, whose finish date is on or before the DB current date, in active investments of odf_object_code 'cmn_team_inv' that are not locked. |
| [[Change feature status in project by prcompleate on going - JOB]] | Active | — | job `0 10,13,16 * * *` | E | Logs into XOG as admin. |
| [[change name by on leave in task]] | Active | Task | auto createupdate |  | Logs in, then selects the task's parent investment and the English lookup name for its On Leave code, restricted to tasks whose parent is a cmn_team_inv (team investment) and whose On Leave is set. |
| [[Change name On Leave]] | Active | On Leave | auto create |  | Opens an XOG session as admin through UserSessionControllerFactory and reads the triggering On Leave record (gel_objectInstanceId) with SQL, joining odf_ca_on_leave to srm_resources on user_id to get the resource full_name. |
| [[change resource name]] | Active | — | manual |  | Logs in to XOG once at the top, then selects every SRM resource except unique_name 'admin' (unique_name, email, first_name, last_name). |
| [[Change status from TFS to clatiry - JOB]] | On Hold | — | job `*/10 * * * *` | D | Logs in to XOG as admin via UserSessionControllerFactory. |
| [[Change status from TFS to clatiry task of project On Going- JOB]] | Active | — | job `*/10 * * * *` | D | Same WIQL and chunked work item fetch as the sibling process 'Change status from TFS to clatiry - JOB'. |
| [[Commitment date -JOB]] | Active | — | job `12 6 * * *` |  | SQL selects tasks that belong to a feature (odf_ca_task.feat_int) whose parent project has a commitment date, restricted to investments with type_in 6 or 3. |
| [[copy name in customer object]] | Active | Customers | auto createupdate |  | Logs in to XOG and runs SQL that looks up the active 'en' name of the CAMTEK_CUST lookup whose code equals the record's customer_camtek, for the triggering record (gel_objectInstanceId). |
| [[Copy staff to project staff on project]] | Active | — | manual |  | Logs in to XOG and runs one SQL statement over all investments that are not in PRLOCK. |
| [[Copying tasks from On Going to Feature Not transfer correctly - TIFULI]] | Active | — | manual | F | Logs in to XOG. The SQL selects On Going tasks (investments with type_in in ('3','6')) whose odf_ca_task.parent_feat_stat = '4' (Completed) and tfs_parent is not null, together with the target feature id from feat_int. |
| [[creat baseline and duration - tifuli]] | Active | — | manual |  | Logs in to XOG and selects project investments that are active, not templates, not bool_test = 1, with camtek_proj_stat APPROVED or Termination, project_type in ('1','2','8'), finished_allocating = 1, excluding five hard-coded ids. |
| [[create action item on project 1.3]] | Active | Project | auto update |  | Logs in to XOG and runs SQL that returns the SRM resource ids of the managers (srm_resources.manager_id mapped to user_id) of the project's team members, where the team member has a role or a defined team, as a quoted comma list. |
| [[create task - tfs project type feature]] | Active | Task | auto create | A | Reads the new task (prid = gel_objectInstanceId, non-milestone, pristask = 1) with its parent project (must have tfs_num not null) and builds the Azure DevOps work item body: Title = task name + ' - ' + project name, Clarity.Idstr = prexter |
| [[create task - tfs project type On going]] | Active | Task | auto create | D | Finds the feature project this task belongs to: the project whose tfs_num equals the tfs_parent of the level-1 summary task above the new task in DWH_INV_TASK_HIERARCHY_V. |
| [[Create task from feature template to project feature test]] | Active | Project | manual | A | For the project (gel_objectInstanceId, type_in = '2' Feature) it finds feature templates (odf_ca_features joined to inv_investments with odf_template = 1) matching on app_validation, feature_type, app_valid and proc_sw (multi-valued lookup  |
| [[Create task from feature template to project feature V1]] | Active | Project | auto create | A | Same template-matching as 'Create task from feature template to project feature test', with the extra sup_validation match. |
| [[Create task in feature -Job]] | Active | — | manual |  | Logs in to XOG and selects all odf_ca_features ids except three hard-coded ids. |
| [[Creating dependencies from custom project]] | Active | Project | manual |  | Logs in to XOG, then selects dependency rows (prj_task_dependency) of tasks in the triggering project whose parent task has at least two dependencies, using DISTINCT ON (project, pr_dependency_id). |
| [[Cross Dependency Count Field]] | Active | — | job `33 9 * * *` |  | Logs in to XOG and runs one SQL UPDATE on odf_ca_task. |
| [[Current phase change markup]] | Active | Task | auto update |  | Runs one SQL query for the triggering task's project. |
| [[Current Phase complete]] | Active | Task | auto update |  | Looks up the next top-level task in the same project after the triggering task (by WBS sequence) that has a Current Phase Mark, is less than 100 percent complete, and sits in a project whose current_pha is not '11'. |
| [[Current Phase Termination Markup change]] | Active | Task | auto update |  | Runs one SQL CASE query for the triggering task's project. |
| [[Current Phase was complete]] | Active | Task | auto update |  | Selects the triggering task itself (prid = gel_objectInstanceId) when it has a Current Phase Mark and its project's current_pha is not '11'. |
| [[Delete resources permissions]] | Active | — | manual |  | Selects the distinct managers of all resources (manager_id not null and not 1) and the id of the CMN_SEC_GROUPS group with group_code 'ResourceEditFinancial'. |
| [[Delete TFS num from project & task - DEV ONLY !]] | Active | — | manual | A | Logs in to XOG (admin session), then runs two unfiltered SQL UPDATE statements: odf_ca_project.tfs_num = '' for every project row and odf_ca_task.tfs_tasknum = '' for every task row. |
| [[Delete work items from TFS]] | Active | — | manual | A | Runs a SQL VALUES list of 12 hardcoded work item ids (71011, 71013, 71021, 71019, 71015, 71014, 71018, 71012, 71016, 71020, 71022, 71017). |
| [[DeleteDependencies - project]] | Active | Project | auto update |  | Logs in to XOG and selects every dependency row (prj_task_dependency) of tasks in the triggering project when the investment is inactive (is_active = 0). |
| [[Delivery Deviation and Delivery Compliance - job]] | Active | — | job `25 16 * * *` |  | Runs four SQL UPDATE statements on odf_ca_project for investments with type_in '2' that are active. |
| [[duration and finish on task by baseline - task]] | Active | Task | manual |  |  |
| [[Feature Backlog]] | Active | Feature Backlog | manual |  | Reads the Feature Backlog record (odf_ca_backlog by gel_objectInstanceId) and POSTs a new project to /ppm/rest/v1/projects with name, description, p_Project_type 4, p_SW_version, optional p_Customer_camtek, associatedParent and p_PROJECT_PRIORITY. |
| [[Feature Backlog new]] | Active | Feature Backlog | manual |  | Reads the odf_ca_backlog row for the triggering record (feature_proj, Project_browse, new_proj, feature_prio and the sw_*/validation flags). |
| [[Feature Size of project - JOB]] | On Hold | — | job `40 16 * * *` | B | Logs in to XOG, then selects Project investments with type_in = '2' (Feature) and computes project_duration = schedule_finish::date - schedule_start::date. |
| [[Feature Size of project New- JOB]] | Active | — | job `40 14 * * *` | B | Logs in to XOG. Sums original_etc (NULLIF to 0, COALESCE to 0) over the pristask = 1 tasks of On Going projects (type_in in ('3','6')) grouped by odf_ca_task.feat_int, which is the Feature project. |
| [[Hold in Task]] | Active | Task | auto update |  | Loads the held task and its active parent project (odf_ca_inv, odf_ca_project, PRTASK, INV_INVESTMENTS). |
| [[Hold in task - feature]] | Active | Task | auto update |  | Selects the held task (not a milestone, pristask = 1, hold_task = 1) with its feature investment and the odf_ca_task extras (Origin_fin, Origin_dur, feature_status, fea_bug, delete_task). |
| [[import task from feature to project]] | Active | — | manual |  | Finds active projects linked to a feature (odf_ca_project.ori_proc = feature code) with cmtk_feature_status = '4' and no tasks yet, excluding project code CL00001221. |
| [[Is Above Threshold risk]] | Active | — | job `21 4 * * *` |  | Logs in to XOG (UserSessionControllerFactory, user admin) but makes no XOG call and does not log out. |
| [[Machine type update from project object]] | Active | Project | auto update | A | Selects the feature's non-milestone tasks (pristask = 1, phase_milestone blank) and, through a UNION, the tasks of On Going investments (type_in in ('3','6')) whose feat_int points at the feature. |
| [[Machine type update from task object - TFS]] | Active | Task | auto update | A | Selects this task (prid = the triggering task) when it has a TFS number and is not a phase milestone, with its machine_type code and tool_required flag, and resolves the MACHINE_TYPE name. |
| [[Mail to manager project change commitment date]] | Active | Project | auto update |  | Reads mail host, sender and app URL from properties.xml. |
| [[Mail to manager project Delivery Finish date]] | Active | Project | auto update | E | Reads mailServer host and defaultSenderAddress from properties.xml and the app server URL. |
| [[Mange Calender resource]] | Active | On Leave | auto update |  | Finds the leave's calendar days through the schema function crv_calendar_fct (schema looked up in pg_proc), keeping days whose FTE conversion is not '1', grouped by month. |
| [[Mange Calender resource- create]] | Active | On Leave | auto create |  | Reads the resource full name for the leave (srm_resources joined on user_id = resorce_name) and PUTs /ppm/rest/v1/custOnLeaves with name = that full name on the On Leave record. |
| [[Move feature and task when change Feature Type]] | Active | Project | auto update | C | Logs in to XOG as admin via UserSessionControllerFactory and reads the XOG URL from properties.xml. |
| [[Move Gant to On Going]] | Active | Project | auto update | C | Selects the feature's own tasks that share a prexternalid with a task in the matching On Going project (type_in 6 for feature_type 1 or 4, else 3). |
| [[Move Gant to On Going Status 2 CMM- JOB]] | Active | — | manual | C | Batch version of the move for CMM features. |
| [[Move Gant to On Going Status 2 Delete CMM- JOB]] | Active | — | manual | C | Cleanup for CMM features moved by the Status 2 CMM job. |
| [[Move Gant to On Going Status 2 Delete- JOB]] | Active | — | manual | C | Cleanup for non-CMM features moved by the Status 2 JOB. |
| [[Move Gant to On Going Status 2- JOB]] | Active | — | manual | C | Batch move for non-CMM features at status 2 (Active). |
| [[Move Gant to On Going Status 3 CMM- JOB]] | Active | — | manual | C | Batch move for CMM features at status 3 (In Progress). |
| [[Move Gant to On Going Status 3 Delete CMM- JOB]] | Active | — | manual | C | Cleanup for CMM features moved by the Status 3 CMM job. |
| [[Move Gant to On Going Status 3 Delete- JOB]] | Active | — | manual | C | Cleanup for non-CMM features moved by the Status 3 JOB. |
| [[Move Gant to On Going Status 3- JOB]] | Active | — | manual | C | Batch move for non-CMM features at status 3 (In Progress). |
| [[Move project feature to Non Active and create tasks - JOB]] | Active | — | job `0 12 * * *` | F | Finds feature projects (type_in 2) with move_yn = 1 and cmtk_feature_status in 4, 5, 6 or 7, that are linked through task feat_int to On Going projects (type_in 3 or 6). |
| [[Next code in task]] | Active | — | manual |  | Selects every task with prexternalid IS NULL whose project is an active project investment. |
| [[Open New Project case 1.1]] | Active | Project | auto create |  | Creates a manual action item ('ai') that asks the assignees to act on the newly opened project. |
| [[Open New Project case 1.2]] | Active | Project | auto createupdate |  | Creates a manual action item for the manager to update the project after the trigger. |
| [[Open New Project case 1.4]] | Active | Project | auto createupdate |  | Creates a manual action item for the manager to update the project after the phase is set to G1. |
| [[Open New Project case 2.3]] | Active | Project | auto createupdate |  | Creates a manual action item for the manager to update the project once it reaches phase G3. |
| [[Open New Project case 3.3]] | Active | Project | auto createupdate |  | Creates a manual action item for the manager to update the Jigs & Testers project once it reaches phase G2. |
| [[PM Balance object resource]] | Active | Project | auto update |  | Logs in to XOG, then sums project_balance for the triggering project's manager: all active, non-template projects of that manager with camtek_proj_stat in ('Termination','APPROVED','initiated') and a non-null balance, grouped by the manager's SRM resource id. |
| [[PM Balance object resource all data]] | Active | — | manual |  | Logs in to XOG, sums project_balance per manager across all active, non-template projects with the listed camtek_proj_stat values, and loops over the result. |
| [[Population of the Validation - AI]] | Active | Project | auto update | E | Manual action-item step that is started when the AI value is NO. |
| [[Population of the Validation - JOB]] | Active | — | job `30 2 * * *` | E | Finds feature projects with valid_ready = 0 and a TFS number whose On Going tasks (type_in 3 or 6, pristask = 1, linked by feat_int, feature_status = '2' In Progress) are all at 100 percent. |
| [[Population of the Validation field in the Features object]] | Active | Task | auto update | E | Runs an SQL CASE that returns result = 0 if any In Progress (feature_status '2') task in the same Features investment is not at 100 percent while that features row has valid_ready = 0; otherwise result = 1. |
| [[Population of the Validation field in the Features object - job]] | Active | — | manual | E | Runs one SQL UPDATE that sets odf_ca_features.valid_ready = 1 for every features row whose valid_ready is 0, that has at least one prtask in the same investment with feature_status '2', and that has no such task below 100 percent complete. |
| [[Population of the Validation field in the Features object On Going]] | Active | Task | auto update | E | Checks the triggering task's feature (odf_ca_task.feat_int) in an SQL CASE; result is 0 if any incomplete In Progress pristask=1 task linked to the same feature in another project exists, otherwise 1. |
| [[Population of the Validation field in the Features object On Going - change No]] | Active | Task | auto update | E | Finds the linked feature (feat_int) of the trigger task where the feature project has valid_ready = 1 and its In Progress pristask=1 tasks are not at 100 percent. |
| [[priority attribute in risk object - triger risk]] | Active | Risk | auto create |  | For the new risk (gel_objectInstanceId) reads the project priority from odf_ca_project (via RIM_RISKS_AND_ISSUES and inv_investments) and maps it: 5 gives HIGH, 1 or 2 gives MEDIUM, 3 or 4 (and any other value) gives LOW. |
| [[priority attribute in task object - tifuli]] | Active | — | job `0 3 * * *` |  | Logs in to XOG (admin, no logout). |
| [[process complete task report - mail for us]] | Active | Task | auto update |  | Loads the triggering task (only when last_updated_by = 1, the admin user, and not a milestone) with its project, TFS number, admin, fleg, delete and move flags, and the completion percent (rounded x100). |
| [[process daily report]] | Active | — | job `weekly`, `weekly` |  | Queries BPM run processes: those in BPM_PIS_ERROR started in the last 24 hours, and those in BPM_PIS_RUNNING started between 1 and 24 hours ago, grouped by process id, code, English name and status, with a count. |
| [[Product owner in project by product]] | Active | Products | auto update |  | Runs one SQL UPDATE that sets odf_ca_project.prod_owner for every project that is a child (parent_id) of the changed product, using odf_ca_products_camtek.prod_owner of that product. |
| [[Product owner in project by product -project]] | Active | Project | auto createupdate |  | Runs one SQL UPDATE that sets odf_ca_project.prod_owner of the triggering project to the Product Owner of its parent product (odf_ca_products_camtek.prod_owner), joining on the parent_id chain. |
| [[Prototype order]] | Active | Prototype Order | auto create |  | Counts the prototype rows that share the new prototype's odf_parent_id and writes that count to odf_ca_project.prototype_order for the parent via one SQL UPDATE. |
| [[Prototype order - job]] | Active | — | manual |  | Recounts odf_ca_prototype rows for every project and updates odf_ca_project.prototype_order only where the stored value differs from the count (projects with a NULL stored value are included). |
| [[put icon critical task - tifuli]] | Active | — | manual |  | Mints an admin XOG session, then selects tasks flagged PRISCRITICAL=1 in project investments whose name does not already start with the bullet character. |
| [[Ready For QA - JOB]] | Active | — | job `42 2 * * *` | E | Finds feature projects with a TFS number that have On Going tasks (type_in 3 or 6) marked is_private_branch = 1. |
| [[Release date Feature when edit task]] | Active | Task | auto update | A | Looks up the triggering task (prid = trigger) where proj_term1 = 4039 and builds release_date from prfinish: day before 20 gives the same month, day 20 or later gives next month, both formatted as 'Month YYYY'. |
| [[remove all bomb from task]] | Active | — | manual |  | Mints an admin XOG session, selects critical tasks (PRISCRITICAL=1) whose name contains the bomb marker, computes the name with that marker removed, and PUTs the cleaned name to each task through REST. |
| [[reset_psw]] | Active | — | manual |  | Runs a single direct SQL UPDATE on cmn_sec_users that copies the password hash and salt of the admin user onto every user except admin and xog. |
| [[Retry Process error]] | Active | — | manual |  | Mints an admin XOG session, then selects every BPM run process in status BPM_PIS_ERROR. |
| [[run query from gel]] | Active | — | manual |  | Runs an unconditional SQL DELETE on the temporary table prj_temp_circ_dep_chk. |
| [[samples attribute]] | Active | Samples | auto create |  | Selects the parent project of the triggering Samples record and the list of all Samples under that project. |
| [[save baseline auto]] | Active | Task | auto update |  | Looks up the owning project id and the completed task's name. |
| [[sent email to manager project]] | Active | — | manual |  | Skips the run when today is a non-working day per the FTE calendar function. |
| [[Sum Etc Feature]] | Active | — | job `10 15 * * *` | B | Runs two direct SQL UPDATEs of odf_ca_project.remaining_effort. |
| [[Task Complete Process - job]] | On Hold | — | job `49 3 * * *` |  | For every task that is complete (% Complete = 1), not already status 2, a non-milestone top-level task (pristask=1), in an active project, team investment or feature, it PUTs etc=0 and p_etc_save = the ETC sum from ODF_TASK_V2 to the owning investment's tasks collection. |
| [[test]] | Active | — | manual |  | Runs two recursive CTE queries over prdependency that walk successor chains and keep paths without repeats, returning rows where the path returns to its start (a dependency cycle). |
| [[test - buggy tasks]] | Active | — | manual |  | A parameterised REST test for excluded tasks. |
| [[testh]] | Active | — | manual |  | Waits up to 15 rounds (Thread.sleep between checks) until no project or team investment is locked in PRLOCK. |
| [[TFS - delete task from project type feature]] | Active | Task | auto update | A | Selects the triggering task when delete_task = 0 and tfs_tasknum is not empty. |
| [[TFS - delete task from project type On Going]] | Active | Task | auto update | D | Selects the triggering task when delete_task = 0 and tfs_tasknum is not empty. |
| [[TFS update project type feature and change name &status task v1]] | Active | Project | auto update | A | Loads the project's TFS and Camtek fields (name, schedule dates, HTML-escaped description, commitment date, priority, customer, territory, SW version, status and project-source lookup names, manager email, parent name, and an Area path derived from feature_type). |
| [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]] | Active | Task | auto update | E | Looks up the triggering task where proj_term1 = 4039, its feature (feat_int) is feature_type 1 or 4 (CMM Feature or CMM Bug), and its project is type_in 6 and active. |
| [[Unlock Projects after Autoschedule]] | Active | — | job `30 9,13,6 * * *`, `15 11 * * *` | B | Waits 240 seconds, then reads prlock rows for SRM_PROJECTS with prname 'prImportExport' whose owner resource id is 1 or 5073401 (joined to inv_investments and odf_ca_inv). |
| [[update actual by pct complete - ALL]] | Active | — | job `weekly` | B | Selects tasks with prpctcomplete = 1, prstatus not 2, pristask = 1, not milestones, under project or cmn_team_inv investments. |
| [[update actual by pct complete V2]] | Active | Task | auto update | B | First action of the START step runs Clarity job template 5349003 (Time_Slicing, synchronous completion). |
| [[Update Assigned Resources by Camtek Investment Type]] | Active | — | job `*/2 0-5,14-23 * * *` | B | Logs in, then waits up to 15 one-second polls until some unlocked investment of type_in 3, 6 or 7 has changed in the last 2.5 minutes (the loop counter is never initialised). |
| [[Update Assigned Resources by Camtek Investment Type - job]] | Active | — | manual | B | Logs in and runs a one-shot reconciliation across all active projects with type_in 3, 6 or 7 that are not locked. |
| [[Update Assigned Resources by Camtek Investment Type Retro]] | Active | — | manual | B | Logs in, then waits up to 15 three-second polls for an active type_in 3/6/7 project updated in the last day. |
| [[Update Assigned Resources by Camtek Investment Type Retro -V2]] | Active | — | job `30 6 * * *` | B | Logs in and selects active type_in 3/6/7 projects not locked and updated in the last day. |
| [[Update assigned_resources from task to TFS - JOB]] | On Hold | — | job `43 */3 * * *` | B | Logs in, then selects non-milestone leaf tasks with a TFS number that are active in TFS (delete_task 1, admin_tfs 1). |
| [[Update Blueprint by Project Type]] | Active | Project | auto createupdate |  | Each routed step applies a system action on project.thisProject. |
| [[Update customer fiels in On going]] | Active | — | manual | E | Logs in, then selects every on-going task (odf_ca_task.feat_int not null) whose project has type_in 3 or 6, together with the feature's customer_camtek. |
| [[Update Customer Territory in Project]] | Active | Project | auto createupdate |  | Finds the active TERRITORY_CAM lookup codes that match the project's customer (and department, when the project has one). |
| [[update delivery finish date - Job]] | Active | — | job `20 22,17 * * *` | E | Selects active projects that are either type_in 1 or 7 in status initiated, APPROVED or Termination, or type_in 2 with feature status 1 or 4. |
| [[Update delivery finish date- tifuli]] | Active | — | job `5 5 * * *` | E |  |
| [[update etc from clarity to tfs]] | On Hold | — | job `0 16,20,0 * * *` |  | Selects tasks with a TFS task number whose stored etc_tfs differs from the rounded ETC sum (ODF_TASK_V2.prestsum). |
| [[Update feature properties for task in On Going]] | Active | Project | auto update | E | Logs in and reads the feature project's tfs_num, name, formatted commitment date, feature status, SW version, priority, orig_tfs, initiator (blanked when the user is not ACTIVE or LOCK), customer, valid_ready and cust_ready flags, parent, and project source. |
| [[Update field from feature to on going]] | Active | — | manual | E | Logs in, selects the distinct feature ids (feat_int) of tasks in projects with type_in 3 or 6, and for each feature reads its tfs_num, name, commitment date, status, SW version, priority and orig_tfs. |
| [[Update field from feature to on going - tifuli]] | Active | — | manual | E | Logs in, then selects every task with feat_int set in projects with type_in 3 or 6, together with the feature's feat_init and a boolean of its valid_ready flag. |
| [[Update milestone on in Going and CMM]] | Active | — | job `weekly` | F | Logs in and reads today's date (CURRENT_DATE). |
| [[Update name millstone when change feature status]] | Active | Project | auto update | A | Logs in and selects the feature project's tasks with phase_milestone 1 or 2. |
| [[Update original delivery finish date]] | Active | Task | auto update | E | Logs in and reads the task's parent project. |
| [[Update original delivery finish date - job]] | Active | — | job `0 2 * * 0,1,2,3,4` | E | Logs in and runs two selections. |
| [[Update original etc by ETC]] | Active | — | job `14 6 * * *` |  | First, for tasks in investments with type_in 3 or 6 that have feat_int set, it sets original_etc to the current ETC sum when the stored value is null or lower, so the value only ratchets up. |
| [[Update parent in task from project owner]] | Active | — | manual |  | A single SQL UPDATE sets odf_ca_task.parentest_ for tasks in type_in 3/6 investments. |
| [[Update predecssor_]] | Active | — | job `30 9 * * *` |  | For tasks (pristask=1) in type_in 3/6 investments, it counts type-0 predecessor dependencies whose predecessor task belongs to a different feature (or to no feature). |
| [[Update project feature from task summery project On Going -JOB]] | Active | — | job `50 4 * * *` | E | Logs in and selects summary tasks (pristask 0) of on-going projects (type_in 3/6) linked to a feature, where the summary's start, finish or percent complete differs from the on-going investment, and the feature's task parent_feat_stat is not 5 or 6. |
| [[Update project source fiels in On going]] | Active | — | manual | E | Logs in, then selects every on-going task linked to a feature (feat_int not null, project type_in 3 or 6) together with the feature's project_source. |
| [[update qa in summery task in on going - Once]] | Active | — | manual | E | Logs in, then selects every on-going task linked to a feature (feat_int not null, project type_in 3 or 6) with the feature's ready_for_qa value. |
| [[update qa in tasks in on going]] | Active | Project | auto update | E | Logs in with the admin session (DefaultSecurityIdentifier / UserSessionControllerFactory). |
| [[Update Ready For QA - Once]] | Active | — | manual | E | Logs in with the admin session but never uses the session (dead code). |
| [[Update task - tfs project type feature new - job]] | Active | — | manual | A | Logs in with the admin session. |
| [[Update task - tfs project type feature new triger v3]] | Active | Task | auto update | A | Logs in, then selects the triggering task (prid = gel_objectInstanceId) with its feature and project data, restricted to type_in 2 or 7 and move_yn = 0. |
| [[Update task - tfs project type On going new - job]] | Active | — | manual | D | Logs in with the admin session. |
| [[Update task - tfs project type On going new trigert v3]] | Active | Task | auto update | D | Logs in, then selects the triggering task (prid = gel_objectInstanceId) restricted to type_in 3 or 6 with move_yn = 0. |
| [[update Task when Completed change]] | Active | Task | auto update | B | Sets Fixed Duration to No on the task. |
| [[update_]] | Active | — | manual |  | Runs an unconditional SQL UPDATE setting odf_ca_project.bool_test to 0. |
| [[zz logs]] | Active | — | manual |  | Logs 'T1', then invokes com.niku.bpm.engine.BPMException.throwException, which is meant to raise an exception. |
| [[אכלוס שדה Success at first time ברמת פרויקט]] | Active | Task | auto createupdate |  | Finds the project of the task, then compares the task's Finish with its Original Finish (origin_fin). |
| [[הוספת אבני דרך לפיצ'רים קיימים]] | Active | — | manual |  | Selects active feature investments (type_in 2, non-template) that are not feature types 1-4, not project_source 2, have cmtk_feature_status 1-3 and were created before 2026-01-21. |
| [[שחרור נעילת כל הפרויקטים - JOB]] | Active | — | job `10 14 * * *` | B | Mints an XOG session, then selects every project lock (prlock rows for SRM_PROJECTS) with the lock owner and project details. |
| [[שחרור נעילת פרויקט]] | Active | Project | manual | B | Same logic as the job version, scoped to the triggering project (inv.id = gel_objectInstanceId). |
| [[שליחת התראה למשתמשים בסיום פרויקט]] | Active | Project | auto update |  | Manual step with no gel script in the export. |

Related: [[Trigger Map]] · [[Attribute Trigger Index]] · [[Process and Job Catalog]] · [[_MOC Camtek]]
