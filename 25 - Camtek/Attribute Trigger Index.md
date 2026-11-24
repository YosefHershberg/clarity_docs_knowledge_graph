---
title: Attribute Trigger Index
type: camtek-index
client: camtek
tags:
  - camtek
  - reference
aliases:
  - Camtek Attribute Index
  - Who writes attribute
  - Who watches attribute
canonical: true
audience: dev
domain: client
---

# Attribute Trigger Index

Reverse index over all 158 exported dev processes (2026-11-24): for each attribute, which **Active auto-start** processes watch it in their start condition, which processes write it through an **event-raising** path (UI-equivalent: REST, XOG, copyTasksTo — can start the watchers), and which write it by **SQL** (silent — starts nothing). Use it to answer *"what can make process X start?"* and *"what happens when attribute Y changes?"*.

Keys are `object.attribute_id` (`project.*` = Project/investment custom or stock attribute, `task.*` = Task). **Gate** = a parent-project attribute that a *task* process checks but does not react to. Watchers come from the exact start conditions; writers come from agent analysis of the GEL (candidates). Narrative and the important chains: [[Trigger Map]]. Labels ↔ ids: [[Camtek Data Model]].

## project

| Attribute | Watched by (auto-start) | Gate for (task processes) | Written with event ⚡ | Written by SQL ∅ |
|---|---|---|---|---|
| `autoschedule` |  |  | [[AutoscheduleDate - all feature job]] · [[AutoscheduleDate - feature job]] · [[AutoscheduleDate - job]] |  |
| `baseline` |  |  | [[creat baseline and duration - tifuli]] |  |
| `blueprint` |  |  | [[Update Blueprint by Project Type]] |  |
| `bool_test` |  |  |  | [[creat baseline and duration - tifuli]] · [[update_]] |
| `camtek_proj_stat` | [[Availability percentage calculation by project manager p Balance]] |  | [[case4 current phase G0]] · [[case4 part2 Ready for Delivery is yes]] |  |
| `cmtk_feature_status` | [[Move Gant to On Going]] · [[TFS update project type feature and change name &status task v1]] · [[Update feature properties for task in On Going]] · [[Update name millstone when change feature status]] |  | [[Change feature status in project by prcompleate on going - JOB]] · [[Move Gant to On Going]] · [[Update milestone on in Going and CMM]] · [[Update project feature from task summery project On Going -JOB]] |  |
| `commitment_date` | [[Mail to manager project change commitment date]] · [[TFS update project type feature and change name &status task v1]] · [[Update feature properties for task in On Going]] |  |  |  |
| `current_pha` |  |  | [[Current Phase Termination Markup change]] · [[Current Phase complete]] · [[Current Phase was complete]] · [[Current phase change markup]] |  |
| `current_phase` | [[Availability percentage calculation by project manager p Balance]] · [[Open New Project case 1.4]] · [[Open New Project case 2.3]] · [[Open New Project case 3.3]] · [[case1 change current phase]] |  |  |  |
| `cust_ready` |  |  | [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]] |  |
| `customer_camtek` | [[TFS update project type feature and change name &status task v1]] · [[Update Customer Territory in Project]] · [[Update feature properties for task in On Going]] |  |  |  |
| `delivery_compliance` |  |  |  | [[Delivery Deviation and Delivery Compliance - job]] |
| `delivery_deviation` |  |  |  | [[Delivery Deviation and Delivery Compliance - job]] |
| `delivery_finish_date` | [[Mail to manager project Delivery Finish date]] |  | [[update delivery finish date - Job]] |  |
| `description` | [[TFS update project type feature and change name &status task v1]] |  |  |  |
| `feat_init` | [[Update feature properties for task in On Going]] |  | [[Create task from feature template to project feature V1]] · [[Create task from feature template to project feature test]] |  |
| `feature_size` |  |  | [[Feature Size of project - JOB]] · [[Feature Size of project New- JOB]] |  |
| `feature_type` | [[Move feature and task when change Feature Type]] · [[TFS update project type feature and change name &status task v1]] |  |  |  |
| `financial_status` | [[TFS update project type feature and change name &status task v1]] |  |  |  |
| `flegsendmailvalid` |  |  |  | [[Population of the Validation field in the Features object On Going]] · [[Population of the Validation field in the Features object On Going - change No]] |
| `flegtfs` |  | [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] |  | [[Autoschedule on All in Going]] · [[Autoschedule on All in Going cmm]] · [[AutoscheduleDate - all feature job]] · [[AutoscheduleDate - feature job]] |
| `inv_percent_complete` | [[case2 and 3 completed 100]] |  |  |  |
| `is_above_threshold` |  |  |  | [[Is Above Threshold risk]] |
| `is_active` | [[DeleteDependencies - project]] · [[Mail to manager project Delivery Finish date]] · [[Mail to manager project change commitment date]] · [[Move feature and task when change Feature Type]] · [[PM Balance object resource]] · [[Population of the Validation - AI]] · [[Update name millstone when change feature status]] · [[update qa in tasks in on going]] |  |  |  |
| `is_template` | [[Availability percentage calculation by project manager p Balance]] · [[PM Balance object resource]] |  |  |  |
| `last_auto_run` |  |  | [[Autoschedule on Project]] |  |
| `linktotfs` |  |  | [[Create task from feature template to project feature V1]] |  |
| `lock` |  |  |  | [[Unlock Projects after Autoschedule]] · [[שחרור נעילת כל הפרויקטים - JOB]] · [[שחרור נעילת פרויקט]] |
| `machine_type` | [[Machine type update from project object]] |  |  |  |
| `manager_id` | [[PM Balance object resource]] · [[TFS update project type feature and change name &status task v1]] |  |  |  |
| `move_yn` | [[Move Gant to On Going]] · [[Update feature properties for task in On Going]] | [[TFS - delete task from project type On Going]] · [[TFS - delete task from project type feature]] · [[Update task - tfs project type feature new triger v3]] · [[create task - tfs project type feature]] | [[Move Gant to On Going]] · [[Move Gant to On Going Status 2 CMM- JOB]] · [[Move Gant to On Going Status 2- JOB]] · [[Move Gant to On Going Status 3 CMM- JOB]] · [[Move Gant to On Going Status 3- JOB]] · [[Move project feature to Non Active and create tasks - JOB]] |  |
| `name` | [[TFS update project type feature and change name &status task v1]] · [[Update feature properties for task in On Going]] |  | [[Feature Backlog new]] |  |
| `new` |  |  | [[Feature Backlog]] |  |
| `odf_assoc_parent` | [[Product owner in project by product -project]] · [[TFS update project type feature and change name &status task v1]] · [[Update feature properties for task in On Going]] |  |  |  |
| `odf_object_code` |  | [[Current Phase Termination Markup change]] · [[Hold in Task]] · [[Hold in task - feature]] · [[Population of the Validation field in the Features object]] · [[Release date Feature when edit task]] · [[TFS - delete task from project type On Going]] · [[TFS - delete task from project type feature]] · [[Update task - tfs project type feature new triger v3]] · [[create task - tfs project type On going]] · [[create task - tfs project type feature]] |  |  |
| `on_tool` | [[Availability percentage calculation by project manager p Balance]] |  |  |  |
| `orig_tfs` | [[TFS update project type feature and change name &status task v1]] |  |  |  |
| `original_da` |  |  | [[Update original delivery finish date]] · [[Update original delivery finish date - job]] |  |
| `population_of_va` | [[Population of the Validation - AI]] |  | [[Population of the Validation - JOB]] | [[Population of the Validation - JOB]] |
| `priority` | [[TFS update project type feature and change name &status task v1]] |  |  |  |
| `prod_owner` |  |  |  | [[Product owner in project by product]] · [[Product owner in project by product -project]] |
| `proj_id` |  |  | [[Feature Backlog]] |  |
| `project_balance` | [[PM Balance object resource]] |  | [[Availability percentage calculation by project manager PC]] · [[Availability percentage calculation by project manager p Balance]] | [[Availability percentage calculation by project manager JOB]] |
| `project_duration` |  |  | [[Feature Size of project - JOB]] |  |
| `project_priority` | [[Availability percentage calculation by project manager p Balance]] · [[Update feature properties for task in On Going]] |  |  |  |
| `project_scale` | [[Availability percentage calculation by project manager p Balance]] |  |  |  |
| `project_source` | [[TFS update project type feature and change name &status task v1]] · [[Update feature properties for task in On Going]] |  |  |  |
| `project_staff` |  |  | [[Copy staff to project staff on project]] |  |
| `project_type` | [[Open New Project case 1.1]] · [[Open New Project case 1.4]] · [[Open New Project case 2.3]] · [[Open New Project case 3.3]] · [[Update Blueprint by Project Type]] · [[case1 change current phase]] · [[case2 and 3 completed 100]] · [[case3 create project type 14]] |  |  |  |
| `prototype_order` |  |  |  | [[Prototype order]] · [[Prototype order - job]] |
| `prpctcomplete` |  |  | [[Update project feature from task summery project On Going -JOB]] |  |
| `ready_for_qa` | [[update qa in tasks in on going]] |  | [[Ready For QA - JOB]] |  |
| `release_date_string` | [[TFS update project type feature and change name &status task v1]] |  | [[Create task from feature template to project feature V1]] · [[Create task from feature template to project feature test]] · [[update delivery finish date - Job]] |  |
| `remaining_effort` |  |  |  | [[Sum Etc Feature]] |
| `reopen` | [[Move Gant to On Going]] |  |  |  |
| `samples_in_project` |  |  | [[samples attribute]] |  |
| `schedule` |  |  | [[Autoschedule on All Features]] · [[Autoschedule on All Projects]] · [[Autoschedule on All Projects - new]] · [[Autoschedule on All in Going]] · [[Autoschedule on All in Going cmm]] · [[Autoschedule on Project]] |  |
| `schedule_finish` | [[TFS update project type feature and change name &status task v1]] |  |  |  |
| `schedule_start` | [[TFS update project type feature and change name &status task v1]] |  |  |  |
| `sub` |  |  | [[Feature Backlog]] |  |
| `succ_first` |  |  | [[אכלוס שדה Success at first time ברמת פרויקט]] |  |
| `sw_version` | [[TFS update project type feature and change name &status task v1]] · [[Update feature properties for task in On Going]] |  |  |  |
| `territory_cam` | [[TFS update project type feature and change name &status task v1]] |  | [[Feature Backlog]] · [[Update Customer Territory in Project]] |  |
| `test_projec_this_nul` |  |  |  | [[create action item on project 1.3]] |
| `test_resources` |  |  | [[create action item on project 1.3]] |  |
| `tfs_num` | [[Move feature and task when change Feature Type]] · [[TFS update project type feature and change name &status task v1]] |  | [[Create task from feature template to project feature V1]] | [[Delete TFS num from project & task - DEV ONLY !]] |
| `tfs_update` |  |  | [[TFS update project type feature and change name &status task v1]] |  |
| `total_original_etc` |  |  | [[Feature Size of project New- JOB]] |  |
| `type_in` | [[Create task from feature template to project feature V1]] · [[Machine type update from project object]] · [[Mail to manager project Delivery Finish date]] · [[Mail to manager project change commitment date]] · [[Move Gant to On Going]] · [[Move feature and task when change Feature Type]] · [[Product owner in project by product -project]] · [[TFS update project type feature and change name &status task v1]] · [[Update feature properties for task in On Going]] · [[Update name millstone when change feature status]] · [[update qa in tasks in on going]] | [[Current Phase Termination Markup change]] · [[Machine type update from task object - TFS]] · [[Population of the Validation field in the Features object On Going]] · [[Population of the Validation field in the Features object On Going - change No]] · [[TFS - delete task from project type On Going]] · [[TFS - delete task from project type feature]] · [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]] · [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] · [[create task - tfs project type On going]] · [[create task - tfs project type feature]] · [[update Task when Completed change]] · [[update actual by pct complete V2]] |  |  |
| `unknown` |  |  | [[case1 change current phase]] · [[case2 and 3 completed 100]] |  |
| `valid_ready` | [[Update feature properties for task in On Going]] | [[Population of the Validation field in the Features object On Going]] | [[Population of the Validation - JOB]] · [[Population of the Validation field in the Features object On Going]] · [[Population of the Validation field in the Features object On Going - change No]] |  |

## task

| Attribute | Watched by (auto-start) | Gate for (task processes) | Written with event ⚡ | Written by SQL ∅ |
|---|---|---|---|---|
| `admin_tfs` | [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] |  |  | [[Change status from TFS to clatiry - JOB]] · [[Change status from TFS to clatiry task of project On Going- JOB]] · [[Update task - tfs project type On going new - job]] · [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new - job]] · [[Update task - tfs project type feature new triger v3]] |
| `ass_res_feature` |  |  | [[Update Assigned Resources by Camtek Investment Type]] · [[Update Assigned Resources by Camtek Investment Type - job]] · [[Update Assigned Resources by Camtek Investment Type Retro]] · [[Update Assigned Resources by Camtek Investment Type Retro -V2]] |  |
| `ass_res_filter` |  |  | [[Update Assigned Resources by Camtek Investment Type]] · [[testh]] |  |
| `assignedresources` |  |  | [[Create task from feature template to project feature V1]] · [[Create task from feature template to project feature test]] |  |
| `baseline_save` | [[save baseline auto]] |  |  |  |
| `commitment_date` | [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] |  | [[Commitment date -JOB]] · [[Update feature properties for task in On Going]] |  |
| `copied` |  |  | [[Create task from feature template to project feature V1]] · [[Create task from feature template to project feature test]] · [[import task from feature to project]] |  |
| `copy` |  |  | [[Hold in Task]] · [[Hold in task - feature]] |  |
| `cross_deps` |  |  |  | [[Cross Dependency Count Field]] |
| `current_phase_new_` | [[Current Phase Termination Markup change]] · [[Current Phase complete]] · [[Current Phase was complete]] · [[Current phase change markup]] · [[case4 current phase G0]] |  |  |  |
| `cust_ready1` |  |  | [[Update feature properties for task in On Going]] |  |
| `customer_camtek` |  |  | [[Update customer fiels in On going]] · [[Update feature properties for task in On Going]] |  |
| `delete_task` | [[TFS - delete task from project type On Going]] · [[TFS - delete task from project type feature]] · [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] · [[create task - tfs project type On going]] |  |  |  |
| `dependencies` |  |  | [[Hold in Task]] |  |
| `description` | [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] |  |  |  |
| `etc` |  |  | [[Task Complete Process - job]] |  |
| `etc_save` |  |  | [[Task Complete Process - job]] |  |
| `etc_tfs` |  |  |  | [[update etc from clarity to tfs]] |
| `feat_init1` |  |  | [[Update feature properties for task in On Going]] · [[Update field from feature to on going - tifuli]] · [[create task - tfs project type On going]] |  |
| `feat_int` | [[Population of the Validation field in the Features object On Going - change No]] |  | [[create task - tfs project type On going]] |  |
| `feature_priority` |  |  | [[Update feature properties for task in On Going]] |  |
| `feature_status` | [[Population of the Validation field in the Features object]] · [[Population of the Validation field in the Features object On Going]] · [[Population of the Validation field in the Features object On Going - change No]] |  | [[create task - tfs project type On going]] · [[create task - tfs project type feature]] |  |
| `fixed` |  |  | [[update Task when Completed change]] |  |
| `hold_task` | [[Hold in Task]] · [[Hold in task - feature]] |  |  |  |
| `is_private_branch` |  |  |  | [[Update Ready For QA - Once]] |
| `linktotfs` |  |  | [[Create task from feature template to project feature V1]] · [[TFS - delete task from project type On Going]] · [[TFS - delete task from project type feature]] · [[create task - tfs project type On going]] · [[create task - tfs project type feature]] |  |
| `machine_type` | [[Machine type update from task object - TFS]] |  | [[Machine type update from project object]] |  |
| `milestone` |  |  | [[Create task from feature template to project feature V1]] |  |
| `name` |  |  | [[Add Icon Task When Critical - JOB]] · [[Create task in feature -Job]] · [[Feature Backlog]] · [[Feature Backlog new]] · [[Hold in Task]] · [[Hold in task - feature]] · [[Update feature properties for task in On Going]] · [[Update field from feature to on going]] · [[Update name millstone when change feature status]] · [[change name by on leave in task]] · [[put icon critical task - tifuli]] · [[remove all bomb from task]] · [[הוספת אבני דרך לפיצ'רים קיימים]] |  |
| `nextsibling` |  |  | [[Arrange Task By Date - project]] |  |
| `on` |  |  | [[Move project feature to Non Active and create tasks - JOB]] |  |
| `on_leave` | [[change name by on leave in task]] |  |  |  |
| `orig_tfstask` |  |  | [[Update feature properties for task in On Going]] |  |
| `origin_fin` | [[Update original delivery finish date]] · [[אכלוס שדה Success at first time ברמת פרויקט]] |  | [[creat baseline and duration - tifuli]] |  |
| `original_etc` |  |  |  | [[Update original etc by ETC]] |
| `parent` |  |  | [[Move Gant to On Going]] · [[Move Gant to On Going Status 2 CMM- JOB]] · [[Move Gant to On Going Status 2- JOB]] · [[Move Gant to On Going Status 3 CMM- JOB]] · [[Move Gant to On Going Status 3- JOB]] |  |
| `parent_feat_stat` | [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] |  | [[Update feature properties for task in On Going]] |  |
| `parent_link` |  |  | [[Update field from feature to on going]] · [[create task - tfs project type On going]] |  |
| `parentest_` |  |  | [[Update feature properties for task in On Going]] | [[Update parent in task from project owner]] |
| `phase_milestone` | [[process complete task report - mail for us]] |  |  |  |
| `prduration` |  |  | [[Autoschedule on All Projects]] · [[Autoschedule on All Projects - new]] · [[Autoschedule on Project]] |  |
| `predecssor_` |  |  |  | [[Update predecssor_]] |
| `prexternalid` |  |  | [[Create task from feature template to project feature V1]] · [[Create task from feature template to project feature test]] · [[Move Gant to On Going]] · [[Move Gant to On Going Status 2 CMM- JOB]] · [[Move Gant to On Going Status 2- JOB]] · [[Move Gant to On Going Status 3 CMM- JOB]] · [[Move Gant to On Going Status 3- JOB]] · [[Next code in task]] |  |
| `prfinish` | [[Release date Feature when edit task]] · [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] · [[אכלוס שדה Success at first time ברמת פרויקט]] |  | [[Autoschedule on All Projects]] · [[Autoschedule on All Projects - new]] · [[Autoschedule on Project]] · [[Change status from TFS to clatiry task of project On Going- JOB]] · [[Update project feature from task summery project On Going -JOB]] |  |
| `prfixed` |  |  | [[Autoschedule on All Projects]] · [[Autoschedule on All Projects - new]] · [[Autoschedule on Project]] · [[update actual by pct complete - ALL]] · [[update actual by pct complete V2]] |  |
| `prismilestone` | [[update actual by pct complete V2]] |  |  |  |
| `pristask` | [[Current Phase was complete]] · [[Machine type update from task object - TFS]] · [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] · [[update actual by pct complete V2]] |  |  |  |
| `prmuststart` |  |  | [[Autoschedule on All Features]] · [[Autoschedule on All Projects]] · [[Autoschedule on All Projects - new]] · [[Autoschedule on All in Going]] · [[Autoschedule on All in Going cmm]] · [[Autoschedule on Project]] · [[BC Autoschedule on All Projects]] · [[test - buggy tasks]] |  |
| `prname` | [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] |  |  |  |
| `proj_term1` | [[Current Phase Termination Markup change]] · [[Release date Feature when edit task]] · [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]] · [[Update original delivery finish date]] · [[case4 part2 Ready for Delivery is yes]] · [[אכלוס שדה Success at first time ברמת פרויקט]] |  | [[Create task in feature -Job]] · [[Feature Backlog]] |  |
| `proj_term2` |  |  | [[Move Gant to On Going]] · [[Move Gant to On Going Status 2 CMM- JOB]] · [[Move Gant to On Going Status 2- JOB]] |  |
| `project_source` | [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] |  | [[Update feature properties for task in On Going]] · [[Update project source fiels in On going]] |  |
| `prpctcomplete` | [[Current Phase Termination Markup change]] · [[Current Phase complete]] · [[Current Phase was complete]] · [[Population of the Validation field in the Features object]] · [[Population of the Validation field in the Features object On Going]] · [[Population of the Validation field in the Features object On Going - change No]] · [[Turn on_off Ready For Customer by complete attribute|Turn on/off Ready For Customer by complete attribute]] · [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] · [[case4 current phase G0]] · [[case4 part2 Ready for Delivery is yes]] · [[process complete task report - mail for us]] · [[save baseline auto]] · [[update Task when Completed change]] · [[update actual by pct complete V2]] |  | [[Change complete to 100 in On Leave tasks - JOB]] · [[Change status from TFS to clatiry - JOB]] · [[Change status from TFS to clatiry task of project On Going- JOB]] · [[Move Gant to On Going]] · [[Move Gant to On Going Status 2 CMM- JOB]] · [[Move Gant to On Going Status 2- JOB]] · [[Move project feature to Non Active and create tasks - JOB]] · [[Population of the Validation - JOB]] · [[Population of the Validation field in the Features object On Going]] · [[Population of the Validation field in the Features object On Going - change No]] · [[Update milestone on in Going and CMM]] · [[Update project feature from task summery project On Going -JOB]] · [[import task from feature to project]] |  |
| `prstart` | [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] |  | [[Change status from TFS to clatiry task of project On Going- JOB]] · [[Move Gant to On Going]] · [[Move Gant to On Going Status 2 CMM- JOB]] · [[Move Gant to On Going Status 2- JOB]] · [[Move project feature to Non Active and create tasks - JOB]] |  |
| `prstartnoearlier` |  |  | [[Autoschedule on All Projects]] · [[Autoschedule on All Projects - new]] · [[Autoschedule on Project]] |  |
| `prstatus` | [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] · [[save baseline auto]] |  | [[Change status from TFS to clatiry - JOB]] · [[Change status from TFS to clatiry task of project On Going- JOB]] · [[Task Complete Process - job]] · [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] · [[update actual by pct complete - ALL]] · [[update actual by pct complete V2]] |  |
| `ready_for_qa_task` | [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] |  | [[update qa in summery task in on going - Once]] · [[update qa in tasks in on going]] |  |
| `sw_version` |  |  | [[Update feature properties for task in On Going]] · [[Update field from feature to on going]] |  |
| `task` |  |  | [[Copying tasks from On Going to Feature Not transfer correctly - TIFULI]] · [[Mange Calender resource]] · [[Mange Calender resource- create]] |  |
| `task_poc` | [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] |  |  |  |
| `task_priority` | [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] |  |  | [[priority attribute in task object - tifuli]] |
| `taskdependencies` |  |  | [[Creating dependencies from custom project]] · [[DeleteDependencies - project]] |  |
| `tfs_parent` | [[TFS - delete task from project type On Going]] |  | [[Update field from feature to on going]] |  |
| `tfs_tasknum` | [[Machine type update from task object - TFS]] · [[TFS - delete task from project type On Going]] · [[TFS - delete task from project type feature]] · [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] · [[create task - tfs project type On going]] · [[process complete task report - mail for us]] |  | [[Create task from feature template to project feature V1]] · [[TFS - delete task from project type On Going]] · [[TFS - delete task from project type feature]] · [[create task - tfs project type On going]] · [[create task - tfs project type feature]] | [[Delete TFS num from project & task - DEV ONLY !]] |
| `tfs_update` |  |  | [[AutoscheduleDate - all feature job]] · [[AutoscheduleDate - feature job]] · [[Change status from TFS to clatiry - JOB]] · [[Change status from TFS to clatiry task of project On Going- JOB]] · [[Update task - tfs project type On going new - job]] · [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new - job]] · [[Update task - tfs project type feature new triger v3]] |  |
| `tool_required` | [[Machine type update from task object - TFS]] |  |  |  |
| `valid_ready1` | [[Update task - tfs project type On going new trigert v3]] · [[Update task - tfs project type feature new triger v3]] |  | [[Update feature properties for task in On Going]] · [[Update field from feature to on going - tifuli]] · [[create task - tfs project type On going]] |  |

## features

| Attribute | Watched by (auto-start) | Gate for (task processes) | Written with event ⚡ | Written by SQL ∅ |
|---|---|---|---|---|
| `backlog` |  |  | [[Feature Backlog new]] |  |
| `cmtk_feature_status` |  |  | [[AutoscheduleDate - all feature job]] · [[AutoscheduleDate - feature job]] |  |
| `release_date_string` |  |  | [[Release date Feature when edit task]] |  |
| `valid_ready` |  |  | [[Population of the Validation field in the Features object]] | [[Population of the Validation field in the Features object - job]] |

## assignment

| Attribute | Watched by (auto-start) | Gate for (task processes) | Written with event ⚡ | Written by SQL ∅ |
|---|---|---|---|---|
| `actual_c` |  |  | [[update actual by pct complete - ALL]] · [[update actual by pct complete V2]] |  |
| `estimatecurve` |  |  | [[update actual by pct complete - ALL]] · [[update actual by pct complete V2]] |  |
| `loadingpattern` |  |  | [[update Task when Completed change]] |  |

## task create
Processes started by a **new task** (create event): [[change name by on leave in task]] · [[create task - tfs project type On going]] · [[create task - tfs project type feature]] · [[אכלוס שדה Success at first time ברמת פרויקט]]

Processes that create tasks (copyTasksTo / POST): [[Copying tasks from On Going to Feature Not transfer correctly - TIFULI]] · [[Create task from feature template to project feature V1]] · [[Create task from feature template to project feature test]] · [[Hold in Task]] · [[Hold in task - feature]] · [[Move Gant to On Going]] · [[Move Gant to On Going Status 2 CMM- JOB]] · [[Move Gant to On Going Status 2- JOB]] · [[Move Gant to On Going Status 3 CMM- JOB]] · [[Move Gant to On Going Status 3- JOB]] · [[Move feature and task when change Feature Type]] · [[Move project feature to Non Active and create tasks - JOB]] · [[create task - tfs project type On going]] · [[create task - tfs project type feature]] · [[import task from feature to project]] · [[הוספת אבני דרך לפיצ'רים קיימים]]

Related: [[Trigger Map]] · [[GEL Script Index]] · [[Camtek Data Model]] · [[_MOC Camtek]]
