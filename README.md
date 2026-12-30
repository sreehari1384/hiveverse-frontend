# HiveVerse — Team 13
Standalone React + Vite campus club and event portal, based on the 42 observed user-story titles in the team's GitHub board. No GitHub files or board items have been changed.

## Run
Install Node.js 22.12+ (or a compatible modern Node version).
```bash
npm ci
npm run dev
```
Open http://127.0.0.1:5173. Click **Create account**, enter a test name/email/password (8+ characters) and then sign in. Sign out and sign back in to verify saved data. Do not use your real college password.

For a production-style local build: `npm run build`, then `npm start`. Run `npm test` for the story and authentication tests.

## Features
Separate routes for dashboard, clubs and details/join, memberships, recommendations, events and details/register, saved events, waitlist, registrations/cancellation, tickets, calendar/export, event history, feedback, sample certificates, announcements, notifications/preferences, profile/password, signup, login/recovery/verification, admin management/attendance/announcement UI, and read-only user stories linking to related feature pages.

A standalone Node server stores test accounts (salted scrypt password hashes), access sessions and per-account demo state in an ignored `.data/store.json`; login validates credentials and uses HttpOnly session cookies. It binds to localhost and does not access the real college identity system. If the server is stopped, login will not operate from static HTML. This is a local academic prototype, not a production security design. Sample event/club data is invented; no real campus activity or GitHub issue is modified. Tickets/certificates are clearly marked samples. Actual campus SSO, Google OAuth, email verification/password recovery, verified attendance, real QR ticket issuance, cross-user announcements and certificate issuance require a shared backend and institutional integrations.

## Optional local admin account
Before starting the server set `HIVE_ADMIN_EMAIL` and `HIVE_ADMIN_PASSWORD` to test credentials of your choosing (password 8+ characters). The server creates the admin only if that email does not exist. For PowerShell:
```powershell
$env:HIVE_ADMIN_EMAIL="admin@example.test"
$env:HIVE_ADMIN_PASSWORD="ChooseYourOwnTestPassword123"
npm run dev
```
Sign in with those values; admin-only pages appear. Admin user management lists local registered accounts only. Attendance and publishing are prototype screens with account-local state. Student registration cannot grant admin privileges.

## GitHub frontend preview

The React source is at the repository root. To build the hosted demo, run `npm ci` then `npm run build:preview`. The dist folder is a static demo using sample credentials with temporary browser state. Hosted preview does not use the standalone login server. Use `npm run dev` for password validation and data persistence. Do not publish private course backlog content without permission.

## Role-separated hosted preview

Students use the student login; the admin sign-in opens a dedicated admin dashboard. User stories and the other administration routes are hidden from students and guarded by role in the interface. The public GitHub Pages demo has sample credentials: student@example.test / DemoPass123! and admin@example.test / AdminDemo123! (click Admin sign-in). These credentials are intentionally public examples, not real security. The GitHub source and story snapshot are public; production authorization and private storage would require a backend. The local Node server validates passwords and protects its admin API. Club and event records are sample data, not imported from the Amrita board.
