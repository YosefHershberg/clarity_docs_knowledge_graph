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

Plan for "התנעת תהליך העלאה לטסט 1 מתוך 4". The process is built and tested in app.proceed-ppm.com with debug on (2026-12-28; `DEBUG_FLAG` was `true` then, now `1`). Script, setup and test results: [[Masha Test Round Start Script]]. Based on the **spec** (version 2) and Yosef's answers of 2026-12-24. Items marked *proposed* are ours and wait for Yosef.

## Trigger

- An **on-demand** process with `forms_masha` as its primary object, "Available for On-demand Start" = Yes (told by Yosef).
- Process name: "Start Test Signature Round" (Yosef asked for short English names that explain what the process does, 2026-12-28). ID: `test_round_start`. The button is named separately, in the blueprint's action: "העברה לטסט", as in the spec. Renaming the process did not change the button (verified 2026-12-28).
- To show the button in the modern UI, add the process under **Actions** in the form's blueprint and publish it. The process must be Active first. Users need the `Process - Start` right on it. Done on 2026-12-28 on the blueprint "טפסים מש"א - חדש".

Broadcom describes the button setup in [KB 401210](https://knowledge.broadcom.com/external/article/401210/mux-how-to-trigger-a-manual-process.html), for 16.3.x. It also works on this custom object.

## Settings

| Setting | Kind | Value |
|---|---|---|
| `DEBUG_FLAG` | Custom Script Parameter | `1` = debug, `0` = send emails (told by Yosef, 2026-12-28). `0` by default, `1` in dev |
| `base_url`, `rest_url`, `api_user` | Fixed in the script, as in [[Masha New Form Process Script]] | same values |
| `email_from` | Fixed in the script | not known yet (Q13). While empty, the script refuses to run with `DEBUG_FLAG` = `0` |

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

With `DEBUG_FLAG` = `1`, steps 1 to 4 run as usual and step 5 sends nothing. In both modes each recipient, subject and body is written to the process messages, so the content can be checked. Any value other than `0` also blocks sending.

Reading is SQL. Changes go through REST with the session pattern in [[Calling REST from GEL]]: a delete on `custSignaturess`, and an update of `p_status_form_masha` on `custFormsMashas`.

## Cases to know

- **The last signer is the only signer:** nobody is emailed here, as the spec says. A warning is logged.
- **Everyone approved before the start:** process 2 starts from an approval tick, so it would never run. The script logs a warning.
- **Forms in status 9 from the old template** (`FRM00000006`, `FRM00000010`): the check in step 2 refuses them until their status is set back to 1.

## To verify in Clarity

- Done 2026-12-28: the REST delete of a `signatures` row and the status update both work.
- That the email arrives right-to-left with a working link. The body is HTML in a CDATA block, which [community answers](https://community.broadcom.com/communities/community-home/digestviewer/viewthread?MID=721387) say `gel:email` supports since 13.2. Dev has no mail server, so the first real send has to be tested elsewhere.

## Test in dev

Done on `FRM00000014`, see the results in [[Masha Test Round Start Script]]. To repeat it, set that form's status back to פתיחה and press the button. Do not use a real form, because the script deletes repeated signer rows.

See also: [[Masha Signature Rounds]], [[Masha Forms Open Questions]], [[Masha Database Columns]].
