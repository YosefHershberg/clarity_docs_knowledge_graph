---
title: Camtek Overview (MOC)
type: camtek-index
tags:
  - MOC
  - camtek
aliases:
  - Camtek
  - Camtek MOC
  - קמטק
canonical: true
client: camtek
audience: dev
domain: client
---

# Camtek — Client Configuration Map

Camtek (semiconductor inspection equipment, Israel) runs Clarity SaaS with a heavily customized **Feature Management** flow built on the Project object. This section documents *their* configuration, not Clarity product behaviour. Product docs live in folders `01`–`24`; everything here is client-specific.

> [!info] Environments
> - **Dev**: `https://cppm10245-dev.clarityppm.saas.broadcom.com` (Microsoft SSO, Camtek tenant)
> - **Prod**: `https://cppm10245.clarityppm.saas.broadcom.com` (seen in Parent Link URLs copied from prod data)
> - **Azure DevOps ("TFS")**: org `AzCamtek`, project `Falcon` — `https://dev.azure.com/AzCamtek/Falcon`
> - Implementation partner account: **PPM Proceed** (creator of most processes). Camtek admins seen: Amit Shinar, Maya Dagan.

> [!info] Clarity version
> **16.5.0** in dev (Classic UX build `16.5.0.1768 01 212`, Modern UX build `16.5.0.768`). Source: **dev**, About screen, 2026-12-22. **Prod** runs **16.4.3** (`16.4.3.1582 01 49`). Source: **prod**, header line of the server logs, 2026-12-30.

> [!warning] The product notes describe 16.4.1
> Folders `01`–`24`, including the table notes, are based on Clarity 16.4.1, one release behind Camtek's dev. For anything version-sensitive, check the table, column or endpoint in dev first.

> [!info] REST from GEL is allowed
> Use [[Calling REST from GEL]] (internal admin session) for Camtek, although Camtek is SaaS and that note says on-prem only. Source: **told by Yosef**, 2026-12-22. It is already the pattern in 139 of the 158 exported dev scripts.

> [!warning] Authentication can differ between dev and prod
> Some processes (not all) authenticate differently in each environment. Before writing or changing a script that calls an API, check that process in both.
> - **dev** (export 2026-11-24): Azure DevOps keys are hard-coded in the scripts.
> - **prod** (script pasted by Yosef, 2026-12-27): [[Autoschedule on All in Going]] reads the Azure key from the custom object table `ODF_CA_API_TOKEN`: key in `p_key`, filter `active = 1` and `api_id = 'tfs'`. The same table also holds a **Clarity** key, `api_id = 'clarity_p'`, whose `client` column gives the `x-api-ppm-client` value; [[Autoschedule on All Projects]] and, since 2026-12-27, [[Autoschedule on All in Going]] use it for their task PUTs. Other prod processes are not checked, nor is whether the table exists in dev.
> - **Which one where**: calls to **Clarity** (REST, OData) normally use the internal `admin` session (`Authorization: authToken <sessionID>` plus the `sessionId` cookie); calls to **Azure DevOps** use the API token (`Authorization: Bearer <key>`).
> - **Exceptions (dev export)**: six processes call Clarity REST with a hard-coded Clarity API key and the `x-api-ppm-client` header, not the session, for some or all calls: [[Autoschedule on All Projects]], [[Autoschedule on All Projects - new]], [[Autoschedule on Project]], [[update actual by pct complete V2]], [[update actual by pct complete - ALL]], [[test - buggy tasks]]. In **prod** (scripts pasted by Yosef, 2026-12-27), [[Autoschedule on All Projects]] also uses a Clarity key for the task PUTs, but reads it from `ODF_CA_API_TOKEN`. Since 2026-12-27 (told by Yosef), [[Autoschedule on All in Going]] does the same in prod, and uses a hard-coded Clarity key in dev. The prod versions of the other five are not checked. This Clarity key is not the Azure key.
> - Source of the general rule: **told by Yosef**, 2026-12-27. Never copy key values into this vault. Details: [[TFS Integration]].

## How to answer a Camtek question (retrieval guide)

| Question shape | Open first | Then |
|---|---|---|
| "What does process **X** do / what starts it?" | `Processes/<X>.md` — find it with Grep on the name or code over `25 - Camtek/Processes/` | its *Can be started by* / *Can start* links; the exact code only if needed: `GEL Scripts/<X>.gel.xml` |
| "What happens when attribute **Y** changes?" / "Who writes **Y**?" | [[Attribute Trigger Index]] (search the attribute id, e.g. `move_yn`, `cmtk_feature_status`) | the linked process notes; narrative in [[Trigger Map]] |
| "What does process / job **X** start?" / "What can start **X**?" / "Why didn't **X** start after **Y** ran?" | [[Process Trigger Graph]] (reverse view, bugs, open questions) | [[Process Trigger Graph - By Writer]] for the condition of each edge; [[Process Trigger Graph - Blocked]] for why an edge cannot fire |
| "Why didn't TFS / Azure DevOps update?" | [[Trigger Map#2. The gate flags]] (`admin_tfs`, `flegtfs`, `move_yn`) | [[TFS Integration]] |
| "How does a feature move into / out of On Going?" | [[On Going Feature Project]] | [[Move Gant to On Going]], [[Move project feature to Non Active and create tasks - JOB]] |
| "Which stage of the spec (ניהול פיצ'רים) is this?" | [[Feature Lifecycle]] (stages A–G) | process notes carry `prd_stage:` in frontmatter |
| "When does job **Z** run?" | [[Process and Job Catalog#E. Scheduled jobs]] (cron + ≈ local time) | the job's process note |
| "What is attribute / lookup **Y**?" | [[Camtek Data Model]] | [[Camtek Glossary]] for Hebrew terms |
| "Which processes are Active / On Hold / Draft?" | [[Process and Job Catalog]] | [[GEL Script Index]] (the 158 exported ones) |
| SQL against Camtek data | [[Camtek Data Model]] (`odf_ca_project`, `odf_ca_task`, `odf_ca_inv`) | `24 - Database Schema/` for stock tables |

Grep recipes over `25 - Camtek/Processes/` (frontmatter is one line per field):
- processes that react to an attribute: `watches:.*cmtk_feature_status`
- processes that can fire others by writing it: `writes_events:.*move_yn` · silently by SQL: `writes_sql:.*admin_tfs`
- by trigger type / schedule / stage: `trigger: job`, `start_event: create`, `schedule:.*\*/10`, `prd_stage: D`

## Start here
1. [[Camtek Overview]] — the architecture in one page: Feature projects, hammocks, the On Going master projects, TFS mirroring.
2. [[On Going Feature Project]] — **the object most work happens on**: structure of the master project, how hammocks get in and out, what runs on it.
3. [[Feature Lifecycle]] — stages A–G of the spec (ניהול פיצ'רים), process by process.
4. [[Trigger Map]] — what starts each process and which processes/jobs can cause it; the REST-vs-SQL rule; trigger chains; schedules.

## Reference
- [[Attribute Trigger Index]] — reverse index: attribute → watching processes, event-raising writers, silent SQL writers.
- [[Process Trigger Graph]] — every process → process and job → process start (472 edges checked against the code, 2026-11-25), plus the bugs and open questions the check found. Detail: [[Process Trigger Graph - By Writer]], [[Process Trigger Graph - Blocked]].
- [[GEL Script Index]] — one row per exported process (158) linking to its process note in `Processes/`.
- [[Camtek Data Model]] — every custom attribute on Project and Task with attribute IDs, all lookups with value IDs, the custom objects (Features templates, Commitment Date).
- [[TFS Integration]] — Clarity ⇄ Azure DevOps field mappings, sync rules, loop guards.
- [[Process and Job Catalog]] — all 232 process definitions with mode (Active / On Hold / Draft) and the 44 *Execute a Process* jobs with cron.
- [[Custom Autoschedule]] — the eight preparation steps and schedules per investment type.
- [[Autoschedule on All Projects - new 11-26 v2]] — the version prod runs, and why its 03:00 run got slower in December 2026.
- [[Task Completion and Actuals]] — ETC → Camtek Actual logic on 100 % completion.
- [[Camtek Glossary]] — Hebrew ⇄ English terms used in the spec and in process names.
## Files
- `Processes/*.md` — one note per process (158): trigger, start condition, can-be-started-by, can-start, silent SQL writes, what each action does, agent-reported issues.
- `GEL Scripts/*.gel.xml` — the raw dev export per process (start options, steps, post-conditions, full GEL). Secrets are `***REDACTED***`. Large; read only when exact code is needed. `GEL Scripts/_Scheduled Jobs.xml` holds every job's cron.

## Provenance
Two sources, marked throughout:
- **spec** — the Hebrew design document *ניהול פיצ'רים - קמטק* (`.docx`, 1822 paragraphs, 7 stages). Describes intended behaviour; some IDs and names drift from what is deployed.
- **dev** — verified in the dev environment on 2026-11-01 (attribute IDs, lookup values, process list, blueprints, live hammocks) and 2026-11-24 (full export of start conditions, steps and GEL of every Active process and every job target, and all job cron schedules).

Where spec and dev disagree, **dev wins** and the discrepancy is called out with a `> [!warning]` callout. In process notes, start conditions, schedules and file paths are exact; the *What it does* / *Issues* text was written by AI agents from the GEL and should be checked against the XML before acting on it.

## Related product notes
[[Projects Blueprint]] · [[Tasks Phases Milestones]] · [[Autoschedule]] · [[Processes Configuration]] · [[Lookups Configuration]] · [[Custom Investment Types]] · [[Calling REST from GEL]]
