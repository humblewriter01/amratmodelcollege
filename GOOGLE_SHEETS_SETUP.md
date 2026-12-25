# Amrat College — Google Sheets / Drive persistence setup

The portal persists to **Google Sheets + Google Drive through a Google
Apps Script web app**. There is no SQL/NoSQL database. Local browser
storage is used only for in-progress drafts and the offline retry queue
(`amrat_sheets_outbox_v1`); submitted applications, report scores and
release actions live in the spreadsheet.

## 1. Create the spreadsheet and Drive folder

1. Create a Google Spreadsheet for the college.
2. (Optional) In Google Drive create a folder **“Amrat College
   Applications”** — the script finds/creates it automatically and
   stores its id in Script Properties on first setup.

## 2. Add the Apps Script backend

1. In the spreadsheet open **Extensions → Apps Script**, delete the
   default `Code.gs`, paste the contents of
   [`google-apps-script/Code.gs`](google-apps-script/Code.gs), and paste
   [`google-apps-script/appsscript.json`](google-apps-script/appsscript.json)
   into the project settings (manifest) if the editor offers it.
2. Run **`setupAmratSheets()`** once. It creates the `students`,
   `results` and `audit_log` tabs with headers and records the Drive
   folder id.
3. In **Project settings → Script properties** set:
   - `ADMIN_PIN_HASH` — run the editor helper `computePinHash("your-admin-pin")`
     and paste the returned hash (never store the plain PIN if you can
     avoid it; `ADMIN_PIN` is accepted as a fallback).
   - `SESSION_SECRET` — any long random string used to sign admin
     session tokens.
   - `ADMIN_EMAILS` (optional) — comma-separated admin emails allowed
     to sign in; every other setting works without it.
   - `DRIVE_ROOT_FOLDER_ID` — set automatically by setup; override only
     if you created the folder yourself.
4. **Deploy → New deployment → Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   Copy the `/exec` URL.

## 3. Point the website at the endpoint

Set the environment variable and rebuild/redeploy:

```bash
VITE_GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/DEPLOYMENT_ID/exec
```

On Vercel/Cloudflare add the same variable in the project settings,
then redeploy. Until it is set, submissions are kept in the on-device
retry queue and the status pill says so — nothing is silently dropped.

## 4. Sheet layout

| Tab | Purpose |
| --- | --- |
| `students` | One row per submitted application: reference, `AMCS/…` display ID, normalized (lowercase) email, full payload JSON, passport/certificate Drive links, sync operation id. |
| `results` | One row per student/term: general + Islamiyya scores (JSON), totals, comments, `release_status` (`DRAFT`/`RELEASED`), `released_at`, `released_by`, hashed lookup PIN. |
| `audit_log` | Every create, update, upload, login, release/unrelease and delete, with actor and operation id. |

Drive uploads land in **Amrat College Applications / AMCS-… – Student
Name** subfolders. Adjust Drive sharing on that folder to match the
college’s privacy policy before going live.

## 5. How the flows work

- **Apply** — the draft autosaves locally while typing. On submit the
  full payload (lowercase emails, AMCS display ID, passport + optional
  certificate files) is posted to Apps Script, which uploads files to
  Drive and writes the `students` row + `audit_log` entries. Offline,
  the operation waits in the retry queue (status pill → Retry).
- **Admin** — open Admin View and sign in with the admin email/PIN.
  Apps Script returns a signed 8-hour session token; every admin
  request is re-verified server-side. Admins can review applications
  and Drive certificates, edit scores/comments, and release or revoke
  a report sheet per student or per class/term.
- **Result checker** — parents enter the Student/Admission ID (or
  `AMCS/…` display ID) plus the PIN set by the admin (or the
  normalized email), class/term/session. The sheet is returned only
  when `release_status === "RELEASED"`; otherwise the checker shows
  **“Results not yet released”**.
