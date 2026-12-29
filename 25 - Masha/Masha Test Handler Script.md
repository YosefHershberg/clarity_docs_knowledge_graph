---
title: Masha Test Handler Script
tags:
  - masha
  - process
  - dev
aliases:
  - test_round_email_handler
  - test_round_notify_handler
  - test_round_handler
  - פניה לגורם המטפל
canonical: true
client: masha
source: told by Yosef
verified: true
audience: dev
domain: client
---

# Masha Test Handler Script

Process 3 of 4 in the test signature round ("פניה לגורם המטפל"): when the round is finished and the last signer chose a גורם מטפל, email that person and set the form to status 9, בהעברה לטסט. Yosef asked for the script on 2026-12-24. The round is described in [[Masha Signature Rounds]].

Status: created, active and tested in app.proceed-ppm.com on 2026-12-28 with debug on (`DEBUG_FLAG` was `true` in the tests, now `1`). No real email has been sent yet, and `email_from` is still empty.

The active process is `test_round_email_handler`, since 2026-12-29. Clarity locks a process's start options and steps once it has runs, even On Hold, so each change of the start condition was made on a copy (Properties > Save As):

| ID | Start condition | State |
| --- | --- | --- |
| `test_round_handler` | approval | deleted 2026-12-28 (Yosef) |
| `test_round_notify_handler` | approval and handler | On Hold since 2026-12-29, named "Email Handler to Move to Test (old)"; Yosef asked to remove it |
| `test_round_email_handler` | approval and handler, and both prod fields empty | active |

The script is the same in all of them and is not locked, see [[Masha Signature Emails#Sending rule]], so `email_from` can be filled in without a copy. The comment at the top of the script still names the first ID and condition.

## Setup

1. **Event Enabled** must be on for the object `signatures`. It is on (told by Yosef, 2026-12-24; seen in Studio, 2026-12-28).
2. Administration > Data Administration > Processes > New. Name "Email Handler to Move to Test", ID `test_round_email_handler`. Description: "When all signers have approved and a handler is chosen, emails the handler and updates the form status."
3. Objects: primary object **חתימות** (`signatures`).
4. Start Options: **Auto-start**, Start Event **Update**, condition `signatures.approved_test == 1 && signatures.test_implem != null && signatures.approved_prod != 1 && signatures.prod_implem == null` (told by Yosef: either test field can start it, once the other is filled in, 2026-12-28; not in the prod round, 2026-12-29), with no condition on the previous value. Leave "Do not start a new process if one is already running" off, so that a handler chosen right after the approval is not missed.
5. In the **Start step**, add one System Action > Custom Script, synchronous, holding the script below, then connect Start > Finish. No other steps (told by Yosef, 2026-12-28).
6. In dev, set the Custom Script Parameter `DEBUG_FLAG` to `1`. Clarity left the value blank instead of showing the script's default (seen 2026-12-28), so type the value in every environment. The script treats a blank value as debug, so no email is sent.
7. Before running with `DEBUG_FLAG` = `0`, fill in `email_from` at the top of the script. While it is empty, such a run logs an error and changes nothing.
8. Validate, then set the mode to Active.

## Behaviour

- Every saved change to a row that is approved for test and has a test גורם מטפל starts the process, as long as אישור העברה לפרוד is not ticked and the prod גורם מטפל is empty. The script decides whether there is something to do, and otherwise ends with "Nothing to do".
- If a form goes back to the test round after the last signer filled in a prod field, that field must be cleared first, or the process doesn't start (follows from the condition, not tested).
- Exactly one last signer is required (told by Yosef). Otherwise an error is logged and nothing changes.
- If the last signer signs before the others, nothing is sent, and the final approval **does not continue the process**. Yosef knows this and chose to keep the current start condition (2026-12-28), which replaces the choice of 2026-12-24 to wait for the others and then continue. The reason: the final approval is on a row without a גורם מטפל, so nothing starts and the form stays in status 2 until the last signer's row is saved again. The old condition, `signatures.approved_test == 1`, covers this case and both triggers. The spec doesn't check the other signers here.
- Status 9 is set by this process (told by Yosef). The form's `test_implem` gets the handler from the signature row, because the spec says the form's field reflects it.
- A handler replaced at status 9 is emailed too (our proposal, not confirmed by Yosef).
- If the email fails, or the handler has no address, the form is not updated. If the update fails after the email was sent, the next save on the last signer's row sends it again.
- `DEBUG_FLAG` (told by Yosef): the email is sent only when the value is `0` (spaces around it are ignored). Any other value blocks it, and the form is still updated. In both modes the full content of the email is written to the process messages.
- The email text is test email 3 in [[Masha Signature Emails]].

## Tests in Clarity

### Current process, `test_round_email_handler`

Run on 2026-12-29 on form FRM00000021 ("P3 TEST 2 - start condition"), with `DEBUG_FLAG` = `1`.

| Case, on the last signer's row | Result |
| --- | --- |
| Prod fields never filled in; approval first, גורם מטפל second | Email logged, status 9 |
| Prod fields never filled in; גורם מטפל first, approval second | Email logged, status 9 |
| אישור העברה לפרוד ticked | Not started |
| Prod גורם מטפל chosen as well | Not started |
| אישור העברה לפרוד unticked, prod גורם מטפל still filled in | Not started |
| Prod גורם מטפל cleared too, form in status 9 | Started, "Nothing to do", already notified |

So the condition holds for an `approved_prod` that was never set and for one that was unticked.

### Second process, `test_round_notify_handler` (condition: approval and handler)

Run on 2026-12-28 on form FRM00000012.

| Case | Result |
| --- | --- |
| Approved, גורם מטפל cleared | Not started |
| Approval first, גורם מטפל second | Email logged, status 9, handler on the form |
| גורם מטפל filled in, approval unticked | Not started |
| גורם מטפל first, approval second | Email logged, status 9 on the form |
| Last signer done, another signer missing | Nothing to do |
| That other signer then approves | **Not started, the form stays in status 2** |

### First process, `test_round_handler` (condition: approval only, deleted)

Run on 2026-12-28 in app.proceed-ppm.com, on form FRM00000012 ("P3 TEST Notify Handler") with its five signers, through the UI. Results were read from the process messages and the form.

| Case | Result |
| --- | --- |
| Approval while the form is in status 1 | Nothing to do |
| Last signer approves, no handler, others missing | Nothing to do |
| Last signer approved and chose a handler, others missing | Nothing to do, until the final approval |
| Final approval by another signer, after the last signer | Email logged, status 9, handler on the form |
| Approval first, גורם מטפל להעברה לטסט second | Email logged, status 9 on the form, new handler reported in the message |
| גורם מטפל first, אישור העברה לטסט second | Email logged, status 9 on the form, handler reported in the message |
| Approval again at status 9, same handler | Nothing to do, already notified |
| Handler cleared at status 9 | Nothing to do |
| Handler replaced at status 9 | Email logged to the new handler |
| No last signer, or two | "Failed", nothing sent |

The runs also confirmed that `signatures.test_implem` holds a user ID (the email went to the person shown in the UI), and that the REST names `p_status_form_masha` and `p_test_implem` work.

## Not verified

- Sending a real email: `gel:email` with the sender address, the HTML body, and that a failed send raises an error the script can catch.
- A blank `DEBUG_FLAG` value in Clarity. Outside Clarity it counts as debug, so no email is sent.

## Script

```xml
<!--
  Process : test_round_handler (פניה לגורם המטפל, process 3 of 4 in the test round)
  Object  : signatures (חתימות). Auto-start on Update: approved_test = 1

  1. Check that the round is finished: exactly one last signer, who approved and chose a handler,
     and all the other signers approved
  2. Email the handler (only when DEBUG_FLAG is 0)
  3. Set the form to status 9 and copy the handler to the form

  Every saved change to an approved signature row starts this process, so most runs end at step 1
  with nothing to do. That is normal in the middle of a round.

  Reading is done with SQL. Writing is done only with REST, so Clarity's own rules still apply.
-->
<gel:script xmlns:core="jelly:core"
            xmlns:gel="jelly:com.niku.union.gel.GELTagLibrary"
            xmlns:sql="jelly:sql">

  <!-- Custom Script Parameter, shown on the action page in Clarity.
       0 : the email is sent. Any other value, such as 1: it is not sent. Use 1 in dev.
       In both cases the full content of the email is written to the process messages -->
  <gel:parameter var="DEBUG_FLAG" default="0"/>
  <!-- Clarity passes parameters as text, so turn it into a real boolean here. The rest of the script uses only isDebug.
       1 = debug, 0 = send emails. Only 0 turns debug off: a blank or any other value also keeps emails off -->
  <core:set var="debugText">${DEBUG_FLAG}</core:set>
  <core:set var="isDebug" value="${debugText.trim() != '0'}"/>

  <!-- Settings: fixed values, edit them here when moving to another environment
       email_from : SENDER ADDRESS, MUST BE FILLED IN before DEBUG_FLAG can be 0
       base_url   : address users open in the browser, used in the link to the form
       rest_url   : REST address as seen from the Clarity server itself
       api_user   : Clarity user that the REST call runs as -->
  <core:set var="email_from" value=""/>
  <core:set var="base_url" value="https://app.proceed-ppm.com"/>
  <core:set var="rest_url" value="http://localhost/ppm/rest/v1"/>
  <core:set var="api_user" value="admin"/>

  <!-- Clarity fills gel_objectInstanceId with the ID of the signature row that started the process -->
  <core:set var="signatureId">${gel_objectInstanceId}</core:set>
  <!-- problem    : an error. Nothing more is done, and it is logged as ERROR
       skipReason : a normal reason to do nothing, logged as INFO -->
  <core:set var="problem" value=""/>
  <core:set var="skipReason" value=""/>
  <core:set var="httpCode" value="${0}"/>
  <core:set var="saved" value="no"/>
  <core:set var="responseText" value=""/>

  <!-- A. Read the form, the state of its signatures, and the handler -->
  <core:catch var="readError">
    <gel:setDataSource dbId="Niku" var="connect"/>

    <!-- The form that this signature row belongs to -->
    <sql:query dataSource="${connect}" escapeText="false" var="formRows">
      SELECT f.id form_id, f.code form_code, f.name form_name,
             f.status_form_masha form_status, f.test_implem form_handler
      FROM   odf_ca_signatures s
      JOIN   odf_ca_forms_masha f ON f.id = s.odf_parent_id
      WHERE  s.id = ?
      <sql:param value="${signatureId}"/>
    </sql:query>
    <core:forEach items="${formRows.rows}" var="row">
      <core:set var="formId">${row.form_id}</core:set>
      <core:set var="formCode">${row.form_code}</core:set>
      <core:set var="formName" value="${row.form_name}"/>
      <core:set var="formStatus">${row.form_status}</core:set>
      <core:set var="formHandler">${row.form_handler}</core:set>
    </core:forEach>

    <core:if test="${!empty(formId)}">
      <!-- One result row that describes all the signatures of the form:
           last_count    : rows marked as last signer, must be 1
           last_approved : 1 if the last signer approved
           waiting_count : other signers who have not approved yet
           handler_id    : handler chosen on the last signer's row -->
      <sql:query dataSource="${connect}" escapeText="false" var="signRows">
        SELECT COUNT(CASE WHEN s.last_sign = 1 THEN 1 END) last_count,
               COUNT(CASE WHEN s.last_sign = 1 AND s.approved_test = 1 THEN 1 END) last_approved,
               COUNT(CASE WHEN COALESCE(s.last_sign, 0) = 0 AND COALESCE(s.approved_test, 0) = 0 THEN 1 END) waiting_count,
               MAX(CASE WHEN s.last_sign = 1 THEN s.test_implem END) handler_id
        FROM   odf_ca_signatures s
        WHERE  s.odf_parent_id = ?
        <sql:param value="${formId}"/>
      </sql:query>
      <core:forEach items="${signRows.rows}" var="row">
        <core:set var="lastCount" value="${row.last_count}"/>
        <core:set var="lastApproved" value="${row.last_approved}"/>
        <core:set var="waitingCount" value="${row.waiting_count}"/>
        <core:set var="handlerId">${row.handler_id}</core:set>
      </core:forEach>
    </core:if>

    <!-- The handler. test_implem is taken as a user ID, like sign_name -->
    <core:if test="${!empty(handlerId)}">
      <sql:query dataSource="${connect}" escapeText="false" var="handlerRows">
        SELECT u.user_name, u.email_address
        FROM   cmn_sec_users u
        WHERE  u.id = ?
        <sql:param value="${handlerId}"/>
      </sql:query>
      <core:forEach items="${handlerRows.rows}" var="row">
        <core:set var="handlerName">${row.user_name}</core:set>
        <core:set var="handlerEmail">${row.email_address}</core:set>
      </core:forEach>
    </core:if>
  </core:catch>

  <!-- B. Decide whether there is something to do. The first condition that is true wins.
       The status is checked before the signers, so that a form outside the round never logs an error -->
  <core:choose>
    <core:when test="${readError != null}">
      <core:set var="problem" value="The form could not be read. ${readError}"/>
    </core:when>
    <core:when test="${empty(formId)}">
      <core:set var="problem" value="No form was found for this signature row"/>
    </core:when>
    <core:when test="${formStatus != '2' and formStatus != '9'}">
      <core:set var="skipReason" value="The form is not in the test round (status ${formStatus})"/>
    </core:when>
    <core:when test="${lastCount != 1}">
      <core:set var="problem" value="Exactly one signer must be marked as the last signer, but ${lastCount} are marked"/>
    </core:when>
    <core:when test="${lastApproved != 1}">
      <core:set var="skipReason" value="The last signer has not approved yet"/>
    </core:when>
    <core:when test="${empty(handlerId)}">
      <core:set var="skipReason" value="The last signer has not chosen a handler yet"/>
    </core:when>
    <core:when test="${waitingCount != 0}">
      <core:set var="skipReason" value="Other signers have not approved yet: ${waitingCount}"/>
    </core:when>
    <!-- Status 9 means that a handler was already told. Go on only if the handler was replaced since then -->
    <core:when test="${formStatus == '9' and formHandler == handlerId}">
      <core:set var="skipReason" value="This handler was already notified"/>
    </core:when>
    <core:when test="${empty(handlerName)}">
      <core:set var="problem" value="No user was found for handler ${handlerId}"/>
    </core:when>
    <!-- The next two matter only when emails are really sent -->
    <core:when test="${!isDebug and empty(handlerEmail)}">
      <core:set var="problem" value="Handler ${handlerName} has no email address"/>
    </core:when>
    <core:when test="${!isDebug and empty(email_from)}">
      <core:set var="problem" value="The sender address (email_from) is not filled in at the top of the script"/>
    </core:when>
  </core:choose>

  <core:if test="${empty(problem) and empty(skipReason)}">

    <!-- C. Email the handler. If this fails the form is not updated,
         so it does not look handed over when nobody was told -->
    <core:set var="formUrl" value="${base_url}/pm/#/customobjects/custFormsMashas/${formId}/details"/>
    <core:set var="mailSubject" value="טופס ${formName}, ממתין להעלאה לטסט"/>
    <!-- The body is HTML, so these three characters in the form name must be encoded. The & must be first -->
    <core:set var="safeName" value="${formName.replaceAll('&amp;', '&amp;amp;').replaceAll('&lt;', '&amp;lt;').replaceAll('&gt;', '&amp;gt;')}"/>

    <!-- The same email as one line, for the process messages -->
    <core:set var="mailLog" value="To: ${handlerName}, ${handlerEmail} | Subject: ${mailSubject} | Body: שלום / לידיעתך, טופס ${formName}, ID ${formCode} סיים סבב חתימות והוא ממתין להעלאה לטסט. / הטיפול בהעלאת הטופס לטסט הועבר לאחריותך. / לאחר סיום הטיפול, יש לעדכן על כך במערכת על ידי סימון השדה &quot;הועבר לטסט&quot; / ניתן לבצע פעולה זו בלינק הבא: ${formUrl} / תודה, והמשך יום נעים"/>

    <core:choose>
      <core:when test="${!isDebug}">
        <core:catch var="mailError">
          <gel:email from="${email_from}" fromName="Clarity" to="${handlerEmail}" subject="${mailSubject}"><![CDATA[<div dir="rtl">
<div>שלום</div>
<div>לידיעתך, טופס ${safeName}, ID ${formCode} סיים סבב חתימות והוא ממתין להעלאה לטסט.</div>
<div>הטיפול בהעלאת הטופס לטסט הועבר לאחריותך.</div>
<div>לאחר סיום הטיפול, יש לעדכן על כך במערכת על ידי סימון השדה "הועבר לטסט"</div>
<div>ניתן לבצע פעולה זו בלינק הבא:&#160;<a href="${formUrl}">${formUrl}</a></div>
<div>תודה, והמשך יום נעים</div>
</div>]]></gel:email>
          <gel:log level="INFO">Email sent. ${mailLog}</gel:log>
        </core:catch>
        <core:if test="${mailError != null}">
          <core:set var="problem" value="The email to handler ${handlerName} failed, so the form was not updated. ${mailError}"/>
        </core:if>
      </core:when>
      <core:otherwise>
        <!-- Dev: nothing is sent, only logged -->
        <core:if test="${empty(handlerEmail)}">
          <gel:log level="WARN">Handler ${handlerName} has no email address</gel:log>
        </core:if>
        <gel:log level="INFO">Email NOT sent (DEBUG_FLAG = ${debugText}). ${mailLog}</gel:log>
      </core:otherwise>
    </core:choose>

    <!-- D. Update the form: status 9 and the handler -->
    <core:if test="${empty(problem)}">
      <core:catch var="callError">
        <!-- Open a session inside Clarity for api_user, so no password is needed in the script -->
        <core:new var="secId" className="com.niku.union.security.DefaultSecurityIdentifier"/>
        <core:invokeStatic var="sessionCtrl" className="com.niku.union.security.UserSessionControllerFactory" method="getInstance"/>
        <core:set var="secId" value="${sessionCtrl.init(api_user, secId)}"/>
        <core:set var="sessionID" value="${secId.getSessionId()}"/>

        <!-- The JSON to send. The API expects the handler as a number, so the text is converted to a Long -->
        <core:new var="body" className="com.google.gson.JsonObject"/>
        <core:new var="handlerNumber" className="java.lang.Long"><core:arg type="java.lang.String" value="${handlerId}"/></core:new>
        <core:expr value="${body.addProperty('p_status_form_masha', '9')}"/>
        <core:expr value="${body.addProperty('p_test_implem', handlerNumber)}"/>

        <core:new var="restUrl" className="java.net.URL"><core:arg type="java.lang.String" value="${rest_url}/custFormsMashas/${formId}"/></core:new>
        <core:invoke var="conn" on="${restUrl}" method="openConnection"/>
        <!-- Java cannot send PATCH, so this is a PUT with the x-api-force-patch header -->
        <core:expr value="${conn.setRequestMethod('PUT')}"/>
        <core:expr value="${conn.setRequestProperty('x-api-force-patch', 'true')}"/>
        <!-- Wait up to 30 seconds to connect and 60 seconds for an answer -->
        <core:expr value="${conn.setConnectTimeout(30000)}"/>
        <core:expr value="${conn.setReadTimeout(60000)}"/>
        <core:expr value="${conn.setRequestProperty('Authorization', 'authToken ' + sessionID)}"/>
        <core:expr value="${conn.setRequestProperty('Cookie', 'sessionId=' + sessionID)}"/>
        <core:expr value="${conn.setRequestProperty('Content-Type', 'application/json; charset=utf-8')}"/>
        <core:expr value="${conn.setDoOutput(true)}"/>
        <core:invoke var="requestBytes" on="${body.toString()}" method="getBytes"><core:arg type="java.lang.String" value="utf-8"/></core:invoke>
        <core:invoke var="requestStream" on="${conn}" method="getOutputStream"/>
        <core:expr value="${requestStream.write(requestBytes, 0, size(requestBytes))}"/>
        <core:expr value="${requestStream.close()}"/>

        <!-- 200 to 299 means success. Otherwise the reason is in the error stream -->
        <core:set var="httpCode" value="${conn.getResponseCode()}"/>
        <core:if test="${httpCode ge 200 and httpCode lt 300}"><core:set var="saved" value="yes"/></core:if>
        <core:if test="${saved != 'yes'}">
          <core:invoke var="stream" on="${conn}" method="getErrorStream"/>
          <core:if test="${stream != null}">
            <core:new var="streamReader" className="java.io.InputStreamReader">
              <core:arg type="java.io.InputStream" value="${stream}"/>
              <core:arg type="java.lang.String" value="utf-8"/>
            </core:new>
            <core:new var="reader" className="java.io.BufferedReader"><core:arg type="java.io.Reader" value="${streamReader}"/></core:new>
            <core:new var="buffer" className="java.lang.StringBuffer"/>
            <core:set var="line" value="${reader.readLine()}"/>
            <core:while test="${line != null}">
              <core:expr value="${buffer.append(line)}"/>
              <core:set var="line" value="${reader.readLine()}"/>
            </core:while>
            <core:expr value="${reader.close()}"/>
            <core:set var="responseText" value="${buffer.toString()}"/>
          </core:if>
        </core:if>
      </core:catch>
      <!-- Only a confirmed success counts, because some errors in GEL expressions are not reported -->
      <core:if test="${saved != 'yes'}">
        <core:set var="problem" value="The form was not updated to status 9. HTTP ${httpCode}. ${responseText} ${callError}"/>
      </core:if>
    </core:if>
  </core:if>

  <!-- E. One summary line in the process messages -->
  <core:choose>
    <core:when test="${!empty(problem)}">
      <gel:log level="ERROR">Failed. Form ${formCode}, signature row ${signatureId}. ${problem}</gel:log>
    </core:when>
    <core:when test="${!empty(skipReason)}">
      <gel:log level="INFO">Nothing to do. Form ${formCode}, signature row ${signatureId}. ${skipReason}</gel:log>
    </core:when>
    <core:otherwise>
      <gel:log level="INFO">Finished. Form ${formCode} is in status 9, handler ${handlerName}</gel:log>
    </core:otherwise>
  </core:choose>
</gel:script>
```

See also: [[Masha Last Signer Email Script]], [[Masha Test Round Start Script]], [[Masha Forms Open Questions]].
