# Project Neo-Campus

This is a scaffold for Project Neo-Campus — an immersive facility booking platform built with React + TypeScript + Vite and Tailwind.

Getting started (Windows PowerShell):

1. Install dependencies

```powershell
npm install
```

2. Create a .env file based on `.env.example` and set the following environment variables:

- VITE_SUPABASE_URL
- VITE_SUPABASE_ANON_KEY
- VITE_OPENAI_KEY (optional, for AI features)

3. Run the dev server

```powershell
npm run dev
```

Routes included in the scaffold (placeholders):

- `/` - Role selection portal
- `/login/student`, `/login/hod`, `/login/admin` - Role-specific login forms
- `/dashboard/student`, `/dashboard/hod`, `/dashboard/admin` - Protected dashboards (placeholders)

Next steps (suggested):

1. Run the app locally and verify the routes.
2. Install and configure Supabase project, then add server-side auth rules and RLS policies.
3. Implement real authentication flows using Supabase Auth and secure server-side tokens for OpenAI usage.

Supabase integration notes:

- The scaffold includes a Supabase client at `src/lib/supabaseClient.ts` that reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from env.
- `src/lib/auth.tsx` now uses Supabase Auth and resolves user role by email domain: any email ending with `@impact.ac.in` is considered HOD. Otherwise, users default to `student`.
- You should add additional role metadata in Supabase user metadata or a `profiles` table for robust role assignment (admins and finer-grained roles).
- For Admin accounts, use a role mapping in your database or an allow-list of admin emails — do not rely on client-side checks in production.

Example `profiles` table (run in Supabase SQL editor):

```sql
create table profiles (
	id uuid primary key,
	email text unique,
	full_name text,
	role text default 'student'
);

-- insert an admin (replace uuid and email)
insert into profiles (id, email, full_name, role) values ('00000000-0000-0000-0000-000000000001','admin@impact.ac.in','System Admin','admin');
```

The Admin Users page reads from `profiles` and upserts the `role` field when you change role from the UI.

RLS and secure role management
--------------------------------

1. Create the `profiles` table (see SQL above) and insert an admin user.
2. Apply the example policies in `supabase/policies.sql` using the Supabase SQL editor. These policies:
	- enable RLS on `profiles`
	- allow authenticated users to read profiles (adjust in production)
	- prevent non-admins from changing roles directly
3. For production, implement a server-side RPC or endpoint that calls a helper function (or uses the `service_role` key) to change roles. The example function `public.set_user_role` can be called from a secure backend with the service_role key to perform role updates.

Testing the Admin UI locally
----------------------------

1. Run the app locally (`npm install` then `npm run dev`).
2. In Supabase Auth, create a user with the email you want to test (or invite a user).
3. In the `profiles` table, insert or upsert a row for that email and set `role = 'admin'`.
4. Sign in to the app with that user's credentials. The header will show the user email and the Admin "User Management" link.
5. Visit `/admin/users` to view and modify roles. Role changes will upsert into `profiles` (client uses your anon key to write). For production, only allow this via secure server.

New Booking page (mocked preview)
---------------------------------

The scaffold includes a `/booking/new` page that demonstrates an interactive booking form with a simple 3D preview.

How the mock works:
- The preview is a small R3F scene (`src/components/FacilityPreview.tsx`) that renders a room and shows seats and a projector when A/V is selected.
- The cost calculator is a simple function in `BookingForm` (seating, AV, catering affect the price).
- Availability is mocked: bookings with seating > 100 or dates containing `13` are marked unavailable.

Test steps:
1. Run the app and sign in as a `student` or `hod`.
2. Visit `/booking/new` or use the "New Booking" header link.
3. Adjust the form — seating slider, A/V, catering — and click "Check & Submit".
4. If available, a mock booking confirmation shows with a generated booking ID.

Real availability with Supabase
--------------------------------

The scaffold now includes a `bookings` table definition at `supabase/bookings.sql`. The booking form will attempt a Supabase query to detect overlapping bookings for the same facility and time range. If Supabase is not configured or the query fails, the form falls back to the mocked availability rules.

To use real availability checks:
1. Create the `bookings` table using the SQL in `supabase/bookings.sql`.
2. Ensure your Supabase anon key has read access to `bookings` (or use RLS policies to allow necessary reads).
3. The availability check will look for any booking where start < desired_end AND end > desired_start (2 hour default slot). Adjust logic as needed.

Booking persistence
-------------------

When a booking is confirmed in the UI, the scaffold inserts a row into `public.bookings` with the following fields:

- facility (text)
- start_ts (timestamptz)
- end_ts (timestamptz)
- created_by_email (text)
- metadata (jsonb) — includes seating, av, catering choices

Permissions & RLS recommendations
---------------------------------

- Allow authenticated users to insert bookings but ensure they can only set `created_by` to their own `auth.uid()`.
- Prevent users from approving or setting privileged fields. Approvals should be done via server-side RPCs or by admins with proper server credentials.
- Example policy (pseudo):

```sql
create policy "insert_bookings_authenticated" on public.bookings
	for insert using (auth.role() = 'authenticated') with check (created_by = auth.uid());
```

For production, prefer calling server-side RPCs (using a server `service_role` key) to perform sensitive operations like role changes or approvals.

Booking details page
--------------------

After creating a booking, you can view the booking details and QR code at `/booking/:id`. The QR value is `booking:<id>` and can be used for check-in workflows.







Tech stack in this scaffold:

- Frontend: React + TypeScript, Vite, Tailwind CSS
- Routing: React Router
- 3D/visualization placeholders: Three.js + @react-three/fiber (not used yet)
- Backend placeholder: Supabase client (set env vars)

Quick verification checklist:

- [ ] Run `npm install` successfully
- [ ] Start the dev server with `npm run dev` and open http://localhost:5173
- [ ] Visit `/` and navigate to the login pages and dashboards


