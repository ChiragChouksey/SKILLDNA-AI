# SkillDNA AI REST API Documentation

Base URL: `http://localhost:3001/api`

All protected routes require `Authorization: Bearer <token>`.
Responses follow a uniform envelope:
- Success: `{ "success": true, "data": ... }`
- Error: `{ "success": false, "error": { "code": "...", "message": "...", "details"?: [...] } }`

## Auth & Mode
- `GET /api/health` — Service health check.
- `GET /api/auth/mode` — Returns `{ isDemoMode, aiConfigured, aiProvider }`.
- `POST /api/auth/register` — Register user (`fullName, email, password, yearsOfExperience, careerInterests, consentAccepted`).
- `POST /api/auth/login` — Authenticate (`email, password, rememberMe`).
- `POST /api/auth/forgot-password` — Request recovery instructions.
- `POST /api/auth/change-password` — Authenticated password update. In demo mode, rotates the session token and invalidates previously issued tokens.
- `POST /api/auth/logout` — Authenticated logout. In demo mode, revokes the presented token server-side.
- `GET /api/auth/me` — Current authenticated profile.

## Profile & Dashboard
- `GET /api/profile` — Get own profile.
- `PUT /api/profile` — Update own profile, notifications, or privacy settings.
- `GET /api/profile/export` — Export user's full JSON data bundle.
- `POST /api/profile/delete-request` — Record account deletion request.
- `GET /api/dashboard` — Aggregated dashboard metrics and previews.

## Experience & AI Engine
- `GET /api/experience` — List own experience records.
- `POST /api/experience` — Save experience draft or record.
- `PUT /api/experience/:id` — Update own experience record.
- `POST /api/ai/analyze-experience` — Analyze non-sensitive experience, generate SkillDNA nodes and career matches.
- `POST /api/ai/career-match` — Recompute career recommendations from verified skills.
- `POST /api/ai/skill-gap` — Analyze skill gaps for a target `careerTitle`.
- `POST /api/ai/generate-resume` — Generate civilian resume draft from verified user data.

## SkillDNA & Career Paths
- `GET /api/skills` — List user's SkillDNA nodes.
- `POST /api/skills` — Add a manual verified skill.
- `PUT /api/skills/:id` — Edit own skill details.
- `POST /api/skills/:id/verify` — Set `verificationStatus` (`approved | rejected | edited | pending`).
- `DELETE /api/skills/:id` — Delete own skill.
- `GET /api/careers` — List user's suggested career matches.
- `POST /api/careers/:id/save` — Toggle saved state.
- `POST /api/careers/:id/prefer` — Set preferred career target.

## Learning Roadmap & Resumes
- `GET /api/roadmap` — Get current learning roadmap.
- `POST /api/roadmap` — Generate roadmap for `careerTitle`.
- `PUT /api/roadmap/items/:id` — Update item status, progressPercent, or notes.
- `POST /api/roadmap/reset-incomplete` — Reset incomplete tasks.
- `GET /api/resumes` — List saved resumes.
- `POST /api/resumes` — Create resume.
- `PUT /api/resumes/:id` — Update resume.
- `DELETE /api/resumes/:id` — Delete resume.

## Mentorship, Opportunities & Notifications
- `GET /api/mentors` — List mentors.
- `GET /api/mentorship-requests` — List own mentorship requests.
- `POST /api/mentorship-requests` — Create mentorship request.
- `GET /api/opportunities` — List active opportunities with `isSaved` flag.
- `POST /api/opportunities/:id/save` — Toggle saved opportunity.
- `POST /api/reports` — Report content for admin review.
- `GET /api/notifications` — List notifications.
- `PUT /api/notifications/:id/read` — Mark notification read.
- `POST /api/notifications/read-all` — Mark all notifications read.

## Admin (Requires `role === 'admin'`)
- `GET /api/admin/overview` — Users, opportunities, mentors, reports, and audit logs.
- `POST /api/admin/opportunities` — Create opportunity.
- `PUT /api/admin/opportunities/:id` — Update opportunity.
- `DELETE /api/admin/opportunities/:id` — Delete opportunity.
- `PUT /api/admin/mentors/:id/verify` — Verify or reject mentor.
- `PUT /api/admin/reports/:id` — Resolve or dismiss reported content.
