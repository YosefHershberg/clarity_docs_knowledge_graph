---
title: Masha Last Signer Email Script
tags:
  - masha
  - process
  - dev
aliases:
  - test_round_email_last_signer
  - test_round_last_signer
canonical: true
client: masha
source: told by Yosef
verified: false
audience: dev
domain: client
---

# Masha Last Signer Email Script

Process 2 of 4 in the test signature round ("פניה לחותם האחרון"): when all the other signers have approved, email the last signer to sign and choose the handler. Yosef asked for the script on 2026-12-24. The round is described in [[Masha Signature Rounds]].

The active process is `test_round_email_last_signer`, since 2026-12-28. It replaced `test_round_last_signer`, which was deleted with its runs the same day (Yosef). Clarity locks a process's start options and step settings once it has runs, so the start condition Yosef asked for was set on a copy (Properties > Save As). The script itself can still be edited in place, so filling in `mail_from` needs no copy: save the script, then Validation > Validate All and Activate, and check `DEBUG_FLAG` (see [[Masha Signature Emails]]).

Status: set up, active and tested in app.proceed-ppm.com on 2026-12-28 with debug on (`DEBUG_FLAG` was `true` in the tests, now `1`; see Test results). Real sending is not tested. The sender address (`mail_from`) is not known yet and must be filled in before `DEBUG_FLAG` is `0`.

## Setup

1. In Studio, check that **Event Enabled** is on for the object `signatures`. Auto-start needs it.
2. Administration > Data Administration > Processes > New. Name "Email Last Signer to Approve Test", ID `test_round_email_last_signer`. Description: "When all other signers have approved, emails the last signer."
3. Objects: primary object **חתימות** (`signatures`).
4. Start Options: **Auto-start**, Start Event **Update**, condition "אישור העברה לטסט" = 1 and "אישור העברה לטסט" [Previous Value] = 0 and "החותם האחרון" != 1. As an expression: `signatures.approved_test == 1 && signatures.approved_test__oldValue == 0 && signatures.last_sign != 1`. Leave "Do not start a new process if one is already running" off.
5. In the **Start** step, add one System Action > Custom Script, synchronous, holding the script below. Connect Start straight to Finish, with no steps between (told by Yosef, 2026-12-28).
6. In dev, set the Custom Script Parameter `DEBUG_FLAG` to `1`. The box is empty when the action is first created.
7. Validate, then set the mode to Active.

## Behaviour

- The form's status is checked in the script, because the documentation does not say that a start condition can read the parent object.
- `DEBUG_FLAG` is `1` (debug) or `0` (send emails), `0` by default (told by Yosef, 2026-12-28). Clarity passes parameters as text, so the script turns it into a real boolean, `isDebug`, and uses only that (asked by Yosef, 2026-12-28). Only `0` sends the email; a blank or any other value blocks it. In both modes its full content is written to the process messages.
- Exactly one last signer is required (told by Yosef). Otherwise an error is logged and nothing is sent.
- The last signer's own approval does not start the process (told by Yosef, 2026-12-28), so they do not get the email again after signing. If the last signer is the only signer on the form, no email is sent at all.
- The email text is from "משא תיאור פיתרון 2" (spec), with "על מנת השלים" corrected to "על מנת להשלים".
- The link opens the signatures tab. Its address was seen in the UI of app.proceed-ppm.com, 2026-12-24.
- The script writes nothing to Clarity.

## Test results

### Current process, 2026-12-28

Run on the test form FRM00000016 ("P2 TEST 2 - start condition"), in status 2, `DEBUG_FLAG` = `true` (the value for debug at that time, now `1`):

| Case | Result |
| --- | --- |
| The last signer ticks before the others | The process does not start |
| Four regular signers tick | One run each; the last one logs the full email, "Email NOT sent (DEBUG_FLAG = true)" |
| A signer row added by hand, "החותם האחרון" never touched | The process starts, so a signer nobody marked counts as not the last one |
| The last signer unticks and ticks again when all have approved | The process does not start |

### First process, before the start condition changed

Run in app.proceed-ppm.com on 2026-12-28, on the test form FRM00000015 ("P2 TEST - last signer & email"), `DEBUG_FLAG` = `true` (now `1`). Event Enabled was already on for `signatures`.

The test form was deleted on 2026-12-28 at Yosef's request. Clarity first refused with "BPM-0200: The object being deleted is associated with an unfinished process instance": the two runs in error had to be cancelled first (Administration > Processes > Initiated > Cancel Process). A form whose signatures have a failed run cannot be deleted until that is done.

| Case | Result |
| --- | --- |
| Tick while the form is in status 1 | Starts by itself; "No email needed", the form is not in the test round |
| Tick in status 2, others still missing | "No email yet", with the correct number of missing approvals |
| Last missing regular signer ticks | Full email logged as "Email NOT sent"; correct recipient, form name (with `&`) and ID |
| The last signer's own tick | The same email is logged again (this is what the new start condition stops) |
| Approval is unticked | The process does not start |
| No last signer | Error "must have exactly one last signer, but has 0"; the run stays in error |
| Two last signers | Same error with 2; the run stays in error |

Not tested in Clarity: real sending, a last signer with no email address, an empty `DEBUG_FLAG` box, and opening the link from the email.

## Script

```xml
<!--
  Process : test_round_email_last_signer
  Object  : Signatures (signatures). Auto-start on Update: approved_test = 1, previous value = 0,
            and last_sign is not 1 (the last signer's own approval does not start it)

  1. Find the form of the signature row that was ticked
  2. Continue only if the form is in the test signature round (status 2)
  3. Check that the form has exactly one last signer
  4. Check that all the other signers have approved
  5. Email the last signer: sign, and choose who will do the move to test

  The script only reads data and sends one email. It changes nothing in Clarity.
-->
<gel:script xmlns:core="jelly:core"
            xmlns:gel="jelly:com.niku.union.gel.GELTagLibrary"
            xmlns:sql="jelly:sql">

  <!-- Custom Script Parameter, shown on the action's page in the process.
       0 : send the email
       1 : do not send (use this in dev)
       In both cases the full content of the email is written to the process messages -->
  <gel:parameter var="DEBUG_FLAG" default="0"/>
  <!-- Clarity passes parameters as text, so turn it into a real boolean here. The rest of the script uses only isDebug.
       1 = debug, 0 = send emails. Only 0 turns debug off: a blank or any other value also keeps emails off -->
  <core:set var="debugText">${DEBUG_FLAG}</core:set>
  <core:set var="isDebug" value="${debugText.trim() != '0'}"/>

  <!-- Settings: fixed values, edit them here when moving to another environment
       mail_from : TODO sender address of the email. Must be filled in before DEBUG_FLAG is 0
       mail_from_name : sender name that the recipient sees
       base_url  : address users open in the browser, used in the link to the form -->
  <core:set var="mail_from" value=""/>
  <core:set var="mail_from_name" value="Clarity"/>
  <core:set var="base_url" value="https://app.proceed-ppm.com"/>

  <!-- Clarity fills gel_objectInstanceId with the ID of the signature row that started the process -->
  <core:set var="signatureId">${gel_objectInstanceId}</core:set>

  <!-- A. Read everything the checks need.
       core:catch stores an error in readError instead of stopping the script -->
  <core:catch var="readError">
    <gel:setDataSource dbId="Niku" var="connect"/>

    <!-- The form, how many last signers it has, and how many of the others have not approved yet.
         An empty checkbox value counts as not ticked -->
    <sql:query dataSource="${connect}" escapeText="false" var="formRows">
      SELECT f.id form_id,
             f.code form_code,
             f.name form_name,
             f.status_form_masha form_status,
             (SELECT COUNT(*)
              FROM   odf_ca_signatures a
              WHERE  a.odf_parent_id = f.id
              AND    a.last_sign = 1) last_count,
             (SELECT COUNT(*)
              FROM   odf_ca_signatures b
              WHERE  b.odf_parent_id = f.id
              AND    COALESCE(b.last_sign, 0) = 0
              AND    COALESCE(b.approved_test, 0) = 0) missing_count
      FROM   odf_ca_signatures s
      JOIN   odf_ca_forms_masha f ON f.id = s.odf_parent_id
      WHERE  s.id = ?
      <sql:param value="${signatureId}"/>
    </sql:query>
    <core:forEach items="${formRows.rows}" var="row">
      <core:set var="formId">${row.form_id}</core:set>
      <core:set var="formCode">${row.form_code}</core:set>
      <!-- value="..." keeps characters such as & in the name as they are -->
      <core:set var="formName" value="${row.form_name}"/>
      <core:set var="formStatus">${row.form_status}</core:set>
      <core:set var="lastCount">${row.last_count}</core:set>
      <core:set var="missingCount">${row.missing_count}</core:set>
    </core:forEach>

    <!-- The last signer's email address. sign_name holds a user ID -->
    <core:if test="${!empty(formId)}">
      <sql:query dataSource="${connect}" escapeText="false" var="signerRows">
        SELECT u.email_address mail_to
        FROM   odf_ca_signatures s
        JOIN   cmn_sec_users u ON u.id = s.sign_name
        WHERE  s.odf_parent_id = ?
        AND    s.last_sign = 1
        <sql:param value="${formId}"/>
      </sql:query>
      <core:forEach items="${signerRows.rows}" var="row">
        <core:set var="mailTo">${row.mail_to}</core:set>
      </core:forEach>
    </core:if>
  </core:catch>

  <!-- B. The checks, in order. Only the first one that applies runs, and "otherwise" is reached only if all is well -->
  <core:choose>
    <core:when test="${readError != null}">
      <gel:log level="ERROR">No email sent. Could not read the data of signature ${signatureId}. ${readError}</gel:log>
    </core:when>
    <core:when test="${empty(formId)}">
      <gel:log level="ERROR">No email sent. No form found for signature ${signatureId}</gel:log>
    </core:when>
    <!-- 2 = test signature round -->
    <core:when test="${formStatus != '2'}">
      <gel:log level="INFO">No email needed. Form ${formCode} is in status ${formStatus}, not in the test signature round (2)</gel:log>
    </core:when>
    <core:when test="${lastCount != '1'}">
      <gel:log level="ERROR">No email sent. Form ${formCode} must have exactly one last signer, but has ${lastCount}</gel:log>
    </core:when>
    <core:when test="${missingCount != '0'}">
      <gel:log level="INFO">No email yet. Form ${formCode} is still waiting for ${missingCount} approvals</gel:log>
    </core:when>
    <core:when test="${empty(mailTo)}">
      <gel:log level="ERROR">No email sent. The last signer of form ${formCode} has no user or no email address</gel:log>
    </core:when>

    <core:otherwise>
      <!-- C. The email text. The link opens the signatures tab of the form -->
      <core:set var="formUrl" value="${base_url}/pm/#/customobjects/custFormsMashas/${formId}/custSignaturess/grid"/>
      <core:set var="mailSubject" value="טופס ${formName}, סיים סבב חתימות לטסט"/>
      <core:set var="line1" value="לידיעתך, טופס ${formName}, ID ${formCode} סיים סבב חתימות מקדים לפני העלאה לטסט."/>
      <core:set var="line2" value="על מנת להשלים את העלאת הטופס, נדרשת חתימתך בטופס והזנת הגורם המטפל להעלאה לטסט."/>
      <core:set var="line3" value="ניתן לבצע פעולות אלו בלינק הבא:"/>

      <!-- The same email as one line, for the process messages -->
      <core:set var="mailLog" value="To: ${mailTo} | Subject: ${mailSubject} | Body: שלום / ${line1} / ${line2} / ${line3} ${formUrl} / תודה, והמשך יום נעים"/>

      <!-- D. Send, or only log. The email goes out only when DEBUG_FLAG is exactly 0 -->
      <core:choose>
        <core:when test="${isDebug}">
          <gel:log level="INFO">Email NOT sent (DEBUG_FLAG = ${debugText}). ${mailLog}</gel:log>
        </core:when>
        <core:when test="${empty(mail_from)}">
          <gel:log level="ERROR">No email sent for form ${formCode}. Fill in mail_from at the top of the script</gel:log>
        </core:when>
        <core:otherwise>
          <core:catch var="mailError">
            <gel:email from="${mail_from}" fromName="${mail_from_name}" to="${mailTo}" subject="${mailSubject}">
              <div dir="rtl" style="text-align:right; font-family:Arial, sans-serif;">
                <p>שלום</p>
                <p>${line1}</p>
                <p>${line2}</p>
                <p>${line3} <a href="${formUrl}">חתימות</a></p>
                <p>תודה, והמשך יום נעים</p>
              </div>
            </gel:email>
          </core:catch>
          <core:choose>
            <core:when test="${mailError != null}">
              <gel:log level="ERROR">The email for form ${formCode} to ${mailTo} failed. ${mailError}</gel:log>
            </core:when>
            <core:otherwise>
              <gel:log level="INFO">Email sent. ${mailLog}</gel:log>
            </core:otherwise>
          </core:choose>
        </core:otherwise>
      </core:choose>
    </core:otherwise>
  </core:choose>
</gel:script>
```
