# LegacyVault

> **Secure your digital legacy. Protect what matters most.**

LegacyVault is a full-stack **MERN** web app that keeps a person's important documents, emergency information, trusted contacts, reminders and personal instructions in one secure digital vault.

It is **not** a password manager and **not** a legal-will platform. It is a personal document organiser built for **emergency preparedness**: when something unexpected happens, your family can find what they need in one place.

![Dashboard](docs/screenshots/dashboard.jpg)

---

## Table of contents

1. [The problem](#the-problem)
2. [Features](#features)
3. [Tech stack](#tech-stack)
4. [Architecture](#architecture)
5. [API reference](#api-reference)
6. [Setup & installation](#setup--installation)
7. [Running the app](#running-the-app)
8. [Testing](#testing)
9. [Screenshots](#screenshots)
10. [AI development experience (Code0)](#ai-development-experience-code0)
11. [Known limitations](#known-limitations)
12. [Future scope](#future-scope)

---

## The problem

Important information ends up scattered across Google Drive, Gmail, WhatsApp, hard drives and physical files. In an emergency (a hospital visit, an expired passport before travel, a family member needing an insurance policy) that information is hard to find.

LegacyVault gives users **one secure place** to:

- store and organise important documents,
- record who should be contacted in an emergency,
- keep critical medical details on an "emergency card",
- write instructions for their family,
- get reminded about renewals before they lapse,
- and see, through a single **Legacy Readiness Score**, how prepared they are.

**Target users:** working professionals, families, students studying abroad, senior citizens and business owners.

---

## Features

| Module | What it does |
| --- | --- |
| **Authentication** | Register, login, logout, JWT sessions persisted across refreshes, protected routes, **mock** forgot/reset password, change password (invalidates old tokens) |
| **Landing page** | Hero, features, how-it-works, benefits, product preview, testimonials (dummy), pricing (UI only), FAQ, footer |
| **Dashboard** | Time-based greeting, **Legacy Readiness Score** with suggestions, quick upload (drag & drop), stats (documents, contacts, reminders, storage), upcoming expiries, upcoming reminders, recent activity, and 3 charts (categories, monthly uploads, expiring documents) |
| **My Vault** | Upload / edit / replace file / delete documents across 8 categories; search, category filter, expiry filter (expired / expiring in 30 days), sort, pagination; in-app preview of PDFs and images; secure download |
| **Trusted Circle** | Add / edit / delete / search emergency contacts with relationship, phone, email, priority and notes |
| **Medical Profile** | Blood group, allergies, medications, doctors, preferred hospital, emergency notes, plus a live "emergency medical card" |
| **Personal Instructions** | Markdown notes (write / preview) by category, pin to top, search and filter |
| **Reminder Center** | Passport, insurance, licence, property tax, EMI and checkup reminders with due date, priority, category, notes and status (one-click complete) |
| **Activity Timeline** | Every create / update / delete is logged automatically and grouped by day, newest first, with an entity filter and "load more" |
| **Notifications** | In-app bell with unread count, mark as read / mark all / clear; respects the user's notification preference |
| **Global search** | `Ctrl/⌘ + K` command palette that searches documents, contacts, reminders and instructions at once |
| **Profile** | Photo upload, name, email, phone, address, timezone, language |
| **Settings** | Change password, notification preferences, light / dark / system theme (saved to the account), delete account (password-confirmed, removes all data and files) |

### The Legacy Readiness Score

This is LegacyVault's signature feature. The score is a **weighted checklist (100 points)** computed on the server (`backend/src/services/readinessService.js`). Checks give **partial credit**, so 3 of 5 documents earns 60% of that check's weight:

| Check | Weight |
| --- | --- |
| Profile completed (phone and address) | 15 |
| Identity document uploaded | 15 |
| Insurance document uploaded | 10 |
| 5+ documents in the vault | 10 |
| Medical profile completed (blood group, allergies or medications, doctor or hospital) | 15 |
| 2+ trusted contacts | 15 |
| At least one reminder | 10 |
| At least one personal instruction | 10 |

The API returns the score, each check's status, and **suggestions** ordered by how many points they would add (e.g. *"Add one more trusted contact to your Trusted Circle"*).

---

## Tech stack

**Frontend:** React 19 (Vite), React Router, Tailwind CSS v4, TanStack React Query, Axios, React Hook Form, Framer Motion, Recharts, lucide-react icons, react-hot-toast, react-markdown

**Backend:** Node.js, Express 5, MongoDB with Mongoose, JWT (`jsonwebtoken`), bcrypt (`bcryptjs`), Multer (uploads), express-validator

**Security:** Helmet (secure headers), CORS, express-rate-limit (general and stricter auth limiter), custom MongoDB operator sanitisation, input validation and whitelisting, per-user data isolation

**Testing:** Vitest, Supertest, mongodb-memory-server

---

## Architecture

```mermaid
flowchart LR
  subgraph Client [React SPA - Vite]
    P[Pages] --> H[Hooks - React Query]
    H --> S[services/ API layer]
    S --> AX[Axios instance<br/>JWT + error normalisation]
  end
  AX -- REST /api --> R
  subgraph Server [Express API]
    R[routes/] --> MW[middlewares/<br/>auth, validate, upload,<br/>sanitize, rate-limit]
    MW --> C[controllers/]
    C --> SV[services/<br/>business logic]
    SV --> RP[repositories/<br/>data access]
    RP --> M[models/ Mongoose]
  end
  M --> DB[(MongoDB)]
  SV --> FS[[uploads/ on disk]]
```

### Backend: layered ("clean") architecture

Each request flows **route → middlewares → controller → service → repository → model**:

- **routes/** wire URLs to validators and controllers (one file per module).
- **middlewares/** handle JWT auth (`protect`), validation result handling, Multer uploads with MIME and extension checks, Mongo sanitisation, rate limiting and the **centralised error handler**.
- **controllers/** are thin: they read the request, call a service and send the standard response.
- **services/** hold the business rules: readiness scoring, quotas, activity logging, ownership checks.
- **repositories/** wrap Mongoose queries (`BaseRepository` plus a `DocumentRepository` with aggregations).
- **validators/** hold express-validator rule sets, shared between create (required) and update (partial).

Duplication is avoided with two factories: `createResourceService` and `createResourceController` give contacts, reminders and instructions the same owner-scoped CRUD, search, sort, pagination and activity logging in a few lines each.

**Consistent JSON responses**

```jsonc
// success
{ "success": true, "message": "Contact created", "data": { ... }, "pagination": { "page": 1, "limit": 10, "total": 3, "totalPages": 1 } }
// error (from the central error handler)
{ "success": false, "message": "Document not found" }
// validation error
{ "success": false, "message": "Enter a valid email address", "errors": [{ "field": "email", "message": "Enter a valid email address" }] }
```

```
backend/
├── src/
│   ├── app.js              # Express app (no listen, so it can be tested)
│   ├── server.js           # DB connect + listen + graceful shutdown
│   ├── config/             # env, db connection, domain constants
│   ├── controllers/
│   ├── middlewares/
│   ├── models/             # User, Document, Contact, MedicalProfile, Instruction, Reminder, ActivityLog, Notification
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── utils/              # ApiError, response helper, logger, tokens, query helpers, files
│   └── validators/
├── scripts/                # seed.js (demo data), dev-memory.js (in-memory MongoDB)
├── tests/                  # Vitest + Supertest API tests
├── uploads/                # documents/ and avatars/ (git-ignored)
└── logs/                   # app.log (git-ignored)

frontend/src/
├── api/          # Axios instance (auth header, 401 handling, error normalisation)
├── services/     # One function per endpoint: the only place that knows URLs
├── hooks/        # useAuth, useResourceList / useResourceMutations, useDebounce...
├── context/      # AuthContext (session), ThemeContext (light/dark/system)
├── routes/       # Route table (lazy-loaded pages) + Protected/Guest guards
├── layouts/      # AppLayout (sidebar, navbar, search), AuthLayout
├── pages/        # One file per screen
├── components/   # ui/ (Button, Modal, Input...), layout/, dashboard/, vault/...
├── constants/    # Categories, priorities, limits (mirror backend enums)
├── theme/        # Chart colours, motion presets
└── utils/        # Formatting, form helpers
```

### Security notes

- Passwords are hashed with **bcrypt (12 rounds)** and never returned (`select: false` plus a `toJSON` transform).
- JWTs are checked on every protected request; **changing or resetting the password invalidates older tokens immediately**. Each token carries the user's `tokenVersion`, which is incremented on every password change.
- Every query is scoped by `user`, so accessing another user's record returns **404** (no information leak).
- Only validated fields reach the database (`matchedData`), which blocks mass-assignment such as setting `user` in the body.
- Vault files are **never served statically**. They are streamed through `GET /api/documents/:id/file` after an ownership check, and stored under random UUID names.
- Uploads are restricted by MIME type **and** extension (PDF, JPG, PNG, WebP, TXT, DOC, DOCX), 10 MB per file, with a per-user storage quota. Files from failed requests are deleted automatically.
- Search terms are regex-escaped (no ReDoS / regex injection). Keys starting with `$` or containing `.` are stripped from input. `express-mongo-sanitize` doesn't work with Express 5, so the project has its own middleware.
- Forgot-password responses are the same whether or not the email exists. Reset tokens are stored **hashed** and expire after 15 minutes.
- Login, register and password-reset endpoints have a stricter rate limit (20 requests / 15 min).

---

## API reference

Base URL: `/api`. All routes except auth and health require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/register` · `/auth/login` | Create account / log in → `{ token, user }` |
| POST | `/auth/forgot-password` · `/auth/reset-password` | Mock reset flow (token returned outside production) |
| GET · POST · PATCH | `/auth/me` · `/auth/logout` · `/auth/change-password` | Session helpers |
| GET · POST | `/documents` | List (`q, category, expiry, sort, page, limit`) / upload (multipart: `file`, `title`, `category`, `description`, `tags`, `expiryDate`) |
| GET · PATCH · DELETE | `/documents/:id` | Get / update (optionally replace the file) / delete |
| GET | `/documents/:id/file` | Stream the file (`?download=1` to force download) |
| GET · POST · GET · PATCH · DELETE | `/contacts`, `/contacts/:id` | Trusted Circle CRUD (`q, priority, sort`) |
| GET · PUT · DELETE | `/medical` | Get / upsert / clear the medical profile |
| CRUD | `/instructions`, `/instructions/:id` | Personal instructions (`q, category`) |
| CRUD | `/reminders`, `/reminders/:id` | Reminders (`q, status, priority, category`) |
| GET | `/activity` | Activity timeline (`entityType, page`) |
| GET · PATCH · DELETE | `/notifications`, `/notifications/read-all`, `/notifications/:id/read` | In-app notifications |
| GET | `/dashboard` · `/dashboard/readiness` | Dashboard summary / readiness score |
| GET | `/search?q=` | Global search |
| GET · PATCH · DELETE | `/profile` | Get / update profile / delete account (`{ password }`) |
| PUT · DELETE | `/profile/avatar` | Upload / remove profile photo |
| PATCH | `/profile/preferences` | Theme and notification preferences |

---

## Setup & installation

**Prerequisites:** Node.js 20+ (built with Node 24), npm, and *either* a MongoDB connection string (local MongoDB or a free MongoDB Atlas cluster) *or* nothing, if you use the in-memory option below.

```bash
git clone <your-repo-url> legacyvault
cd legacyvault
npm run install:all          # installs backend/ and frontend/ dependencies
```

Create `backend/.env` from the example:

```bash
cp backend/.env.example backend/.env
```

| Variable | Description | Default |
| --- | --- | --- |
| `MONGO_URI` | MongoDB connection string | *(required unless using in-memory mode)* |
| `JWT_SECRET` | Secret used to sign JWTs (**required in production**) | dev-only fallback |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |
| `PORT` | API port | `5000` |
| `CLIENT_URL` | Allowed CORS origin | `http://localhost:5173` |
| `MAX_DOCUMENT_SIZE_MB` | Max upload size | `10` |
| `STORAGE_QUOTA_MB` | Per-user storage quota | `1024` |

> 🔐 **Keeping the database password out of the project folder:** any variable can be set in the operating system's environment instead of `backend/.env`, and real environment variables take priority over `.env`. On Windows, for example:
> `[Environment]::SetEnvironmentVariable('MONGO_URI', '<your connection string>', 'User')`, then restart the terminal or VS Code.

---

## Running the app

Open **two terminals** from the project root.

**Option A: with your own MongoDB (local or Atlas)**

```bash
npm run seed        # optional: creates the demo account with sample data
npm run dev:api     # API on http://localhost:5000 (nodemon)
npm run dev:web     # React app on http://localhost:5173
```

**Option B: zero setup (in-memory MongoDB, demo data pre-loaded)**

```bash
npm run dev:api:memory   # first run downloads a MongoDB binary (one time)
npm run dev:web
```

Open **http://localhost:5173** and log in with the demo account:

```
Email:    demo@legacyvault.app
Password: Demo@1234
```

(The login page also has a *"Fill demo account"* button in development.) The demo profile is intentionally incomplete, so the Readiness Score shows suggestions.

**Production build:** `npm run build` writes the static frontend to `frontend/dist/`. Serve it from any static host and point `/api` at the Express server (or set `VITE_API_URL`).

---

## Testing

```bash
npm test      # runs the backend API test suite (Vitest + Supertest + in-memory MongoDB)
```

**36 automated tests** cover the main workflows end to end through the HTTP API:

- **Auth:** registration, password hashing, duplicate email (409), validation errors, login success/failure, NoSQL-injection attempt, protected routes, invalid tokens, forgot/reset flow (single-use token), old tokens rejected after a password change.
- **Documents:** upload with metadata, file stored on disk, disallowed file types, missing file, orphaned file cleaned up after a validation failure, search, filter, sort, pagination, empty filter params, invalid ObjectId (400), cross-user access (404), authenticated file streaming, file replacement (old file deleted), delete (file removed).
- **Contacts, reminders, instructions, medical:** full CRUD, partial updates, validation, mass-assignment protection, reminder completion (`completedAt` and activity), medical upsert.
- **Dashboard and readiness:** score from 0 → partial → 100, charts, expiry buckets, storage usage.
- **Search, activity, notifications:** cross-module search scoped to the user, regex-safe search, newest-first activity, notifications and the in-app preference.
- **Profile:** update, email conflict, avatar upload/serve, account deletion removes all data.
- **Errors:** consistent JSON for unknown routes and malformed JSON.

**Manual testing:** every page was exercised in the browser (desktop, 1024 px and 375 px mobile, light and dark mode): login/logout, session expiry redirect, document upload with client and server validation, PDF preview, global search navigation, reminder completion, medical profile save (score updated live), mobile navigation drawer.

**Bugs found and fixed during testing**

| Bug | Fix |
| --- | --- |
| Vault page showed *"Invalid category"*: the UI sent `?category=` (empty) and the validator rejected it | Server treats empty filter values as "not set" (`optional({ values: 'falsy' })`); client also strips empty params. A regression test was added |
| Theme picked in the navbar reverted to light after a reload | Navbar toggle now saves the theme to the account, like the Settings page |
| Upload form showed the "missing file" error only after other fields were valid | The invalid-submit handler also flags the missing file, so all errors show at once |
| Dashboard cards cramped and the chart legend hidden at ~1024 px | Three-column rows now become two columns below `xl`; the donut legend stacks under the chart |
| Old login tokens sometimes still worked right after a password change: the check compared timestamps rounded to whole seconds (an intermittently failing test caught this) | Replaced the timestamp comparison with a `tokenVersion` counter stored on the user and embedded in each JWT. Deterministic, no timing window |
| In-memory dev server re-downloaded MongoDB when started from the repo root | Binary cache directory pinned to `backend/node_modules/.cache` |

---

## Screenshots

| | |
| --- | --- |
| ![Landing page](docs/screenshots/landing.jpg) | ![Dashboard](docs/screenshots/dashboard.jpg) |
| **Landing page** | **Dashboard with Legacy Readiness Score** |
| ![My Vault](docs/screenshots/vault.jpg) | ![Medical profile](docs/screenshots/medical.jpg) |
| **My Vault** | **Medical profile and emergency card** |
| ![Document preview](docs/screenshots/document-preview.jpg) | ![Global search](docs/screenshots/global-search.jpg) |
| **Secure in-app PDF preview** | **Global search (Ctrl + K)** |

> 🎥 **Demo video:** _add a link to a short screen recording (Loom / YouTube unlisted) here._

---

## AI development experience (Code0)

> ✍️ **TODO (author):** This section must describe **your own real use** of the
> [Code0 VS Code extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0).
> Replace every placeholder below with what actually happened. Don't describe anything you didn't do.

**How I used Code0 overall:** _1–3 sentences: how you used it (explaining code, generating components, writing tests, debugging) and what you checked yourself._

### Development activities with Code0

Suggested areas where Code0 fits this codebase. Pick the 3–5 you actually did:

| # | Activity | Prompt / what I asked Code0 | How it helped | What I verified independently | Outcome |
| --- | --- | --- | --- | --- | --- |
| 1 | _e.g. Understanding the layered architecture (`routes → controllers → services → repositories`)_ | _…_ | _…_ | _…_ | _…_ |
| 2 | _e.g. Building a component or API endpoint_ | _…_ | _…_ | _…_ | _…_ |
| 3 | _e.g. Debugging the empty `category=` validation bug_ | _…_ | _…_ | _…_ | _…_ |
| 4 | _e.g. Writing additional Vitest/Supertest cases_ | _…_ | _…_ | _…_ | _…_ |
| 5 | _e.g. Refactoring for reuse (e.g. `createResourceService`)_ | _…_ | _…_ | _…_ | _…_ |

**What I learned / where the AI was wrong:** _Note at least one suggestion you rejected or corrected, and why._

---

## Known limitations

- **Forgot password is mocked.** No email is sent. Outside production the API returns the reset token and the UI shows the link the email would contain.
- **Files are stored on the server's local disk** (`backend/uploads/`). This doesn't suit multi-instance or serverless deployments; cloud storage (S3/Cloudinary) is future scope.
- **Files are not encrypted at rest.** Access control is enforced by the API, but the files on disk are plain.
- **Profile photos are public by URL.** They use unguessable random names but are served statically (vault documents are not).
- **JWT is stored in `localStorage`.** That's simple and survives refreshes, but an httpOnly cookie with refresh tokens would be safer against XSS.
- **Logout is client-side.** Tokens are stateless and stay valid until expiry, unless the password changes.
- **The "Reminder alerts" and "Weekly summary" preferences are saved but don't trigger anything yet.** Email and push delivery is future scope. Reminders appear in-app only.
- **Pricing is UI-only.** No billing.
- **Language preference is stored, but the UI is English only** (no i18n yet).
- Instructions sort pinned notes to the top **within the current page**.
- Automated tests cover the backend API. The frontend was tested manually; component and E2E tests (React Testing Library / Playwright) would be the next step.

---

## Future scope

Two-factor authentication · AI document categorisation · OCR search · cloud storage (S3 / Cloudinary) · email and push reminders · emergency access workflow for the Trusted Circle · mobile app · multi-user family vaults · subscription billing.

---

## License

MIT
