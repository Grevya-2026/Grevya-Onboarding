# FSZT Employee Onboarding

Two-sided web app:
- **Candidate** — 6-step onboarding form (personal, qualification, employment, family, payroll, documents) with file uploads and auto-save.
- **Admin** — login-gated dashboard with 4 tabs: Dashboard, Candidates, Profile view/edit, Document Tracker.

Built with React 18 + Vite + Tailwind CSS + Supabase (Postgres + Storage) + SheetJS.

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Apply the database schema**

   Open your Supabase project → SQL Editor → New query. Paste the contents of
   [`supabase_schema.sql`](./supabase_schema.sql) and click Run.

   This creates:
   - `public.candidates` table (JSONB sections for all form data)
   - `onboarding-files` Storage bucket (private)
   - Permissive RLS policies (matches the no-auth spec — not production-safe)

3. **Configure environment**

   The `.env` file is already populated with the URL and publishable key you provided:

   ```
   VITE_SUPABASE_URL=https://jepvnvyhzzsrvikknfsi.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_nqpEUX-q9ZMl9EpNPUXIGw_X_-K_7y_
   ```

4. **Run**

   ```bash
   npm run dev
   ```

   Opens at `http://localhost:5173`.

## Admin login

- URL: `http://localhost:5173/#/admin`
- Username: `admin`
- Password: `admin@123`

On first admin login, the app seeds 3 demo candidates if the table is empty.

## Routes

- `#/` — Landing
- `#/apply` — Candidate form
- `#/admin` — Admin console

## Notes

- All data lives in Supabase. No localStorage.
- Uploaded files are stored in the `onboarding-files` bucket and opened via 5-minute signed URLs.
- Draft candidate rows are tied to an ID in `sessionStorage`; closing the tab discards the draft pointer.
