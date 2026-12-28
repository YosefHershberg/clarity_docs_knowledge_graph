---
title: Masha New Form Process Script
tags:
  - masha
  - process
  - dev
aliases:
  - create_form_from_task
canonical: true
client: masha
source: told by Yosef
verified: false
audience: dev
domain: client
---

# Masha New Form Process Script

Yosef asked on 2026-12-23 for a new process that creates a form from a task, links it in the task's Links tab, and adds the assigned resources and the form creator to `signatures` without duplicates. The older process `Create_form_per_task` ([[Masha Form Creation Process]]) does the same main steps. **Only one of the two may be Active**, otherwise one tick creates two forms.

Status: tested outside Clarity only, with a mock REST server and an in-memory database. Not yet run in Clarity.

In app.proceed-ppm.com, seen 2026-12-28: this script runs in the process named "Create_form_per_task", ID `Create_form_per_task_id` (Active), not under the suggested ID. The older process is "יצירת טופס ממשימה", ID `Create_form_per_task` (On Hold). The names are easy to mix up: the active one is the one whose ID ends in `_id`.

## Setup

1. Administration > Data Administration > Processes > New. Name "Create Form from Task" (Yosef wants an English name), ID `create_form_from_task`.
2. Objects: primary object **Task**.
3. Start Options: **Auto-start**, Start Event **Update**, condition "צור טופס" = 1 and "צור טופס" [Previous Value] = 0. Turn on "Do not start a new process if one is already running".
4. One step between Start and Finish, with one System Action > Custom Script, synchronous, holding the script below. Connect Start > step > Finish.
5. Validate, then set the mode to Active.

## Behaviour

- `created_form_by` and `sign_name` are user IDs. Assigned roles and resources without a user are skipped, with a warning in the process messages.
- The settings (`base_url`, `rest_url`, `api_user`) are fixed values in the script, not Custom Script Parameters (Yosef, 2026-12-23).
- The creator comes only from the audit (told by Yosef, 2026-12-23: no fallback to the process initiator). With no audit entry, the form's creator stays empty and nobody is added as creator.
- The box is unticked at the end even if a call failed. `forms_exsist` is set to '1' only if a form was created.
- The link number continues from the highest "טופס NN" on the task. Long task names are cut to 70 characters in the link name only.
- The form is created from the template with ID (code) `1`, "תבנית טופס" (told by Yosef, 2026-12-23), using `POST /copyFromTemplate/custFormsMashas/{template internal ID}`. This is the call Clarity's own "New from Template" button makes, read from the client code on app.proceed-ppm.com; it is not in the public REST documentation, so recheck it after an upgrade. If no template is found, nothing is created and the box is unticked.
- Fields the script doesn't send keep the template's values. On 2026-12-23 the template itself held status "בהעברה לטסט", "הועבר לטסט" ticked and a test handler, plus three signers. `FRM00000006`, made from the template with the UI, has the same values and the same three signers (seen on app.proceed-ppm.com), so forms made by this process should get them too unless the template is cleaned.
- Not set by the script: blueprint (expected from the template), `analyst_name`, `developer_name`, `last_sign`.

## Script

```xml
<!--
  Process : create_form_from_task
  Object  : Task. Auto-start on Update: create_forms = 1 and previous value = 0

  1. Create a form (forms_masha) from the form template, filled with the task's details
  2. Add signers (signatures): assigned resources + the form creator, no duplicates
  3. Add a link to the form in the task's Links tab
  4. Untick create_forms, and set forms_exsist = 1 if a form was created

  How the script works:
  GEL has no functions, so the script keeps a to-do list called "steps". Each item is one REST call:
    task, project, form, signer (once per person), links, link, reset
  The loop takes the first item, prepares its call (C), sends it (D), uses the answer (E) and handles errors (F).
  It ends when the list is empty.

  Reading is done with SQL and REST. Writing is done only with REST, so Clarity's own rules still apply.
-->
<gel:script xmlns:core="jelly:core"
            xmlns:gel="jelly:com.niku.union.gel.GELTagLibrary"
            xmlns:sql="jelly:sql">

  <!-- Settings: fixed values, edit them here when moving to another environment
       base_url : address users open in the browser, used in the link to the form
       rest_url : REST address as seen from the Clarity server itself
       api_user : Clarity user that the REST calls run as
       template_code : ID (code) of the form that is used as the template -->
  <core:set var="base_url" value="https://app.proceed-ppm.com"/>
  <core:set var="rest_url" value="http://localhost/ppm/rest/v1"/>
  <core:set var="api_user" value="admin"/>
  <core:set var="template_code" value="1"/>

  <!-- Clarity fills gel_objectInstanceId with the ID of the task that started the process -->
  <core:set var="taskId">${gel_objectInstanceId}</core:set>
  <!-- problems : number of failed calls, shown in the last log message
       steps    : REST calls still to make
       signers  : user IDs still to be added as signers
       known    : user IDs that are already signers, used to prevent duplicates
       parser   : turns the JSON answers into objects -->
  <core:set var="problems" value="${0}"/>
  <core:new var="steps" className="java.util.LinkedList"/>
  <core:new var="signers" className="java.util.LinkedList"/>
  <core:new var="known" className="java.util.ArrayList"/>
  <core:new var="parser" className="com.google.gson.JsonParser"/>

  <!-- A. Connect to the database, open a REST session, and find the task's project.
       core:catch stores an error in initError instead of stopping the script -->
  <core:catch var="initError">
    <gel:setDataSource dbId="Niku" var="connect"/>
    <!-- Open a session inside Clarity for api_user, so no password is needed in the script -->
    <core:new var="secId" className="com.niku.union.security.DefaultSecurityIdentifier"/>
    <core:invokeStatic var="sessionCtrl" className="com.niku.union.security.UserSessionControllerFactory" method="getInstance"/>
    <core:set var="secId" value="${sessionCtrl.init(api_user, secId)}"/>
    <core:set var="sessionID" value="${secId.getSessionId()}"/>

    <!-- The project ID is part of the REST address of a task. Every task has a project, so this is not checked -->
    <sql:query dataSource="${connect}" escapeText="false" var="taskRows">
      SELECT t.prprojectid project_id
      FROM   prtask t
      WHERE  t.prid = ?
      <sql:param value="${taskId}"/>
    </sql:query>
    <core:forEach items="${taskRows.rows}" var="row">
      <core:set var="projectId">${row.project_id}</core:set>
    </core:forEach>

    <!-- The REST call needs the template's internal ID, so find it by its code.
         odf_template = 1 means that the form is marked as a template -->
    <sql:query dataSource="${connect}" escapeText="false" var="templateRows">
      SELECT f.id template_id
      FROM   odf_ca_forms_masha f
      WHERE  f.code = ?
      AND    f.odf_template = 1
      <sql:param value="${template_code}"/>
    </sql:query>
    <core:forEach items="${templateRows.rows}" var="row">
      <core:set var="templateId">${row.template_id}</core:set>
    </core:forEach>
  </core:catch>

  <!-- B. Find the form creator: the user who made the last audited change of create_forms on this task.
       This needs create_forms to be audited on the Task object. The value is a user ID, not a resource ID -->
  <core:catch var="creatorError">
    <sql:query dataSource="${connect}" escapeText="false" var="auditRows">
      SELECT a.created_by user_id
      FROM   cmn_audits a
      WHERE  a.object_code = 'task'
      AND    a.attribute_code = 'create_forms'
      AND    a.object_id = ?
      ORDER  BY a.created_date DESC, a.id DESC
      <sql:param value="${taskId}"/>
    </sql:query>
    <core:forEach items="${auditRows.rows}" var="row">
      <!-- Rows are sorted newest first, so only the first one is kept -->
      <core:if test="${empty(creatorId)}"><core:set var="creatorId">${row.user_id}</core:set></core:if>
    </core:forEach>
  </core:catch>
  <core:if test="${empty(creatorId)}">
    <gel:log level="WARN">Form creator not found in the audit of task ${taskId}, so it is left empty. ${creatorError}</gel:log>
  </core:if>

  <core:choose>
    <!-- Without a database connection and a session nothing can be done: the list stays empty and the loop is skipped -->
    <core:when test="${initError != null or empty(sessionID)}">
      <gel:log level="ERROR">Nothing was created. Task ${taskId}. ${initError}</gel:log>
    </core:when>
    <!-- Without the template no form can be created: only untick the box -->
    <core:when test="${empty(templateId)}">
      <core:set var="problems" value="${problems + 1}"/>
      <gel:log level="ERROR">Nothing was created. No form template with ID ${template_code}. Task ${taskId}</gel:log>
      <core:expr value="${steps.add('reset')}"/>
    </core:when>
    <core:otherwise>
      <!-- The normal order of calls. The signer calls are added later, once the form exists -->
      <core:expr value="${steps.add('task')}"/>
      <core:expr value="${steps.add('project')}"/>
      <core:expr value="${steps.add('form')}"/>
      <core:expr value="${steps.add('links')}"/>
      <core:expr value="${steps.add('link')}"/>
      <core:expr value="${steps.add('reset')}"/>
    </core:otherwise>
  </core:choose>

  <!-- Main loop: one round for each REST call -->
  <core:while test="${steps.size() gt 0}">
    <!-- Take the next call from the list and clear the values of the previous round -->
    <core:set var="current" value="${steps.removeFirst()}"/>
    <core:set var="httpCode" value="${0}"/>
    <core:set var="responseText" value=""/>
    <core:set var="method" value="POST"/>
    <core:new var="body" className="com.google.gson.JsonObject"/>

    <core:catch var="callError">

      <!-- C. Prepare the call: choose the method, the address (path) and the JSON to send (body) -->
      <core:choose>
        <!-- Read the task: its name, its parent task and its project name -->
        <core:when test="${current == 'task'}">
          <core:set var="method" value="GET"/>
          <core:set var="path" value="/projects/${projectId}/tasks/${taskId}?fields=name,phaseTaskName,investmentName"/>
        </core:when>

        <!-- Read the project's system code (system_code) -->
        <core:when test="${current == 'project'}">
          <core:set var="method" value="GET"/>
          <core:set var="path" value="/projects/${projectId}?fields=p_system_code"/>
        </core:when>

        <!-- Create the form as a copy of the template, the same call as the "New from Template" button.
             The values sent here replace the template's values. Empty values are left out,
             so those fields keep what the template has -->
        <core:when test="${current == 'form'}">
          <core:set var="path" value="/copyFromTemplate/custFormsMashas/${templateId}"/>
          <core:expr value="${body.addProperty('name', taskName)}"/>
          <core:if test="${!empty(projectName)}"><core:expr value="${body.addProperty('p_proj_name', projectName)}"/></core:if>
          <core:if test="${!empty(phaseName)}"><core:expr value="${body.addProperty('p_phase_name', phaseName)}"/></core:if>
          <core:if test="${!empty(systemCode)}"><core:expr value="${body.addProperty('p_system_code_masha', systemCode)}"/></core:if>
          <core:if test="${!empty(creatorId)}">
            <!-- The API expects a number, so the text is converted to a Long -->
            <core:new var="creatorNumber" className="java.lang.Long"><core:arg type="java.lang.String" value="${creatorId}"/></core:new>
            <core:expr value="${body.addProperty('p_created_form_by', creatorNumber)}"/>
          </core:if>
        </core:when>

        <!-- Add one signer to the form, as a row in the signatures subobject -->
        <core:when test="${current == 'signer'}">
          <core:set var="signerId" value="${signers.removeFirst()}"/>
          <core:set var="path" value="/custFormsMashas/${formId}/custSignaturess"/>
          <core:new var="signerNumber" className="java.lang.Long"><core:arg type="java.lang.String" value="${signerId}"/></core:new>
          <core:expr value="${body.addProperty('p_sign_name', signerNumber)}"/>
        </core:when>

        <!-- Read the links this task already has, to choose the next form number -->
        <core:when test="${current == 'links'}">
          <core:set var="method" value="GET"/>
          <core:set var="lastNumber" value="${0}"/>
          <!-- The filter contains spaces and quotes, so it must be encoded for use in an address -->
          <core:invokeStatic var="linkFilter" className="java.net.URLEncoder" method="encode">
            <core:arg type="java.lang.String" value="((objectCode = 'task') and (instanceId = ${taskId}))"/>
            <core:arg type="java.lang.String" value="UTF-8"/>
          </core:invokeStatic>
          <core:set var="path" value="/links?limit=200&amp;fields=name&amp;filter=${linkFilter}"/>
        </core:when>

        <!-- Add the link to the new form in the task's Links tab -->
        <core:when test="${current == 'link'}">
          <core:set var="path" value="/links"/>
          <core:set var="linkNumber" value="${lastNumber + 1}"/>
          <!-- Two digits: 1 becomes 01 -->
          <core:if test="${linkNumber lt 10}"><core:set var="linkNumber" value="0${linkNumber}"/></core:if>
          <!-- A link name holds at most 80 characters -->
          <core:set var="shortName" value="${taskName}"/>
          <core:if test="${taskName.length() gt 70}"><core:set var="shortName" value="${taskName.substring(0, 70)}"/></core:if>
          <core:set var="linkName" value="${shortName} טופס ${linkNumber}"/>
          <core:set var="formUrl" value="${base_url}/pm/#/customobjects/custFormsMashas/${formId}/details"/>
          <core:new var="taskNumber" className="java.lang.Long"><core:arg type="java.lang.String" value="${taskId}"/></core:new>
          <core:expr value="${body.addProperty('name', linkName)}"/>
          <core:expr value="${body.addProperty('url', formUrl)}"/>
          <core:expr value="${body.addProperty('objectCode', 'task')}"/>
          <core:expr value="${body.addProperty('instanceId', taskNumber)}"/>
        </core:when>

        <!-- Untick create_forms so it can be used again. This does not restart the process,
             because the start condition needs the value to become 1 -->
        <core:when test="${current == 'reset'}">
          <!-- Java cannot send PATCH, so this is a PUT with the x-api-force-patch header -->
          <core:set var="method" value="PUT"/>
          <core:set var="path" value="/projects/${projectId}/tasks/${taskId}"/>
          <core:expr value="${body.addProperty('p_create_forms', false)}"/>
          <core:if test="${!empty(formId)}"><core:expr value="${body.addProperty('p_forms_exsist', '1')}"/></core:if>
        </core:when>
      </core:choose>

      <!-- D. Send the call and read the answer. This block is the same for every call -->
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
      </core:if>
      <!-- POST and PUT send the JSON body. UTF-8 keeps the Hebrew text correct -->
      <core:if test="${method != 'GET'}">
        <core:expr value="${conn.setDoOutput(true)}"/>
        <core:invoke var="requestBytes" on="${body.toString()}" method="getBytes"><core:arg type="java.lang.String" value="utf-8"/></core:invoke>
        <core:invoke var="requestStream" on="${conn}" method="getOutputStream"/>
        <core:expr value="${requestStream.write(requestBytes, 0, size(requestBytes))}"/>
        <core:expr value="${requestStream.close()}"/>
      </core:if>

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

      <!-- E. Use the answer, only if the call succeeded -->
      <core:if test="${httpCode ge 200 and httpCode lt 300}">
        <core:choose>
          <!-- Keep the task details for the form and the link. Empty fields arrive as JSON null and are skipped -->
          <core:when test="${current == 'task'}">
            <core:set var="json" value="${parser.parse(responseText).getAsJsonObject()}"/>
            <core:set var="taskName" value="${json.get('name').getAsString()}"/>
            <core:if test="${json.has('investmentName') and !json.get('investmentName').isJsonNull()}">
              <core:set var="projectName" value="${json.get('investmentName').getAsString()}"/>
            </core:if>
            <core:if test="${json.has('phaseTaskName') and !json.get('phaseTaskName').isJsonNull()}">
              <core:set var="phaseName" value="${json.get('phaseTaskName').getAsString()}"/>
            </core:if>
          </core:when>

          <!-- Keep the system code, if the project has one -->
          <core:when test="${current == 'project'}">
            <core:set var="json" value="${parser.parse(responseText).getAsJsonObject()}"/>
            <core:if test="${json.has('p_system_code') and !json.get('p_system_code').isJsonNull()}">
              <core:set var="systemCode" value="${json.get('p_system_code').getAsString()}"/>
            </core:if>
          </core:when>

          <!-- The form was created: keep its ID, then build the list of signers -->
          <core:when test="${current == 'form'}">
            <core:set var="json" value="${parser.parse(responseText).getAsJsonObject()}"/>
            <core:set var="formId">${json.get('_internalId').getAsLong()}</core:set>
            <gel:log level="INFO">Form ${formId} created for task ${taskId}</gel:log>

            <!-- Signers the form already has (for example from the template), so that nobody is added twice -->
            <sql:query dataSource="${connect}" escapeText="false" var="existingRows">
              SELECT s.sign_name user_id
              FROM   odf_ca_signatures s
              WHERE  s.odf_parent_id = ?
              AND    s.sign_name IS NOT NULL
              <sql:param value="${formId}"/>
            </sql:query>
            <core:forEach items="${existingRows.rows}" var="row">
              <core:set var="userId">${row.user_id}</core:set>
              <core:expr value="${known.add(userId)}"/>
            </core:forEach>

            <!-- Assigned resources. sign_name holds a user ID, so roles and resources without a user are skipped -->
            <sql:query dataSource="${connect}" escapeText="false" var="resourceRows">
              SELECT DISTINCT r.user_id, r.full_name
              FROM   prassignment a
              JOIN   srm_resources r ON r.id = a.prresourceid
              WHERE  a.prtaskid = ?
              ORDER  BY r.full_name
              <sql:param value="${taskId}"/>
            </sql:query>
            <core:forEach items="${resourceRows.rows}" var="row">
              <core:set var="userId">${row.user_id}</core:set>
              <core:choose>
                <core:when test="${empty(userId)}">
                  <gel:log level="WARN">Not added as signer, no user: ${row.full_name}</gel:log>
                </core:when>
                <core:when test="${!known.contains(userId)}">
                  <core:expr value="${known.add(userId)}"/>
                  <core:expr value="${signers.add(userId)}"/>
                </core:when>
              </core:choose>
            </core:forEach>

            <!-- The form creator, if not already a signer -->
            <core:if test="${!empty(creatorId) and !known.contains(creatorId)}">
              <core:expr value="${signers.add(creatorId)}"/>
            </core:if>
          </core:when>

          <!-- Find the highest form number already used in the link names -->
          <core:when test="${current == 'links'}">
            <!-- Continue from the highest existing form number on this task -->
            <core:set var="json" value="${parser.parse(responseText).getAsJsonObject()}"/>
            <core:forEach items="${json.getAsJsonArray('_results').iterator()}" var="item">
              <core:if test="${item.getAsJsonObject().has('name') and !item.getAsJsonObject().get('name').isJsonNull()}">
                <core:set var="oldName" value="${item.getAsJsonObject().get('name').getAsString()}"/>
                <!-- Only names that end with the word for form and a number count, for example "... 03" -->
                <core:if test="${oldName.matches('.* טופס [0-9]{1,4}')}">
                  <core:new var="oldNumber" className="java.lang.Integer">
                    <core:arg type="java.lang.String" value="${oldName.replaceAll('.* ', '')}"/>
                  </core:new>
                  <core:if test="${oldNumber gt lastNumber}"><core:set var="lastNumber" value="${oldNumber}"/></core:if>
                </core:if>
              </core:if>
            </core:forEach>
          </core:when>
        </core:choose>
      </core:if>
    </core:catch>

    <!-- F. Errors: count and log the failed call.
         If there is no form, drop the remaining calls and only untick the box.
         If the form exists, carry on with the remaining calls -->
    <core:if test="${callError != null or httpCode lt 200 or httpCode ge 300}">
      <core:set var="problems" value="${problems + 1}"/>
      <gel:log level="ERROR">Step "${current}" failed. HTTP ${httpCode}. ${responseText} ${callError}</gel:log>
      <core:if test="${(current == 'task' or current == 'form') and empty(formId)}">
        <core:expr value="${steps.clear()}"/>
        <core:expr value="${steps.add('reset')}"/>
      </core:if>
    </core:if>

    <!-- After the form call: put one "signer" call per person at the front of the list,
         so all signers are added before the link -->
    <core:if test="${current == 'form'}">
      <core:forEach items="${signers}" var="ignored"><core:expr value="${steps.addFirst('signer')}"/></core:forEach>
    </core:if>
  </core:while>

  <!-- Summary in the process messages. problems: 0 means that every call succeeded -->
  <gel:log level="INFO">Finished. Task ${taskId}, form ${formId}, problems: ${problems}</gel:log>
</gel:script>
```
