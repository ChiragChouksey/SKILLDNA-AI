# SkillDNA AI — From Service to Success

**Problem Statement:** PS 08 — SecondMission: Skills-to-Career Transition for Veterans.

SkillDNA AI is a full-stack AI-powered career intelligence and transition platform that helps military veterans translate non-sensitive military experience into explainable civilian competencies, career pathways, skill gap analyses, personalized learning roadmaps, and civilian-friendly resumes.

## Core Capabilities

- **SkillDNA Engine & 3D Network:** Translates non-sensitive descriptions into structured civilian competencies with explanations, supporting experience quotes, model confidence estimates, user approve/reject/edit verification, interactive Three.js / React Three Fiber 3D network, and accessible 2D fallback.
- **Career Intelligence & Skill Gap Analysis:** Recommends civilian job families (explicitly framed as suggested paths, not live vacancies), compares paths side-by-side, and visualizes matching vs. developing skills with Recharts.
- **Personalized Learning Roadmap:** Tracks learning objectives, suggested activities, estimated durations, study notes, and milestone progress.
- **Civilian Resume Builder:** Generates summaries and civilian bullets strictly from user-verified data (never inventing credentials), supports multiple templates, live preview, save/reopen, and PDF export via `jsPDF`.
- **Mentorship & Opportunities Discovery:** Searchable, filterable mentor profiles and opportunities with save/report workflows.
- **Security & Privacy First:** Helmet headers, CORS allowlist, rate limiting on auth & AI routes, Zod validation, sensitive-term guardrails, server-side ownership checks, role-based admin authorization, Supabase RLS migrations, data export, and account deletion request workflow.

## Hackathon Demo

**Everything runs with zero external services.** With no Supabase credentials present, the API automatically starts in Demo Mode with fictional seed data and a deterministic AI engine.

- **Demo Veteran:** `alex.morgan@demo.skilldna.local` / `VeteranDemo!2026`
- **Demo Admin:** `admin@demo.skilldna.local` / `AdminDemo!2026`
- The login page includes **Fill Veteran Demo** and **Fill Admin Demo** buttons.

For the full stage script, demo-data inventory, architecture, talking points, and troubleshooting, see **[docs/DEMO_GUIDE.md](docs/DEMO_GUIDE.md)**.

## Demo Mode & Fictional Credentials

When Supabase credentials (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) are omitted, the backend runs in **DEMO MODE** with fictional sample data and deterministic input-aware AI translation.

Demo data is held in memory: restart the API to reset it to the seeded state. Demo sessions are HMAC-signed; logging out revokes the token server-side, and changing a password invalidates previously issued sessions.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional: Copy `.env.example` to `.env` and add Supabase and/or Gemini API credentials.
   ```bash
   cp .env.example .env
   ```
3. Run development servers (Express API on `:3001` and Vite frontend on `:5173`):
   ```bash
   npm run dev
   ```
4. Run typechecks, linter, tests, and production build:
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

## Database Setup (Supabase PostgreSQL)

See [supabase/README.md](supabase/README.md) and run:
- `supabase/migrations/001_initial_schema.sql`
- `supabase/migrations/002_rls_and_seed.sql`

## API Documentation

See [docs/API.md](docs/API.md) for full REST endpoint specifications.
