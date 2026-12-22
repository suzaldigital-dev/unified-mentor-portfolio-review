# Unified Mentor — Portfolio Review & Creative Mentorship Platform

A full-stack internship project for **Unified Mentor**: designers and architects upload real portfolio case studies, get matched with verified professional mentors, and receive structured, actionable feedback. Mentors manage a review queue, share multi-part feedback, and collect quality ratings; admins monitor KPIs and moderate content and accounts.

Built with **React 18 + Vite + React Router** on the front end and **Node.js + Express + built-in `node:sqlite`** on the back end. No native compilation or external database is required.

> **Concept, interface & full-stack build by [Suzal Grover](https://github.com/suzaldigital-dev)**

> **Live demo:** https://unified-mentor-portfolio-review.vercel.app
> **Source:** https://github.com/suzaldigital-dev/unified-mentor-portfolio-review
>
> Register from `/login` to create a **student** account. Mentor and admin roles are assigned only by an admin from the admin panel. The seeded platform admin is `admin@unifiedmentor.demo` / `Admin@12345` (override with `ADMIN_EMAIL` / `ADMIN_PASSWORD` before first seed) — no demo accounts are shown on the login page.

## Quick start

> Requires **Node.js 22.5+** (uses the built-in `node:sqlite` module).

```bash
npm run install:all   # installs root, server and client dependencies
npm run dev           # API on http://localhost:5000 + Vite on http://localhost:5173
```

Or run the single-service production build locally:

```bash
npm run install:all
npm run build         # builds client/dist
npm start             # serves API + built SPA at http://localhost:5000
```

On first start the server automatically creates `server/data/app.db` and seeds demo users, portfolio projects, review requests and feedback (plus custom SVG cover art). To reset everything:

```bash
npm run seed -- --force
```

## Access control & seeded accounts

- **Public registration creates students only.** The sign-up form has no role selector, and the API ignores any injected `role` or mentor-only field. The new account is always stored as a student. Only name, email and password are required — title, domain, location and the other profile fields are optional so sign-up never fails with avoidable 422 validation errors.
- **Only admins assign roles.** The admin panel lists every account with its role, lets the admin search all students, mentors and admins, and promote or demote any other account between student, mentor and admin. Admins cannot change their own role, the last admin cannot be demoted, and admin accounts cannot be suspended.
- **Students see only their own data.** Requests, feedback, portfolio items and alerts are scoped to the signed-in student on the server.
- **Mentors and admins review projects.** Mentors (for requests assigned to them) and admins can accept/decline requests, write feedback and send alerts to students — for example "Your project has been selected" or "Enhancement needed on your project".
- **No demo credentials are shown in the UI.** The seeded accounts below exist for local development and evaluation and still require their real passwords. Passwords are hashed with bcrypt.

| Role | Name | Email | Password |
| --- | --- | --- | --- |
| Student | Ananya Sharma (UI/UX) | `ananya@unifiedmentor.demo` | `Password123!` |
| Student | Rohan Mehta (Architecture) | `rohan@unifiedmentor.demo` | `Password123!` |
| Student | Meera Iyer (Brand/Graphic) | `meera@unifiedmentor.demo` | `Password123!` |
| Student | Arjun Verma (Product) | `arjun@unifiedmentor.demo` | `Password123!` |
| Mentor | Kavya Nair (Product Design) | `kavya@unifiedmentor.demo` | `Password123!` |
| Mentor | Devang Patel (Architecture) | `devang@unifiedmentor.demo` | `Password123!` |
| Mentor | Ritu Kapoor (Brand) | `ritu@unifiedmentor.demo` | `Password123!` |
| Mentor | Sameer Khan (UX Research) | `sameer@unifiedmentor.demo` | `Password123!` |
| Mentor | Neha Joshi (Design Education) | `neha@unifiedmentor.demo` | `Password123!` |
| Admin | Suzal Grover (Platform Admin) | `admin@unifiedmentor.demo` | `Admin@12345` |

## Pages / modules

| Route | Access | What it does |
| --- | --- | --- |
| `/` | Public | Marketing landing page with live platform stats, featured mentors and real seeded portfolios |
| `/login` | Public | Sign in / create a student account (no role selector, no demo buttons), inline validation |
| `/dashboard` | Student, Mentor, Admin | Role-specific dashboard: students see their own stats, alerts from mentors, requests, feedback and profile strength; mentors see inbox, queue, completed reviews; admins get a platform summary |
| `/portfolio` | Student | Portfolio manager: add/edit/delete projects, upload covers, toggle visibility, edit profile, share public link |
| `/portfolio/u/:userId` | Public | Shareable public portfolio with hero, table of contents and full case-study write-ups |
| `/mentors` | Public | Mentor directory with search, expertise/availability filters, sorting, profile detail modal and review request CTA |
| `/requests` | Student, Mentor, Admin | Students: requests with filters, new-request modal, detail timeline, cancel, follow-ups. Mentors and admins: accept/decline, write feedback, send alerts ("Project selected" / "Needs enhancement" / general update) |
| `/feedback` | Student, Mentor, Admin | Students: read structured feedback, rate its quality. Mentors and admins: accepted requests awaiting feedback, write-feedback form, feedback history |
| `/admin` | Admin | Overview KPIs & charts/activity; full people directory showing admins, mentors and students with search, role promotion/demotion and alerts; portfolio flag/hide/delete; feedback hide/restore |

## Repository structure

```text
.
├─ client/                  React + Vite SPA
│  ├─ src/
│  │  ├─ App.jsx            Routes, role-protected layout, navbar/footer
│  │  ├─ auth.jsx           Auth context (session bootstrap, login, register, logout)
│  │  ├─ api.js             Fetch wrapper with error/field handling
│  │  ├─ ui.jsx             Design-system primitives (Modal, Toast, Stars, Cover, …)
│  │  ├─ constants.js       Shared domains, expertise, focus areas, status metadata
│  │  ├─ studio.css       Studio OS theme system (dark carbon + light mode, components)
│  │  └─ pages/             Landing, Login, Dashboard, Portfolio, PublicPortfolio,
│  │                        Mentors, Requests, Feedback, Admin
│  └─ vite.config.js        Dev proxy: /api + /uploads → localhost:5000
├─ server/                  Express REST API
│  ├─ src/
│  │  ├─ app.js             Helmet CSP, rate limiting, routes, static SPA serving
│  │  ├─ db.js              SQLite schema (users, portfolio_items, review_requests,
│  │  │                     request_items, feedback, alerts)
│  │  ├─ seed.js / covers.js  Demo data and locally generated SVG cover art
│  │  ├─ middleware/        Auth/RBAC, validation, uploads, errors
│  │  ├─ routes/            auth, mentors, public, portfolio, requests, feedback, alerts, admin
│  │  └─ services/          Mentor directory querying & stats
│  └─ tests/api.test.js     End-to-end API tests (node:test + supertest)
├─ docs/PRD.md              Product requirements document
├─ api/index.js             Vercel serverless entry (cold-start seed + Express app)
├─ vercel.json              Vercel build/rewrite configuration
├─ deploy/Dockerfile        Container image for VPS / Render
└─ package.json             Root scripts (dev, build, start, seed, test)
```

## API overview

All endpoints are prefixed with `/api`. Authentication uses a signed JWT stored in an **httpOnly, SameSite=Lax cookie** (`um_session`); browsers never expose the token to JavaScript.

| Method & path | Auth | Purpose |
| --- | --- | --- |
| `GET /health` | Public | Liveness check |
| `GET /public/discover` | Public | Landing stats, featured mentors & portfolios |
| `POST /auth/register` | Public | Create a **student** account only (role is always `designer`; mentor/admin fields ignored; Zod + bcrypt) |
| `POST /auth/login` / `POST /auth/logout` | Public / Any | Session sign-in / sign-out |
| `GET /auth/me` | Any | Current session user |
| `PATCH /auth/profile` | Any | Update own profile fields (role cannot be changed) |
| `GET /mentors`, `GET /mentors/:id` | Public | Directory search/filter/sort and full mentor profile |
| `GET /portfolio/mine` | Student | Own projects (incl. private/flagged) |
| `POST /portfolio`, `PATCH /portfolio/:id`, `DELETE /portfolio/:id` | Student (owner) | Manage projects; multipart cover upload |
| `GET /portfolio/public/:userId` | Public | Public projects + review score stats for a student |
| `POST /requests` | Student | Send a review request or follow-up |
| `GET /requests`, `GET /requests/:id` | Student (own) / Mentor (assigned) / Admin (all) | List and view request details |
| `PATCH /requests/:id/status` | Mentor (assigned) or Admin (accept/decline) / Student (cancel) | State transitions with role checks |
| `POST /feedback` | Mentor (assigned, accepted request) or Admin | Structured feedback; marks request completed |
| `GET /feedback`, `GET /feedback/:id` | Student (own) / Mentor (involved) / Admin (all) | Feedback list / full feedback |
| `POST /feedback/:id/rate` | Student (recipient) | 1–5 quality rating + optional note |
| `GET /alerts` | Student (own) / Mentor (sent) / Admin (all) | Alerts inbox/list with unread count |
| `POST /alerts` | Mentor (linked student/request) or Admin | Send `selected`, `enhancement` or `general` alert to a student |
| `PATCH /alerts/:id/read`, `POST /alerts/read-all` | Student (own) | Mark alerts as read |
| `GET /admin/stats`, `/admin/users`, `/admin/portfolio`, `/admin/feedback` | Admin | KPIs, people directory with role counts, portfolio/feedback management lists |
| `PATCH /admin/users/:id` | Admin | Promote/demote roles (student ↔ mentor ↔ admin), verify/unverify mentors, suspend/reactivate accounts |
| `PATCH /admin/portfolio/:id`, `DELETE /admin/portfolio/:id` | Admin | Flag/unflag, hide/republish, delete projects |
| `PATCH /admin/feedback/:id` | Admin | Hide/restore feedback |

Validation errors return `422 { error, fields: { field: message } }`; other errors return `{ error }` with an appropriate status.

## Security & validation

- Passwords hashed with **bcrypt** (cost 11); password policy enforced server-side (8–72 characters, no forced character classes so ordinary passphrases work).
- JWT in httpOnly cookie; `secure` + `sameSite` in production; suspended users are rejected on every request.
- Role-based authorisation middleware on every sensitive route, plus ownership checks for portfolio items, requests and feedback.
- **Zod** schemas validate every request body; field-level errors are surfaced inline in the UI.
- Cover uploads: single image, max **5 MB**, JPG/PNG/WebP/GIF only, **magic-byte verification** of the actual file contents; orphan files are removed on failure and replaced/deleted covers are cleaned up.
- **Helmet** security headers with a restrictive Content Security Policy; no inline scripts.
- Rate limiting on `/api` and stricter limits on login/register.
- Parameterised SQL throughout; no string-built queries with user input.
- Files are served from `/uploads` with 404 JSON for unknown files; seed artwork is generated locally (no external image hotlinking).

## Testing

```bash
npm test
```

`server/tests/api.test.js` runs 10 test groups against an isolated temporary SQLite database and uploads directory covering: public discovery, auth & RBAC, registration validation, student-only registration and role-injection resistance, login/session bypass rejection, portfolio upload/validation/authorisation, the full request → accept → feedback → quality rating → follow-up lifecycle, admin moderation (KPIs, searchable role directory, promotion/demotion and self/last-admin guards, admin review + feedback, flags, feedback hiding, suspensions), mentor directory filtering/sorting, and student alerts (send/list/read scoping). All tests pass.

## Environment variables

| Variable | Default | Notes |
| --- | --- | --- |
| `PORT` | `5000` | API / production web server port |
| `NODE_ENV` | development | Set to `production` when deployed |
| `JWT_SECRET` | dev fallback | **Required in production** (min. 32 random chars). Without it a random secret is generated per boot |
| `DB_PATH` | `server/data/app.db` | SQLite file path (use a persistent disk in production) |
| `UPLOADS_DIR` | `server/uploads` | Cover image directory (use a persistent disk in production) |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed origin for dev CORS/cookies if the client is hosted separately |
| `ADMIN_EMAIL` | `admin@unifiedmentor.demo` | Seed email for the first admin account (only used when seeding an empty database) |
| `ADMIN_PASSWORD` | `Admin@12345` | Seed password for the first admin account (override in real deployments) |

See `server/.env.example`.

## Deployment

The app is designed as a **single Node service** that serves both `/api` and the built React SPA (`client/dist`).

### Vercel (live deployment)

The repository is deployed at **https://unified-mentor-portfolio-review.vercel.app** using the serverless entry `api/index.js` and `vercel.json`:

- `installCommand`: `npm run install:all`, `buildCommand`: `npm run build`, output `client/dist`
- `api/index.js` seeds the SQLite database on cold start and exports the Express app
- All `/api/*` and `/uploads/*` requests are rewritten to the function; everything else serves the SPA
- `JWT_SECRET` is configured in the Vercel project (Production)

To deploy your own copy: import the GitHub repo in Vercel (framework preset: **Other**), add `JWT_SECRET` (32+ random chars), and deploy. On Vercel the serverless filesystem is read-only except `/tmp`, so the SQLite database and uploaded covers are stored in `/tmp/unified-mentor/` and are **ephemeral** — demo data automatically reseeds on cold start, but user-created changes may reset. For durable persistence use Render or Docker with a persistent disk (below).

### Render (blueprint)

1. Push this repository to GitHub.
2. In Render, choose **New → Blueprint** and select the repo — `render.yaml` provisions a Node web service with a persistent disk mounted at `/data`, runs the install/build step, and starts the server.
3. Set `JWT_SECRET` (the blueprint can generate one) and any custom domain. Render supplies `RENDER_EXTERNAL_URL` and terminates TLS, so secure cookies work automatically.
4. First boot seeds the database automatically on the persistent disk.

### Docker (any VPS / container host)

```bash
docker build -f deploy/Dockerfile -t unified-mentor .
docker run -d -p 5000:5000 \
  -e NODE_ENV=production \
  -e JWT_SECRET="$(openssl rand -hex 32)" \
  -v unified_mentor_data:/data \
  --name unified-mentor unified-mentor
```

Then open `http://localhost:5000` (or put a TLS-terminating reverse proxy in front for production).

> The `Dockerfile` lives in `deploy/` so Vercel (which auto-detects Dockerfiles) does not build the project as a container instead of the serverless function.

## Design notes

Studio OS visual language: carbon dark surfaces with an acid-lime accent, mono labels and a display sans; an optional porcelain/electric-cobalt light theme is available from the navbar (persisted in `localStorage` under `um-theme`). Loaded from Google Fonts with system fallbacks. Layouts are responsive from 360 px phones to wide desktops, with keyboard-accessible modals, focus-visible rings, ARIA labels/roles on tabs, dialogs, ratings and live regions, and reduced-motion support.

## Known limitations / next steps

- SQLite single-file storage is ideal for a demo/small deployment; for multi-instance scale, migrate to PostgreSQL.
- Email notifications (new request, feedback ready, new alert) are not sent — state is shown in-app on dashboards; the alerts inbox is the in-app notification channel.
- Payments/scheduling and real-time chat are outside this internship scope.
