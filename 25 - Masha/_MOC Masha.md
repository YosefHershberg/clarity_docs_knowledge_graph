---
title: Masha Overview (MOC)
tags:
  - masha
  - MOC
aliases:
  - Masha
  - Masha MOC
  - מש"א
canonical: true
client: masha
source: spec
verified: false
audience: dev
domain: client
---

# Masha (מש"א): Client Configuration Map

Client-specific notes for מש"א. They describe *this client's* setup, not Clarity product behaviour. General product knowledge is in folders `01`–`24`.

> [!warning] Mostly unverified
> Almost everything here comes from one spec document. The exceptions are [[Masha Database Columns]] and "Seen in the environment" and "The existing process" in [[Masha Form Creation Process]]. Do not assume anything else exists until it has been checked.

## Source labels

| Label | Meaning |
|---|---|
| **spec** | From a document |
| **dev** / **prod** | Verified in that environment |
| **told by Yosef** | Said by Yosef in the project |

If they conflict, the verified environment wins, and the conflict is recorded.

## Notes

| Note | Content |
|---|---|
| [[Masha Forms Data Model]] | Objects, attribute IDs, status lookup values, UI rules |
| [[Masha Database Columns]] | Real columns of the form, signature, task, project and audit tables |
| [[Masha Form Creation Process]] | `Create_form_per_task`: from a task to a form, its signers and a link |
| [[Masha New Form Process Script]] | `create_form_from_task`: the new process Yosef asked for, setup and GEL script |
| [[Masha Signature Rounds]] | `Sign_for_test` and `Sign_for_prod`: signatures, handler, completion |
| [[Masha Last Signer Email Script]] | `test_round_email_last_signer`: process 2 of 4 of the test round, setup and GEL script |
| [[Masha Prod Last Signer Email Script]] | `prod_round_email_last_signer`: process 2 of 4 of the prod round, setup and GEL script |
| [[Masha Test Handler Script]] | `test_round_notify_handler`: process 3 of 4 of the test round, setup and GEL script |
| [[Masha Prod Handler Script]] | `prod_round_notify_handler`: process 3 of 4 of the prod round, setup and GEL script |
| [[Masha Signature Emails]] | Texts of the eight round emails, links, `DEBUG_FLAG` rule |
| [[Masha Test Round Start Plan]] | Plan for test process 1 of 4: starting the signature round |
| [[Masha Test Round Start Script]] | Setup and GEL script for test process 1 of 4 |
| [[Masha Prod Round Start Script]] | `prod_round_start`: first process of the prod round, setup and GEL script |
| [[Masha Close Prod Process Script]] | `close_prod_upload`: process 4 of 4 of the prod round, setup, GEL script and test results |
| [[Masha Forms Open Questions]] | Contradictions and gaps in the spec. **Read before building** |
| [[Masha Close Test Process Script]] | Test process 4 of 4: script that closes the test upload |

## How projects are organised (source: spec)

- One parent project per year, named after the year (for example `2026`).
- Under it, one sub-project per system per year (for example "מערכת בטיחות 2026"), holding all of that system's tasks.
- Some tasks get a form (טופס). Some get none, and some get several.
- The parent task of a task is called ערסל in the form ("שם ערסל").

## Client facts not known yet

| Fact | Status |
|---|---|
| Clarity version | unknown |
| SaaS or on-prem | The existing process uses the on-prem pattern in [[Calling REST from GEL]], so `app.proceed-ppm.com` appears to be on-prem (2026-12-23, not confirmed by Yosef) |
| Database type | SQL Server 2019, database and schema `niku` (SSMS screenshot from Yosef, 2026-12-23) |
| Environments and URLs | `https://app.proceed-ppm.com` (told by Yosef, 2026-12-22; same host as the spec's sample link). Whether it counts as dev or prod is not confirmed. It also holds objects unrelated to מש"א, so do not assume everything there belongs to this client |

## Source documents

| Document | Dates | Covers |
|---|---|---|
| "משא תיאור פיתרון 1" (Word), received 2026-12-22 | Form creation: 26.7.26. Signature rounds: 14.12.26 | Forms, signature rounds, form closing |
| "משא תיאור פיתרון 2" (Word), received 2026-12-24 | Same dates | Newer version. Adds the email texts, updates the form creation steps |
| "משא תיאור פיתרון 4" (Word), received 2026-12-29 | Same dates | Adds the names of the test processes and test step "status 9". Used for the prod round, see [[Masha Signature Rounds]] |
