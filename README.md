# MediNova — complete hospital care, connected

MediNova is a hospital management system. Patients book specialists by **serial number with an expected time**, pay for visits and lab tests, request health checkup plans, order medicine for delivery and keep their prescriptions, reports and invoices in one account. Doctors run their day from a live patient queue and write prescriptions with medicines and lab tests. Hospital admins manage doctors, departments, schedules, the lab, the pharmacy, payments and refunds, and see reports.

The project is split into two apps that run side by side:

| App | Folder | Stack | Runs on |
| --- | --- | --- | --- |
| **Frontend** (this repo) | `L2B6-Frontend-PH-Healthcare-Management-System` | Next.js 16 (App Router), React 19, TanStack Query/Table, Tailwind CSS v4, shadcn/ui, Recharts | http://localhost:3000 |
| **Backend** (API) | `L2B6-Backend-PH-Healthcare-Management-System` | Express 5, Prisma 7 + PostgreSQL, Better Auth, Stripe, Cloudinary, Nodemailer, node-cron | http://localhost:5000 (API under `/api/v1`) |

---

## Contents

- [Features](#features)
- [How a booking works](#how-a-booking-works)
- [Prerequisites](#prerequisites)
- [First-time setup](#first-time-setup)
  - [1. Get the code](#1-get-the-code)
  - [2. Set up the backend](#2-set-up-the-backend)
  - [3. Set up the frontend](#3-set-up-the-frontend)
  - [4. Sign in for the first time](#4-sign-in-for-the-first-time)
- [Environment variables](#environment-variables)
- [Third-party services](#third-party-services)
- [Everyday commands](#everyday-commands)
- [Project structure](#project-structure)
- [Background jobs](#background-jobs)
- [Troubleshooting](#troubleshooting)

---

## Features

**Patients**
- Browse doctors by specialty, fee and gender, see their weekly chamber hours, and book a session.
- Get a serial number, token code and expected time by email, with an invoice PDF.
- Pay by card (Stripe Checkout) right away, or book now and pay later (unpaid bookings are released automatically).
- My appointments, prescriptions (PDF), reviews, health record and medical report uploads.
- Notification bell: booking result, payment received or failed, refunds, cancellations, "your turn is near" reminders, new prescriptions.
- Live position on today's appointments ("Now serving #05 · 2 ahead of you"), and an "almost your turn" alert in the app and, if the backend has texting set up, by SMS or WhatsApp.
- Diagnostics: see prescribed tests with prices and lab status, pay online, open reports.
- Health Plans: browse checkup bundles (tests plus a doctor's review at one price) and send a request; the clinic calls back to fix a date and the patient pays at the clinic.
- Family members: add children, parents or others (up to 10) under one account, then pick who each visit is for. Their prescriptions show and print with their own name, age and details.
- Reschedule: move an upcoming visit to another of the doctor's sessions instead of cancelling, up to 2 times and until 1 hour before the expected time. A visit marked as missed can't be moved.
- Lab results: when the lab enters a test's values, the patient sees each one next to its normal range, with values outside the range flagged.
- Waitlist: when a session is full, "Join the waitlist" in the booking dialog. If a serial frees up, the first person waiting is booked automatically (pay later) and told. See and leave waitlists under **Waitlist**.
- Doctor away: if the doctor takes leave on a booked day, the visit card says so and offers a free move to another session.
- Follow-ups: the follow-up dates doctors set appear on My appointments with a "Book follow-up" link, plus a reminder two days before.
- Hospital stays: current and past admissions, with the discharge summary PDF.
- Medicine: search the pharmacy price list, add to a cart, and order for cash on delivery. Prescription-only medicines need one of the patient's prescriptions attached. Orders can be tracked and cancelled until they're sent out.
- Language: an English / বাংলা switch in the top bar (saved in a `NEXT_LOCALE` cookie). Every page is translated: the public site, sign-in pages, and the patient, doctor and admin dashboards. Form error messages and messages from the backend are translated in one place (`src/i18n/errors.ts`); anything it doesn't know yet is shown in English. When a signed-in person switches language, it's saved on their account so their emails, texts and alerts follow. Still in English: PDFs and data typed into the database (names, test names). Texts live in `src/i18n/messages/`, one file per area with English and Bangla side by side; TypeScript fails the build if a Bangla text is missing.

**Doctors**
- Weekly schedule editor (sessions inside the clinic's office hours).
- Live patient queue per day: start, complete or cancel visits, then write a structured prescription (medicines, tests, advice). It is emailed to the patient as a PDF.
- Dashboard with today's queue, ratings and booking trends.
- Waiting-room screen (`/queue/<doctorId>`, opened from Patient Queue): a full-screen, live "now serving / next in line" board for a TV or tablet. Public, shows serial numbers only.
- No-shows: on Patient Queue the doctor can mark a called patient "Not here". They're skipped (shown as "missed" on the waiting-room screen) and can still be started if they arrive. Real start and finish times are recorded, and when a session runs late, patients see a corrected estimate.
- Reviews: a rating breakdown (how many 5★, 4★, …) and a public reply to each review, shown on the doctor's profile.
- Leave & Days Off: block whole days; booked patients are told and can move for free.
- My Inpatients: patients admitted under the doctor; the doctor in charge writes the discharge notes and discharges them.
- Browser alerts: "Alerts on this device" in the notification bell sends notifications as browser push, even with the tab closed. The site can be installed as an app (on iPhone, add it to the Home Screen to get alerts). Logging out turns alerts off on that device. Needs the backend's VAPID keys.

**Admins / super admin**
- Dashboard with today's visits, revenue, bookings chart and status breakdown.
- Manage doctors, patients, admins, specialties, office hours and every appointment.
- Payments: record cash payments, sync with Stripe, issue refunds, resend invoices.
- Moderate prescriptions and reviews.
- Reports: bookings, completed visits, no-show rate, real average wait and consultation time, on-time rate, net revenue by month (consultations, diagnostics, medicine, refunds), busiest weekdays and a per-doctor table, for any date range up to a year. Appointments and payments can be downloaded as CSV.
- Health Plans and Plan Requests: create and edit plans from catalog tests, then work through patients' requests (contacted, scheduled, completed, cancelled) with a note the patient sees.
- Lab: enter test results value by value (with units and normal ranges) as well as uploading the report file.
- NGO Requests: partnership and sponsored-care requests sent from the public NGOs page, with a status and an internal note.
- Medicines and Medicine Orders: keep the price list (hide or delete items), then confirm, send out and mark orders delivered, or cancel with a reason. Patients are notified at every step.
- Staff accounts: from Admins management, create receptionist, nurse, lab technician and pharmacist accounts. Staff use the admin dashboard but only see their own pages (`STAFF_PAGES` in `src/lib/auth/authUtils.ts`); buttons only admins may use, such as refunds and deleting patients, are hidden from them (the API refuses them too).
- Wards: Bed Board (live beds per ward; admins add wards and beds), Admissions (admit, move bed, discharge), Waitlist and Doctor Leave.
- Audit log (super admin only): who did what, and when, for refunds, cash, prescriptions, account changes, admissions and more.

---

## How a booking works

1. The **admin** sets office hours and how many minutes each patient gets (Office Hours page).
2. Each **doctor** sets weekly sessions inside those hours (Weekly Schedule page).
3. A **patient** picks a session. The first patient to book gets serial #1 at the session start, #2 one slot later, and so on.
4. The patient pays now (Stripe) or later. Unpaid pay-later bookings are cancelled automatically after a while so the serial can be reused.
5. On the day, the doctor works through the **Patient Queue**. Patients get reminders, and a notification when their visit starts.

---

## Prerequisites

Install these once:

| Tool | Version | Notes |
| --- | --- | --- |
| [Node.js](https://nodejs.org) | 20.11 or newer | Required by Next.js 16 and Prisma 7 (and for the `--disable-warning` option in `pnpm-workspace.yaml`). |
| [pnpm](https://pnpm.io/installation) | 10.x | `npm install -g pnpm` |
| [Bun](https://bun.sh) | latest | Only needed for the frontend's `build` / `start` scripts. |
| PostgreSQL | 14+ | Local install, Docker, or a hosted database (Neon, Supabase, Prisma Postgres…). |
| [Stripe CLI](https://docs.stripe.com/stripe-cli) | optional | Needed to receive payment webhooks locally. |
| Git | any | |

You will also need free accounts for **Cloudinary** (image/PDF storage), an **SMTP** mailbox (e.g. a Gmail app password) and **Stripe** (test mode). **Google OAuth** is optional. See [Third-party services](#third-party-services).

---

## First-time setup

> Always set up and start the **backend first**. The frontend talks to it for everything, including login.

### 1. Get the code

Put both projects next to each other:

```
SWE lab/
├── L2B6-Backend-PH-Healthcare-Management-System/
└── L2B6-Frontend-PH-Healthcare-Management-System/
```

### 2. Set up the backend

```bash
cd L2B6-Backend-PH-Healthcare-Management-System
pnpm install
```

**Create the environment file.** Copy the example and fill it in (every variable is required; the server refuses to start if one is missing):

```bash
cp .env.example .env
```

See [Backend `.env`](#backend-env) for what each value means. The example file doesn't list `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `SUPER_ADMIN_EMAIL` or `SUPER_ADMIN_PASSWORD`. Add them yourself.

**Create the database tables** (applies every migration in `prisma/migrations`, then generates the Prisma client):

```bash
npx prisma migrate deploy
npx prisma generate
```

> Use `migrate deploy` for first-time setup. `pnpm migrate` (`prisma migrate dev`) is for creating *new* migrations while developing and may ask to reset the database.

**Start the API:**

```bash
pnpm dev
```

You should see the server listening on port 5000. On the first start it **creates the super admin account** from `SUPER_ADMIN_EMAIL` / `SUPER_ADMIN_PASSWORD` if it doesn't exist yet.

**(Optional) Forward Stripe webhooks** in a second terminal so card payments, failures and refunds are recorded:

```bash
stripe login
pnpm stripe:webhook      # = stripe listen --forward-to localhost:5000/webhook
```

The CLI prints a signing secret starting with `whsec_`. Put it in `STRIPE_WEBHOOK_SECRET` and restart `pnpm dev`.

### 3. Set up the frontend

```bash
cd ../L2B6-Frontend-PH-Healthcare-Management-System
pnpm install
```

Create `.env.local` in the frontend root:

```env
# Where the backend API lives (note the /api/v1 suffix)
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1

# Public key for checking login tokens: the ACCESS_TOKEN_PUBLIC_KEY line printed by
# `pnpm keys:access` in the backend (one line, in double quotes)
ACCESS_TOKEN_PUBLIC_KEY="-----BEGIN PUBLIC KEY-----\n...\n-----END PUBLIC KEY-----"
```

Start it:

```bash
pnpm dev
```

Open **http://localhost:3000**.

### 4. Sign in for the first time

1. Go to **/login** and sign in with the super admin email and password from the backend `.env`.
2. As admin, set up the clinic in this order:
   1. **Office Hours**: opening/closing time, minutes per patient, how many days ahead patients can book.
   2. **Specialties**: e.g. Cardiology, Dermatology (with an icon).
   3. **Doctors → Create Doctor**: the doctor receives login details and can sign in.
3. Sign in as the doctor and fill in **Weekly Schedule**.
4. Register a patient account at **/register** (an email verification code is sent), then book from **Consultation**.

For card payments use Stripe's test card `4242 4242 4242 4242`, any future expiry date and any CVC.

---

## Environment variables

### Backend `.env`

| Variable | Example / format | What it's for |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development` or `production`. |
| `PORT` | `5000` | API port. |
| `DATABASE_URL` | `postgresql://user:pass@localhost:5432/medinova` | PostgreSQL connection string. |
| `BETTER_AUTH_SECRET` | long random string | Signs Better Auth sessions. |
| `BETTER_AUTH_URL` | `http://localhost:5000` | Public URL of the backend (no `/api/v1`). |
| `ACCESS_TOKEN_PRIVATE_KEY` | PEM key on one line | Signs access tokens (ES256). Create it with `pnpm keys:access`, which also prints the matching public key for the frontend. Never share it. |
| `REFRESH_TOKEN_SECRET` | long random string | Signs refresh tokens. |
| `ACCESS_TOKEN_EXPIRES_IN` | `1d` | Access token lifetime. |
| `REFRESH_TOKEN_EXPIRES_IN` | `7d` | Refresh token lifetime. |
| `BETTER_AUTH_SESSION_TOKEN_EXPIRES_IN` | `7d` | Session lifetime. |
| `BETTER_AUTH_SESSION_TOKEN_UPDATE_AGE` | `1d` | How often an active session is refreshed. |
| `EMAIL_SENDER_SMTP_HOST` | `smtp.gmail.com` | SMTP server for all emails (verification codes, tokens, invoices, prescriptions). |
| `EMAIL_SENDER_SMTP_PORT` | `465` | |
| `EMAIL_SENDER_SMTP_USER` | `you@gmail.com` | |
| `EMAIL_SENDER_SMTP_PASS` | app password | For Gmail, use an [App Password](https://myaccount.google.com/apppasswords), not your normal password. |
| `EMAIL_SENDER_SMTP_FROM` | `MediNova <you@gmail.com>` | Sender shown to users. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | from Google Cloud | "Continue with Google" login. |
| `GOOGLE_CALLBACK_URL` | `http://localhost:5000/api/v1/auth/google/success` | |
| `FRONTEND_URL` | `http://localhost:3000` | Used for CORS and links in emails. |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | from Cloudinary dashboard | Profile photos, medical reports, prescription and invoice PDFs. |
| `STRIPE_SECRET_KEY` | `sk_test_…` | Card payments and refunds. Use a **test** key locally. |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` | From `stripe listen` (local) or the Stripe dashboard (deployed). |
| `SUPER_ADMIN_EMAIL` / `SUPER_ADMIN_PASSWORD` | | The first admin account, created on the first server start. |

Generate random secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Frontend `.env.local`

| Variable | Example | What it's for |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:5000/api/v1` | Base URL for every API call. |
| `ACCESS_TOKEN_PUBLIC_KEY` | public key from `pnpm keys:access` | Lets the frontend check the login cookie to protect dashboard routes. It can only check tokens, not create them. |

> Never commit `.env` / `.env.local` files or paste real keys into `.env.example`. `.env` files are in `.gitignore`; only `.env.example` is committed.

---

## Third-party services

| Service | Needed for | Setup |
| --- | --- | --- |
| **PostgreSQL** | Everything | Create an empty database and put its URL in `DATABASE_URL`. |
| **Cloudinary** | Photos, reports, PDFs | Sign up free → Dashboard → copy cloud name, API key and secret. |
| **SMTP (Gmail)** | Verification codes, booking emails, invoices | Turn on 2-Step Verification → create an App Password → use it as `EMAIL_SENDER_SMTP_PASS`. |
| **Stripe** | Card payments, refunds | Dashboard in **test mode** → Developers → API keys → secret key. Use the Stripe CLI for webhooks locally. Without a webhook secret, payments still confirm through the success page, but failed-payment events aren't received. |
| **Google OAuth** (optional) | "Continue with Google" | Google Cloud Console → Credentials → OAuth client (Web). Authorised redirect URI: `http://localhost:5000/api/auth/callback/google`. |

**Security headers.** `next.config.ts` sends a Content Security Policy and related headers on every page. It only lets the browser load scripts and styles from this site, images from this site, Cloudinary and Google, and network calls to this site and the backend API. No other site can show MediNova inside a frame. If you add a new outside service the browser talks to directly (for example another image host), add its address to the matching line in `next.config.ts`, or the browser will block it.

---

## Everyday commands

**Backend** (`L2B6-Backend-PH-Healthcare-Management-System`)

| Command | Does |
| --- | --- |
| `pnpm dev` | Start the API with auto-reload (`tsx watch`). |
| `pnpm build` / `pnpm start` | Compile to `dist/` and run the compiled server. |
| `pnpm lint` | ESLint. |
| `npx prisma migrate deploy` | Apply pending migrations. |
| `pnpm migrate` | Create a new migration after editing `prisma/schema/*.prisma` (development only). |
| `pnpm test` | Unit tests (Vitest): serial numbers, expected times, clinic time, rescheduling rules, visit status changes, refunds. |
| `pnpm test:integration` | Integration tests on a throwaway PostgreSQL the run starts and deletes itself: bookings, waitlist, beds and payments when two things happen at once. Never touches your database. |
| `pnpm typecheck` | Type-check without building. |
| `pnpm generate` | Regenerate the Prisma client (after schema changes). |
| `pnpm keys:access` | Create a new key pair for login tokens (prints the backend and frontend `.env` lines). |
| `pnpm studio` | Open Prisma Studio to browse the database. |
| `pnpm stripe:webhook` | Forward Stripe events to the local API. |

**Frontend** (this repo)

| Command | Does |
| --- | --- |
| `pnpm dev` | Start Next.js in development mode (Turbopack). |
| `pnpm dev:webpack` | Same, using webpack instead of Turbopack. |
| `pnpm build` / `pnpm start` | Production build and server (uses Bun). Stop `pnpm dev` before building. |
| `pnpm lint` | ESLint. |
| `pnpm typecheck` | Type-check. |
| `pnpm test` | Unit tests (Vitest), including a check that every English text has a Bangla version, and that the form rules match the API's (`contracts/validation-rules.json`, an identical copy of the backend's). |
| `pnpm test:e2e` | Browser tests (Playwright): the public site on desktop and phone, and the signed-in pages for each role (see below). Every page also gets the axe accessibility check (WCAG 2.1 A and AA). Needs both dev servers running. |

**Signed-in browser tests.** `e2e/signed-in.spec.ts` signs in as each role and opens its pages, and checks that each role is kept out of pages it shouldn't see. It only opens pages; it never books, pays or changes anything. It needs test accounts on your local setup, which you create through the app (sign up, or Admins management for staff). Put them in `.env.e2e` in this folder (git ignores it):

```env
E2E_PATIENT_EMAIL=...
E2E_PATIENT_PASSWORD=...
E2E_DOCTOR_EMAIL=...
E2E_DOCTOR_PASSWORD=...
# also ADMIN, SUPER_ADMIN, RECEPTIONIST, NURSE, LAB_TECHNICIAN, PHARMACIST
```

A role without an account is skipped. Use throwaway local accounts only; five wrong passwords lock an account for 15 minutes.

**CI:** each repo has `.github/workflows/ci.yml`. On every push and pull request it installs, type-checks, lints, runs the unit tests (and, in the backend, the integration tests) and builds. Each repo also has `.github/dependabot.yml`: once pushed, GitHub opens a pull request when a package or GitHub Action needs an update (security fixes right away, other updates grouped weekly). Nothing merges by itself.

**If a page crashes:** the visitor sees a short message with "Try again" and a reference code that matches the server log, never error details. Inside a dashboard the sidebar and navbar keep working, with a link back to that dashboard's home. On public pages the navbar and footer stay. If the whole site layout fails, `src/app/global-error.tsx` shows a plain page in both languages.

**Double clicks:** booking, paying, recording cash, ordering medicine and requesting a health plan send a one-time key (`useSubmissionKey`), so the API does each once even if the button is pressed twice or the request is retried. The buttons are also disabled while a request runs.

A Postman collection for the API is included in the backend folder.

---

## Project structure

### Frontend

```
src/
├── app/                         Routes (Next.js App Router)
│   ├── (commonLayout)/          Public site: home, find a doctor, doctor profile, diagnostics,
│   │                            health plans, medicine, NGOs, and the sign-in pages
│   ├── (dashboardLayout)/
│   │   ├── admin/dashboard/     Admin pages (doctors, patients, appointments, payments, reports, …)
│   │   ├── doctor/dashboard/    Doctor pages (patient queue, schedule, prescriptions, …)
│   │   ├── dashboard/           Patient pages (appointments, health records, orders, …)
│   │   └── (commonProtectedLayout)/  My profile, change password (all roles)
│   ├── queue/[doctorId]/        Public waiting-room screen
│   ├── _actions/                Server actions used by forms
│   └── api/                     Small route handlers that open stored PDFs
├── components/
│   ├── layout/                  Site chrome: BrandLogo, public/ (navbar, footer), dashboard/ (sidebar, navbar)
│   ├── modules/                 Screens and sections, one folder per feature:
│   │   ├── Home/                Homepage sections (hero, departments, specialists, FAQ, …)
│   │   ├── Diagnostics/         Public diagnostics page and test catalog
│   │   ├── Admin/ Doctor/ Patient/   Screens used by only one role
│   │   └── Appointments/ Prescriptions/ Reviews/ Queue/ Medicine/ HealthPlans/
│   │       Consultation/ Availability/ Profile/ Auth/ Dashboard/   Shared feature screens
│   ├── shared/                  Reusable pieces: DataTable, PageHeader, NotificationBell, ThemeToggle, …
│   └── ui/                      shadcn/ui primitives (don't edit by hand)
├── services/                    One file per backend area; functions that call the API
├── lib/
│   ├── auth/                    Session cookies, tokens, JWT check, current user, role routes
│   ├── http/                    Axios client, server-side fetch helpers, error messages
│   └── …                        theme.ts (shared styles), brand.ts, navItems.ts, formatting, clinic time
├── i18n/                        English / Bangla texts (messages/) and the language switch
├── styles/theme.css             Every colour, light and dark (the only place to change colours)
├── validations/                 Zod schemas and limits for forms (checked against contracts/validation-rules.json)
├── hooks/  providers/  types/
└── proxy.ts                     Route protection and role-based redirects
```

### Backend

```
prisma/
├── schema/                      Prisma schema split per model (appointment, doctor, payment, …)
└── migrations/                  SQL migrations (applied with `prisma migrate deploy`)
src/
├── server.ts                    Starts the server and seeds the super admin
├── app.ts                       Express app, CORS, Stripe webhook, cron jobs, routes
└── app/
    ├── modules/                 One folder per feature: route → controller → service (+ validation)
    │   ├── auth, user, admin, doctor, patient, specialty
    │   ├── availability         Office hours, weekly sessions, bookable slots
    │   ├── appointment, queue   Booking, serials, live queue, no-shows
    │   ├── payment              Stripe checkout, webhook, admin payment tools, invoices
    │   ├── diagnostic, healthPlan, medicine   Lab tests and results, checkup plans, pharmacy orders
    │   ├── family, ngo          Family members on one account; NGO partnership requests
    │   ├── prescription, review, stats, report
    │   └── notification, push   In-app notifications, reminders, browser alerts
    ├── integrations/            Email, SMS, web push, PDF generation
    ├── middleware/              Auth checks, validation, rate limits, error handling, upload/
    ├── errors/                  AppError and Prisma/Zod error mapping
    ├── lib/                     Better Auth, Prisma client, super-admin seed
    ├── config/ interfaces/ shared/ routes/
    ├── templates/               EJS email templates
    └── utils/                   QueryBuilder, clinic time, tokens, serial numbers
docs/                            Postman collection and the original task brief
```

---

## Background jobs

The backend runs these automatically while it's up (`src/app/jobs/`):

| Schedule | Job |
| --- | --- |
| Every 25 minutes | Cancel unpaid bookings that ran out of time and free their serials. |
| Every 5 minutes | Send due reminders ("visit today", "your turn is near", doctors' "session starts soon"). With `SMS_PROVIDER` set in the backend, patients also get them by text. |
| Daily at 03:30 | Delete read notifications older than 90 days. |
| Every 15 minutes | Close waitlist entries whose session has started. |
| Daily at 09:00 | Follow-up reminders, two days before the follow-up date. |
| Daily at 03:45 | Delete double-click protection keys older than a day. |

All times are handled in clinic time (Asia/Dhaka).

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Backend exits with `Environment variable X is required` | Add the missing variable to the backend `.env`. All of them are required. |
| Logged in, but every dashboard page sends you back to `/login` | The frontend's `ACCESS_TOKEN_PUBLIC_KEY` isn't the pair of the backend's `ACCESS_TOKEN_PRIVATE_KEY`. Run `pnpm keys:access` in the backend, paste both lines, restart both. |
| Pages show "We couldn't load…" / `ECONNREFUSED` | The backend isn't running or `NEXT_PUBLIC_API_BASE_URL` is wrong (it must end with `/api/v1`). |
| CORS errors in the browser | Set `FRONTEND_URL` in the backend `.env` to the exact frontend URL (`http://localhost:3000`). |
| Prisma errors about missing tables or columns | Run `npx prisma migrate deploy`, then `npx prisma generate`, and restart the backend. |
| No verification or booking emails | Check the SMTP settings; Gmail needs an App Password. Also check the spam folder. |
| Card payment succeeded but stays "Unpaid" | Make sure `stripe listen` is running and `STRIPE_WEBHOOK_SECRET` matches what it printed, or open the payment success page, which also confirms the payment. |
| Uploads or PDFs fail | Check the three Cloudinary variables. |
| "Switched to client rendering" right after editing code | A dev-server hot-reload hiccup. Refresh the page. |
| `pnpm build` fails while the dev server is running | Stop `pnpm dev` first; both use the `.next` folder. |
