# SkillDNA AI — Hackathon Demo Guide

> **Problem Statement:** PS 08 — SecondMission: Skills-to-Career Transition for Veterans
> **One-liner:** SkillDNA AI turns non-sensitive military experience into explainable civilian skills, career paths, skill-gap plans, and resumes — with a human verification step at every stage.

This guide is everything needed to run the project confidently in front of judges: setup, credentials, a timed walkthrough, the demo-data inventory, architecture, and talking points.

---

## 1. Run the Demo in 60 Seconds

```bash
npm install
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:3001
- No database or API keys are required. With no Supabase credentials present, the app automatically starts in **Demo Mode** with fictional data and deterministic AI.

Verify the backend is in demo mode:

```bash
curl http://localhost:3001/api/auth/mode
# {"success":true,"data":{"isDemoMode":true,"aiConfigured":false,"aiProvider":"demo-deterministic"}}
```

### Demo credentials

| Role | Email | Password |
|---|---|---|
| Veteran (main demo) | `alex.morgan@demo.skilldna.local` | `VeteranDemo!2026` |
| Admin | `admin@demo.skilldna.local` | `AdminDemo!2026` |

The login page has **Fill Veteran Demo** and **Fill Admin Demo** buttons, so you never have to type credentials on stage.

### Reset the demo

Demo data lives in memory on the API server. To reset everything to the seeded state, stop and restart `npm run dev` (or just the API process). Accounts you registered during testing will be cleared.

---

## 2. What Is Real vs. Simulated

Be transparent — it builds credibility with judges.

| Area | In this demo |
|---|---|
| Auth, sessions, role guards | **Real** — bcrypt password hashing, HMAC-signed session tokens, server-side logout revocation, admin role checks |
| SkillDNA analysis | **Real pipeline, deterministic engine** — no external AI key, so a rule-based analyzer produces input-aware results. With `GEMINI_API_KEY` set, the same routes call Gemini |
| Career matching, skill gaps, resume drafting | **Real logic**, deterministic in demo mode, strictly based on verified user data |
| Mentors, opportunities, users | **Fictional seed data**, clearly labelled `(Demo)` / `(Fictional)` |
| Job placement | **Never promised** — career paths are framed as suggestions, not live vacancies |
| Persistence | In-memory in demo mode; Supabase/PostgreSQL when configured |
| PDF export | **Real** client-side `jsPDF` generation |

---

## 3. Demo Data Inventory (Alex Morgan)

Alex is a fictional veteran with 12 years of operations and administrative supervision experience.

| Asset | Seeded content |
|---|---|
| Profile | Alex Morgan, 12 yrs, Operations & Logistics Management |
| Experience | 1 analyzed record with non-sensitive description and 4 existing skills |
| SkillDNA | **7 nodes**: 5 approved, 2 pending review (`Logistics & Supply Flow`, `Administrative Governance`) |
| Career matches | **4 paths**: Operations Coordinator **91%** (preferred), Logistics Coordinator 87%, Project Coordinator 84%, Administrative Manager 82% |
| Skill gap | Operations Coordinator report, **78% readiness**, 4 matched skills, 2 improvement areas, optional qualifications |
| Roadmap | 3 milestones: 1 completed, 1 in progress (60%), 1 not started |
| Resume | 1 saved "Operations Coordinator — Civilian Resume (Demo)" |
| Mentors | 3 fictional mentors: 2 verified, 1 pending admin verification |
| Opportunities | 5 fictional listings across Apprenticeships, Training, Employment, Certifications, Reskilling; 1 saved |
| Notifications | 2 unread (demo-mode notice + 2 skills pending review) |
| Admin queue | 1 open content report to resolve during the admin demo |

**Admin account:** Jordan Vance (Admin) — sees platform stats, all users, mentor verification queue, opportunity CRUD, reports, and audit logs.

---

## 4. The 10-Minute Live Script

Times are cumulative. Exact button labels are in **bold**. If you fall behind, use the 3-minute path in section 5.

### 0:00 — Landing page (30s)
Open http://localhost:5173.

Say: *"Veterans have the skills. What they lack is the civilian vocabulary and a verifiable map. SkillDNA AI is that translation layer — privacy-first, explainable, and built so the veteran approves every claim."*

Point out the four-step story: share experience → discover transferable skills → explore career paths → build the future.

### 0:30 — Login (15s)
Click **Sign In**, then **Fill Veteran Demo**, then **Sign In**.

Say: *"One click loads our fictional veteran, Alex Morgan. In production this is Supabase auth; today everything runs locally with signed demo sessions."*

### 0:45 — Dashboard (45s)
Land on **Welcome back, Alex Morgan**.

Highlight:
- The **Recommended Next Step** banner (the app actively guides the journey).
- The five status cards and top transferable skills.
- **Transition Bridge** as the guided six-phase journey.

Say: *"This is not a dashboard of dead charts — every card is an action that moves the transition forward."*

### 1:30 — Transition Bridge (45s)
Open **Transition Bridge** from the sidebar.

Show the six phases, overall progress, and the next-action card. Say: *"The platform models transition as a sequence, not a one-off report. It tells the veteran exactly what to do next."*

### 2:15 — SkillDNA (60s)
Open **SkillDNA Profile**.

- Show the interactive 3D network, then click **2D Accessible View** to show the accessible fallback.
- Point at the two **pending** nodes and approve one, e.g. **Approve** on *Logistics & Supply Flow*.
- Click **Save Verified Profile**.

Say: *"Every node has an explanation, supporting experience, a suggested civilian competency, and a confidence estimate. Nothing is auto-added to a resume until the veteran verifies it. That's the trust layer."*

### 3:15 — Skill Translator (45s)
Open **Skill Translator**. Click an example prompt, then **Translate**.

Show the before/after: civilian title, industries, responsibilities, resume wording, and evidence suggestions.

Say: *"This is the moment veterans recognize themselves. The same work, described in the language hiring managers search for."*

### 4:00 — Skill Evidence Builder (30s)
Open **Skill Evidence**.

Pick a skill and show the example achievement, evidence suggestions, and resume-ready wording. Use **Copy** to show it is practical.

### 4:30 — Career Match (60s)
Open **Career Match**.

- Show the ranked matches with scores and "why it matches".
- Click **Compare**, select two paths, and show the side-by-side view.
- Click **Set Preferred** on Operations Coordinator if it is not already preferred.

Say: *"Scores are explainable, not a black box: they are built from verified skills, gaps, and target-role requirements. The app never implies a guaranteed job."*

### 5:30 — Skill Gap (45s)
Open **Skill Gap Analysis**, keep Operations Coordinator, and run the analysis.

Show **78% readiness**, matching vs. developing skills, optional qualifications, and suggested learning areas.

Say: *"The gap report separates what Alex already has from what is genuinely worth learning — and labels optional credentials as optional."*

### 6:15 — Learning Roadmap (30s)
Click **Build Learning Roadmap**.

Show the three milestones, durations, resources, and notes. Click **Mark Completed** on one item to show live progress updates.

### 6:45 — Resume Builder (60s)
Open **Resume Builder**.

- Click **AI Draft from Verified Skills**.
- Show that only verified skills and saved experience appear.
- Click **Save Resume**, then export the **PDF**.

Say: *"The resume generator is constrained to verified data. It cannot invent a certification or a deployment. That constraint is the product."*

### 7:45 — Career Readiness (30s)
Open **Career Readiness** and generate the report.

Show the six-dimension radar chart, overall score, and recommendations.

### 8:15 — Mentorship (30s)
Open **Mentorship**.

Filter by expertise, open a mentor, and send a request (goal + topics + introduction). Show the confirmation toast and the request in the list.

### 8:45 — Opportunities (30s)
Open **Opportunities**.

Filter by category, save a listing, and report one. Say: *"Saved pathways and moderation are built in, because discovery without trust is noise."*

### 9:15 — Settings & privacy (30s)
Open **Settings**.

Show notification/privacy toggles, **Export My Data (JSON)**, and the account-deletion request flow. Mention server-side logout revocation.

### 9:45 — Admin console (60s)
Sign out, then log in with **Fill Admin Demo**.

Open **Admin**.

- Show platform stats and the user list.
- Verify the pending mentor (Priya Nair).
- Resolve the open content report.
- Create or remove a demo opportunity.
- Point at the audit log.

Say: *"The same platform supports the operators: verification queues, moderation, listings, and an audit trail."*

### 10:45 — Close (30s)
Return to the landing page or dashboard.

Say: *"SkillDNA AI is a complete transition workflow: discover, verify, translate, target, upskill, prove, and connect. It runs today with zero external dependencies, and switches to Supabase and Gemini through configuration alone."*

---

## 5. Three-Minute Path (Judges in a Hurry)

1. **Landing** — 15s pitch.
2. **Login → Fill Veteran Demo** — 10s.
3. **Dashboard → Transition Bridge** — 20s: show the guided journey.
4. **SkillDNA** — 40s: 3D/2D toggle, approve a pending node.
5. **Career Match → Compare** — 30s: explainable scores.
6. **Skill Gap → Build Learning Roadmap** — 30s: readiness + next steps.
7. **Resume Builder → AI Draft → PDF** — 35s: verified-data-only resume.
8. **Admin console** — 30s: verification + moderation + audit log.

---

## 6. Architecture

```
React 18 + Vite + Tailwind (port 5173)
        │  fetch /api (token in Authorization header)
        ▼
Express + TypeScript API (port 3001)
        │
        ├── Zod validation + sensitive-term guardrails
        ├── requireAuth / requireAdmin middleware
        ├── rate limiting (auth + AI routes)
        ├── AI service ──► deterministic demo engine
        │                 └► Gemini (when GEMINI_API_KEY is set)
        └── data service ─► in-memory demo store (DEMO_MODE)
                            └► Supabase/PostgreSQL (when configured)
```

**Frontend:** React 18, Vite, TypeScript, Tailwind CSS, React Router, React Hook Form, Recharts, Three.js / React Three Fiber, jsPDF, react-hot-toast.

**Backend:** Node.js, Express, TypeScript, Zod, bcryptjs, Helmet, CORS allowlist, express-rate-limit, Supabase JS, Google Generative AI SDK.

**Data model:** profiles, experiences, user skills (SkillDNA nodes), career matches, skill-gap reports, roadmaps + items, resumes, mentors, mentorship requests, opportunities, saved opportunities, notifications, reports, audit logs.

---

## 7. Why This Wins (Talking Points)

- **Trust by design:** human verification gates every AI claim; resumes are generated only from verified data.
- **Explainability:** each skill and career match carries reasons, evidence, confidence, and next steps.
- **Safety:** sensitive-term guardrails block classified/operational language; privacy settings, export, and deletion workflows are first-class.
- **End-to-end, not a demo stub:** auth, role guards, moderation, audit logs, PDF export, rate limits, tests, and a production build all work.
- **Honest AI:** demo mode is clearly labelled and deterministic, so the demo never depends on network luck.
- **Config-switchable:** the same codebase runs on Supabase + Gemini by adding environment variables.

### Likely judge questions

**"Is the AI real?"**
The pipeline is real and provider-agnostic. In demo mode it uses a deterministic analyzer so results are reproducible; setting `GEMINI_API_KEY` and `AI_PROVIDER=gemini` switches the same routes to Gemini. Every response carries an `isSimulated` flag and disclaimer.

**"How do you prevent hallucinated resumes?"**
The resume generator only reads verified skills, saved experience, and profile data. The UI and API both label AI output and require user review.

**"What about privacy and classified information?"**
Inputs are screened for sensitive/operational terms before analysis. The app stores only what the user enters, supports JSON export, privacy toggles, and account-deletion requests. Demo data is entirely fictional.

**"How does this scale beyond a hackathon?"**
Supabase/PostgreSQL with RLS migrations, stateless JWT auth, role-based admin, rate limiting, and a clean service layer. The AI provider is swappable.

**"What is the business model?"**
Partnerships with transition programs, workforce agencies, and employers; premium mentorship/employer discovery; anonymized aggregate skills insights (opt-in only).

---

## 8. Pre-Demo Checklist

- [ ] `npm install` completed.
- [ ] `npm run dev` running; both ports respond.
- [ ] `curl http://localhost:3001/api/auth/mode` shows `demo-deterministic`.
- [ ] Log in once with each demo account to warm the app.
- [ ] Browser zoom at 100%, window at least 1280px wide.
- [ ] Restart the API if you mutated demo data during rehearsal.
- [ ] Have the PDF export folder open (optional).
- [ ] Keep a backup terminal with `npm run dev` ready.

### Troubleshooting

| Symptom | Fix |
|---|---|
| Port already in use | Stop the old process or change `PORT` / Vite port |
| "Too many authentication attempts" | Auth rate limit (40 / 15 min). Restart the API to clear it |
| Login succeeds but pages 401 | Restart API and log in again (demo tokens are signed with the running process) |
| Data looks edited | Restart the API to re-seed demo data |
| Blank 3D view | Use **2D Accessible View**; WebGL may be unavailable in some environments |
| PDF does not download | Allow downloads for localhost; try Chrome |

---

## 9. Quality Gates

```bash
npm run typecheck   # frontend + server TypeScript
npm run lint        # ESLint, zero warnings
npm test            # 11 API + AI-service tests
npm run build       # production client + server build
```

All four pass on the current codebase. The demo has also been exercised end-to-end in headless Chrome with zero console errors across every route and the full new-user journey (register → analyze → verify → match → gap → roadmap → resume → mentorship → opportunities → settings → logout → re-login → admin).
