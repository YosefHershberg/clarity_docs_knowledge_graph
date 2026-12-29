---
title: Masha Prod Round Start Script
tags:
  - masha
  - process
  - dev
aliases:
  - prod_round_start
  - התנעת תהליך העלאה לפרוד
canonical: true
client: masha
source: spec
verified: true
audience: dev
domain: client
---

# Masha Prod Round Start Script

GEL script for "התנעת תהליך העלאה לפרוד 1 מתוך 4", written on 2026-12-29 at Yosef's request. Here "prod" is the form's stage, not a production environment. Copied from [[Masha Test Round Start Script]]; the differences in the spec are in [[Masha Signature Rounds]].

Status: created, active and tested in app.proceed-ppm.com on 2026-12-29 with `DEBUG_FLAG` = `1`, see [Test results](#Test%20results). Real sending is not tested: `email_from` is still empty.

## What differs from the test process

- Starts only when "הועבר לטסט" (`move_treat_test`) is ticked (**spec**) **and** the status is 3 (*proposed*). The status check stops a second click from emailing everyone again.
- Sets the status to 4, סבב חתימות לפרוד.
- Sends prod email 1 from [[Masha Signature Emails]]. The subject keeps the spec's spelling "פרודקשיין".
- The spec does not mention repeated signers in prod. The check from test is kept (our reading, told to Yosef 2026-12-29): one row per person stays, in this order: last signer, approved for prod, approved for test, newest.

## Setup

1. Administration > Data Administration > Processes > New. Name "Start Prod Signature Round", ID `prod_round_start`. Description: "Starts the prod signature round: removes repeated signers and emails all signers except the last signer."
2. Objects: primary object **טפסים - מש"א** (`forms_masha`), "Available for On-demand Start" = **Yes**. Start Options: **On-demand**.
3. In the **Start** step, add one System Action > Custom Script, synchronous, with the script below. Connect Start directly to Finish.
4. Set the Custom Script Parameter `DEBUG_FLAG`: `1` in dev, `0` where emails should be sent. With `0`, `email_from` at the top of the script must be filled in.
5. Validate and set to Active.
6. In the form's blueprint: Actions > Edit > Add Process, name the action "העברה לפרוד", and publish. Users need the `Process - Start` right.
7. In the same blueprint: Rules > New rule, type View Page, condition "הועבר לטסט" = No, action **Hide Actions** > "העברה לפרוד". The rule is called `Hide "העברה לפרוד" until moved to test`. This is the spec's "hide the prod process until הועבר לטסט is ticked".

In app.proceed-ppm.com the process was made with Save As from `test_round_start`, so its script action has the name `prod_round_start` but still the ID `test_round_start` (Clarity does not allow changing it). This has no effect on the run. The button and rule are published on the blueprint "טפסים מש"א - חדש".

## Test results

Verified in app.proceed-ppm.com on 2026-12-29 on a form made for this test, `FRM00000020` "PROD1 TEST Start Round A&B", created from the template with one signer added twice. Started from the form as PPM Administrator.

| Case | Result |
|---|---|
| New form, "הועבר לטסט" not ticked | Only "העברה לטסט" is shown |
| "הועבר לטסט" ticked | `close_test_upload` set status 3, and the prod button appeared. With two buttons, Clarity shows them in an **Actions** menu |
| Started in status 3 | Completed. The repeated row was deleted, status became 4, 4 emails were logged as "NOT sent", none for the last signer |
| Started again in status 4 | Refused, nothing changed: "The prod round can start only from status 3" |

- As in the test process, a refused start still shows "started successfully" on the form; the reason is only in Administration > Processes > Initiated > Messages, where the run stays in Error.
- Not tested here: the script's own "הועבר לטסט" check (the button is hidden in that case), no or two last signers (same code as the test process), a signer without an address, and a user without administrator rights.
- Right after the tick, the status showed "בהעברה לטסט" for a moment before `close_test_upload` set it to 3. The blueprint has older rules (2026-11-04) that change the status when form checkboxes are ticked, for test and for prod; probably one of them.

## Script

```xml
<!--
  Process : prod_round_start (Start Prod Signature Round), first process of the prod round
  Object  : טפסים - מש"א (forms_masha). On-demand start, from the button "העברה לפרוד" on the form

  1. Check that the form was moved to test ("הועבר לטסט" is ticked and the status is 3),
     and that exactly one person is marked as the last signer
  2. Remove repeated signer rows of the same person
  3. Set the form status to 4 (signature round for prod)
  4. Email every signer except the last signer

  If a check fails, nothing is changed and nothing is sent. The reason is written to the process messages.
  Reading is done with SQL. Writing is done only with REST, so Clarity's own rules still apply.
-->
<gel:script xmlns:core="jelly:core"
            xmlns:gel="jelly:com.niku.union.gel.GELTagLibrary"
            xmlns:sql="jelly:sql">

  <!-- Custom Script Parameter, shown on the action's page in the process.
       0 : emails are sent
       1 : no emails are sent. Use this in dev
       In both cases the full content of every email is written to the process messages -->
  <gel:parameter var="DEBUG_FLAG" default="0"/>
  <!-- Clarity passes parameters as text, so turn it into a real boolean here. The rest of the script uses only isDebug.
       1 = debug, 0 = send emails. Only 0 turns debug off: a blank or any other value also keeps emails off -->
  <core:set var="debugText">${DEBUG_FLAG}</core:set>
  <core:set var="isDebug" value="${debugText.trim() != '0'}"/>

  <!-- >>> TO FILL IN: the address the emails are sent from. While it is empty, the script refuses to run with DEBUG_FLAG = 0 <<< -->
  <core:set var="email_from" value=""/>

  <!-- Other settings: fixed values, edit them here when moving to another environment
       base_url : address users open in the browser, used in the link in the email
       rest_url : REST address as seen from the Clarity server itself
       api_user : Clarity user that the REST calls run as -->
  <core:set var="base_url" value="https://app.proceed-ppm.com"/>
  <core:set var="rest_url" value="http://localhost/ppm/rest/v1"/>
  <core:set var="api_user" value="admin"/>

  <!-- Clarity fills gel_objectInstanceId with the internal ID of the form the process was started from -->
  <core:set var="formId">${gel_objectInstanceId}</core:set>

  <!-- stopReason : why the script must stop. Empty = carry on
       steps      : REST calls still to make
       repeated   : IDs of the signer rows to delete
       lastCount  : number of people marked as the last signer
       toEmail    : number of signers who should get the email
       notSigned  : how many of them have not approved yet -->
  <core:set var="stopReason" value=""/>
  <core:new var="steps" className="java.util.LinkedList"/>
  <core:new var="repeated" className="java.util.LinkedList"/>
  <core:set var="lastCount" value="${0}"/>
  <core:set var="toEmail" value="${0}"/>
  <core:set var="notSigned" value="${0}"/>
  <core:set var="deletedCount" value="${0}"/>
  <core:set var="sentCount" value="${0}"/>
  <core:set var="skippedCount" value="${0}"/>
  <core:set var="failedCount" value="${0}"/>

  <!-- A. Connect to the database, open a REST session, and read the form and its signers.
       core:catch stores an error in initError instead of stopping the script -->
  <core:catch var="initError">
    <gel:setDataSource dbId="Niku" var="connect"/>
    <!-- Open a session inside Clarity for api_user, so no password is needed in the script -->
    <core:new var="secId" className="com.niku.union.security.DefaultSecurityIdentifier"/>
    <core:invokeStatic var="sessionCtrl" className="com.niku.union.security.UserSessionControllerFactory" method="getInstance"/>
    <core:set var="secId" value="${sessionCtrl.init(api_user, secId)}"/>
    <core:set var="sessionID" value="${secId.getSessionId()}"/>

    <sql:query dataSource="${connect}" escapeText="false" var="formRows">
      SELECT f.name form_name, f.code form_code, f.status_form_masha form_status,
             CASE WHEN f.move_treat_test = 1 THEN 1 ELSE 0 END moved_test
      FROM   odf_ca_forms_masha f
      WHERE  f.id = ?
      <sql:param value="${formId}"/>
    </sql:query>
    <core:forEach items="${formRows.rows}" var="row">
      <!-- Set with value="...", because text between the tags would change characters such as the ampersand -->
      <core:set var="formName" value="${row.form_name}"/>
      <core:set var="formCode">${row.form_code}</core:set>
      <core:set var="formStatus">${row.form_status}</core:set>
      <core:set var="movedToTest" value="${row.moved_test}"/>
    </core:forEach>

    <!-- sign_name holds a user ID, so the address comes from the user.
         row_no numbers the rows of the same person: number 1 is kept, the others are repeated rows.
         The order that decides which row is kept: marked as last signer, then approved for prod, then approved for test, then the newest.
         Rows without a name are never treated as repeated -->
    <sql:query dataSource="${connect}" escapeText="false" var="signerRows">
      SELECT s.id sign_id,
             s.sign_name user_id,
             u.email_address email,
             (SELECT MAX(r.full_name) FROM srm_resources r WHERE r.user_id = s.sign_name) full_name,
             CASE WHEN s.last_sign = 1 THEN 1 ELSE 0 END is_last,
             CASE WHEN s.approved_prod = 1 THEN 1 ELSE 0 END is_approved,
             ROW_NUMBER() OVER (PARTITION BY COALESCE(s.sign_name, -s.id)
                                ORDER BY CASE WHEN s.last_sign = 1 THEN 1 ELSE 0 END DESC,
                                         CASE WHEN s.approved_prod = 1 THEN 1 ELSE 0 END DESC,
                                         CASE WHEN s.approved_test = 1 THEN 1 ELSE 0 END DESC,
                                         s.id DESC) row_no
      FROM   odf_ca_signatures s
      LEFT JOIN cmn_sec_users u ON u.id = s.sign_name
      WHERE  s.odf_parent_id = ?
      ORDER  BY s.id
      <sql:param value="${formId}"/>
    </sql:query>
    <core:forEach items="${signerRows.rows}" var="row">
      <core:set var="signId">${row.sign_id}</core:set>
      <core:set var="userId">${row.user_id}</core:set>
      <core:choose>
        <core:when test="${row.row_no gt 1}">
          <core:expr value="${repeated.add(signId)}"/>
        </core:when>
        <core:when test="${row.is_last == 1}">
          <core:set var="lastCount" value="${lastCount + 1}"/>
          <core:set var="lastUserId" value="${userId}"/>
        </core:when>
        <core:when test="${empty(userId)}">
          <gel:log level="WARN">Signer row ${signId} of form ${formCode} has no name, so nobody is emailed for it</gel:log>
        </core:when>
        <core:otherwise>
          <core:set var="toEmail" value="${toEmail + 1}"/>
          <core:if test="${row.is_approved == 0}"><core:set var="notSigned" value="${notSigned + 1}"/></core:if>
        </core:otherwise>
      </core:choose>
    </core:forEach>
  </core:catch>

  <!-- B. Checks. Nothing has been changed up to this point -->
  <core:choose>
    <core:when test="${initError != null or empty(sessionID)}">
      <core:set var="stopReason">Could not read the form or open a session. ${initError}</core:set>
    </core:when>
    <core:when test="${empty(formCode)}">
      <core:set var="stopReason">Form not found</core:set>
    </core:when>
    <core:when test="${movedToTest != 1}">
      <core:set var="stopReason">"הועבר לטסט" is not ticked on the form. The prod round can start only after the form was moved to test</core:set>
    </core:when>
    <core:when test="${formStatus != '3'}">
      <core:set var="stopReason">The form is in status "${formStatus}". The prod round can start only from status 3 (הועבר לטסט)</core:set>
    </core:when>
    <core:when test="${lastCount != 1}">
      <core:set var="stopReason">Exactly one signer must be marked "החותם האחרון", but ${lastCount} are marked</core:set>
    </core:when>
    <core:when test="${empty(lastUserId)}">
      <core:set var="stopReason">The row marked "החותם האחרון" has no signer name</core:set>
    </core:when>
    <core:when test="${!isDebug and empty(email_from)}">
      <core:set var="stopReason">email_from is not filled in at the top of the script</core:set>
    </core:when>
    <core:otherwise>
      <!-- All good: first delete the repeated rows, then change the status -->
      <core:forEach items="${repeated}" var="ignored"><core:expr value="${steps.add('delete')}"/></core:forEach>
      <core:expr value="${steps.add('status')}"/>
      <core:if test="${toEmail == 0}">
        <gel:log level="WARN">Form ${formCode} has no signers besides the last one, so no email is sent</gel:log>
      </core:if>
      <core:if test="${toEmail gt 0 and notSigned == 0}">
        <gel:log level="WARN">All signers of form ${formCode} approved for prod before the round started. The email to the last signer starts from an approval tick, so it will not be sent by itself</gel:log>
      </core:if>
    </core:otherwise>
  </core:choose>

  <!-- C. REST calls: one round of the loop for each call. If one fails, the rest are dropped and no email is sent -->
  <core:while test="${steps.size() gt 0}">
    <core:set var="current" value="${steps.removeFirst()}"/>
    <core:set var="httpCode" value="${0}"/>
    <core:set var="responseText" value=""/>
    <core:new var="body" className="com.google.gson.JsonObject"/>

    <core:catch var="callError">
      <core:choose>
        <!-- Delete one repeated signer row -->
        <core:when test="${current == 'delete'}">
          <core:set var="rowId" value="${repeated.removeFirst()}"/>
          <core:set var="method" value="DELETE"/>
          <core:set var="path" value="/custFormsMashas/${formId}/custSignaturess/${rowId}"/>
        </core:when>
        <!-- Set the form status to 4. Java cannot send PATCH, so this is a PUT with the x-api-force-patch header -->
        <core:otherwise>
          <core:set var="method" value="PUT"/>
          <core:set var="path" value="/custFormsMashas/${formId}"/>
          <core:expr value="${body.addProperty('p_status_form_masha', '4')}"/>
        </core:otherwise>
      </core:choose>

      <core:new var="restUrl" className="java.net.URL"><core:arg type="java.lang.String" value="${rest_url}${path}"/></core:new>
      <core:invoke var="conn" on="${restUrl}" method="openConnection"/>
      <core:expr value="${conn.setRequestMethod(method)}"/>
      <!-- Wait up to 30 seconds to connect and 60 seconds for an answer -->
      <core:expr value="${conn.setConnectTimeout(30000)}"/>
      <core:expr value="${conn.setReadTimeout(60000)}"/>
      <!-- Identify with the session opened in section A -->
      <core:expr value="${conn.setRequestProperty('Authorization', 'authToken ' + sessionID)}"/>
      <core:expr value="${conn.setRequestProperty('Cookie', 'sessionId=' + sessionID)}"/>
      <core:expr value="${conn.setRequestProperty('Content-Type', 'application/json; charset=utf-8')}"/>
      <core:if test="${method == 'PUT'}">
        <core:expr value="${conn.setRequestProperty('x-api-force-patch', 'true')}"/>
        <core:expr value="${conn.setDoOutput(true)}"/>
        <core:invoke var="requestBytes" on="${body.toString()}" method="getBytes"><core:arg type="java.lang.String" value="utf-8"/></core:invoke>
        <core:invoke var="requestStream" on="${conn}" method="getOutputStream"/>
        <core:expr value="${requestStream.write(requestBytes, 0, size(requestBytes))}"/>
        <core:expr value="${requestStream.close()}"/>
      </core:if>

      <!-- 200 to 299 means success. For any other code, read the error text for the log -->
      <core:set var="httpCode" value="${conn.getResponseCode()}"/>
      <core:if test="${httpCode lt 200 or httpCode ge 300}">
        <core:invoke var="stream" on="${conn}" method="getErrorStream"/>
        <core:if test="${stream != null}">
          <core:new var="streamReader" className="java.io.InputStreamReader">
            <core:arg type="java.io.InputStream" value="${stream}"/>
            <core:arg type="java.lang.String" value="utf-8"/>
          </core:new>
          <core:new var="reader" className="java.io.BufferedReader"><core:arg type="java.io.Reader" value="${streamReader}"/></core:new>
          <core:set var="line" value="${reader.readLine()}"/>
          <core:while test="${line != null}">
            <core:set var="responseText" value="${responseText}${line}"/>
            <core:set var="line" value="${reader.readLine()}"/>
          </core:while>
          <core:expr value="${reader.close()}"/>
        </core:if>
      </core:if>
    </core:catch>

    <core:choose>
      <core:when test="${callError != null or httpCode lt 200 or httpCode ge 300}">
        <core:expr value="${steps.clear()}"/>
        <core:set var="stopReason">REST call "${current}" failed (${method} ${path}). HTTP ${httpCode}. ${responseText} ${callError}</core:set>
      </core:when>
      <core:when test="${current == 'delete'}">
        <core:set var="deletedCount" value="${deletedCount + 1}"/>
        <gel:log level="INFO">Repeated signer row ${rowId} deleted from form ${formCode}</gel:log>
      </core:when>
      <core:otherwise>
        <gel:log level="INFO">Form ${formCode} moved to status 4 (סבב חתימות לפרוד)</gel:log>
      </core:otherwise>
    </core:choose>
  </core:while>

  <core:choose>
    <core:when test="${!empty(stopReason)}">
      <gel:log level="ERROR">The round was not started and no email was sent. Form ${formCode} (${formId}), repeated rows deleted: ${deletedCount}. ${stopReason}</gel:log>
    </core:when>
    <core:otherwise>

      <!-- D. The email text, from the spec. The same lines are used in the email and in the process messages -->
      <core:set var="link" value="${base_url}/pm/#/customobjects/custFormsMashas/${formId}/custSignaturess/grid"/>
      <core:set var="subject" value="טופס ${formName}, הועבר לסבב חתימות לפרודקשיין"/>
      <core:set var="line2">חתימתך נדרשת על מנת לקדם טופס זה להעלאה</core:set>
      <core:set var="line3">ניתן לחתום על הטופס בלינק הבא</core:set>
      <!-- The email is HTML, so special characters in the form name are replaced by their HTML codes -->
      <core:set var="htmlName" value="${formName.replace('&amp;', '&amp;amp;').replace('&lt;', '&amp;lt;').replace('&gt;', '&amp;gt;')}"/>

      <!-- The same email as one line, for the process messages -->
      <core:set var="mailLog" value="Subject: ${subject} | Body: שלום / לידיעתך, טופס ${formName}, ID ${formCode} הועבר לסבב חתימות לפני עלייה לפרודקשן / ${line2} / ${line3}: ${link} / תודה, והמשך יום נעים"/>

      <!-- E. One email per signer, so one bad address does not affect the others -->
      <core:forEach items="${signerRows.rows}" var="row">
        <core:set var="userId">${row.user_id}</core:set>
        <core:set var="address">${row.email}</core:set>
        <core:if test="${row.row_no == 1 and row.is_last == 0 and !empty(userId)}">
          <core:choose>
            <core:when test="${empty(address.trim())}">
              <core:set var="skippedCount" value="${skippedCount + 1}"/>
              <gel:log level="WARN">No email address for signer ${row.full_name} (user ${userId}), skipped</gel:log>
            </core:when>
            <core:when test="${isDebug}">
              <core:set var="skippedCount" value="${skippedCount + 1}"/>
              <gel:log level="INFO">Email NOT sent (DEBUG_FLAG = ${debugText}). To: ${address} | ${mailLog}</gel:log>
            </core:when>
            <core:otherwise>
              <core:catch var="mailError">
                <gel:email from="${email_from}" fromName="Clarity" to="${address}" subject="${subject}"><![CDATA[<html><body><div dir="rtl" style="font-family:Arial,sans-serif;text-align:right">
<p>שלום</p>
<p>לידיעתך, טופס ${htmlName}, ID <span dir="ltr">${formCode}</span> הועבר לסבב חתימות לפני עלייה לפרודקשן<br/>
${line2}<br/>
<a href="${link}">${line3}</a></p>
<p>תודה, והמשך יום נעים</p>
</div></body></html>]]></gel:email>
              </core:catch>
              <core:choose>
                <core:when test="${mailError != null}">
                  <core:set var="failedCount" value="${failedCount + 1}"/>
                  <gel:log level="ERROR">Email to ${address} failed. ${mailError}</gel:log>
                </core:when>
                <core:otherwise>
                  <core:set var="sentCount" value="${sentCount + 1}"/>
                  <gel:log level="INFO">Email sent. To: ${address} | ${mailLog}</gel:log>
                </core:otherwise>
              </core:choose>
            </core:otherwise>
          </core:choose>
        </core:if>
      </core:forEach>

      <gel:log level="INFO">Finished. Form ${formCode}: repeated rows deleted ${deletedCount}, emails sent ${sentCount}, not sent ${skippedCount}, failed ${failedCount}</gel:log>
    </core:otherwise>
  </core:choose>
</gel:script>
```
