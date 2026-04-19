# Employee Onboarding Web App — Design

**Date:** 2026-04-19
**Stack:** Vite + React 18 + Tailwind CSS + Supabase (Postgres + Storage) + SheetJS

## Goals

Two-sided app:
1. **Candidate side** — 6-step onboarding form (personal, qualification, employment, family, payroll, documents) with file uploads and draft resume.
2. **Admin side** — login-gated dashboard for reviewing, editing, exporting candidate records and tracking document status.

All data lives in Supabase. No localStorage fallback.

## Architecture

Single-page app built with Vite. Hash-based routing between three views:

- `#/` — Landing page (two CTAs: Apply, Admin)
- `#/apply` — Candidate multi-step form
- `#/admin` — Admin (login → dashboard with 4 tabs)

No routing library. A tiny `useHashRoute()` hook reads `window.location.hash`.

## File Structure

```
src/
  main.jsx
  App.jsx                        # hash router + Toast provider + theme
  index.css                      # Tailwind directives
  lib/
    supabase.js                  # createClient + table helpers (list, get, upsert, delete)
    storage.js                   # upload, getSignedUrl, remove
    excel.js                     # exportOne, exportAll (SheetJS)
    empId.js                     # generateEmpId via RPC/lock-safe SELECT MAX
    validators.js                # field-level validators used per step
  components/
    shared/
      Toast.jsx, ToastProvider.jsx
      Modal.jsx, Badge.jsx, ProgressBar.jsx
      StepIndicator.jsx, FileUpload.jsx, SearchBar.jsx, ThemeToggle.jsx
    form/
      MultiStepForm.jsx          # state machine across 6 steps
      Step1Personal.jsx
      Step2Qualification.jsx     # multi-row
      Step3Employment.jsx        # multi-row
      Step4Family.jsx            # multi-row
      Step5Payroll.jsx
      Step6Documents.jsx         # checklist with status + upload
      SuccessScreen.jsx          # shows EMP-ID + download summary
    admin/
      AdminLogin.jsx
      AdminDashboard.jsx         # layout + tab switcher
      tabs/
        DashboardTab.jsx         # metric cards + SVG bar chart + recent table
        CandidatesTab.jsx        # searchable/sortable/filterable table + export
        ProfileTab.jsx           # per-section edit, timeline, file viewer
        DocumentTrackerTab.jsx   # matrix view + reminder toast
  pages/
    LandingPage.jsx
.env                             # VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY
supabase_schema.sql              # run once in Supabase SQL editor
package.json, vite.config.js, tailwind.config.js, postcss.config.js, index.html
```

## Data Model

One Postgres table, JSONB for each section — avoids 6-table joins for an app that always reads/writes whole records.

```sql
create table candidates (
  id uuid primary key default gen_random_uuid(),
  emp_id text unique,                    -- null for drafts, EMP-0001 on submit
  status text not null default 'draft',  -- draft|received|docs_verified|hr_review|complete
  personal jsonb not null default '{}'::jsonb,
  qualification jsonb not null default '[]'::jsonb,  -- array of rows
  employment jsonb not null default '[]'::jsonb,     -- array of rows
  family jsonb not null default '[]'::jsonb,         -- array of rows
  payroll jsonb not null default '{}'::jsonb,
  documents jsonb not null default '[]'::jsonb,      -- checklist rows
  files jsonb not null default '{}'::jsonb,          -- { key: { path, name, size } }
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index on candidates (status);
create index on candidates (created_at desc);
```

**EMP-ID generation:** on submit, compute next ID from `max(emp_id)`. Acceptable for the demo volume; documented trade-off (race condition possible but unlikely given form UX).

**Storage bucket:** `onboarding-files` (private). Paths: `{candidateId}/{field}/{uuid}-{originalName}`. Admin downloads use signed URLs with 5-minute TTL.

**RLS:** enabled with permissive policies (anon key allowed to insert/select/update/delete). Not production-safe but matches the no-auth spec. Comments in the SQL call this out.

## Draft Handling

- On first render of `#/apply`, create a row with `status='draft'` and stash its id in `sessionStorage` under `onboarding_draft_id`.
- Each "Next" click upserts the current section's JSONB into that row.
- Final "Submit Application" flips `status` to `received` and assigns `emp_id`.
- Closing the tab loses the draft pointer (sessionStorage scope) — documented as expected.

## File Uploads

`FileUpload` component:
- Drag-and-drop area using `onDragOver`/`onDrop`.
- After upload, stores `{ path, name, size }` in the row's `files` JSONB under a stable key (e.g., `qualification.0.certificate`, `payroll.passbook`, `documents.2.file`).
- Uploads go directly to Supabase Storage using the anon key (matches permissive policies).
- Admin view renders "View File" as a button that requests a signed URL on click and opens it in a new tab.

## Form Validation

- Each step has a `validate(state)` function returning `{ok: true}` or `{ok: false, errors: {field: msg}}`.
- "Next" button disabled until `validate()` passes; errors shown inline in red under each field.
- Required fields per section follow the spec (name, DOB, mobile, email, account number + confirm match, IFSC format, PAN format, Aadhaar length).

## Admin Login

Hardcoded `admin / admin@123` check in `AdminLogin.jsx`. On success, sets an in-memory `isAuthed` flag (not persisted). Reload logs out — acceptable for this spec.

## Admin Tabs

**Dashboard:** 4 metric cards computed from candidate list + an SVG bar chart grouping by `status`. Recent submissions = last 5 by `created_at`.

**Candidates:** Table with search (name/email/emp_id), sort (click column headers), filter (status dropdown, date range, department from `employment[0].department`). "Export to Excel" uses SheetJS to write all rows flattened.

**Profile:** Opens inside the Candidates tab when a row is clicked (right-side modal). 6 sections, each with its own Edit/Save/Cancel buttons. Status timeline is a horizontal stepper reading from `status`. Color-coded badges: green `Submitted`, yellow `Pending`, red `Not Applicable`.

**Document Tracker:** Matrix — rows are candidates, columns are the 10 checklist items, cells are colored badges. Filter = "show only candidates with any Pending". "Send Reminder" shows a toast (no real email).

## Theming

`ThemeToggle` in admin header only. Writes `dark` class to `document.documentElement`. Tailwind `darkMode: 'class'`. Persisted to `sessionStorage` (not localStorage per constraint).

## Sample Data

On admin first login, if the table is empty, insert 3 demo rows with realistic Indian names, full section data, and mixed statuses. Idempotent check (`if count === 0`).

## Environment

```
.env
VITE_SUPABASE_URL=https://jepvnvyhzzsrvikknfsi.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_nqpEUX-q9ZMl9EpNPUXIGw_X_-K_7y_
```

## Setup Steps for User

1. `npm install`
2. Paste `supabase_schema.sql` into Supabase → SQL Editor → Run (creates table + bucket + policies).
3. `npm run dev`

## Open Trade-offs (documented, not blockers)

- **JSONB over normalized tables:** faster to build, slightly harder to query analytically. Acceptable for this admin scope.
- **Permissive RLS:** anyone with the publishable key can read/write. Matches spec's no-auth requirement. Not production-safe.
- **EMP-ID race:** `max + 1` could collide under concurrent submits. Low risk given UX.
- **Session-scoped drafts:** drafts lost on tab close. Matches "no localStorage" constraint.
