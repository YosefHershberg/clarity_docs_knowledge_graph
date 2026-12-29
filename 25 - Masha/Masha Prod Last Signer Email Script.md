---
title: Masha Prod Last Signer Email Script
tags:
  - masha
  - process
  - dev
aliases:
  - prod_round_email_last_signer
canonical: true
client: masha
source: spec
verified: true
audience: dev
domain: client
---

# Masha Prod Last Signer Email Script

Process 2 of 4 in the prod signature round ("פניה לחותם האחרון בפרוד", spec "משא תיאור פיתרון 4", 2026-12-29): when all the other signers have approved the move to prod, email the last signer to sign and choose the handler. "Prod" is the form's pipeline stage, not the environment. It is the counterpart of [[Masha Last Signer Email Script]]; the round is described in [[Masha Signature Rounds]].

Status: active and tested in app.proceed-ppm.com on 2026-12-29 with `DEBUG_FLAG` = `1` (see Test results). Real sending is not tested. The sender address (`mail_from`) is not known and must be filled in before `DEBUG_FLAG` is `0`.

## Differences from the test process

| | Test | Prod |
| --- | --- | --- |
| Approval field | `approved_test` | `approved_prod` |
| Form status checked | 2 | 4 |
| Email text | לטסט | לפרוד ("Prod, email 2" in [[Masha Signature Emails]]) |

Everything else follows the decisions Yosef made for the test process: `DEBUG_FLAG` 1/0, the full email in the process messages, exactly one last signer, no start on the last signer's own tick, and "על מנת להשלים" corrected in the email.

## Setup

1. Event Enabled must be on for the object `signatures` (seen on, 2026-12-28).
2. Create the process: name "Email Last Signer to Approve Prod", ID `prod_round_email_last_signer`, description "When all other signers have approved, emails the last signer." Properties > Save As on `test_round_email_last_signer` also works; then replace the start condition and the script.
3. Primary object **חתימות** (`signatures`).
4. Start Options: **Auto-start**, Start Event **Update**, condition `signatures.approved_prod == 1 && signatures.approved_prod__oldValue == 0 && signatures.last_sign != 1`. Leave "Do not start a new process if one is already running" off.
5. In the **Start** step, one System Action > Custom Script, synchronous, with the script below. Connect Start straight to Finish.
6. Set the Custom Script Parameter `DEBUG_FLAG` to `1`.
7. Validate, then set the mode to Active.

## Test results

Run in app.proceed-ppm.com on 2026-12-29, on the test form FRM00000017 ("P2 PROD TEST - last signer & email"), `DEBUG_FLAG` = `1`. The process was made with Save As from the test process. The form's status was set to 4 by hand, not by the process that starts the round.

| Case | Result |
| --- | --- |
| Tick while the form is in status 1 | Starts by itself; "No email needed", the form is not in the prod round |
| Tick in status 4, others still missing | "No email yet", with the number of missing approvals |
| Last missing regular signer ticks | Full email logged as "Email NOT sent (DEBUG_FLAG = 1)"; correct recipient, form name (with `&`), ID, prod wording and signatures link |
| The last signer ticks, before and after the others have approved | The process does not start |
| Approval is unticked | The process does not start |

Not tested here: real sending, a form with no last signer or two of them, and a last signer with no email address. The first of these error checks (number of last signers) is the same code as in the test process, where it passed.

## Script

```xml
<!--
  Process : prod_round_email_last_signer
  Object  : Signatures (signatures). Auto-start on Update: approved_prod = 1, previous value = 0,
            and last_sign is not 1 (the last signer's own approval does not start it)

  1. Find the form of the signature row that was ticked
  2. Continue only if the form is in the prod signature round (status 4)
  3. Check that the form has exactly one last signer
  4. Check that all the other signers have approved
  5. Email the last signer: sign, and choose who will do the move to prod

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
              AND    COALESCE(b.approved_prod, 0) = 0) missing_count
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
    <!-- 4 = prod signature round -->
    <core:when test="${formStatus != '4'}">
      <gel:log level="INFO">No email needed. Form ${formCode} is in status ${formStatus}, not in the prod signature round (4)</gel:log>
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
      <core:set var="mailSubject" value="טופס ${formName}, סיים סבב חתימות לפרוד"/>
      <core:set var="line1" value="לידיעתך, טופס ${formName}, ID ${formCode} סיים סבב חתימות מקדים לפני העלאה לפרוד."/>
      <core:set var="line2" value="על מנת להשלים את העלאת הטופס, נדרשת חתימתך בטופס והזנת הגורם המטפל להעלאה לפרוד."/>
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
