# Project: Unified Mentor — Portfolio Review & Creative Mentorship Platform

| Field | Detail |
| --- | --- |
| Project type | Web application (internship project) |
| Domain | EdTech / Creative careers / Mentorship |
| Tech stack | React 18, Vite, React Router, custom CSS; Node.js 22, Express, `node:sqlite`, Zod, JWT + bcrypt, Multer |
| Status | Feature-complete MVP, tested and running locally |
| Owner | Unified Mentor (project allotted to the intern) |
| Designed & built by | Suzal Grover (concept, interface design & full-stack build) |

---

## 1. Executive summary

Unified Mentor connects aspiring designers, architects and creatives with verified industry professionals who review their portfolios and give structured, actionable feedback. Today most portfolio feedback happens in scattered WhatsApp groups, LinkedIn comments or paid one-off calls, which is unstructured, hard to track and rarely specific.

The platform centralises that loop in one place: designers publish a real case-study portfolio, find a suitable mentor by expertise, send a focused review request, receive a structured critique (strengths, what could be stronger, next steps, resources and an overall score), rate the quality of that feedback, and follow up after revisions. Mentors get a simple review desk; admins get KPIs and moderation tools.

---

## 2. Problem statement

1. **Designers don't know if their portfolio is good enough.** Student and early-career designers lack access to senior practitioners who can point to specific screens, story choices and gaps.
2. **Feedback is unstructured and untracked.** Advice given in chats disappears; there is no record of what was requested, what was suggested, or whether it was acted on.
3. **Mentors lack an easy way to help.** Managing requests, attaching context and writing detailed notes is tedious without a dedicated workflow.
4. **Quality varies.** Without ratings and moderation, low-effort or inappropriate feedback and content can hurt trust.
5. **Opportunity cost.** Portfolios are the primary hiring signal for design internships and first jobs; generic "looks nice" feedback does not improve them.

---

## 3. Goals & success metrics

### Product goals
- Give designers a **shareable, case-study-first portfolio** with zero setup cost.
- Make it easy to **find the right mentor** by expertise, availability, experience and quality rating.
- Standardise feedback into a **repeatable four-part structure** + overall score.
- Close the loop with **quality ratings and follow-ups**.
- Give administrators **visibility and control** over users, portfolio content and feedback.

### Success metrics (KPIs tracked on the admin dashboard)
| KPI | Definition | Seeded baseline / target |
| --- | --- | --- |
| Registered designers | Designer accounts | 4 seeded; growth target +20% monthly |
| Active / verified mentors | Active mentors and admin-verified mentors | 5 seeded, 5 verified |
| Portfolio projects | Total / public / flagged projects | 8 seeded, 8 public |
| Review requests | Total requests and status breakdown | 7 seeded across all states |
| Reviews completed | Feedback records visible on platform | 3 seeded |
| Avg. feedback quality | Mean designer rating of feedback (1–5) | 4.67 seeded; target ≥ 4.2 |
| Avg. portfolio score | Mean overall mentor score (1–5) | 4.0 seeded |
| Designer engagement rate | Designers who sent ≥ 1 request ÷ active designers | 75% seeded |
| Feedback rated | Completed reviews rated by designer ÷ completed | Tracked for quality assurance |

---

## 4. Target users & personas

### 4.1 Designer — "Ananya, 21, final-year interaction design student, Pune"
- Applying for product design internships; has two strong projects but is unsure how to present research and outcomes.
- **Needs:** a public portfolio link, mentors who understand UI/UX hiring, specific notes she can act on this week.
- **Pain points:** vague advice, expensive portfolio reviews, not knowing which mentor fits.

### 4.2 Designer — "Rohan, 23, architectural designer, Mumbai"
- Applying to architecture firms; needs feedback on presentation boards and narrative for adaptive reuse projects.
- **Needs:** discipline-specific mentors, ability to attach multiple boards/projects, follow-ups after revisions.

### 4.3 Mentor — "Kavya, 31, Senior Product Designer, Bengaluru"
- Reviews portfolios as a way to give back; has limited time and wants focused, well-prepared requests.
- **Needs:** clear inbox with request brief and attached projects, ability to decline politely, structured feedback form, record of feedback given and how designers rated it.

### 4.4 Admin — "Unified Mentor platform team"
- **Needs:** at-a-glance platform health, ability to verify mentors, suspend bad actors, remove or flag inappropriate portfolio content, hide low-quality feedback.

---

## 5. Scope

### In scope (delivered)
- Public landing page with live stats and real seeded portfolios.
- Authentication: sign up (designer or mentor), sign in, sign out, role-based sessions.
- Designer dashboard and public shareable portfolio page; portfolio CRUD with cover image upload and privacy toggle; profile editing.
- Mentor directory with search, expertise & availability filters, sorting, detail modal.
- Review request creation (mentor, title, message, focus areas, up to 6 projects), status workflow (pending → accepted → completed; declined; cancelled), follow-ups tied to completed reviews.
- Structured feedback creation by mentors, viewing by both sides, quality rating (1–5 + note) by the designer.
- Admin panel: KPI overview with charts/activity, user verification/suspension, portfolio flag/hide/delete, feedback hide/restore.
- Validation, error handling, loading/empty states, responsive UI, API test suite, seed data and SVG cover art.

### Out of scope (future)
- Real-time chat, video calls, payments/subscriptions, email/push notifications, native mobile apps, organisation accounts, i18n, automated portfolio analytics.

---

## 6. Information architecture & page requirements

### 6.1 Landing (`/`)
- Hero with value proposition, primary CTA (get portfolio reviewed), secondary CTA (become a mentor), trust stats and featured work collage.
- Discipline marquee, three-step "How it works", featured mentors, six real portfolio case studies, testimonials, closing CTA.
- **Acceptance:** stats/featured content load from `GET /api/public/discover`; every CTA routes to sign-up, directory or portfolio; fully responsive.

### 6.2 Login / Register (`/login`)
- Tabbed sign-in and create-account forms; sign-in includes demo account quick-fill buttons (designer, mentor, admin).
- Designer sign-up fields: name, email, password, domain, title, location, skills, experience, portfolio URL, bio.
- Mentor sign-up fields: name, email, password, title, location, experience, company, expertise (multi-select), availability, bio.
- **Validation:** required fields, email format, strong password, domain for designers, at least one expertise area for mentors; server field errors shown inline.
- **Acceptance:** successful login redirects to role home (`/admin` for admin, `/dashboard` otherwise) or a safe `next` path; duplicate emails rejected.

### 6.3 Designer dashboard (`/dashboard`)
- Greeting, primary actions (add project, request review), four stat cards (projects, in-progress reviews, feedback received, avg. mentor score).
- Review requests list, latest feedback cards, profile strength meter with edit shortcut, mini portfolio preview, recommended mentors matched on domain/skills/quality.
- **Acceptance:** all data is scoped to the signed-in designer; links deep-link to requests, feedback and portfolio.

### 6.4 Mentor dashboard (`/dashboard`)
- Availability status pill + inline availability selector and profile edit modal.
- Stats: awaiting response, ready to review, completed reviews, avg. quality rating.
- Pending queue with full brief, focus areas, attached projects and Accept/Decline actions.
- "Ready to review" accepted requests linking to the feedback composer, plus recently completed reviews with designer quality rating.

### 6.5 Portfolio manager (`/portfolio`, designer only)
- Profile strip (avatar, name, domain, title/location/experience, bio, skills) with edit-profile modal.
- Project cards: cover, category, private/flagged badges, title, year, description, tools, and actions (edit, make private/public, external link, delete with confirmation).
- Add/Edit project modal: title, category (8 disciplines), year, duration, description (≥40 chars), role, tools, external URL, cover upload, public/private toggle.
- Share link button copies `/portfolio/u/:id`.
- **Validation:** title 3–100 chars, category enum, description 40–4000 chars, valid URL if present, cover JPG/PNG/WebP/GIF ≤ 5 MB with content signature check.

### 6.6 Public portfolio (`/portfolio/u/:userId`)
- Dark editorial hero: avatar, name, role, location/experience, bio, domain & skills chips, external links, stats (public projects, mentor reviews, average mentor score), share button; owner sees "Edit portfolio".
- Project table of contents and alternating cover/story rows with meta (role, tools, duration, year) and external case-study link.
- **Acceptance:** only public, non-flagged projects of active designers are shown; unknown user → friendly not-found state; no private data (email etc.) exposed.

### 6.7 Mentor directory (`/mentors`)
- Search across name/title/company/location/expertise/skills/bio; expertise filter; availability filter; sort by rating, reviews, experience or name.
- Cards show avatar, verification tick, title/company, location, experience, expertise chips, bio, completed reviews, avg. quality, response time, availability, view-profile and request-review actions.
- Profile modal shows full bio, expertise, tools, four stats and recent reviews given (portfolio score + designer quality rating).
- **Acceptance:** requesting a review as designer opens `/requests?new=1&mentor=ID`; unauthenticated users are sent to login with safe `next`; closed mentors cannot be requested.

### 6.8 Review requests (`/requests`, designer & mentor)
- Status tabs with counts (all, pending, accepted, completed, declined, cancelled).
- Cards show counterpart, title, follow-up tag, status badge, message preview, focus chips, attached project thumbnails and contextual actions (accept/decline, write feedback, view feedback, follow up, send again, view details).
- New request modal: choose open mentor (or locked mentor for follow-up), title, up to 5 focus areas, message (≥20 chars), pick 1–6 projects. Follow-ups are only allowed on completed requests and always go to the same mentor.
- Detail modal: three-step timeline, message, focus areas, attached projects, decline note, link to feedback, cancel for pending/accepted requests.
- **State rules:** only assigned mentor can accept/decline pending requests; only designer can cancel pending/accepted; only accepted requests can receive feedback; feedback submission completes the request.

### 6.9 Feedback (`/feedback`, designer & mentor)
- Designer view: list of received feedback with mentor, request title, overall score, next-steps snippet and quality rating status; opens a full-feedback modal with four sections (strengths, critique, next steps, resources), project links, and an interactive 5-star quality rating with optional note (editable until updated).
- Mentor view: accepted-requests "waiting for your feedback" panel, summary stats, history of feedback given with designer quality ratings, "Write feedback" modal with star score and validated multi-part form.
- **Validation:** overall score 1–5, strengths ≥15 chars, comments ≥30 chars, suggestions ≥15 chars, resources optional ≤1000 chars; hidden feedback is excluded and inaccessible to non-admins.

### 6.10 Admin panel (`/admin`, admin only)
- **Overview:** six KPI cards (designers, mentors, projects, completed reviews, avg. feedback quality, engagement rate), requests-by-status bars, portfolios-by-discipline bars, top mentors, recent activity feed.
- **Users & mentors:** searchable/filterable table with role, profile, activity stats, active/suspended status; verify/unverify mentors, suspend (with confirmation) / reactivate accounts; admin accounts protected.
- **Portfolio content:** search/category/visibility filters; flag with reason (immediately hides from public pages), remove flag, hide/republish, permanently delete.
- **Feedback quality:** filter all/visible/low-rated (≤2)/awaiting rating/hidden; hide or restore feedback with confirmation.
- **Acceptance:** every moderation action persists and is reflected in public/dashboard views and KPI aggregations.

---

## 7. Key user flows

1. **Designer onboarding → review:** Register as designer → dashboard → add project with cover → find mentor via directory → request review with focus areas and project → track request status → read feedback → rate feedback quality → send follow-up after revisions.
2. **Mentor review:** Sign in → dashboard shows pending queue → accept (or decline) request → open accepted item → write structured feedback with score → request becomes completed → later see designer's quality rating.
3. **Admin moderation:** Sign in → `/admin` overview → verify a new mentor → flag/hide inappropriate project with reason → suspend a suspended-account abuser → hide low-quality feedback → restore if appealed.
4. **Public sharing:** Designer copies `/portfolio/u/:id` → visitor opens link → sees hero, stats and full case studies → sign-in prompt routes mentors/designers appropriately.

---

## 8. Data model (SQLite)

- **users:** `id`, `name`, `email` (unique, case-insensitive), `password_hash`, `role` (`designer|mentor|admin`), `title`, `bio`, `location`, `domain`, `experience_years`, `skills`, `expertise`, `company`, `availability` (`open|limited|closed`), `response_time`, `portfolio_url`, `linkedin_url`, `is_active`, `is_verified`, `created_at`.
- **portfolio_items:** `id`, `user_id` → users, `title`, `category`, `description`, `role`, `tools`, `project_url`, `year`, `duration`, `image_url`, `is_public`, `is_flagged`, `flag_reason`, `created_at`, `updated_at`.
- **review_requests:** `id`, `designer_id` → users, `mentor_id` → users, `title`, `message`, `focus_areas`, `status` (`pending|accepted|declined|completed|cancelled`), `mentor_note`, `follow_up_of` → review_requests, `created_at`, `updated_at`.
- **request_items:** composite key (`request_id`, `item_id`) linking requests to attached portfolio projects (deleted with either).
- **feedback:** `id`, `request_id` (unique) → review_requests, `mentor_id`, `designer_id`, `overall_rating` (1–5), `strengths`, `comments`, `suggestions`, `resources`, `quality_rating` (1–5 nullable), `quality_note`, `rated_at`, `is_hidden`, `created_at`.

Derived metrics such as mentor completed reviews, average quality, average portfolio score and active requests are computed from feedback/requests so there is a single source of truth.

---

## 9. Non-functional requirements

| Area | Requirement |
| --- | --- |
| Security | Bcrypt password hashing, JWT in httpOnly cookie, role + ownership checks on every endpoint, Helmet/CSP, rate limiting, upload MIME + magic-byte checks, 5 MB limit, parameterised SQL |
| Validation | Zod on all inputs; 422 responses with per-field messages mapped to inline UI errors; friendly 409/403 messages |
| Usability | Clear empty/loading/error states, confirmation before destructive actions, toast feedback, keyboard-dismissible modals with focus management, ARIA roles/labels |
| Accessibility | Semantic headings/landmarks, focus-visible styles, labelled form fields, `aria-live` toasts, star rating radiogroup, reduced-motion support |
| Responsiveness | Mobile-first breakpoints (1080/960/760/600 px) with collapsible navigation, stacked grids, scrollable tables, bottom-sheet modals on phones |
| Performance | Vite production bundle (~317 kB JS / ~78 kB CSS), compression, immutable asset caching, lazy-loaded cover images, SQLite indexes on foreign keys |
| Maintainability | Modular routes/middleware/services, shared constants, single CSS design system with tokens, seeded demo data, automated API tests |
| Compatibility | Modern evergreen browsers; Node.js ≥ 22.5 (built-in SQLite) |

---

## 10. Visual design direction

- **Mood:** warm editorial magazine — the seriousness of a printed portfolio review with a friendly, contemporary feel.
- **Palette:** paper `#F7F3EC`, ink `#221D18`, burnt coral `#D9572B`, sage `#2F7D6B`, gold `#D99A2B`, status greens/ambers/reds.
- **Typography:** Fraunces (display serif for headings, italic accents) + Inter (UI/body).
- **Components:** pill buttons, rounded 18–24 px cards, soft layered shadows, chips/tags, star ratings, dark hero bands, generous whitespace, custom generated SVG artwork for every seeded project.
- **Tone of voice:** direct, encouraging, specific ("Your work deserves a second pair of eyes", "Feedback that changes the work").

---

## 11. Testing & quality assurance

- **Automated API tests** (`npm test`): 7 suites, 100% passing, covering health/discovery, auth & RBAC, registration validation, portfolio upload + validation + ownership, full request/feedback/rating/follow-up lifecycle, admin moderation and directory filtering.
- **Manual browser verification:** landing, login (all three roles), designer dashboard, portfolio manager, public portfolio, mentor directory, new-request modal, mentor dashboard and all four admin tabs were exercised in the running production build; console remained free of application errors beyond the expected unauthenticated `/auth/me` 401 probe.
- **Seed reset:** `npm run seed -- --force` restores a clean demo state.

---

## 12. Delivery plan / milestones (actual)

| Phase | Scope | Status |
| --- | --- | --- |
| 1. Discovery & planning | Requirements extraction, sitemap, data model, API contract | Done |
| 2. Backend foundation | DB schema, seed + SVG artwork, auth, validation, uploads, routes | Done |
| 3. Frontend application | Landing, auth, dashboards, portfolio, directory, requests, feedback, admin | Done |
| 4. Design system & responsive polish | CSS tokens, components, mobile breakpoints | Done |
| 5. QA | API test suite, browser walkthrough, bug fixes | Done (7/7 tests passing) |
| 6. Docs & deployment readiness | README, PRD, Dockerfile, Render blueprint | Done |
| 7. Public deployment | Live URL on hosting account | Pending owner's hosting credentials |

---

## 13. Risks & mitigations

| Risk | Mitigation |
| --- | --- |
| Low-quality or abusive feedback | Structured required sections, minimum lengths, designer quality ratings, admin hide/restore |
| Inappropriate portfolio uploads | Cover validation (type, size, signature), admin flag with reason, hide, delete |
| Fake mentors | Admin verification tick; only verified mentors show the badge; admin can unverify |
| Account abuse | Rate-limited auth, strong password policy, admin suspend/reactivate with immediate session rejection |
| File upload attacks | MIME allow-list + magic-byte verification + random filenames + 5 MB cap + non-executable static serving + CSP |
| SQLite limits at scale | Indexed schema, clean data layer; documented PostgreSQL migration path |

---

## 14. Future enhancements

1. Email/in-app notifications and weekly mentor digest.
2. Inline comments on specific project images / annotated feedback.
3. Mentor calendar and paid priority reviews.
4. Public mentor reviews and richer analytics for designers (portfolio views, request conversion).
5. PostgreSQL + object storage for multi-instance production scale.
6. AI-assisted feedback drafting and portfolio summaries as a mentor productivity aid.
