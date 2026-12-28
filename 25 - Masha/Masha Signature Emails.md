---
title: Masha Signature Emails
tags:
  - masha
  - process
aliases:
  - Masha email texts
  - נוסח מיילים
canonical: true
client: masha
source: spec
verified: false
audience: dev
domain: client
---

# Masha Signature Emails

Source: **spec** ("משא תיאור פיתרון 2", received 2026-12-24). The texts are copied as written, including spelling. Two likely typos are left for Yosef to decide: "על מנת השלים" (email 2, both rounds) and "פרודקשיין" (subject of prod email 1).

The four emails belong to the four parts of a round in [[Masha Signature Rounds]].

## Values to fill in

| Placeholder | Value | Source |
|---|---|---|
| `<שם הטופס>` | `ODF_CA_FORMS_MASHA.name` | [[Masha Database Columns]] |
| `<ID>` | `ODF_CA_FORMS_MASHA.code`, for example `FRM00000010` | [[Masha Database Columns]] |
| Link to "חתימות" (emails 1 and 2) | `{base_url}/pm/#/customobjects/custFormsMashas/{form internal ID}/custSignaturess/grid` | Seen in the UI of `app.proceed-ppm.com`, 2026-12-24 |
| Link to the form (emails 3 and 4) | `{base_url}/pm/#/customobjects/custFormsMashas/{form internal ID}/details` | Same |
| Recipient address | `CMN_SEC_USERS.EMAIL_ADDRESS`, joined on `sign_name` or `test_implem` = `CMN_SEC_USERS.ID` | Our choice, not confirmed by Yosef |

The sender address is not in the spec (Q13 in [[Masha Forms Open Questions]]).

## Sending rule

Told by Yosef, 2026-12-24: every script has a Custom Script Parameter `DEBUG_FLAG`. Since 2026-12-28 its value is `1` or `0` (told by Yosef): `1` = debug, emails are only logged; `0` = emails are sent. The default is `0`. It is `1` in the dev environment, which has no working mail server. The full content of every email (recipient, subject, body with the link) is written to the process messages in both modes, as `Email sent` or `Email NOT sent` (told by Yosef, 2026-12-28).

`DEBUG_FLAG` is used as a boolean (told by Yosef, 2026-12-28). Clarity's Custom Script Parameters are plain text boxes with no boolean type (seen in app.proceed-ppm.com), so each script converts the text once, at the top, into the boolean `isDebug` and uses only that. Only `0` turns debug off; spaces around it are ignored. A blank or any other value, including the earlier `true` and `false`, counts as debug, so no email is sent by mistake.

Changing a script in Clarity (seen 2026-12-28): the script and its parameters can be edited even when the process already has runs. Saving puts the process On Hold with "Re-validation Required", and Validation > Validate All and Activate turns it on again. The parameter values are kept.

## Test round

### Test, email 1

To: every signer except החותם האחרון.

```text
כותרת: טופס <שם הטופס>, הועבר לסבב חתימות לטסט

שלום
לידיעתך, טופס <שם הטופס>, ID <ID> הועבר לסבב חתימות לפני עלייה לטסט
חתימתך נדרשת על מנת לקדם טופס זה להעלאה
ניתן לחתום על הטופס בלינק הבא <לינק לאובייקט "חתימות" באותו טופס>
תודה, והמשך יום נעים
```

### Test, email 2

To: החותם האחרון.

```text
כותרת: טופס <שם הטופס>, סיים סבב חתימות לטסט

שלום
לידיעתך, טופס <שם הטופס>, ID <ID> סיים סבב חתימות מקדים לפני העלאה לטסט.
על מנת השלים את העלאת הטופס, נדרשת חתימתך בטופס והזנת הגורם המטפל להעלאה לטסט.
ניתן לבצע פעולות אלו בלינק הבא <לינק לאובייקט "חתימות" באותו טופס>
תודה, והמשך יום נעים
```

### Test, email 3

To: the גורם מטפל.

```text
כותרת: טופס <שם הטופס>, ממתין להעלאה לטסט

שלום
לידיעתך, טופס <שם הטופס>, ID <ID> סיים סבב חתימות והוא ממתין להעלאה לטסט.
הטיפול בהעלאת הטופס לטסט הועבר לאחריותך.
לאחר סיום הטיפול, יש לעדכן על כך במערכת על ידי סימון השדה "הועבר לטסט"
ניתן לבצע פעולה זו בלינק הבא <לינק לטופס באובייקט "טפסים – מש"א">
תודה, והמשך יום נעים
```

### Test, email 4

To: all signers.

```text
כותרת: טופס <שם הטופס>, הועלה לטסט

שלום
לידיעתך, טופס <שם הטופס>, ID <ID> השלים תהליך העלאה לטסט
סטטוס הטופס שונה ל"הועבר לטסט"
לשימושך, להלן לינק לטופס <לינק לטופס באובייקט "טפסים – מש"א">
תודה, והמשך יום נעים
```

## Prod round

### Prod, email 1

To: every signer except החותם האחרון.

```text
כותרת: טופס <שם הטופס>, הועבר לסבב חתימות לפרודקשיין

שלום
לידיעתך, טופס <שם הטופס>, ID <ID> הועבר לסבב חתימות לפני עלייה לפרודקשן
חתימתך נדרשת על מנת לקדם טופס זה להעלאה
ניתן לחתום על הטופס בלינק הבא <לינק לאובייקט "חתימות" באותו טופס>
תודה, והמשך יום נעים
```

### Prod, email 2

To: החותם האחרון.

```text
כותרת: טופס <שם הטופס>, סיים סבב חתימות לפרוד

שלום
לידיעתך, טופס <שם הטופס>, ID <ID> סיים סבב חתימות מקדים לפני העלאה לפרוד.
על מנת השלים את העלאת הטופס, נדרשת חתימתך בטופס והזנת הגורם המטפל להעלאה לפרוד.
ניתן לבצע פעולות אלו בלינק הבא <לינק לאובייקט "חתימות" באותו טופס>
תודה, והמשך יום נעים
```

### Prod, email 3

To: the גורם מטפל.

```text
כותרת: טופס <שם הטופס>, ממתין להעלאה לפרוד

שלום
לידיעתך, טופס <שם הטופס>, ID <ID> סיים סבב חתימות והוא ממתין להעלאה לפרוד.
הטיפול בהעלאת הטופס לפרוד הועבר לאחריותך.
לאחר סיום הטיפול, יש לעדכן על כך במערכת על ידי סימון השדה "הועבר לפרוד"
ניתן לבצע פעולה זו בלינק הבא <לינק לטופס באובייקט "טפסים – מש"א">
תודה, והמשך יום נעים
```

### Prod, email 4

To: the "גורם מטפל" values on the form, by the detailed steps (Q5).

```text
כותרת: טופס <שם הטופס>, הועלה לפרוד

שלום
לידיעתך, טופס <שם הטופס>, ID <ID> השלים תהליך העלאה לפרוד
סטטוס הטופס שונה ל"הועבר לפרוד"
לשימושך, להלן לינק לטופס <לינק לטופס באובייקט "טפסים – מש"א">
תודה, והמשך יום נעים
```
