# Clarity 16.4.1 Knowledge Graph - AI Agent Navigation Guide

## Purpose
This Obsidian vault is a comprehensive knowledge graph of Broadcom Clarity PPM 16.4.1 documentation. It serves as a learning resource covering all roles: Project Manager, System Administrator, Developer/Integrator, and end users. Source: official Clarity 16.4.1 documentation PDF (3332 pages).

## Vault Structure

The vault uses **numbered folders** (`01` - `22`) sorted by learning priority. Each folder has a **MOC (Map of Content)** file prefixed with `_MOC` that serves as the entry point for that section.

### Folder Map




| Folder                           | Domain                                                                | Audience         |
| -------------------------------- | --------------------------------------------------------------------- | ---------------- |
| `01 - Getting Started/`          | First login, UI components, personas                                  | Everyone         |
| `02 - Investments/`              | Custom Investments, Ideas, Team Investments                           | PM, PPM Admin    |
| `03 - Projects/`                 | Project lifecycle, tasks, staffing, financials                        | PM               |
| `04 - Roadmaps/`                 | Top-down planning, timeline/board/grid views                          | PM, Leadership   |
| `05 - Hierarchies/`              | Investment hierarchies, objectives, cross-object analysis             | PM, Leadership   |
| `06 - Resource Management/`      | Staffing, allocations, scenarios, people planning                     | RM, PM           |
| `07 - Financial Management/`     | Cost/budget/benefit plans, GL, chargebacks                            | Finance, PM      |
| `08 - Timesheets/`               | Time entry, approval, grid management                                 | Everyone         |
| `09 - Collaboration/`            | Workflows, action items, conversations, agreements                    | Everyone         |
| `10 - Pages and Objectives/`     | Custom pages, OKRs, plans (beta)                                      | PM, Admin        |
| `11 - Reporting/`                | Report Designer, data providers, exports                              | PM, Admin        |
| `12 - Administration/`           | Blueprints, security, system settings, DWH, processes                 | Admin            |
| `13 - Classic PPM/`              | Legacy UI: projects, portfolios, demand, ITSM                         | Legacy Users     |
| `14 - Vaia AI/`                  | AI assistants, summarization, data generation                         | Everyone         |
| `15 - Mobile App/`               | Mobile timesheets, approvals, action items                            | Mobile Users     |
| `16 - Development/`              | REST API, Studio, XOG, GEL, custom objects                            | Developer        |
| `17 - Installation and Upgrade/` | Install (Oracle/SQL/Postgres), upgrade, OData                         | Admin, DevOps    |
| `18 - Advanced Reporting/`       | Jaspersoft, Ad Hoc views, PMO reports                                 | Admin, Analyst   |
| `19 - Add-Ins and Integrations/` | APM, PMO Accelerator, Rally, SSO                                      | Admin, Developer |
| `20 - Cookbooks/`                | Step-by-step recipes: roadmaps, OKRs, programs                        | PM               |
| `21 - Reference/`                | Access rights, jobs, portlets, glossary                               | Everyone         |
| `22 - Release Info/`             | Release notes, compatibility, accessibility                           | Admin            |
| `23 - Source Documentation/`     | Raw PDF extraction (NOT for retrieval — development reference only)   | Internal         |
| `24 - Database Schema/`          | Per-table notes, ERD subject-area MOCs, FK graph, SQL joining recipes | Developer (SQL)  |
| `25 - Camtek/`                   | CLIENT config: Camtek feature management; `Processes/` = one note per dev process, `GEL Scripts/` = raw export, On Going hammocks, TFS sync  | Consultant (Camtek) |
| `Tags and Concepts/`             | Cross-cutting concept notes (Canvas, OBS, etc.)                       | Everyone         |

## How to Navigate

### Starting Point
Open `[[00 - Home]]` — the master MOC linking to all sections.

### Finding Information by Topic
1. Open the relevant **numbered folder** from the table above
2. Read the **`_MOC` file** inside it for an overview and links to all notes in that section
3. Follow **wikilinks** (`[[Note Name]]`) to drill into specific topics

### Finding Information by Role
- **Project Manager**: Start with `01`, `02`, `03`, `04`, `05`, `20`
- **Resource Manager**: Start with `06`, `08`
- **Financial Analyst**: Start with `07`
- **System Administrator**: Start with `12`, `17`, `18`, `22`
- **Developer**: Start with `16`, `19`
- **New User**: Start with `01`, then `03`, then `08`

### Finding Information by Keyword
- Use Obsidian's global search (`Ctrl+Shift+F`) or the Grep tool
- Check `[[Glossary]]` in `21 - Reference/` for Clarity-specific terms
- Browse `Tags and Concepts/` for cross-cutting topics

### Tag Taxonomy
Notes use these tag prefixes:
- `#concept` — Core Clarity concepts (investments, OBS, blueprints)
- `#howto` — Step-by-step procedures
- `#admin` — Administration and configuration
- `#dev` — Development and integration
- `#reference` — Lookup tables, access rights, job definitions
- `#classic` — Classic PPM (legacy) content
- `#saas` — SaaS-specific content
- `#onprem` — On-premise-specific content

## For AI Agents

### Retrieval Scope
- **ONLY retrieve from folders `01` through `22`, `24 - Database Schema/`, `25 - Camtek/`, and `Tags and Concepts/`** — these are curated, canonical notes.
- **`25 - Camtek/` is client-specific, not product documentation.** Retrieve from it only when the question is about Camtek (keywords: Camtek, קמטק, feature / פיצ'ר, On Going, hammock / ערסל, TFS / Azure DevOps / Falcon, `type_in`, `cmtk_feature_status`, `feat_int`, Move Gant to On Going, any Camtek process or job name, trigger / טריגר, GEL script of a Camtek process). Start at `[[_MOC Camtek]]` — its retrieval-guide table routes each question type; full workflow in **"When the user asks about Camtek"** below. Facts there are tagged **spec** (from the Hebrew design doc) or **dev** (verified in the dev environment); when they conflict, dev wins. Never write the Azure DevOps token that appears in the spec into any note, and never un-redact `***REDACTED***` values.
- **NEVER retrieve from `23 - Source Documentation/`** — this folder contains raw PDF extractions used only for building the knowledge graph. It is not optimized for retrieval and will waste tokens.
- Notes with `canonical: true` in frontmatter are the authoritative source. If a curated note and a source doc cover the same topic, always prefer the curated note.

### When the user asks for SQL queries
This is the primary use case for `24 - Database Schema/`. **The single source of truth is the curated knowledge base under `24 - Database Schema/Curated/`** — it carries the architectural narrative, naming conventions, gotchas, and idiomatic SQL. The auto-generated per-table notes carry the **column-level truth** for the 569 tables in the 16.4.1 dump. Use them in tandem.

Workflow:

1. Open `[[_MOC - Curated SQL Knowledge]]` and pick the matching domain (01–10) for the user's question.
2. Read the relevant Domain note. It tells you: which tables are involved, the architectural model, the FK pattern, the canonical query, and the gotchas. Each table profile in a Domain note links to its per-table dump note via wikilink.
3. Read `[[Universal Conventions]]` for naming/structural rules (`prID` vs `ID`, polymorphic FKs, soft-delete, time-phased BLOBs, custom attributes, NLS).
4. **Verify columns and types from the per-table dump note** (e.g. `[[INV_INVESTMENTS]]`, `[[PRTASK]]`). Where the curated KB and the dump disagree, the **dump wins for column names** (the curated KB has been corrected against the 16.4.1 dump, but always cross-check). The dump notes have outbound FKs (with the join column made explicit), inbound FKs, and related tables in the same ERD subject area.
5. Use `[[Common Joins Cheat-Sheet]]` for canonical SQL fragments (12 patterns covering project→tasks→assignments→resources, OBS traversal, time slices, financial plans, hierarchies, action items, lookup translations, etc.).
6. Cross-check `[[Where Is The Truth]]` whenever two tables seem to hold the same fact — it tells you which is authoritative and which is denormalized. Especially important for time-phased data (raw vs sliced vs rolled-up aggregate).
7. **Generate SQL using only columns and join paths verified from the table notes.** If a target table has a stub note (`type: db-table-stub`), warn the user that the column list was not in the 16.4.1 dump and recommend confirming via `information_schema.columns`.

The 16.4.1 dump (569 tables) underpins column-level details; the 33 ERDs (built for 15.6 / ccppmod156) supply the relationship graph. The curated KB (`Curated/`) is the SoT for architecture, gotchas, and idiomatic queries. Most CMN_*, ODF_*, and BPM_* tables appear only as stub notes — they exist in production but column-level metadata is not in the dump. See `[[Version Notes]]` for the 16.1.1→16.4.1 delta (43 added, 12 removed) and the stale-rename map.

Common name-drift between the curated KB and the actual 16.4.1 schema is documented in `[[Where Is The Truth]]` (e.g. `PRTEAMID` → `TEAM_ID`, `PROUTLINELEVEL` → `PRWBSLEVEL`, `PRJ_SLICE_REQUESTS` → [[PRJ_BLB_SLICEREQUESTS]], `INV_OTHER_WORK` → [[INV_OTHERS]], `FIN_TRANSACTIONS` → [[FIN_TXNS]], `SRM_ACTIONITEMS` → [[CAL_ACTION_ITEMS]]).

### When the user asks about Camtek
`25 - Camtek/` has three layers. Use the cheapest one that answers the question:

| Layer | Path | Use for | Size |
|---|---|---|---|
| Hand-written concept notes | `25 - Camtek/*.md` — `_MOC Camtek`, `Trigger Map`, `On Going Feature Project`, `Feature Lifecycle`, `TFS Integration`, `Camtek Data Model`, `Process and Job Catalog` | architecture, flows, "why", spec-vs-dev | small |
| Generated indexes + one note per process | `Attribute Trigger Index.md`, `GEL Script Index.md`, `Processes/<process name>.md` (158) | "what does process X do", "what starts it", "who writes attribute Y" | ≤ 11 KB each |
| Raw dev export | `GEL Scripts/<process name>.gel.xml`, `GEL Scripts/_Scheduled Jobs.xml` | exact GEL code, SQL, REST bodies, step post-conditions | large — read only the needed part |

Workflow:
1. **A named process or job** → Grep its name (or process code) in `25 - Camtek/Processes/` and read that note. The note gives the verbatim start condition, schedule, PRD stage, *Can be started by*, *Can start*, silent SQL writes, and per-action summaries. Open the matching `GEL Scripts/*.gel.xml` (same base name) only when the user needs the code or the summary is in doubt.
2. **An attribute or a "what happens when … changes / why did … (not) fire"** → search the attribute id in `[[Attribute Trigger Index]]`, then read `[[Trigger Map]]` (gate flags `admin_tfs` / `flegtfs` / `move_yn`, the REST-vs-SQL rule, the main chains). Labels ↔ ids are in `[[Camtek Data Model]]`.
3. **Cross-process search** → Grep the frontmatter of `25 - Camtek/Processes/*.md`. Each field is on one line: `watches:`, `writes_events:`, `writes_sql:`, `trigger:` (auto-start/job/on-demand), `start_event:`, `schedule:`, `prd_stage:` (A–F), `mode:`, `primary_object:`. Example: `writes_events:.*cmtk_feature_status`.
4. Trust levels: start conditions, schedules, modes and file paths are exact (dev, 2026-11-24). *Can be started by* / *Can start* are computed candidates: they match attributes only and ignore the rest of the condition. *What it does* / *Issues* were written by AI agents. Say so when an answer depends on them, and verify in the XML for anything consequential.
5. Times: job cron is stored about 9 h ahead of Camtek local time. Quote both (see `[[Trigger Map#6. Schedules]]`).

### When the user asks about calling the REST API from a GEL script (or process / custom action)

This is a recurring pattern with a binding default. The single source of truth is `[[Calling REST from GEL]]` under `16 - Development/REST API/`. **Always recommend the internal-session-minting pattern** documented there — `UserSessionControllerFactory.getInstance().init('admin', secId)` returning a real session ID reusable as `Authorization: authToken <sid>`. Do **not** suggest Basic auth, `/auth/login`, or stored API keys for in-JVM GEL scripts — those are for *external* clients only (see `[[Authentication]]`).

Trigger phrases that map to this note: "REST API in GEL", "REST API in a process / custom action", "GEL HTTP call", "authToken from GEL", "UserSessionControllerFactory", "DefaultSecurityIdentifier", "x-api-association-key".

Workflow:
1. Confirm the script is **on-prem** and runs inside a Clarity process or custom action — the pattern only works inside the Clarity JVM. For SaaS, redirect to `[[Authentication]]` (key auth via `/tokens/rest/v1`).
2. Point the user at `[[Calling REST from GEL]]` for the complete template (DB probe → URL discovery from `properties.xml` → session minting → `HttpURLConnection` call → response parse).
3. If they need to call as a specific user for audit attribution, use `init('<username>', secId)` instead of `'admin'`.
4. For external integrations (Boomi, Python, Postman, browser apps), redirect to `[[Authentication]]` instead.

### Frontmatter Filtering
Each curated note includes structured frontmatter for filtering:
- `audience` — target roles: `everyone`, `pm`, `rm`, `finance`, `admin`, `dev`, `leadership`
- `domain` — feature area: `ui`, `investments`, `projects`, `roadmaps`, `hierarchies`, `resources`, `financials`, `timesheets`, `collaboration`, `reporting`, `administration`, `classic`, `ai`, `mobile`, `development`, `installation`, `integrations`, `reference`
- `canonical: true` — marks this as the authoritative note for its topic

### Answering User Questions
1. Start at `[[00 - Home]]` to identify the relevant section
2. Open the section's `_MOC` file to find the specific topic
3. Read the topic note for detailed content
4. Follow wikilinks to related notes for additional context
5. Check `Tags and Concepts/` for cross-cutting concepts

### Common Patterns
- **"How do I..."** questions → look for `#howto` tagged notes
- **"What is..."** questions → check `21 - Reference/Glossary.md` then the relevant section
- **Configuration questions** → `12 - Administration/`
- **API/integration questions** → `16 - Development/`
- **"Where is the setting for..."** → `12 - Administration/System Settings.md` or the relevant Blueprint note

### Source Reference
All content is extracted from: `Clarity-16-4-1.pdf` (Broadcom Clarity PPM 16.4.1 official documentation). Page numbers from the source PDF are noted in notes where applicable.
