---
title: Masha Prod Handler Script
tags:
  - masha
  - process
  - dev
aliases:
  - prod_round_notify_handler
  - פניה לגורם המטפל בפרוד
canonical: true
client: masha
source: spec
verified: true
audience: dev
domain: client
---

# Masha Prod Handler Script

Process 3 of 4 in the prod signature round ("פניה לגורם המטפל בפרוד"): when the round is finished and the last signer chose a גורם מטפל, email that person and set the form to status 5, בהעברה לפרוד. "Prod" is the form's pipeline stage, not a production environment. Yosef asked for the prod processes on 2026-12-29. It is a copy of the test process in [[Masha Test Handler Script]] with the prod fields, statuses and texts. The round is described in [[Masha Signature Rounds]].

Status: created (as a Save As copy of `test_round_notify_handler`), active and tested in app.proceed-ppm.com on 2026-12-29 with `DEBUG_FLAG` = `1`. No real email has been sent, and `email_from` is still empty.

## What differs from test

| | Test | Prod |
| --- | --- | --- |
| Approval / handler on `signatures` | `approved_test` / `test_implem` | `approved_prod` / `prod_implem` |
| Handler on the form | `test_implem` | `prod_implem` |
| Status during the round / set by this process | 2 / 9 | 4 / 5 |
| Email text | Test email 3 | Prod email 3 in [[Masha Signature Emails]] |

## Where the spec is incomplete

Source: spec ("משא תיאור פיתרון 4", received 2026-12-29). The choices below are ours, and Yosef was told about them on 2026-12-29.

- The spec's prod trigger is only filling in `prod_implem`. We require the last signer's approval too, as in test.
- The spec's prod steps don't set a status. We set 5, which the spec's status table lists for "העבר לטיפול בפרוד".
- As in test, all the other signers must have approved, and a handler replaced at status 5 is emailed too.

## Setup

1. **Event Enabled** must be on for the object `signatures`. It is on (seen in Studio, 2026-12-28).
2. Administration > Data Administration > Processes > New. Name "Email Handler to Move to Prod", ID `prod_round_notify_handler`. Description: "When all signers have approved the move to prod and a handler is chosen, emails the handler and updates the form status."
3. Objects: primary object **חתימות** (`signatures`).
4. Start Options: **Auto-start**, Start Event **Update**, condition `signatures.approved_prod == 1 && signatures.prod_implem != null`. Leave "Do not start a new process if one is already running" off.
5. In the **Start step**, add one System Action > Custom Script, synchronous, holding the script below, then connect Start > Finish. No other steps.
6. Set the Custom Script Parameter `DEBUG_FLAG` to `1` in dev. Type the value in every environment.
7. Before running with `DEBUG_FLAG` = `0`, fill in `email_from` at the top of the script.
8. Validate, then set the mode to Active.

## Known behaviour

If the last signer signs before the others, the final approval does not start this process, so the handler is not emailed until the last signer's row is saved again. Yosef chose to keep this condition for test (2026-12-28).

The remaining behaviour, such as failed emails and `DEBUG_FLAG`, is the same as in [[Masha Test Handler Script#Behaviour]].

## Tests in Clarity

Run on 2026-12-29 on form FRM00000019 ("P3 PROD TEST Notify Handler") with its five signers, through the UI. Results were read from the process messages and the form. The form's status was set to 4 by hand, not by the prod start process.

| Case | Result |
| --- | --- |
| Only the approval, or only the גורם מטפל, filled in | Not started |
| Both filled in, form in status 1 | Nothing to do |
| Last signer done, four other signers missing | Nothing to do |
| The other signers then approve | **Not started, the form stays in status 4** |
| גורם מטפל first, approval second | Email logged, status 5, handler on the form |
| Approval first, גורם מטפל second | Email logged, status 5, handler reported in the message |
| Approval again at status 5, same handler | Nothing to do, already notified |
| Handler replaced at status 5 | Email logged to the new handler, form updated |
| Handler cleared | Not started |

The REST name `p_prod_implem` works, and `signatures.prod_implem` holds a user ID (the email went to the person shown in the UI).

## Not verified

- Sending a real email.
- No last signer, or two: tested only in the test process, whose code for this is the same.

## Script

```xml
<!--
  Process : prod_round_notify_handler (פניה לגורם המטפל בפרוד, process 3 of 4 in the prod round)
  Object  : signatures (חתימות). Auto-start on Update: approved_prod = 1 and prod_implem is filled in

  1. Check that the round is finished: exactly one last signer, who approved and chose a handler,
     and all the other signers approved
  2. Email the handler (only when DEBUG_FLAG is 0)
  3. Set the form to status 5 and copy the handler to the form

  Every saved change to a signature row that is approved and has a handler starts this process,
  so some runs end at step 1 with nothing to do. That is normal.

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
             f.status_form_masha form_status, f.prod_implem form_handler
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
               COUNT(CASE WHEN s.last_sign = 1 AND s.approved_prod = 1 THEN 1 END) last_approved,
               COUNT(CASE WHEN COALESCE(s.last_sign, 0) = 0 AND COALESCE(s.approved_prod, 0) = 0 THEN 1 END) waiting_count,
               MAX(CASE WHEN s.last_sign = 1 THEN s.prod_implem END) handler_id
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

    <!-- The handler. prod_implem is taken as a user ID, like sign_name -->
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
    <core:when test="${formStatus != '4' and formStatus != '5'}">
      <core:set var="skipReason" value="The form is not in the prod round (status ${formStatus})"/>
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
    <!-- Status 5 means that a handler was already told. Go on only if the handler was replaced since then -->
    <core:when test="${formStatus == '5' and formHandler == handlerId}">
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
    <core:set var="mailSubject" value="טופס ${formName}, ממתין להעלאה לפרוד"/>
    <!-- The body is HTML, so these three characters in the form name must be encoded. The & must be first -->
    <core:set var="safeName" value="${formName.replaceAll('&amp;', '&amp;amp;').replaceAll('&lt;', '&amp;lt;').replaceAll('&gt;', '&amp;gt;')}"/>

    <!-- The same email as one line, for the process messages -->
    <core:set var="mailLog" value="To: ${handlerName}, ${handlerEmail} | Subject: ${mailSubject} | Body: שלום / לידיעתך, טופס ${formName}, ID ${formCode} סיים סבב חתימות והוא ממתין להעלאה לפרוד. / הטיפול בהעלאת הטופס לפרוד הועבר לאחריותך. / לאחר סיום הטיפול, יש לעדכן על כך במערכת על ידי סימון השדה &quot;הועבר לפרוד&quot; / ניתן לבצע פעולה זו בלינק הבא: ${formUrl} / תודה, והמשך יום נעים"/>

    <core:choose>
      <core:when test="${!isDebug}">
        <core:catch var="mailError">
          <gel:email from="${email_from}" fromName="Clarity" to="${handlerEmail}" subject="${mailSubject}"><![CDATA[<div dir="rtl">
<div>שלום</div>
<div>לידיעתך, טופס ${safeName}, ID ${formCode} סיים סבב חתימות והוא ממתין להעלאה לפרוד.</div>
<div>הטיפול בהעלאת הטופס לפרוד הועבר לאחריותך.</div>
<div>לאחר סיום הטיפול, יש לעדכן על כך במערכת על ידי סימון השדה "הועבר לפרוד"</div>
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

    <!-- D. Update the form: status 5 and the handler -->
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
        <core:expr value="${body.addProperty('p_status_form_masha', '5')}"/>
        <core:expr value="${body.addProperty('p_prod_implem', handlerNumber)}"/>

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
        <core:set var="problem" value="The form was not updated to status 5. HTTP ${httpCode}. ${responseText} ${callError}"/>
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
      <gel:log level="INFO">Finished. Form ${formCode} is in status 5, handler ${handlerName}</gel:log>
    </core:otherwise>
  </core:choose>
</gel:script>
```

See also: [[Masha Test Handler Script]], [[Masha Signature Rounds]].
