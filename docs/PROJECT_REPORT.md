# PROJECT REPORT

## Unified Mentor — Portfolio Review & Creative Mentorship Platform

**Internship Project · Full-Stack Web Application**

| Field | Details |
| --- | --- |
| Project title | Unified Mentor — Portfolio Review & Creative Mentorship Platform |
| Project category | Industry internship project (web application) |
| Domain | EdTech · Creative careers · Mentorship |
| Designed & built by | **Suzal Grover** (concept, interface design & full-stack build) |
| Submitted by | Suzal Grover (Intern) |
| Submitted to | Unified Mentor |
| Technology stack | React 18, Vite, React Router, custom CSS · Node.js 22+, Express, `node:sqlite`, Zod, JWT, bcrypt, Multer |
| Application version | 1.0.0 |
| Report version | 1.1 |
| Date of report | 22 December 2026 |
| Current status | Feature-complete MVP — 10/10 automated API test groups passing, production build verified, live on Vercel at https://unified-mentor-portfolio-review.vercel.app |

---

## Document control

| Version | Date | Change |
| --- | --- | --- |
| 1.0 | 21 December 2026 | First complete project report: requirements, design, implementation, testing results, screenshots, deployment notes |
| 1.1 | 22 December 2026 | Access-control update: no demo accounts on login, student-only registration, admin role directory with promotion/demotion, student alerts inbox, admin review rights, expanded security tests |

**Related documents**

| Document | Location | Purpose |
| --- | --- | --- |
| Product Requirements Document | `docs/PRD.md` | Product goals, personas, detailed page requirements |
| Developer README | `README.md` | Setup, API overview, security, testing, deployment |
| Automated test suite | `server/tests/api.test.js` | End-to-end API verification (10 test groups) |
| Screenshot pack | `docs/screenshots/` | 14 browser captures of the running production build |

---

## Table of contents

1. [Abstract](#1-abstract)
2. [Introduction](#2-introduction)
3. [Existing system and proposed system](#3-existing-system-and-proposed-system)
4. [Requirements analysis](#4-requirements-analysis)
5. [System design](#5-system-design)
6. [Implementation details](#6-implementation-details)
7. [Testing and quality assurance](#7-testing-and-quality-assurance)
8. [Results and screenshots](#8-results-and-screenshots)
9. [Deployment](#9-deployment)
10. [Performance and measured metrics](#10-performance-and-measured-metrics)
11. [Limitations and future scope](#11-limitations-and-future-scope)
12. [Conclusion](#12-conclusion)
13. [References](#13-references)
14. [Appendices](#appendix-a--demo-accounts)

---

## 1. Abstract

Portfolios are the primary hiring signal for design students and early-career creatives, yet the feedback available to them is usually scattered across chat groups, social-media comments or expensive one-off calls. It is rarely structured, rarely specific and almost never tracked. **Unified Mentor — Portfolio Review & Creative Mentorship Platform** solves this by putting the entire feedback loop in one place: designers publish a case-study portfolio, find a mentor by expertise, send a focused review request with attached projects, receive structured multi-part feedback with an overall score, rate the quality of that feedback and send a follow-up after revising their work. Mentors get a simple review desk; administrators get KPIs and moderation tools.

The application was designed and built as a complete, production-style project. It uses a **React 18 + Vite** single-page frontend and a **Node.js + Express** REST API backed by SQLite through Node's built-in `node:sqlite` module (no native compilation and no external database service). Security is built in from the start: bcrypt password hashing, JWT sessions in an httpOnly cookie, role-based authorisation with ownership checks on every resource, Zod validation on every input, Helmet with a strict Content Security Policy, rate limiting and magic-byte verification of uploaded cover images.

The delivered system implements **15 API route groups, 10 user-facing screens/modules, 6 relational tables and 8 generated case studies** with realistic seed data. All **10 automated API test groups pass**, the production bundle builds without errors (~327 kB JavaScript / ~142 kB CSS before gzip), and every screen was exercised in a browser against the running production build. The project is publicly deployed on Vercel at **https://unified-mentor-portfolio-review.vercel.app**, with source on GitHub at **https://github.com/suzaldigital-dev/unified-mentor-portfolio-review**; the live URL was verified end-to-end (health, seeded discovery, auth, role dashboards and uploads).

---

## 2. Introduction

### 2.1 Background

Unified Mentor is an internship project brief to design and build a platform where emerging designers can connect with experienced mentors for portfolio reviews. The brief expects 6–8 interconnected pages, a working portfolio upload and review workflow, realistic content (no placeholder text), secure authentication, proper validation, a responsive interface and evidence of testing.

Most student designers applying for internships have two to four real projects but struggle to answer questions such as: *Is my case study readable in 30 seconds? Does my research section earn its place? Which screens should lead?* Experienced practitioners can answer these questions quickly — if the request reaches them with the right context and if their advice is captured somewhere the designer can act on it.

### 2.2 Problem statement

1. **Access gap:** Students and early-career designers lack affordable access to senior practitioners who can review their portfolios with discipline-specific understanding.
2. **Unstructured advice:** Feedback shared on chat apps or social media is vague, out of context and lost over time.
3. **No accountability or tracking:** There is no record of what was requested, what was suggested, whether it was acted upon, or how useful the advice was.
4. **Mentor friction:** Mentors who are happy to help lack a lightweight workflow for receiving prepared requests and writing complete, comparable reviews.
5. **Quality and safety risks:** Open platforms attract spam, inappropriate uploads and low-effort feedback unless moderation tools exist.

### 2.3 Motivation and opportunity

A portfolio review is a **closed-loop process**: publish → ask → review → revise → follow up. The platform is designed around that loop rather than around a single feature. Each step produces data that improves the next: mentors' completed reviews and designer quality ratings help designers choose the right mentor, and aggregated stats give administrators an objective view of platform health.

### 2.4 Project objectives

| ID | Objective | How it is achieved |
| --- | --- | --- |
| O1 | Let designers present real projects in a shareable portfolio | Portfolio manager with cover upload, privacy toggle and a public case-study page at `/portfolio/u/:userId` |
| O2 | Help designers find the right mentor quickly | Directory with full-text search, expertise and availability filters, four sort orders and detailed profiles |
| O3 | Standardise the review request and response workflow | Request wizard with focus areas and attached projects; mentor accept/decline; tracked status lifecycle |
| O4 | Make feedback structured and actionable | Four required sections (strengths, critique, next steps, resources) plus a 1–5 overall score |
| O5 | Measure feedback usefulness | Designer quality rating (1–5 stars + optional note) shown on feedback, mentor profiles and admin KPIs |
| O6 | Keep the platform safe and trustworthy | Admin verification, account suspension, project flagging/hiding/deletion and feedback hiding/restoring |
| O7 | Meet professional engineering standards | Secure auth, strict validation, responsive accessible UI, automated tests, documentation and deployment configs |

### 2.5 Scope

**In scope (delivered):** public landing page with live statistics; student-only self-registration (no role selector, no demo credentials on the login page); sign-in for students, mentors and admins; role-specific dashboards with an alerts inbox for students; portfolio management with cover uploads; public portfolio sharing; mentor directory; review request workflow with follow-ups; structured feedback from mentors and admins with quality ratings; mentor/admin alerts to students ("project selected", "needs enhancement", "general update"); and a four-tab admin panel with a searchable people directory showing admins, mentors and students where only the admin can promote or demote roles. It also includes seeded evaluation data and local SVG artwork, automated API tests and deployment configuration.

**Out of scope (deliberate, documented as future work):** real-time chat, video calls, payments/subscriptions, email or push notifications, native mobile apps, organisation accounts, automated image annotation and a multi-region PostgreSQL deployment.

---

## 3. Existing system and proposed system

### 3.1 Existing alternatives

| Channel | How it works | Key limitations |
| --- | --- | --- |
| Messaging groups (WhatsApp, Discord, Slack) | Designers post a link and wait for replies | Unstructured, disappears in chat history, no status tracking, feedback often one line |
| Social media threads | Public comments on a portfolio post | Generic praise/criticism, no privacy, no discipline filters |
| Paid 1:1 calls | Book a senior designer by the hour | Expensive for students, scheduling friction, no written record unless recorded |
| Portfolio builders (Behance, Dribbble, Notion) | Host projects and visual work | Strong at showcasing, not at requesting or managing structured reviews |
| Design school critique | Classroom feedback from faculty and peers | Limited industry perspective, infrequent, not on demand |

### 3.2 Proposed system

| Aspect | Existing channels | Unified Mentor platform |
| --- | --- | --- |
| Review request | Informal message, no context | Guided request with title, brief, focus areas and 1–6 attached projects |
| Mentor discovery | Word of mouth | Searchable directory with verified badges, expertise, availability and sort orders |
| Feedback format | Free-form, variable | Required four-part structure + overall score + optional resources |
| Tracking | None | Status lifecycle (pending, accepted, completed, declined, cancelled) with timeline, notes and follow-ups |
| Quality signal | None | Designer rates feedback 1–5; shown on profiles and admin dashboard |
| Safety | None | Role-based access, content moderation, account suspension, verified mentors |
| Record | Ephemeral | Persistent dashboards and feedback history for both sides |

---

## 4. Requirements analysis

### 4.1 Stakeholders and roles

| Role | Description | Primary goals |
| --- | --- | --- |
| **Designer** (registered user) | Student or early-career creative applying for roles | Publish portfolio, request reviews, read and rate feedback, follow up |
| **Mentor** (registered user) | Verified industry professional | Receive focused requests, accept or politely decline, write structured feedback, track quality ratings |
| **Admin** (platform operator) | Unified Mentor team member | Monitor KPIs, verify/suspend users, moderate portfolio content and feedback |
| **Visitor** (unauthenticated) | Recruiter, peer or curious designer | Browse landing page, mentor directory and public portfolios; sign up to act |

### 4.2 Functional requirements

Priorities use MoSCoW: **M** = Must have, **S** = Should have.

| ID | Requirement | Role | Priority | Status |
| --- | --- | --- | --- | --- |
| FR-01 | Visitors can view landing page with live platform stats, featured mentors and real portfolios | Visitor | M | Done |
| FR-02 | Visitors can register as a student only (no role selector); injected roles/mentor fields are ignored | Visitor | M | Done |
| FR-03 | Users can sign in and sign out; session persists across reloads for 7 days; no demo accounts or bypass on login | All | M | Done |
| FR-04 | Users can update their own profile fields; nobody can change their own role, and email stays fixed | All | M | Done |
| FR-05 | Designer can add, edit and delete portfolio projects with optional cover image | Designer | M | Done |
| FR-06 | Designer can toggle each project public/private and copy a shareable portfolio link | Designer | M | Done |
| FR-07 | Anyone can view a designer's public portfolio containing only public, non-flagged projects | Visitor | M | Done |
| FR-08 | Anyone can search, filter by expertise/availability and sort mentor listings | Visitor | M | Done |
| FR-09 | Anyone can view a mentor's detailed profile and review history | Visitor | M | Done |
| FR-10 | Designer can send a review request to an active, non-closed mentor with 1–6 owned projects | Designer | M | Done |
| FR-11 | Mentor can accept or decline a pending request; decline can include a note | Mentor | M | Done |
| FR-12 | Designer can cancel a pending or accepted request; declined/cancelled/completed are final | Designer | M | Done |
| FR-13 | Mentor can submit one structured feedback per accepted request; submission completes the request | Mentor | M | Done |
| FR-14 | Designer can read feedback and rate its quality (1–5 + note), editable later | Designer | S | Done |
| FR-15 | Designer can follow up on a completed review; follow-up always goes to the same mentor | Designer | S | Done |
| FR-16 | Student dashboard aggregates own projects, active reviews, feedback, alerts and recommended mentors | Student | S | Done |
| FR-17 | Mentor dashboard shows pending queue, ready-to-review items, completions and quality rating | Mentor | S | Done |
| FR-18 | Admin sees platform KPIs, request/portfolio breakdowns, top mentors and recent activity | Admin | M | Done |
| FR-19 | Admin can search all students/mentors/admins, promote or demote any other account between student, mentor and admin (self-change and last-admin blocked), verify/unverify mentors and suspend/reactivate accounts | Admin | M | Done |
| FR-20 | Admin can flag/unflag projects with reason, hide/republish and delete projects | Admin | M | Done |
| FR-21 | Admin can inspect feedback and hide/restore it; hidden feedback is invisible to regular users | Admin | S | Done |
| FR-22 | Validation errors are shown inline per field; destructive actions require confirmation | All | M | Done |
| FR-23 | Only mentors (assigned requests) and admins can accept/decline requests and submit feedback; students can never review projects | Mentor, Admin | M | Done |
| FR-24 | Only mentors and admins can send students alerts (project selected / needs enhancement / general update); each student sees and marks read only their own alerts | Mentor, Admin | M | Done |
| FR-25 | Students can only see their own requests, feedback, portfolio and alerts | Student | M | Done |

### 4.3 Non-functional requirements

| Category | Requirement | Verification |
| --- | --- | --- |
| Security | Hashed passwords, httpOnly cookie JWT, RBAC + ownership checks, CSP, rate limiting, safe uploads | Code review, API tests, response header inspection |
| Data integrity | Foreign keys enforced, transactions for multi-step writes, unique constraints | SQLite schema + API tests |
| Validation | Server-side schema validation for every endpoint; no trusting client checks | 422 responses asserted in tests |
| Usability | Clear empty/loading/error states, confirmations, toasts, focus-managed modals | Browser walkthrough |
| Accessibility | Semantic landmarks, labels, keyboard-operable modals, ARIA roles on tabs/dialogs/stars, visible focus rings, reduced-motion support | Code review + keyboard checks |
| Responsiveness | Usable from 360 px phones to wide desktops | Breakpoints at 1080/960/760/600 px; layout fixes from review |
| Performance | Fast first load on local server; immutable caching for hashed assets; compression | Build size measured; asset headers inspected |
| Maintainability | Modular route files, shared helpers, shared UI primitives, single design system, documented env vars | Repository structure |
| Portability | Runs on any OS with Node 22.5+, no native build tools needed | Built-in `node:sqlite` |

### 4.4 Hardware and software environment

| Item | Requirement / used version |
| --- | --- |
| Operating system | Windows 10/11, macOS or Linux |
| Node.js | ≥ 22.5 (built-in `node:sqlite`); verified on Node 24.16.0 locally, production pinned to Node 22 in Docker/Render |
| npm | 10+ (commands run via `npm.cmd` on Windows PowerShell) |
| Database | SQLite file at `server/data/app.db` (WAL mode); no server process required |
| Browser | Modern evergreen browser (tested in the in-app Chromium browser during verification) |
| RAM / disk | Under 512 MB RAM for local use; uploads capped at 5 MB per cover |
| Container (optional) | Docker with a `/data` volume for database and uploads |

---

## 5. System design

### 5.1 High-level architecture

The application is deployed as a **single Node service**. Express serves the JSON API under `/api`, static cover images under `/uploads` and the built React SPA from `client/dist` for every other route. In development, Vite runs on port 5173 and proxies `/api` and `/uploads` to Express on port 5000.

```text
                            ┌──────────────────────────────────────┐
                            │            User's Browser            │
                            │   React 18 SPA (Vite production)     │
                            │  React Router · Auth context · UI    │
                            └───────────────┬──────────────────────┘
                                            │ HTTPS (dev: HTTP localhost)
                                            │ JSON / multipart · cookie um_session
                            ┌───────────────▼──────────────────────┐
                            │        Express 4 application         │
                            │  Helmet CSP · compression · cookies  │
                            │  rate limiting · JSON 100 kB limit   │
                            ├──────────────────────────────────────┤
                            │ /api/auth      /api/mentors          │
                            │ /api/public    /api/portfolio        │
                            │ /api/requests  /api/feedback         │
                            │ /api/admin                           │
                            ├───────────────┬──────────┬───────────┤
                            │  Zod schemas  │ upload   │ SPA       │
                            │  + middleware │ pipeline │ fallback  │
                            └───────┬───────┴────┬─────┴─────┬─────┘
                                    │            │           │
                     ┌──────────────▼──┐  ┌──────▼──────┐  ┌─▼──────────────┐
                     │ node:sqlite     │  │ /uploads    │  │ client/dist    │
                     │ data/app.db     │  │ covers      │  │ index.html +   │
                     │ 5 tables + idx  │  │ (5 MB max)  │  │ hashed assets  │
                     └─────────────────┘  └─────────────┘  └────────────────┘
```

### 5.2 Technology stack and rationale

| Layer | Technology | Version | Why this choice |
| --- | --- | --- | --- |
| UI library | React | 18 | Component model and hooks fit the dashboard/modal heavy UI |
| Build tool | Vite | 6 | Instant dev server, small production bundles, simple proxy config |
| Routing | React Router | 6 | Client-side routes with deep links and protected-route wrapper |
| Styling | Custom CSS design system | — | Full control of editorial look, zero framework weight; 2,171 lines with tokens and breakpoints |
| Icons/visuals | Inline SVG icon set + generated SVG cover art | — | No external image requests, crisp at any size, CSP-friendly |
| Web framework | Express | 4.21 | Minimal, well-understood routing and middleware ecosystem |
| Database | `node:sqlite` (`DatabaseSync`) | Node 22.5+ | Zero native compilation, file-based persistence, real SQL and foreign keys |
| Validation | Zod | 3.24 | Declarative schemas with field-level messages shared for create/update flows |
| Auth | jsonwebtoken + bcryptjs | 9 / 2.4 | Signed 7-day JWT in an httpOnly cookie; adaptive-cost bcrypt hashing |
| Uploads | Multer | 2.0 | Multipart parsing with size limit and MIME filter, followed by custom magic-byte check |
| Security | Helmet, express-rate-limit, cookie-parser, compression | latest | CSP and headers, brute-force protection, cookie parsing, response compression |
| Testing | `node:test` + supertest | built-in / 7 | No test framework install; tests real HTTP behaviour against an isolated temp DB |

### 5.3 Frontend architecture

- **Entry and routing (`client/src/App.jsx`):** `BrowserRouter` with public routes (`/`, `/login`, `/mentors`, `/portfolio/u/:userId`) and guarded routes (`/dashboard`, `/portfolio`, `/requests`, `/feedback`, `/admin`). `Protected` redirects unauthenticated users to `/login?next=…` and unauthorised roles to their own home. Unknown routes show a friendly not-found page.
- **Authentication context (`auth.jsx`):** On load it calls `GET /api/auth/me`; exposes `user`, `loading`, `login`, `register`, `logout`, `refresh`, `updateUser`. The app shows a page loader while the session is resolved so guarded pages never flash.
- **API wrapper (`api.js`):** Thin `fetch` wrapper with `credentials: 'include'`, JSON encoding, `FormData` support and an `ApiError` carrying `status` and `fields` so forms can map server errors to inputs.
- **Shared UI library (`ui.jsx`):** `Icon` (inline SVG set), `Avatar`, `Cover`, `Stars`, `Score`, `Badge`, `StatusBadge`, `ToastProvider`/`useToast`, `Modal` (Escape to close, scroll lock, focus handling, bottom-sheet on mobile), `Field`, `ErrorNote`, `Spinner`, `PageLoader`, `EmptyState`, `SectionHeading` and date helpers.
- **Pages:** ten page components under `client/src/pages/` — Landing, Login, Dashboard, Portfolio, PublicPortfolio, Mentors, Requests, Feedback and Admin. Each page fetches only its own data and handles loading, empty and error states.
- **Constants (`constants.js`):** single source for discipline lists, focus areas, availability/status metadata and shared display helpers.
- **Styling (`styles.css`):** CSS custom properties for palette, radii, shadows and typography; responsive breakpoints; reduced-motion support.

### 5.4 Backend architecture

| Layer | Files | Responsibility |
| --- | --- | --- |
| Bootstrap | `index.js`, `config.js`, `app.js` | Load env, seed on first boot if empty, build Express app with security and static serving, listen on port 5000 |
| Data | `db.js`, `helpers.js` | Schema creation, connection pragmas, row serialisers, mentor stats, list join/split helpers |
| Middleware | `middleware/auth.js`, `errors.js`, `upload.js` | JWT verification and role guards, Zod validation + async error wrapper + central error handler, Multer upload + magic-byte verification + cleanup |
| Routes | `routes/auth.js`, `mentors.js`, `public.js`, `portfolio.js`, `requests.js`, `feedback.js`, `admin.js` | REST endpoints grouped by resource |
| Services | `services/directory.js` | Mentor listing query logic: search, filters, sorting, stats attachment |
| Seed | `seed.js`, `covers.js` | Demo users, projects, requests, feedback and locally generated SVG cover artwork |

Route modules are thin: middleware validates and authorises, route handlers run parameterised SQL, helpers convert database rows into consistent camelCase API objects. Errors are either `HttpError` instances or Zod validation failures handled centrally.

### 5.5 Review request lifecycle

```text
                 designer sends request
                           │
                           ▼
                     ┌───────────┐   designer cancels   ┌────────────┐
                     │  pending  │─────────────────────▶│ cancelled  │
                     └─────┬─────┘                      └────────────┘
             mentor accepts│        mentor declines
                 ┌─────────┴──────────┐
                 ▼                    ▼
           ┌───────────┐        ┌───────────┐
           │ accepted  │        │ declined  │   (final; optional mentor note)
           └─────┬─────┘        └───────────┘
   designer      │  mentor submits structured feedback
   cancels       │  (transaction: insert feedback + mark completed)
        ┌────────┴─────────┐
        ▼                  ▼
  ┌────────────┐     ┌────────────┐   designer rates feedback quality (1–5 + note)
  │ cancelled  │     │ completed  │──────────────────────────────────────────────┐
  └────────────┘     └─────┬──────┘                                              │
                           │ designer may send follow-up                          ▼
                           ▼                                            feedback.quality_rating
                     new request (pending) ──▶ same mentor, follow_up_of = original id
```

**Transition rules enforced on the server**

| Action | Who is allowed | Allowed when | Result |
| --- | --- | --- | --- |
| Create request | Designer (`role === 'designer'`) | Mentor is active and not `closed`; 1–6 owned, non-flagged projects | New request with status `pending` |
| Create follow-up | Designer who owns the original | Original request is `completed`; sent to the same mentor | New `pending` request linked by `follow_up_of` |
| Accept / decline | Assigned mentor or an admin | Request is `pending` | `accepted` or `declined` (+ optional note on decline) |
| Cancel | Owner student only | Request is `pending` or `accepted` | `cancelled` |
| Submit feedback | Assigned mentor or an admin | Request is `accepted`; one feedback per request | Feedback created; request becomes `completed` |
| Send alert | Mentor (linked student/request) or admin | Target is an active student | In-app alert for the student |

Any other attempt returns `403` (wrong person/role) or `409` (invalid state), both covered by tests.

### 5.6 Use cases

| Actor | Use case | Main flow |
| --- | --- | --- |
| Visitor | Browse platform | Landing → featured mentors/portfolios → mentor directory or public portfolio |
| Visitor | Join as designer/mentor | Login page → Create account tab → choose role → role-specific fields → dashboard |
| Designer | Manage portfolio | `/portfolio` → Add project (form + cover) → toggle visibility → copy share link |
| Designer | Request a review | `/mentors` or `/requests` → choose mentor, title, focus areas, message, projects → request sent |
| Designer | Act on feedback | `/feedback` → read four sections and score → rate quality 1–5 → optionally follow up |
| Mentor | Respond to request | `/dashboard` or `/requests` → Accept or Decline (with note) |
| Mentor | Give feedback | `/feedback?write=ID` → score + strengths + critique + next steps + resources → request completed |
| Admin | Monitor platform | `/admin` → Overview KPIs, request status bars, category bars, top mentors, activity |
| Admin | Moderate | Users & mentors → verify/suspend; Portfolio content → flag/hide/delete; Feedback quality → hide/restore |

### 5.7 Database design

SQLite is configured with `PRAGMA foreign_keys = ON`, WAL journal mode, `CHECK` constraints on roles, statuses and ratings, a case-insensitive unique email and five indexes on foreign-key lookup columns. Multi-row writes (creating a request with items, submitting feedback + completing the request) run inside explicit transactions.

**Entity–relationship overview**

```text
┌────────────────────┐        ┌─────────────────────────┐        ┌────────────────────┐
│       users        │        │     portfolio_items     │        │  review_requests   │
├────────────────────┤        ├─────────────────────────┤        ├────────────────────┤
│ id (PK)            │──1:N──▶│ id (PK)                 │◀──N:M──│ id (PK)            │
│ name               │        │ user_id (FK users)      │  via   │ designer_id (FK)   │──┐
│ email (UNIQUE CI)  │        │ title, category         │request_ │ mentor_id (FK)     │──┼──▶ users
│ password_hash      │        │ description, role/tools │ items   │ title, message     │  │
│ role (designer|    │        │ project_url, year       │        │ focus_areas        │  │
│   mentor|admin)    │        │ image_url               │        │ status (CHECK)     │  │
│ profile fields …   │        │ is_public, is_flagged   │        │ mentor_note        │  │
│ is_active, verified│        │ flag_reason             │        │ follow_up_of ──────┼──┘ (self FK)
│ created_at         │        └─────────────────────────┘        │ created_at, upd_at │
└─────────┬──────────┘                   ▲                       └─────────┬──────────┘
          │                              │                                 │ 1
          │ 1                           │                                 │
          │                    ┌─────────┴─────────┐                       │
          │                    │   request_items   │                       │
          │                    │ PK(request_id,    │                       │
          │                    │    item_id)       │                       │
          │                    └───────────────────┘                       ▼
          │                                                     ┌────────────────────┐
          └────────────────────── 1 : N ───────────────────────▶│     feedback       │
                                                                ├────────────────────┤
                                                                │ id (PK)            │
                                                                │ request_id (UNIQUE)│
                                                                │ mentor_id (FK)     │
                                                                │ designer_id (FK)   │
                                                                │ overall_rating 1–5 │
                                                                │ strengths, comments│
                                                                │ suggestions,       │
                                                                │ resources          │
                                                                │ quality_rating,    │
                                                                │ quality_note,      │
                                                                │ rated_at, is_hidden│
                                                                └────────────────────┘
```

**Table definitions**

**`users`**

| Column | Type / constraint | Purpose |
| --- | --- | --- |
| `id` | INTEGER PK AUTOINCREMENT | Identifier |
| `name` | TEXT NOT NULL | Display name |
| `email` | TEXT NOT NULL UNIQUE COLLATE NOCASE | Login identifier; never exposed on public pages |
| `password_hash` | TEXT NOT NULL | bcrypt hash (cost 11) |
| `role` | TEXT CHECK designer / mentor / admin | Authorisation role |
| `title`, `bio`, `location` | TEXT NOT NULL DEFAULT '' | Profile details |
| `domain` | TEXT | Designer's primary discipline |
| `experience_years` | INTEGER DEFAULT 0 | Years of experience |
| `skills` | TEXT (comma-separated) | Designer skills |
| `expertise` | TEXT (comma-separated) | Mentor expertise areas |
| `company` | TEXT | Mentor's organisation |
| `availability` | TEXT DEFAULT `open` | Mentor availability: `open`, `limited`, `closed` |
| `response_time` | TEXT DEFAULT 'Within 3 days' | Mentor's typical response window |
| `portfolio_url`, `linkedin_url` | TEXT | Optional profile links (validated URLs) |
| `is_active` | INTEGER DEFAULT 1 | 0 = suspended; login and all requests blocked |
| `is_verified` | INTEGER DEFAULT 0 | 1 = verified mentor badge |
| `created_at` | TEXT ISO-8601 | Join date |

**`portfolio_items`**

| Column | Type / constraint | Purpose |
| --- | --- | --- |
| `id` | INTEGER PK | Identifier |
| `user_id` | INTEGER NOT NULL → `users.id` ON DELETE CASCADE | Owning designer |
| `title`, `category`, `description` | TEXT NOT NULL | Case-study core (category constrained by Zod to 8 disciplines) |
| `role`, `tools`, `project_url`, `year`, `duration` | TEXT DEFAULT '' | Case-study metadata |
| `image_url` | TEXT NULL | `/uploads/<file>` or `/uploads/seed/<name>.svg` or NULL |
| `is_public` | INTEGER DEFAULT 1 | Controls appearance on the public portfolio |
| `is_flagged` | INTEGER DEFAULT 0 | 1 hides the project from all public output |
| `flag_reason` | TEXT DEFAULT '' | Admin's reason for flagging |
| `created_at`, `updated_at` | TEXT ISO-8601 | Timestamps |

**`review_requests`**

| Column | Type / constraint | Purpose |
| --- | --- | --- |
| `id` | INTEGER PK | Identifier |
| `designer_id` | INTEGER NOT NULL → `users.id` ON DELETE CASCADE | Requester |
| `mentor_id` | INTEGER NOT NULL → `users.id` ON DELETE CASCADE | Assigned mentor |
| `title`, `message` | TEXT NOT NULL | Request heading and brief |
| `focus_areas` | TEXT DEFAULT '' | Comma-separated focus areas (e.g., Case Study Writing) |
| `status` | TEXT CHECK `pending|accepted|declined|completed|cancelled` DEFAULT `pending` | Lifecycle state |
| `mentor_note` | TEXT DEFAULT '' | Reason recorded when declining |
| `follow_up_of` | INTEGER NULL → `review_requests.id` ON DELETE SET NULL | Links a follow-up to its completed original |
| `created_at`, `updated_at` | TEXT ISO-8601 | Timeline timestamps |

**`request_items`** — composite primary key (`request_id`, `item_id`), both foreign keys with `ON DELETE CASCADE`. Attaches 1–6 projects to each request; deleting a project removes only its link rows.

**`feedback`**

| Column | Type / constraint | Purpose |
| --- | --- | --- |
| `id` | INTEGER PK | Identifier |
| `request_id` | INTEGER NOT NULL UNIQUE → `review_requests.id` ON DELETE CASCADE | One feedback per request |
| `mentor_id`, `designer_id` | INTEGER NOT NULL → `users.id` | Participants (denormalised for direct scoping) |
| `overall_rating` | INTEGER CHECK 1–5 | Mentor's score for the portfolio |
| `strengths`, `comments`, `suggestions` | TEXT NOT NULL | Three mandatory narrative sections |
| `resources` | TEXT DEFAULT '' | Optional links/books/tools |
| `quality_rating` | INTEGER NULL CHECK 1–5 | Designer's rating of the feedback's usefulness |
| `quality_note` | TEXT DEFAULT '' | Optional short note with the rating |
| `rated_at` | TEXT NULL | When the designer rated the feedback |
| `is_hidden` | INTEGER DEFAULT 0 | Admin moderation flag; hidden items excluded for non-admins |
| `created_at` | TEXT ISO-8601 | When feedback was submitted |

**Derived metrics (computed at read time, not stored stale):** mentor completed reviews (count of feedback where mentor matches), mentor average quality (mean of non-null `quality_rating`), mentor average portfolio score (mean of `overall_rating`), designer public stats, admin engagement rate (`distinct designers with ≥1 request ÷ active designers`) and admin KPIs.

**Indexes:** `idx_portfolio_user(user_id)`, `idx_requests_designer(designer_id)`, `idx_requests_mentor(mentor_id)`, `idx_feedback_designer(designer_id)`, `idx_feedback_mentor(mentor_id)`.

### 5.8 API design

All routes are JSON under `/api` and return camelCase objects. Auth uses the `um_session` cookie; a Bearer token is also accepted for API clients. Validation failures return `422` with `{ error, fields }`; other failures return `{ error }` with 400/401/403/404/409/429/500.

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Liveness probe `{ ok: true, service }` |
| GET | `/api/public/discover` | Public | Stats, 3 featured mentors, 6 featured portfolios |
| POST | `/api/auth/register` | Public | Create a **student** account only (role forced to `designer`; injected role/mentor fields ignored); sets session cookie |
| POST | `/api/auth/login` | Public | Verify credentials, reject suspended accounts, set cookie |
| POST | `/api/auth/logout` | Public | Clear session cookie |
| GET | `/api/auth/me` | Any signed-in | Current user (with email) |
| PATCH | `/api/auth/profile` | Any signed-in | Update own profile fields (role cannot be changed) |
| GET | `/api/mentors` | Public | Directory query: `search`, `expertise`, `availability`, `sort` |
| GET | `/api/mentors/:id` | Public | Full mentor profile with stats and recent reviews given |
| GET | `/api/portfolio/mine` | Designer | Own projects including private and flagged |
| POST | `/api/portfolio` | Designer | Create project (multipart, optional `cover` ≤ 5 MB) |
| PATCH | `/api/portfolio/:id` | Designer (owner) | Partial update, optional new cover; old cover removed |
| DELETE | `/api/portfolio/:id` | Designer (owner) | Delete project and its uploaded cover file |
| GET | `/api/portfolio/public/:userId` | Public | Public non-flagged projects + profile + review stats; active designers only |
| POST | `/api/requests` | Designer | Create request or follow-up with attached owned projects |
| GET | `/api/requests` | Designer / Mentor / Admin | Role-scoped list, optional `?status=` filter |
| GET | `/api/requests/:id` | Owner designer, assigned mentor, admin | Single request, 404 for anyone else |
| PATCH | `/api/requests/:id/status` | Assigned mentor, admin, or owner student | Accept/decline (mentor assigned or admin) or cancel (owner student) |
| POST | `/api/feedback` | Assigned mentor or admin | Structured feedback for an accepted request |
| GET | `/api/feedback` | Designer / Mentor / Admin | Role-scoped feedback list (hidden excluded for non-admin) |
| GET | `/api/feedback/:id` | Involved designer/mentor or admin | Full feedback with reviewed projects |
| POST | `/api/feedback/:id/rate` | Receiving student | Rate feedback quality 1–5 with optional note |
| GET | `/api/alerts` | Student (own) / Mentor (sent) / Admin (all) | Alerts list with unread count |
| POST | `/api/alerts` | Mentor (linked student/request) or admin | Send `selected`, `enhancement` or `general` alert to a student |
| PATCH | `/api/alerts/:id/read`, POST `/api/alerts/read-all` | Student (owner) | Mark one or all own alerts as read |
| GET | `/api/admin/stats` | Admin | KPIs (incl. admin count), status/category breakdowns, top mentors, activity |
| GET | `/api/admin/users` | Admin | All users with role counts (`counts.all/admin/mentor/student`) and activity stats; supports `?role=student` alias |
| PATCH | `/api/admin/users/:id` | Admin | Promote/demote role, verify/unverify (mentors), suspend/reactivate; self-modification, suspending admins and demoting the last admin are blocked |
| GET | `/api/admin/portfolio` | Admin | All projects with owner details |
| PATCH | `/api/admin/portfolio/:id` | Admin | Flag/unflag with reason, hide/republish |
| DELETE | `/api/admin/portfolio/:id` | Admin | Permanently delete project (and uploaded cover) |
| GET | `/api/admin/feedback` | Admin | All feedback including hidden, with request details |
| PATCH | `/api/admin/feedback/:id` | Admin | Hide or restore feedback |

### 5.9 Security design

| Control | Implementation |
| --- | --- |
| Password storage | `bcryptjs` hash with cost 11; login uses a dummy hash comparison when the email is unknown to keep timing consistent |
| Password policy | 8–72 characters; no forced character classes, so ordinary passphrases are accepted while still hashed with bcrypt |
| Sessions | JWT `{ sub, role }`, 7-day expiry, sent in `um_session` cookie: `HttpOnly`, `SameSite=Lax`, `Secure` in production (configurable via `COOKIE_SECURE`), `Path=/`; cleared on logout and invalid tokens. `requireAuth` always reloads the user from the DB and uses the DB role, so a forged/stale role claim cannot escalate privileges |
| Student-only registration | `registerSchema` has no `role` or mentor fields; unknown keys are stripped by Zod and the INSERT hard-codes `designer`. A payload asking for admin/mentor still creates a student (tested) |
| Role management | Only admins can PATCH roles; self-modification is rejected (400), admins cannot be suspended, and the last admin cannot be demoted (409). Promotion to mentor sets `is_verified=1`; demotion clears it |
| Alerts authorisation | Students receive 403 on `POST /api/alerts`; mentors may alert only students with a request assigned to them (or a request they own for that student); admins may alert any active student; only the recipient can mark an alert read |
| Suspension | Checked on every authenticated request; suspended users get `403` and new logins are refused |
| Authorisation | `requireAuth` + `requireRole` plus explicit ownership checks (portfolio item owner, request designer/mentor, feedback recipient) and non-leaking `404`s for unrelated records |
| Input validation | Zod schemas on every write endpoint; unknown fields are stripped; enums and numeric ranges enforced; URL fields require valid `http(s)` URLs |
| SQL safety | All queries use prepared statements with bound parameters; dynamic column lists in PATCH come from fixed allow-lists |
| File uploads | One optional image; MIME allow-list (JPEG/PNG/WebP/GIF); 5 MB limit; random filename; magic-byte check for PNG/JPEG/GIF/WebP after upload; file removed on validation failure; orphan replacement cleanup; seed SVGs live in a protected `/uploads/seed/` subfolder that cleanup never deletes |
| Headers | Helmet with CSP: `default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, fonts/styles only from Google Fonts, images `self`/`data:`/`blob:`; plus HSTS, noSniff, referrer policy and no X-Powered-By |
| Rate limiting | `/api`: 800 requests per 15 minutes; `/api/auth/login` and `/api/auth/register`: 60 per 15 minutes; skipped only in tests |
| Payload limits | JSON bodies capped at 100 kB; request message 1,500 chars; feedback sections bounded |
| Public data minimisation | Public profile serialiser omits email; public portfolio returns only public, non-flagged items of active designers |
| XSS | React escapes rendered content; no `dangerouslySetInnerHTML`; strict CSP without inline scripts |
| Secrets | `JWT_SECRET` comes from the environment; in production a missing secret triggers a warning and a random per-boot secret rather than a known default |

### 5.10 User interface and experience design

- **Direction:** **Studio OS** — a carbon-dark creative operating system with acid-lime accents, mono metadata labels and a contemporary editorial voice, plus an optional porcelain / electric-cobalt light mode toggled from the navbar and persisted in `localStorage` (`um-theme`). Copy is direct and specific ("Your work deserves a second pair of eyes", "Alerts from your mentors").
- **Palette (dark default):** carbon surfaces, acid-lime accent `#d6ff3f`, mint success, signal gold, coral alerts; **light theme:** porcelain surfaces with electric-cobalt accent.
- **Typography:** display sans and Inter for headings/body, JetBrains Mono for eyebrow, badge and metadata labels, loaded from Google Fonts with system fallbacks.
- **Components:** pill buttons, panels, stat cards, alert inbox items with type icons and unread dots, role summary cards, chips, star ratings, score readouts, dark hero band on the public portfolio, editorial two-column case-study rows, tabs and filter bars, bottom-sheet modals on small screens.
- **Illustration:** every seeded project has a bespoke 1200×750 SVG cover generated by `covers.js` (8 artworks) with product mock-ups and branding in the project's own palette — no stock photos or external image dependencies.
- **Feedback states:** toast confirmations on every mutation, inline field errors from server `fields`, skeleton-free spinners for loads, designed empty states with next actions, confirmation dialogs for deletes, suspends, hides and flags.
- **Accessibility:** semantic `header/nav/main/footer`, labelled inputs with error association, `role="dialog" aria-modal="true"`, Escape-to-close modals, visible focus outlines, `aria-live` toast region, radiogroup semantics on star inputs, `prefers-reduced-motion` support.
- **Responsive layout:** desktop grids collapse to single column at ≤ 960 px; navigation becomes a slide-down mobile menu; KPI grids collapse to two columns at ≤ 600 px; admin tables scroll horizontally inside a rounded container; modals become bottom sheets.

---

## 6. Implementation details

### 6.1 Project structure

```text
Default Project/
├─ client/                       React 18 + Vite SPA
│  ├─ index.html                 Title, meta, favicon, font links
│  ├─ vite.config.js             Dev proxy for /api and /uploads → :5000
│  └─ src/
│     ├─ main.jsx                React root
│     ├─ App.jsx                 Routes, navbar/footer shell, Protected guard
│     ├─ auth.jsx                AuthProvider + useAuth
│     ├─ api.js                  fetch wrapper + ApiError
│     ├─ constants.js            Categories, focus areas, domains, metadata
│     ├─ ui.jsx                  Shared UI primitives, icons, toasts, modals
│     ├─ styles.css              Full design system (2,171 lines)
│     └─ pages/                  Landing, Login, Dashboard, Portfolio,
│                                PublicPortfolio, Mentors, Requests, Feedback, Admin
├─ server/                       Express REST API
│  ├─ .env.example               Environment template
│  ├─ data/app.db                SQLite database (created on first run)
│  ├─ uploads/                   Uploaded covers + uploads/seed/*.svg artwork
│  ├─ tests/api.test.js          Automated API tests (10 test groups)
│  └─ src/
│     ├─ index.js, config.js, app.js
│     ├─ db.js, helpers.js, seed.js, covers.js
│     ├─ middleware/             auth.js, errors.js, upload.js
│     ├─ routes/                 auth, mentors, public, portfolio, requests, feedback, admin
│     └─ services/directory.js
├─ docs/
│  ├─ PRD.md                     Product requirements document
│  ├─ PROJECT_REPORT.md          This report
│  ├─ PROJECT_REPORT.docx / .pdf Word/PDF versions generated from this report
│  └─ screenshots/               14 PNG captures of the running app
├─ deploy/Dockerfile / .dockerignore    Single-service container image
├─ render.yaml                   Render blueprint (Node service + 1 GB disk)
├─ package.json                  Root scripts: dev, build, start, seed, test, install:all
└─ README.md
```

**Code footprint (measured):** 35 source files, ~9,900 lines. Frontend: 16 files / 6,780 lines (of which CSS 2,171 lines). Backend and tests: 19 files / 3,142 lines (including 392-line test suite and 660-line SVG artwork generator).

### 6.2 Authentication and session flow

1. `POST /api/auth/register` validates the body with `registerSchema`: name (2–60), valid email and password (8–72) are required; `title`, `domain`, location, skills, experience, URLs and bio are optional (explicit nulls are treated as omitted and a missing title defaults to "Design Student"). There is **no** `role` field and no mentor-only fields (expertise, company, availability, response time) — any extra keys are stripped by Zod and the user is always inserted with role `designer` (displayed as "Student"). Duplicate email returns `409` with a field-level message. Password is hashed with bcrypt and the user + JWT cookie are returned with `201`.
2. `POST /api/auth/login` validates format, looks up by case-insensitive email, compares against the hash (or a dummy hash), rejects suspended accounts with `403`, and sets the cookie.
3. `requireAuth` verifies the JWT, reloads the user from the database (so suspensions and deletions take effect immediately), and attaches `req.user`.
4. On the client, `AuthProvider` bootstraps with `/auth/me`; `login` redirects admins to `/admin`, others to `/dashboard`, or to a validated `next` path from the query string. The public portfolio share link is exempt from auth.

### 6.3 Designer modules

| Screen | Route | Implementation highlights |
| --- | --- | --- |
| Landing | `/` | Fetches `/api/public/discover`; hero with live "5 verified mentors · 8 live portfolios · 3 reviews completed", discipline marquee, 3-step explainer, featured mentors, 6 real portfolios, quotes, CTA band |
| Login / Register | `/login` | Tabbed card, eye toggle for password, inline errors. **No demo accounts or quick-fill buttons**; sign-up is student-only with copy stating that mentor and admin roles are assigned by the platform admin |
| Dashboard (student) | `/dashboard` | "Alerts from your mentors" inbox (unread count, type badges for Project selected / Needs enhancement / General update, mark one or all read), four stat cards (projects, reviews in progress, feedback received, average mentor score), requests preview, latest feedback, profile strength meter with edit modal, portfolio preview, recommended mentors |
| Portfolio manager | `/portfolio` | Profile strip with edit-profile modal; project grid with cover, category, private/flagged badges, tools, actions (edit, toggle visibility, open URL, delete with confirm); add/edit modal with cover preview; copy share link |
| Public portfolio | `/portfolio/u/:userId` | Dark hero with avatar, name, role, location/experience, bio, domain and skill chips, external links, stats and share button; "On this page" project navigation; alternating cover/story rows with role/tools/duration/year; owner sees "Edit portfolio"; graceful not-found state |

**Portfolio field rules:** title 3–100 chars; category one of UI/UX Design, Architecture, Branding, Graphic Design, Illustration, Editorial Design, Packaging, Motion & 3D; description 40–4,000 chars; role ≤ 80; tools ≤ 300 chars; project URL optional valid URL; year blank or `YYYY` / `YYYY-YY`; duration ≤ 40; `isPublic` accepted as boolean or form string (`true/false/on/1/yes`).

### 6.4 Mentor and directory modules

- **Directory (`/mentors`):** public; filters by search term (name, title, company, location, expertise, skills, bio), expertise area and availability; sorts by top rated, most reviews, experience or name. Cards show avatar, verified tick, title/company, location, experience, expertise chips, truncated bio, completed reviews, average quality, response time, availability and actions.
- **Public view:** "View profile" opens a modal with full bio, expertise/tools, four stats and recent reviews given. "Request review" either opens `/requests?new=1&mentor=ID` for signed-in designers or sends visitors to `/login?next=…`. Closed mentors are disabled for requests.
- **Mentor dashboard (`/dashboard`):** greeting, availability pill with inline selector (`open`, `limited`, `closed`), edit mentor profile modal, four stats (awaiting response, ready to review, completed reviews, average quality rating), pending queue cards with full brief, focus areas and project thumbnails with Accept/Decline actions (decline opens note field), "Ready to review" accepted items linking to the feedback composer, and recent completed reviews with designer quality rating.
- **Mentor profile endpoint:** `GET /api/mentors/:id` returns profile plus stats (`completedReviews`, `avgQuality`, `avgPortfolioScore`, `avgResponse`) and recent feedback given.

### 6.5 Review request module

- **List (`/requests`):** status tabs with counts (all, pending, accepted, completed, declined, cancelled); cards show counterpart avatar/name/title, title, follow-up badge, status badge, message preview, focus chips, attached project thumbnails and contextual buttons.
- **New request modal:** opened from `/requests?new=1` (with optional `&mentor=ID`), directory or dashboard. Fields: mentor selector (locked and hidden when following up), title, focus areas (up to 8), message (≥ 20 chars), project picker (1–6 of the designer's projects, flagged items disabled). Deep link `?followUp=ID` pre-selects the same mentor and links `followUpOf`.
- **Detail modal (`?view=ID`):** three-step timeline (Sent → Accepted/Completed), message, focus areas, attached projects, decline note if declined, feedback link if completed, cancel button for pending/accepted requests owned by the designer.
- **Contextual actions:** mentors and admins see Accept/Decline on pending items, "Write feedback" on accepted items and a "Send alert" action on requests; students see "View feedback" on completed, "Follow up" after completion, "Send again" for declined/cancelled and "Cancel" on pending/accepted.
- **Alerts modal:** reusable `SendAlertModal` lets a mentor/admin pick "Project selected", "Needs enhancement" or "General update" (prefilled title and message, editable) and sends them to the request's student with the request attached.
- **Server-side enforcement:** project ownership and non-flagged status are checked for every attached ID; closed mentors and inactive mentors cannot receive requests; follow-ups must reference the designer's own completed request and go to the same mentor; duplicates in the project list are de-duplicated.

### 6.6 Feedback module

- **Student view (`/feedback`):** list of own feedback showing mentor, request title, overall score as stars, next-steps excerpt, and a quality-rating pill ("You rated this feedback 5/5" or "Rate this feedback"). The detail modal shows the four sections (Strengths, Areas to strengthen / critique, Next steps, Resources), attached project links, and an interactive 5-star quality rating with an optional note that can be updated; the modal supports deep link `?view=ID`.
- **Mentor / admin view (`/feedback`):** top panel listing accepted requests waiting for feedback with "Write feedback" buttons (admin sees all accepted requests, mentor only their own); summary stats; history of feedback given with student quality ratings; composer modal (`?write=REQUEST_ID`) with overall score star input (1–5) and four validated text areas.
- **Validation limits:** overall score integer 1–5; strengths 15–1,200 chars; comments 30–4,000; suggestions 15–2,500; resources optional ≤ 1,000; rating integer 1–5 with note ≤ 500.
- **Rules:** only the assigned mentor or an admin can write feedback, only on `accepted` requests, and only once per request (DB unique constraint + explicit conflict message). Feedback creation and request completion happen in one transaction. Quality rating is only allowed by the receiving student on non-hidden feedback.

### 6.7 Admin module

| Tab | Features |
| --- | --- |
| **Overview** | 6 KPI cards (student accounts with active count and admin count; mentors onboarded with verified/active counts; portfolio projects with public/flagged counts; reviews completed and rated; average feedback quality; student engagement rate), requests-by-status horizontal bars, portfolios-by-category bars, top mentors list, recent activity feed (requests, feedback, joins as student/mentor/admin) |
| **People & roles** | Four clickable role summary cards (all accounts, admins, mentors, students) with live counts; search across every account by name/email/title/company/role; role and status filters; table of account, role badge (Student / Mentor / Admin + verified tick), profile summary, activity counts (projects, requests, feedback, alerts / reviews, quality / alerts sent), active/suspended status. Admin-only role actions with confirmation modal: Student → Make mentor or Make admin; Mentor → Make admin or Make student; Admin → Make mentor or Make student. Also "Alert" (send alert modal) for students, verify/unverify mentors, suspend/reactivate non-admin accounts; own row shows "That's you" with no actions |
| **Portfolio content** | Search + category + visibility filters; cards with cover, owner, title, description, status badges (public/private/flagged) and flag reason; actions to flag with a reason (immediately removes from public pages), remove flag, hide/republish, and delete permanently with confirmation |
| **Feedback quality** | Filter pills (all, visible, low-rated ≤ 2, awaiting rating, hidden) with counts; cards showing mentor → student, request title, dates, overall portfolio score, student quality rating, section excerpts; hide/restore with confirmation |

Admin endpoints are all protected by `router.use(requireAuth, requireRole('admin'))`, so every admin path rejects non-admins with `403`. Admins additionally have access to `/requests` (all requests, accept/decline, send alerts) and `/feedback` (all accepted requests, write feedback, platform feedback history) through the same role guards as mentors. Auth.js performs the role check strictly on the DB-loaded `req.user.role` — the JWT's role claim is ignored for authorisation.

### 6.8 Image upload pipeline

1. Multer's `uploadCover` accepts one file on field `cover`, stores it in `UPLOADS_DIR` with a random `timestamp-hex` name and extension derived from MIME type, rejects non-image MIME types before writing, and enforces a 5 MB limit.
2. `verifyUploadedImage` runs immediately after Multer: it opens the file, reads the first 12 bytes and checks the real signature — PNG (`89 50 4E 47 0D 0A 1A 0A`), JPEG (`FF D8 FF`), GIF (`GIF87a`/`GIF89a`) or WebP (`RIFF....WEBP`). On mismatch the file is deleted and the request fails with `400`.
3. Zod validation follows. If validation fails on a newly uploaded file, the error handler removes the orphan file.
4. On successful project creation the cover URL is stored as `/uploads/<filename>`. On replacement, the previous owned upload is deleted after the update; seed artwork under `/uploads/seed/` is never touched. On project deletion the owned cover is removed.

### 6.9 Validation and error handling

- `validate(schema)` parses `req.body`, returning `422 { error: 'Please fix the highlighted fields and try again.', fields: { field: firstMessage } }` on failure. Zod's `required_error`, `invalid_type_error` and custom messages produce human-friendly text instead of technical defaults.
- `asyncHandler` forwards rejected promises to the central `errorHandler`, which maps `HttpError` and Multer errors (`LIMIT_FILE_SIZE` → friendly 5 MB message) to consistent JSON and logs unexpected errors as generic `500`.
- The frontend `ApiError` exposes `status` and `fields`; forms call `setErrors(err.fields)` and render messages under the relevant inputs while a top-level `ErrorNote` shows the summary message.

### 6.10 Seed data and cover artwork

`db.js` is imported, the schema is created if missing, and `seedDatabase()` runs automatically at startup when `users` is empty. `node src/seed.js --force` clears all tables, resets auto-increment counters, regenerates 8 SVG covers into `server/uploads/seed/` and inserts the dataset. Passwords use bcrypt; the demo password is `Password123!` for all designers/mentors and `Admin@12345` for the admin. Seeded content is fully written case studies (MediTrack, Saffron, Casa Verde, The Reading Room, Kalakari, Paper Planes Quarterly, FinLit, RailYatri) with real-sounding roles, tools, durations and outcomes — no lorem ipsum.

---

## 7. Testing and quality assurance

### 7.1 Strategy

| Level | Approach | Tooling |
| --- | --- | --- |
| Automated API/integration tests | Real HTTP requests to the Express app with an isolated temporary SQLite file and uploads folder; no mocks | `node:test`, `supertest` (`npm test`) |
| Production build verification | Clean Vite production build, then served by Express and exercised in a browser | `vite build`, in-app Chromium browser |
| Manual browser walkthrough | Navigate all screens and role variants, inspect screenshots, check console errors and key flows | Browser tools with captured screenshots |
| Security header inspection | Fetch `/api/health` and inspect response headers | PowerShell `Invoke-WebRequest` |
| Responsive review | Inspect layouts at narrow widths; fix breakpoint gaps and table overflow | Browser + CSS review |

**Test isolation:** `tests/api.test.js` sets `NODE_ENV=test`, a test `JWT_SECRET`, a temporary `DB_PATH` and `UPLOADS_DIR` under the OS temp directory before requiring `app`, `db` or `seed`. Because `NODE_ENV=test`, rate limits are effectively disabled for the suite. An `after()` hook closes the database and removes the temp directory. The test run therefore does not alter the demo database in `server/data/app.db`.

### 7.2 Automated test cases

| Test group | What is exercised | Expected result | Result |
| --- | --- | --- | --- |
| 1. Public health and discovery | `/api/health`; `/api/public/discover` counts and featured lists | 200; 4 designers, 5 mentors, 8 portfolios; featured lists non-empty with designer names | Pass (46.9 ms) |
| 2. Protected routes and roles | Anonymous access to `/portfolio/mine`, `/requests`, `/admin/stats`; designer accessing admin endpoints; wrong password login | 401, 401, 401; 403, 403; 401 | Pass (174.3 ms) |
| 3. Registration and validation | Short password (<8 chars); minimal registration (name, email, password only, with a lowercase passphrase); registration with explicit null optional fields; valid full registration + `/auth/me`; duplicate email | 422 with `fields.password`; 201 for the minimal and null-field registrations (role `designer`, title defaults to "Design Student"); valid registration 201 and session works; duplicate email 409 | Pass (160.3 ms) |
| 4. Portfolio CRUD, uploads and ownership | Seeded portfolio list; short fields rejected; fake PNG bytes rejected; valid multipart create with cover; bad URL rejected; privacy toggle; public profile omits private item and email; other designer and mentor forbidden; delete removes item and cover file | 200/2 items; 422 fields; 400; 201 with `/uploads/*.png`; 422; 200/private; public list excludes item and `email` undefined; 403/403; 403; item gone and cover file deleted | Pass (275.0 ms) |
| 5. Full review lifecycle | Short message; no projects; mentor create forbidden; valid request with focus areas; other designer 404; unassigned mentor 403; accept → accepted; second status change 409; feedback before acceptance 422; structured feedback 201 and request completed; duplicate feedback 409; non-recipient rating 403; invalid rating 422; designer rates 5 and note; mentor stats update (completed reviews ≥ 1, avgQuality 5); follow-up allowed only after completion and linked to same mentor; premature follow-up 422; cancel pending 200; unassigned mentor action 403 | All as expected | Pass (364.8 ms) |
| 6. Admin KPIs and moderation | Admin login; stats shape/floors and admin count; user list with role counts (`all/admin/mentor/student`) and `?role=student` alias; fresh project flag → hidden from public and reason shown; unflag; hide; delete; hide feedback → removed from student/mentor lists but visible to admin; restore; suspend blocks login and invalidates session; reactivate; self-suspend blocked; mentor verify/unverify; role payload validation (bad role 422, admin promotion 200, self role change 400, back to student, mentor promotion verifies, promoted mentor cannot access admin and cannot alert an unlinked student, promote to admin grants immediate admin access without re-login, demote removes access); admin accepts a pending request and writes feedback; student sees only own requests/feedback and gets 403 on feedback/alerts POST | All as expected | Pass |
| 7. Mentor directory | Search `Kavya` returns 1; expertise `Architecture` filter; sort by experience descending; unknown mentor 404; availability `closed` filter | All as expected | Pass |
| 8. Student-only registration & escalation | Register with `role:'admin'` plus mentor fields (`expertise`, `company`, `availability`) → 201 but role `designer`, expertise `[]`, company `''`; validly signed JWT with fake admin claim for that student → `/api/admin/users` 403, `/api/alerts` POST 403, `/api/auth/me` returns `designer`; `role:'mentor'` payload with mentor fields is also stored as a plain `designer` with expertise `[]` | All as expected | Pass |
| 9. Login and session bypass checks | Empty login 422; unknown email 401; wrong admin password 401; admin email with a student password 401; malformed cookie 401; forged JWT with wrong secret 401; registration without password 422 and no row created | All as expected | Pass |
| 10. Student alerts | Anonymous GET/POST 401; student sees only own seeded alerts (mix of read/unread, selected + enhancement); other student sees only theirs; student POST 403; mentor cannot alert unlinked student or someone else's request (403) or mismatch request/student (422); linked mentor enhancement alert 201 with preset title, sender, request, unread; admin alert any student 201 with preset title/message; invalid type/student/request → 422; delivery isolation (each student only receives own); only recipient can mark read (other student 404, mentor 403); mark-all-read clears unread; mentor lists sent alerts; admin lists all alerts | All as expected | Pass |

**Test run summary (22 Dec 2026):** 10 tests, 10 passed, 0 failed, ~2.8 s total. Command: `npm test` from the project root.

### 7.3 Manual and browser verification

The production build (`client/dist`) was served by Express on port 5000 and checked in Chromium through the in-app browser. Each screen below was loaded with the appropriate demo account and captured (see Section 8).

| # | Screen / flow | Role | Observations | Evidence |
| --- | --- | --- | --- | --- |
| 1 | Landing page | Visitor | Hero, live stats (5 verified mentors, 8 live portfolios, 3 completed reviews), CTA buttons, collage of seeded covers | Fig. 8.1 |
| 2 | Sign in page | Visitor | Tabs, empty sign-in form with no demo accounts or quick-fill buttons, helper text, layout | Fig. 8.2 |
| 3 | Student sign-in → dashboard | Student | Entered seeded student credentials manually → redirect to `/dashboard`, greeting, Alerts from your mentors panel with unread count, "Project selected" and "Needs enhancement" cards, mark-read controls | Fig. 8.3 (and Fig. 8.5) |
| 4 | Public mentor directory | Visitor | 5 mentors found, cards with verified ticks and chips | Fig. 8.4 |
| 5 | Public portfolio | Visitor | Dark hero, stats (2 projects, 1 mentor review, 4.0/5), project index; no email exposed | Fig. 8.6 |
| 6 | Designer dashboard | Designer | Profile strength, requests preview, recommendations | Fig. 8.5 |
| 7 | Portfolio manager | Designer | Profile strip, project count, share/preview/add buttons | Fig. 8.7 |
| 8 | Mentor directory signed in | Designer | Same directory with navbar for designer | Fig. 8.8 |
| 9 | Requests list | Designer | Tabs with counts (All 2, Pending 1, Completed 1), follow-up badge, attached thumbnails, contextual buttons | Fig. 8.9 |
| 10 | New review request modal | Designer | Deep link `/requests?new=1` opens the composer; mentor selector, focus areas, project picker visible | Verified during walkthrough |
| 11 | Feedback received | Designer | Feedback card with 4.0 score, next-steps excerpt, "You rated this feedback 5/5", read button | Fig. 8.10 |
| 12 | Mentor review desk | Mentor | Availability pill, stats (1 awaiting, 0 ready, 2 completed, 5.0/5 quality), pending queue | Fig. 8.11 |
| 13 | Admin overview | Admin | 6 KPI cards, 4.67/5 average feedback quality, 100% engagement, charts and activity | Fig. 8.12 |
| 14 | Admin people & roles | Admin | 10 accounts, summary cards (10 all, 1 admin, 5 mentors, 4 students), search, role/status badges, Alert + Make mentor / Make admin / Make student actions | Fig. 8.13 |
| 15 | Admin portfolio content | Admin | 8 projects, category/visibility filters, generated covers | Fig. 8.14 |
| 16 | Admin feedback quality | Admin | 3 feedback records, scores and ratings, filter pills | Fig. 8.15 |
| 17 | Console check | All | Only expected `401` on `/api/auth/me` before sign-in (session probe); no React or runtime errors | Browser console |
| 18 | Security headers probe | — | CSP with `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`; HSTS, noSniff, referrer-policy, no X-Powered-By | Header inspection |
| 19 | Asset & SPA fallback | — | `/login` (SPA deep link) returns 200; JS 317,022 bytes; CSS 78,189 bytes with 200 | HTTP checks |
| 20 | Live API health | — | `/api/health` → `{ ok: true }`; `/api/public/discover` → `{designers:4, mentors:5, reviewsCompleted:3, portfolios:8}` | HTTP checks |

### 7.4 Issues found and fixed during verification

| # | Area | Issue | Resolution |
| --- | --- | --- | --- |
| 1 | Admin responsive layout | At phone widths only the six-column stat grid collapsed; the standard `.stat-grid` on dashboards could remain multi-column | Extended the ≤600 px rule to `.stat-grid, .stat-grid.six { grid-template-columns: repeat(2, …) }` so all KPI grids collapse consistently |
| 2 | Admin users table | Long email addresses could overflow/clip in narrow columns and the table's minimum width was slightly too small for all columns | Increased `.data-table` min-width to 1,000 px (inside a horizontal scroll container) and set `.table-user span` to `overflow-wrap: anywhere` |
| 3 | Test expectation (not a product bug) | The first test run expected a different (unassigned) mentor to accept a follow-up and expected 200; the API correctly returned 403 | Corrected the test to assert 403 for a non-assigned mentor |
| 4 | Test expectation (not a product bug) | Suspended user's existing session returned 403 rather than 401; this is intentional because the JWT is valid but the account is inactive | Corrected the assertion to 403 |

After these changes the client was rebuilt and the suite rerun: 7/7 passing (later expanded to 10/10 after the access-control update).

### 7.5 Responsive and accessibility checks

- Breakpoints defined at 1080 px (wide layouts tighten), 960 px (sidebars/hero grids stack), 760 px (nav switches to mobile menu, cards go single column), 600 px (stat grids two columns, modal becomes bottom sheet, compact buttons/filters).
- Tap targets remain at least ~38 px; buttons and inputs have visible `:focus-visible` outlines.
- Modals trap attention visually, close on Escape and backdrop click, and restore page scroll on close.
- Star rating controls are keyboard-focusable buttons in a labelled group; status changes are announced via the `aria-live` toast region.
- `prefers-reduced-motion` reduces transitions for users who request it.

---

## 8. Results and screenshots

All screenshots below were captured from the running production build at `http://localhost:5000` on 22 December 2026 at a 1136×838 viewport (Studio OS dark theme, post access-control update), and are stored in `docs/screenshots/`.

### Fig. 8.1 — Landing page (public)

Hero value proposition, live platform stats and real seeded cover artwork.

![Landing page hero](screenshots/01-landing.png)

### Fig. 8.2 — Sign in / Create account (public)

Tabbed authentication card — no demo accounts or quick-fill buttons are shown; sign-up creates student accounts only.

![Sign in page](screenshots/02-login.png)

### Fig. 8.3 — Mentor directory (public)

Search, expertise, availability and sort controls above verified mentor cards.

![Mentor directory public](screenshots/03-mentors.png)

### Fig. 8.4 — Public student portfolio

Studio OS dark hero with skills, external links, share button and review statistics.

![Public portfolio](screenshots/04-public-portfolio.png)

### Fig. 8.5 — Student dashboard

Personalised greeting and stat cards, scrolled to the **Alerts from your mentors** panel with unread count, Needs enhancement / Project selected badges, sender and mark-read controls.

![Student dashboard](screenshots/05-designer-dashboard.png)

### Fig. 8.6 — Portfolio manager

Shareable link, public preview, profile strip and managed project grid.

![Portfolio manager](screenshots/06-portfolio-manager.png)

### Fig. 8.7 — Mentor directory (signed in as student)

The same public directory with request actions available for the signed-in student.

![Mentor directory signed in](screenshots/07-mentor-directory.png)

### Fig. 8.8 — Review requests

Status tabs with counts, follow-up badge, attached project thumbnails and contextual actions.

![Review requests](screenshots/08-requests.png)

### Fig. 8.9 — Feedback received

Feedback cards with mentor score, next steps excerpt and the student's quality rating.

![Feedback received](screenshots/09-feedback-designer.png)

### Fig. 8.10 — Mentor review desk

Availability status, queue statistics and pending requests awaiting a response.

![Mentor dashboard](screenshots/10-mentor-dashboard.png)

### Fig. 8.11 — Admin overview

KPI cards, request status and category breakdowns, top mentors and recent activity.

![Admin overview](screenshots/11-admin-overview.png)

### Fig. 8.12 — Admin People & roles directory

Role summary cards (all accounts, admins, mentors, students), search and filters above the searchable account table with Student/Mentor/Admin badges, activity counts (including alerts) and admin-only promotion/demotion, alert and moderation controls.

![Admin users](screenshots/12-admin-users.png)

### Fig. 8.13 — Admin portfolio content

All projects with covers, filters and flag/hide/delete moderation.

![Admin portfolio content](screenshots/13-admin-portfolios.png)

### Fig. 8.14 — Admin feedback quality

Feedback records with portfolio and quality scores, filterable by rating and visibility.

![Admin feedback quality](screenshots/14-admin-feedback.png)

---

## 9. Deployment

### 9.1 Local development

```bash
npm run install:all     # root + server + client dependencies
npm run dev             # Express API :5000 + Vite dev server :5173 (proxy for /api and /uploads)
```

### 9.2 Local production-style run (current running configuration)

```bash
npm run build           # vite build → client/dist
npm start               # Express serves API, uploads and built SPA on http://localhost:5000
```

On first start Express creates `server/data/app.db`, applies the schema and seeds demo data; it also creates `server/uploads/seed/*.svg`. To reset everything: `npm run seed -- --force`.

### 9.3 Environment variables

| Variable | Default | Notes |
| --- | --- | --- |
| `PORT` | `5000` | Server port |
| `NODE_ENV` | development | Set `production` when deployed (enables Secure cookies, HSTS and trust proxy) |
| `JWT_SECRET` | dev fallback / random in production | Must be a long random string in production; if omitted in production a random per-boot secret is generated with a warning, invalidating sessions on restart |
| `DB_PATH` | `server/data/app.db` | Use a persistent disk in production, e.g., `/data/app.db` |
| `UPLOADS_DIR` | `server/uploads` | Use a persistent disk in production, e.g., `/data/uploads` |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed dev client origin when frontend is served separately |
| `COOKIE_SECURE` | auto (`true` in production) | Set `false` only when testing production mode over plain HTTP on localhost |
| `ADMIN_EMAIL` | `admin@unifiedmentor.demo` | Seed email for the first admin account; used only when seeding an empty database |
| `ADMIN_PASSWORD` | `Admin@12345` | Seed password for the first admin account; override before first seed in real deployments |

A template lives at `server/.env.example`.

### 9.4 Vercel deployment (live)

The project is publicly deployed on Vercel:

- **Live URL:** https://unified-mentor-portfolio-review.vercel.app
- **GitHub repository:** https://github.com/suzaldigital-dev/unified-mentor-portfolio-review
- **Production deployment ID:** `dpl_3cPmmByqbQYamSTSigdCG1BnCAtn` (status `READY`)

Vercel runs the application as a single serverless Node function located at `api/index.js`. `vercel.json` sets `installCommand` to `npm run install:all`, `buildCommand` to `npm run build`, `outputDirectory` to `client/dist` and includes `server/src/**` in the function bundle. Rewrites send `/api/*` and `/uploads/*` to the function and all other paths to the built SPA (`/index.html`), so client-side routes such as `/login`, `/mentors` and `/portfolio/u/1` resolve correctly on direct navigation.

On a cold start the function opens a SQLite database using the built-in `node:sqlite` module and calls `seedDatabase()` to create the schema, seed demo users/projects/requests/feedback and generate the SVG covers. Because Vercel's filesystem is read-only except for `/tmp`, `server/src/config.js` and `server/src/db.js` automatically use `/tmp/unified-mentor/app.db` and `/tmp/unified-mentor/uploads` when the `VERCEL` environment variable is present. `JWT_SECRET` is configured as a Production environment variable in the Vercel project.

**Post-deployment verification (live URL):**

| Check | Result |
| --- | --- |
| `GET /` | `200` HTML — SPA loads with title “Unified Mentor — Portfolio Review & Creative Mentorship” |
| `GET /api/health` | `200` `{"ok":true,"service":"portfolio-review-api"}` |
| `GET /api/public/discover` | `200` seeded JSON (~9.5 KB) |
| `GET /login`, `/mentors`, `/portfolio/u/1` | `200` SPA HTML (rewrites working) |
| `GET /uploads/seed/meditrack.svg` | `200` `image/svg+xml` |
| Designer login → `/api/auth/me`, `/api/requests`, `/api/portfolio/mine`, `/api/feedback` | `200` with seeded data |
| Admin login → `/api/admin/stats` | `200` with live KPIs |
| Browser sign-in through demo button → `/dashboard` | Redirects and renders dashboard |

**Important limitation:** on Vercel the SQLite database and uploaded covers are ephemeral (stored in `/tmp`). Demo data automatically reseeds after a cold start, but content created by users during a session may reset. For durable persistence, the bundled Render blueprint or the Docker image with a persistent volume should be used.

### 9.5 Docker

`deploy/Dockerfile` (moved into `deploy/` so Vercel does not auto-detect a container project) uses a multi-stage build: Node 22 slim installs dependencies, builds the Vite client, then copies only the server runtime, production `node_modules` and `client/dist` into a runtime image. It exposes port 5000, declares `/data` as a volume, runs as the non-root `node` user and includes a `HEALTHCHECK` against `/api/health`.

```bash
docker build -f deploy/Dockerfile -t unified-mentor .
docker run -d -p 5000:5000 \
  -e NODE_ENV=production \
  -e JWT_SECRET="$(openssl rand -hex 32)" \
  -v unified_mentor_data:/data \
  --name unified-mentor unified-mentor
```

### 9.6 Render blueprint

`render.yaml` defines one Node web service:

- Build command: `npm run install:all && npm run build`
- Start command: `npm start`
- Health check path: `/api/health`
- `JWT_SECRET` generated by Render; `NODE_ENV=production`; `DB_PATH=/data/app.db`; `UPLOADS_DIR=/data/uploads`
- A 1 GB persistent disk mounted at `/data` so the SQLite database and uploads survive deploys and restarts
- Plan is set to `starter` because Render persistent disks are not available on free instances

**Deployment steps:** push the project to GitHub → Render dashboard → New → Blueprint → select the repository → apply. Render terminates TLS, so Secure cookies work automatically (`trust proxy` is enabled in production).

### 9.7 Deployment status

| Item | Status |
| --- | --- |
| Runs locally as a single production service | Complete — `http://localhost:5000` (`/api/health` → `ok: true`) |
| Vercel serverless configuration | Complete — `api/index.js`, `vercel.json`, `.vercelignore`, `/tmp` storage fallbacks |
| Public live URL | **Complete** — https://unified-mentor-portfolio-review.vercel.app (verified end-to-end) |
| GitHub repository | **Complete** — pushed to `suzaldigital-dev/unified-mentor-portfolio-review` (`main`) |
| Container and Render configuration | Complete — `deploy/Dockerfile`, `.dockerignore`, `render.yaml`, `.env.example` |

---

## 10. Performance and measured metrics

| Metric | Measured value | Notes |
| --- | --- | --- |
| Production build time | ~1.3 s | `vite build`, 46 modules transformed |
| JavaScript bundle | 327.62 kB (94.29 kB gzip) | Single app chunk; React 18, Router and app code |
| CSS bundle | 142.15 kB (26.16 kB gzip) | Custom Studio OS theme system |
| HTML entry | 1.57 kB (0.83 kB gzip) | Includes font preconnect and inline SVG favicon |
| Seed dataset | 10 users, 8 projects, 7 requests, 7 links, 3 feedback, 4 alerts | See Appendix D |
| Automated API tests | 10/10 passing, ~2.9 s | Isolated temp DB, bcrypt cost 11 makes registration/login the slower tests (~110–180 ms each) |
| Directory query | 5–20 ms range in tests | In-process SQLite and computed stats |
| API payload cap | 100 kB JSON; 5 MB per upload | Multer 5 MB limit + JSON body limit |
| Assets caching | `Cache-Control: public, max-age=31536000, immutable` | Applied to hashed files under `/assets` in production builds |
| Uploads caching | `max-age=7d` in production | Seeded SVG covers served from `/uploads/seed` |

---

## 11. Limitations and future scope

### 11.1 Current limitations

1. **Ephemeral storage on Vercel:** the live serverless deployment stores SQLite and uploads in `/tmp`, so demo data reseeds automatically on cold starts but user-created changes may reset. For durable persistence, deploy with the Render blueprint or Docker image plus a persistent disk.
2. **No email or push notifications:** status changes and feedback readiness are visible in-app on dashboards but users are not emailed.
3. **SQLite on a single instance:** ideal for a demo and small deployments with one persistent disk; it is not a shared multi-instance database.
4. **No real-time features:** messaging and live sessions are outside the internship scope.
5. **Admin role provisioning:** admins are seeded (or configured with `ADMIN_EMAIL`/`ADMIN_PASSWORD`) and new admins can only be created by an existing admin promoting another account from the People & roles panel; public sign-up can never create a mentor or admin.
6. **No password reset flow:** users cannot recover passwords by email yet; an admin can help with account access but cannot view existing passwords.
7. **No pagination:** lists are client-rendered in full; fine for the seeded dataset, but admin tables would need pagination at scale.
8. **Cover uploads are images only:** no PDF or video case-study embeds; designers link out to external case studies via `projectUrl`.
9. **Single-node rate limiting:** the in-memory store resets on restart and is not shared across instances.

### 11.2 Future enhancements

| Priority | Enhancement | Value |
| --- | --- | --- |
| High | Email notifications (new request, accepted, feedback ready, follow-up) | Brings users back and closes the loop outside the app |
| High | Password reset via email and optional email verification | Completeness of account lifecycle |
| High | Pagination and server-side filtering for admin lists and directory | Scales to thousands of users/projects |
| Medium | PostgreSQL + object storage adapter | Enables multi-instance production deployment and backups |
| Medium | Mentor availability calendar / bookmarkable review slots | Smoother scheduling for paid or priority reviews |
| Medium | Inline comments on specific project images / annotated feedback | More precise critique for visual work |
| Medium | Public mentor reviews and designer testimonials | Builds trust and helps mentor selection |
| Medium | Rich portfolio analytics for designers (views, request conversion) | Shows designers the impact of their portfolio |
| Low | AI-assisted feedback drafting and portfolio summaries for mentors | Productivity aid while keeping human judgement |
| Low | Premium priority reviews and payments | Monetisation path for the platform |
| Low | PWA / native mobile experience and real-time chat | Better mobile engagement |

---

## 12. Conclusion

The project delivers a complete, working Portfolio Review & Creative Mentorship Platform that fulfils the Unified Mentor brief end to end. Students can present real case-study portfolios, discover mentors, send focused review requests, read alerts and structured feedback, rate its quality and follow up after revisions. Mentors and admins can accept requests, review projects, send project-selected / enhancement alerts and write feedback. Only the admin can search the full people directory and promote or demote students to mentor or admin, and public registration cannot create anything but a student account.

From an engineering perspective, the system meets its objectives: secure authentication and role-based authorisation, strict server-side validation, safe file uploads, transactional data integrity, responsive and accessible custom UI, realistic seeded content, documentation and a passing automated test suite. Verification was not limited to compilation — the production build was run as a single service and every screen was exercised in a browser, and 10 automated test groups covering all critical paths (including role-injection, session bypass and alert-scoping security checks) pass. The public deployment is live on Vercel at https://unified-mentor-portfolio-review.vercel.app and the source is published on GitHub, completing the full delivery cycle from requirements through production hosting.

---

## 13. References

1. React documentation — https://react.dev/
2. Vite guide — https://vitejs.dev/guide/
3. React Router documentation — https://reactrouter.com/
4. Express.js guide — https://expressjs.com/
5. Node.js SQLite documentation (`node:sqlite`) — https://nodejs.org/api/sqlite.html
6. Zod documentation — https://zod.dev/
7. OWASP Password Storage Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
8. OWASP File Upload Cheat Sheet — https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html
9. MDN Web Docs — HTTP cookies, SameSite, Content Security Policy — https://developer.mozilla.org/
10. Helmet.js documentation — https://helmetjs.github.io/
11. Multer documentation — https://github.com/expressjs/multer
12. WCAG 2.2 Quick Reference — https://www.w3.org/WAI/WCAG22/quickref/
13. Unified Mentor project brief (allotment portal task specification), attached HTML.

---

## Appendix A — Seeded evaluation accounts

These accounts exist in the seeded database for local development and evaluation; **none are shown on the login page** and each requires its real password. Registration always creates a student, and only an admin can change roles.

| Role | Name | Email | Password |
| --- | --- | --- | --- |
| Student | Ananya Sharma (UI/UX) | `ananya@unifiedmentor.demo` | `Password123!` |
| Student | Rohan Mehta (Architecture) | `rohan@unifiedmentor.demo` | `Password123!` |
| Student | Meera Iyer (Brand & Graphic) | `meera@unifiedmentor.demo` | `Password123!` |
| Student | Arjun Verma (Product Design) | `arjun@unifiedmentor.demo` | `Password123!` |
| Mentor | Kavya Nair (Product Design) | `kavya@unifiedmentor.demo` | `Password123!` |
| Mentor | Devang Patel (Architecture) | `devang@unifiedmentor.demo` | `Password123!` |
| Mentor | Ritu Kapoor (Brand & Art Direction) | `ritu@unifiedmentor.demo` | `Password123!` |
| Mentor | Sameer Khan (UX Research) | `sameer@unifiedmentor.demo` | `Password123!` |
| Mentor | Neha Joshi (Design Education) | `neha@unifiedmentor.demo` | `Password123!` |
| Admin | Suzal Grover (Platform Admin) | `admin@unifiedmentor.demo` | `Admin@12345` |

The sign-in page shows no demo accounts and no quick-fill buttons; each seeded account above signs in only with its real password. New registrations are always student accounts.

## Appendix B — Seeded dataset

| Table | Records | Details |
| --- | --- | --- |
| `users` | 10 | 4 students (internal role `designer`), 5 mentors (all verified and active), 1 admin |
| `portfolio_items` | 8 | MediTrack, Saffron (UI/UX); Casa Verde, The Reading Room (Architecture); Kalakari (Branding); Paper Planes Quarterly (Editorial Design); FinLit, RailYatri (UI/UX); all public, none flagged |
| `review_requests` | 7 | 2 pending, 1 accepted, 1 declined, 3 completed; 1 follow-up linked to the completed MediTrack review |
| `request_items` | 7 | Projects attached to requests |
| `feedback` | 3 | Overall scores 4, 5, 3 (average 4.0); quality ratings 5, 4, 5 (average 4.67); 0 hidden |
| `alerts` | 4 | 2 project-selected and 2 needs-enhancement alerts sent by mentors to Ananya, Rohan and Meera; 2 unread |

Categories across seeded projects: UI/UX Design 4, Architecture 2, Branding 1, Editorial Design 1. Admin overview shows 100% student engagement because all four seeded students have at least one request.

## Appendix C — Command reference

| Purpose | Command |
| --- | --- |
| Install all dependencies | `npm run install:all` |
| Development (API + Vite) | `npm run dev` |
| Production build of the client | `npm run build` |
| Start production server (port 5000) | `npm start` |
| Reset and reseed demo data | `node server/src/seed.js --force` (or `npm run seed` for non-forced) |
| Run automated API tests | `npm test` |
| Health check | `http://localhost:5000/api/health` |

On Windows PowerShell, use `npm.cmd` if the `npm` shim is blocked; the app is currently running via `node src/index.js` from `server/`.

## Appendix D — Environment quick reference

| Variable | Example | Required |
| --- | --- | --- |
| `NODE_ENV` | `production` | Recommended in production |
| `PORT` | `5000` | No (defaults to 5000) |
| `JWT_SECRET` | 64-char random hex | Yes in production (random fallback warns) |
| `DB_PATH` | `/data/app.db` | No |
| `UPLOADS_DIR` | `/data/uploads` | No |
| `COOKIE_SECURE` | `true` | No (auto in production) |
| `CLIENT_ORIGIN` | `http://localhost:5173` | No |

## Appendix E — Definition of done checklist

| Criterion | Status |
| --- | --- |
| 6–8 interconnected pages (10 screens delivered) | Met |
| Working portfolio upload and review workflow | Met — API + browser verified |
| Realistic portfolio examples (8 case studies, generated cover art) | Met |
| Validation on all inputs with inline errors | Met — Zod + UI mapping |
| Secure authentication (bcrypt, httpOnly JWT, RBAC) | Met — student-only registration, no login bypass, admin-only role management, student-scoped data |
| Responsive UI | Met — 4 breakpoints, fixes applied |
| Tested before submission | Met — 10/10 API test groups + browser walkthrough |
| PRD document | Met — `docs/PRD.md` |
| Detailed project report | Met — this document |
| Live deployed link | Complete — https://unified-mentor-portfolio-review.vercel.app |
