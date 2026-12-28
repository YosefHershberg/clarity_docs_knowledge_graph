---
title: Masha Test Round Start Plan
tags:
  - masha
  - process
  - dev
aliases:
  - התנעת תהליך העלאה לטסט
  - Test round process 1 of 4
canonical: true
client: masha
source: spec
verified: false
audience: dev
domain: client
---

# Masha Test Round Start Plan

Plan for "התנעת תהליך העלאה לטסט 1 מתוך 4". The script is written, but not yet run in Clarity: [[Masha Test Round Start Script]]. Based on the **spec** (version 2) and Yosef's answers of 2026-12-24. Items marked *proposed* are ours and wait for Yosef.

## Trigger

- An **on-demand** process with `forms_masha` as its primary object, "Available for On-demand Start" = Yes (told by Yosef).
- Name (*proposed*): "העברה לטסט", the button name in the spec, on the assumption that the button shows the process name. ID (*proposed*): `test_round_start`.
- To show the button in the modern UI, add the process under **Actions** in the form's blueprint and publish it. The process must be Active first. Users need the `Process - Start` right on it. On 2026-12-24 no action button was visible on `FRM00000010`.

Broadcom describes the button setup in [KB 401210](https://knowledge.broadcom.com/external/article/401210/mux-how-to-trigger-a-manual-process.html), for 16.3.x. It does not name the object types it covers, so check it on this form.

## Settings

| Setting | Kind | Value |
|---|---|---|
| `DEBUG_FLAG` | Custom Script Parameter | `false` by default. `true` in dev |
| `base_url`, `rest_url`, `api_user` | Fixed in the script, as in [[Masha New Form Process Script]] | same values |
| `email_from` | Fixed in the script | not known yet (Q13). While empty, the script refuses to run with `DEBUG_FLAG` = `false` |

## What the script does

1. **Read** the form (`name`, `code`, status) and its signers with SQL.
2. **Check**, before changing anything:
   - The form is in status 1, פתיחה (*proposed*, Q14).
   - Exactly one person is marked "החותם האחרון", and that row has a name.
   - If a check fails: stop, write the reason to the process messages, change nothing and send nothing.
3. **Remove repeated signers.** Only when the same person has more than one row. Keep one row (*proposed* order): the one marked last signer, otherwise an approved one, otherwise the newest. The form creator stays.
4. **Set the status** to 2, סבב חתימות לטסט. If this fails, stop without sending.
5. **Email** each remaining signer except the last one, one message per person, with test email 1 from [[Masha Signature Emails]]. A signer without an address is skipped with a warning. One failed message does not stop the others.
6. **Write a summary** to the process messages: rows removed, emails sent, skipped and failed.

With `DEBUG_FLAG` = `true`, steps 1 to 4 run as usual and step 5 sends nothing. In both modes each recipient, subject and body is written to the process messages, so the content can be checked. Any value other than `false` also blocks sending.

Reading is SQL. Changes go through REST with the session pattern in [[Calling REST from GEL]]: a delete on `custSignaturess`, and an update of `p_status_form_masha` on `custFormsMashas`.

## Cases to know

- **The last signer is the only signer:** nobody is emailed here, as the spec says. A warning is logged.
- **Everyone approved before the start:** process 2 starts from an approval tick, so it would never run. The script logs a warning.
- **Forms in status 9 from the old template** (`FRM00000006`, `FRM00000010`): the check in step 2 refuses them until their status is set back to 1.

## To verify in Clarity

- The REST delete of a `signatures` row and the status update. Neither has been run on this form yet.
- That the email arrives right-to-left with a working link. The body is HTML in a CDATA block, which [community answers](https://community.broadcom.com/communities/community-home/digestviewer/viewthread?MID=721387) say `gel:email` supports since 13.2. Dev has no mail server, so the first real send has to be tested elsewhere.

## Test in dev

Use `FRM00000011` (status 1, six signers, one last signer) with `DEBUG_FLAG` = `true`. Expected: status becomes 2, five emails appear in the process messages, none for the last signer. Then run it again: it must refuse, because the status is no longer 1.

See also: [[Masha Signature Rounds]], [[Masha Forms Open Questions]], [[Masha Database Columns]].
