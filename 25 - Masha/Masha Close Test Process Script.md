---
title: Masha Close Test Process Script
tags:
  - masha
  - process
  - dev
aliases:
  - close_test_upload
  - סגירת טיפול העלאה לטסט
  - Test round process 4 of 4
canonical: true
client: masha
source: spec
verified: true
audience: dev
domain: client
---

# Masha Close Test Process Script

Plan and script for "סגירת טיפול העלאה לטסט תהליך 4 מתוך 4", based on the **spec** (version 2) and Yosef's answers of 2026-12-24. Yosef asked for the script on 2026-12-24.

Status: **created, active and tested in dev** (app.proceed-ppm.com, 2026-12-28). Results are under [[#Test in dev]]. Real sending of the emails is not tested, because dev has no working mail server.

## Setup

1. Administration > Data Administration > Processes > New. Name "Move to Test - Email Signers" (chosen by Yosef, 2026-12-28), ID `close_test_upload`. Description: "Closes the test upload when the form is marked as moved to test, and emails all signers."
2. Primary object: **טפסים - מש"א** (`forms_masha`). Event Enabled is on (seen in Studio, 2026-12-24).
3. **Auto-start**, Start Event **Update**, condition "הועבר לטסט" (`move_treat_test`) = 1 and its [Previous Value] = 0. Turn on "Do not start a new process if one is already running".
4. **Start Step** > Actions > New > Custom Script, holding the script below. The Start Step's post-condition goes straight to **Finish**, with no steps in between (Yosef, 2026-12-28).
5. Set the Custom Script Parameter `DEBUG_FLAG` to `1` in dev. The default is `0`, which sends emails.
6. Validation tab > Validate All and Activate.

## Behaviour

- Closes the form from **any status**, as in the spec (Yosef, 2026-12-24, who chose this over a check for status 9). So ticking the box before the signatures are done, or on a form already in the prod stage, also sets status 3.
- Order: change rows, then the form's status and date, then the emails. The spec lists the email first, but its text says the status has already changed.
- If a change row or the form update fails, the form is not closed, nothing is emailed and the box is unticked, so the handler can tick it again. Rows already ticked are skipped on the next run.
- Emails go to every signer once, including the last signer, so the number of last signers is not checked here. Text: test email 4 in [[Masha Signature Emails]].
- `email_from` is empty until the sender is known (Q13 in [[Masha Forms Open Questions]]). With `DEBUG_FLAG` = `0` and no sender, the form is closed but no email is sent, and an `ERROR` is logged.
- Not touched, because the spec does not list them: `move_qa_by` on the form, `move_qa_date` and `move_qa_by` on `change_data_base`, and the fourth tab "העתקת תוכן טבלאות" (`custMoveTabless`).

## Test in dev

2026-12-28, on test form FRM00000013 "בדיקה תהליך 4 - סגירת טיפול העלאה לטסט", created from the template, with 5 signers and 6 change rows (1 database change, 4 other changes, 1 file). `DEBUG_FLAG` = `true` (the value for debug at that time, now `1`).

| Action on the form | Result |
| --- | --- |
| Change "דחיפות", box not ticked | Process did not start |
| Tick "הועבר לטסט" | Started and completed within a minute. Status became "הועבר לטסט", "תאריך העלאה לטסט" became today, all 6 rows were ticked, 5 emails were logged in full, `problems: 0` |
| Change "דחיפות" while the box is ticked | Process did not start |
| Untick the box | Process did not start |
| Tick the box again | Started again, `rows ticked: 0` because the rows were already ticked, `problems: 0` |

After the script was changed to use the boolean `isDebug` (2026-12-28), the box was unticked and ticked again on FRM00000014: the run completed and the emails were logged as `Email NOT sent (DEBUG_FLAG = true)`. After the change to `1` / `0` the same day, it was run again on that form with `DEBUG_FLAG` = `1`: completed, 5 emails logged as `Email NOT sent (DEBUG_FLAG = 1)`, problems: 0.

The form was in status "פתיחה" at the first tick, so closing from any status is confirmed too.

Not tested in Clarity:

- Sending the emails (`DEBUG_FLAG` = `0`), including that `gel:email` sends the body as HTML. This needs a mail server and `email_from`.
- The failure paths (a REST call fails, the box is unticked). They passed only outside Clarity, with a mock REST server.

## Script

```xml
<!--
  Process : close_test_upload (test round, process 4 of 4)
  Object  : forms_masha. Auto-start on Update: move_treat_test = 1 and previous value = 0

  1. Tick move_test on every row of the three change tabs of the form
  2. Set the form's status to 3 (moved to test) and date_move_qa to today
  3. Email all the signers

  The form is closed from any status: the current status is not checked.
  If step 1 or 2 fails, the form is not closed, no email is sent, and move_treat_test is unticked
  so that the handler can tick it again.

  How the script works:
  GEL has no functions, so the script keeps a to-do list called "steps". Each item is one REST call:
    row (once per change row), form, untick
  The loop takes the first item, prepares its call (C), sends it (D) and handles errors (E).
  It ends when the list is empty.

  Reading is done with SQL. Writing is done only with REST, so Clarity's own rules still apply.
-->
<gel:script xmlns:core="jelly:core"
            xmlns:gel="jelly:com.niku.union.gel.GELTagLibrary"
            xmlns:sql="jelly:sql">

  <!-- Custom Script Parameter. Emails are sent only when it is 0.
       Set it to 1 in an environment without a mail server: everything else still runs.
       In both cases the full content of every email is written to the process messages -->
  <gel:parameter var="DEBUG_FLAG" default="0"/>
  <!-- Clarity passes parameters as text, so turn it into a real boolean here. The rest of the script uses only isDebug.
       1 = debug, 0 = send emails. Only 0 turns debug off: a blank or any other value also keeps emails off -->
  <core:set var="debugText">${DEBUG_FLAG}</core:set>
  <core:set var="isDebug" value="${debugText.trim() != '0'}"/>

  <!-- Settings: fixed values, edit them here when moving to another environment
       email_from : TODO sender address of the emails. Must be filled in before DEBUG_FLAG is set to 0
       base_url   : address users open in the browser, used in the link to the form
       rest_url   : REST address as seen from the Clarity server itself
       api_user   : Clarity user that the REST calls run as -->
  <core:set var="email_from" value=""/>
  <core:set var="base_url" value="https://app.proceed-ppm.com"/>
  <core:set var="rest_url" value="http://localhost/ppm/rest/v1"/>
  <core:set var="api_user" value="admin"/>

  <!-- Clarity fills gel_objectInstanceId with the ID of the form that started the process -->
  <core:set var="formId">${gel_objectInstanceId}</core:set>
  <!-- problems   : number of failures, shown in the last log message
       steps      : REST calls still to make
       rows       : REST addresses of the change rows still to be ticked
       formClosed : becomes true when the status and the date were saved -->
  <core:set var="problems" value="${0}"/>
  <core:set var="rowsDone" value="${0}"/>
  <core:set var="emailsSent" value="${0}"/>
  <core:set var="formClosed" value="${false}"/>
  <core:new var="steps" className="java.util.LinkedList"/>
  <core:new var="rows" className="java.util.LinkedList"/>

  <!-- A. Connect to the database, open a REST session and read the form.
       core:catch stores an error in initError instead of stopping the script -->
  <core:catch var="initError">
    <gel:setDataSource dbId="Niku" var="connect"/>
    <!-- Open a session inside Clarity for api_user, so no password is needed in the script -->
    <core:new var="secId" className="com.niku.union.security.DefaultSecurityIdentifier"/>
    <core:invokeStatic var="sessionCtrl" className="com.niku.union.security.UserSessionControllerFactory" method="getInstance"/>
    <core:set var="secId" value="${sessionCtrl.init(api_user, secId)}"/>
    <core:set var="sessionID" value="${secId.getSessionId()}"/>

    <sql:query dataSource="${connect}" escapeText="false" var="formRows">
      SELECT f.name form_name, f.code form_code
      FROM   odf_ca_forms_masha f
      WHERE  f.id = ?
      <sql:param value="${formId}"/>
    </sql:query>
    <core:forEach items="${formRows.rows}" var="row">
      <core:set var="formName" value="${row.form_name}"/>
      <core:set var="formCode" value="${row.form_code}"/>
    </core:forEach>

    <!-- The change rows that are not ticked yet, from the three tabs.
         resource is the name of the tab's object in the REST API -->
    <sql:query dataSource="${connect}" escapeText="false" var="changeRows">
      SELECT 'custChangeDataBases' resource, c.id row_id
      FROM   odf_ca_change_data_base c
      WHERE  c.odf_parent_id = ? AND COALESCE(c.move_test, 0) = 0
      UNION ALL
      SELECT 'custExtraChangess' resource, e.id row_id
      FROM   odf_ca_extra_changes e
      WHERE  e.odf_parent_id = ? AND COALESCE(e.move_test, 0) = 0
      UNION ALL
      SELECT 'custFilesFormss' resource, x.id row_id
      FROM   odf_ca_files_forms x
      WHERE  x.odf_parent_id = ? AND COALESCE(x.move_test, 0) = 0
      <sql:param value="${formId}"/>
      <sql:param value="${formId}"/>
      <sql:param value="${formId}"/>
    </sql:query>
    <core:forEach items="${changeRows.rows}" var="row">
      <core:set var="rowPath">/custFormsMashas/${formId}/${row.resource}/${row.row_id}</core:set>
      <core:expr value="${rows.add(rowPath)}"/>
    </core:forEach>
  </core:catch>

  <!-- B. Decide what to do -->
  <core:choose>
    <!-- Without a session nothing can be written: the list stays empty and the loop is skipped -->
    <core:when test="${empty(sessionID)}">
      <core:set var="problems" value="${problems + 1}"/>
      <gel:log level="ERROR">Nothing was changed. No connection or session. Form ${formId}. ${initError}</gel:log>
    </core:when>
    <core:when test="${initError != null}">
      <core:set var="problems" value="${problems + 1}"/>
      <gel:log level="ERROR">The form was not closed. Reading form ${formId} failed. ${initError}</gel:log>
      <core:expr value="${steps.add('untick')}"/>
    </core:when>
    <core:otherwise>
      <!-- One "row" call per change row, and then the form -->
      <core:forEach items="${rows}" var="ignored"><core:expr value="${steps.add('row')}"/></core:forEach>
      <core:expr value="${steps.add('form')}"/>
    </core:otherwise>
  </core:choose>

  <!-- Main loop: one round for each REST call. Every call is an update of one record -->
  <core:while test="${steps.size() gt 0}">
    <!-- Take the next call from the list and clear the values of the previous round -->
    <core:set var="current" value="${steps.removeFirst()}"/>
    <!-- If a change row failed, do not close the form: untick the box instead -->
    <core:if test="${current == 'form' and problems gt 0}"><core:set var="current" value="untick"/></core:if>
    <core:set var="httpCode" value="${0}"/>
    <core:set var="responseText" value=""/>
    <core:set var="path" value="/custFormsMashas/${formId}"/>
    <core:new var="body" className="com.google.gson.JsonObject"/>

    <core:catch var="callError">

      <!-- C. Prepare the call: the address (path) and the JSON to send (body) -->
      <core:choose>
        <!-- Tick "moved to test" on one change row. The API name is spelled with capitals: p_Move_Test -->
        <core:when test="${current == 'row'}">
          <core:set var="path" value="${rows.removeFirst()}"/>
          <core:expr value="${body.addProperty('p_Move_Test', true)}"/>
        </core:when>

        <!-- Close the form: status 3 (moved to test) and today's date, in one call -->
        <core:when test="${current == 'form'}">
          <core:new var="now" className="java.util.Date"/>
          <core:new var="dayFormat" className="java.text.SimpleDateFormat"><core:arg type="java.lang.String" value="yyyy-MM-dd"/></core:new>
          <core:set var="today" value="${dayFormat.format(now)}T00:00:00"/>
          <core:expr value="${body.addProperty('p_status_form_masha', '3')}"/>
          <core:expr value="${body.addProperty('p_date_move_qa', today)}"/>
        </core:when>

        <!-- Untick the box so it can be ticked again. This does not restart the process,
             because the start condition needs the value to become 1 -->
        <core:when test="${current == 'untick'}">
          <core:expr value="${body.addProperty('p_move_treat_test', false)}"/>
        </core:when>
      </core:choose>

      <!-- D. Send the call and read the answer. This block is the same for every call -->
      <core:new var="restUrl" className="java.net.URL"><core:arg type="java.lang.String" value="${rest_url}${path}"/></core:new>
      <core:invoke var="conn" on="${restUrl}" method="openConnection"/>
      <!-- Java cannot send PATCH, so this is a PUT with the x-api-force-patch header:
           only the fields in the body are changed -->
      <core:expr value="${conn.setRequestMethod('PUT')}"/>
      <core:expr value="${conn.setRequestProperty('x-api-force-patch', 'true')}"/>
      <!-- Wait up to 30 seconds to connect and 60 seconds for an answer -->
      <core:expr value="${conn.setConnectTimeout(30000)}"/>
      <core:expr value="${conn.setReadTimeout(60000)}"/>
      <!-- Identify with the session opened in section A -->
      <core:expr value="${conn.setRequestProperty('Authorization', 'authToken ' + sessionID)}"/>
      <core:expr value="${conn.setRequestProperty('Cookie', 'sessionId=' + sessionID)}"/>
      <core:expr value="${conn.setRequestProperty('Content-Type', 'application/json; charset=utf-8')}"/>
      <core:expr value="${conn.setDoOutput(true)}"/>
      <core:invoke var="requestBytes" on="${body.toString()}" method="getBytes"><core:arg type="java.lang.String" value="utf-8"/></core:invoke>
      <core:invoke var="requestStream" on="${conn}" method="getOutputStream"/>
      <core:expr value="${requestStream.write(requestBytes, 0, size(requestBytes))}"/>
      <core:expr value="${requestStream.close()}"/>

      <!-- 200 to 299 means success. For any other code the answer is in the error stream -->
      <core:set var="httpCode" value="${conn.getResponseCode()}"/>
      <core:choose>
        <core:when test="${httpCode ge 200 and httpCode lt 300}"><core:invoke var="stream" on="${conn}" method="getInputStream"/></core:when>
        <core:otherwise><core:invoke var="stream" on="${conn}" method="getErrorStream"/></core:otherwise>
      </core:choose>
      <core:if test="${stream != null}">
        <!-- Read the whole answer, line by line, into responseText -->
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
    </core:catch>

    <!-- E. Count the result, or log the failed call.
         A failed row does not stop the other rows, but the form will not be closed.
         If closing the form failed, untick the box -->
    <core:choose>
      <core:when test="${callError != null or httpCode lt 200 or httpCode ge 300}">
        <core:set var="problems" value="${problems + 1}"/>
        <gel:log level="ERROR">Step "${current}" failed: ${path}. HTTP ${httpCode}. ${responseText} ${callError}</gel:log>
        <core:if test="${current == 'form'}"><core:expr value="${steps.add('untick')}"/></core:if>
      </core:when>
      <core:when test="${current == 'row'}"><core:set var="rowsDone" value="${rowsDone + 1}"/></core:when>
      <core:when test="${current == 'form'}"><core:set var="formClosed" value="${true}"/></core:when>
    </core:choose>
  </core:while>

  <!-- F. Email all the signers, only after the form was closed -->
  <core:if test="${formClosed}">
    <!-- sendEmails is also turned off below when the sender address is missing -->
    <core:set var="sendEmails" value="${!isDebug}"/>
    <core:set var="formUrl" value="${base_url}/pm/#/customobjects/custFormsMashas/${formId}/details"/>
    <core:set var="subject" value="טופס ${formName}, הועלה לטסט"/>
    <!-- The same email as one line, for the process messages -->
    <core:set var="mailLog" value="Subject: ${subject} | Body: שלום / לידיעתך, טופס ${formName}, ID ${formCode} השלים תהליך העלאה לטסט / סטטוס הטופס שונה ל&quot;הועבר לטסט&quot; / לשימושך, להלן לינק לטופס ${formUrl} / תודה, והמשך יום נעים"/>

    <core:if test="${sendEmails and empty(email_from)}">
      <core:set var="problems" value="${problems + 1}"/>
      <core:set var="sendEmails" value="${false}"/>
      <gel:log level="ERROR">No emails were sent: email_from is empty. Fill it in at the top of the script.</gel:log>
    </core:if>

    <core:catch var="signersError">
      <!-- sign_name holds a user ID. DISTINCT: a person who appears twice gets one email -->
      <sql:query dataSource="${connect}" escapeText="false" var="signerRows">
        SELECT DISTINCT u.id user_id, u.user_name, u.email_address
        FROM   odf_ca_signatures s
        JOIN   cmn_sec_users u ON u.id = s.sign_name
        WHERE  s.odf_parent_id = ?
        ORDER  BY u.user_name
        <sql:param value="${formId}"/>
      </sql:query>
    </core:catch>
    <core:if test="${signersError != null}">
      <core:set var="problems" value="${problems + 1}"/>
      <gel:log level="ERROR">No emails were sent: reading the signers failed. ${signersError}</gel:log>
    </core:if>

    <core:if test="${signersError == null}">
      <core:forEach items="${signerRows.rows}" var="row">
        <core:set var="emailTo">${row.email_address}</core:set>
        <core:choose>
          <core:when test="${empty(emailTo.trim())}">
            <gel:log level="WARN">No email to ${row.user_name}: the user has no email address</gel:log>
          </core:when>
          <core:when test="${!sendEmails}">
            <gel:log level="INFO">Email NOT sent (DEBUG_FLAG = ${debugText}). To: ${row.user_name}, ${emailTo} | ${mailLog}</gel:log>
          </core:when>
          <core:otherwise>
            <!-- One failed email does not stop the others -->
            <core:catch var="emailError">
              <gel:email from="${email_from}" to="${emailTo}" subject="${subject}">
                <!-- One div per line: GEL writes br tags in a way that doubles the line breaks.
                     &#160; keeps the space before the link, which GEL would otherwise drop -->
                <div dir="rtl">
                  <div>שלום</div>
                  <div>לידיעתך, טופס ${formName}, ID ${formCode} השלים תהליך העלאה לטסט</div>
                  <div>סטטוס הטופס שונה ל"הועבר לטסט"</div>
                  <div>לשימושך, להלן לינק לטופס&#160;<a href="${formUrl}">${formUrl}</a></div>
                  <div>תודה, והמשך יום נעים</div>
                </div>
              </gel:email>
              <core:set var="emailsSent" value="${emailsSent + 1}"/>
              <gel:log level="INFO">Email sent. To: ${row.user_name}, ${emailTo} | ${mailLog}</gel:log>
            </core:catch>
            <core:if test="${emailError != null}">
              <core:set var="problems" value="${problems + 1}"/>
              <gel:log level="ERROR">Email to ${row.user_name} failed. ${emailError}</gel:log>
            </core:if>
          </core:otherwise>
        </core:choose>
      </core:forEach>
    </core:if>
  </core:if>

  <!-- Summary in the process messages. problems: 0 means that every step succeeded -->
  <gel:log level="INFO">Finished. Form ${formCode}, closed: ${formClosed}, rows ticked: ${rowsDone}, emails sent: ${emailsSent}, problems: ${problems}</gel:log>
</gel:script>
```
