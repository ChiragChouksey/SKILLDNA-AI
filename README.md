# SkillDNA AI

**From Service to Success.** A standalone, frontend-only veteran career-transition demonstration.

## Run locally

```sh
pnpm install
pnpm dev
```

In Figma Make, the development server is already supervised; use the preview panel rather than starting another server.

```sh
pnpm exec tsc --noEmit --noUnusedLocals --noUnusedParameters
pnpm build
pnpm test
pnpm preview
```

The project has no separate lint script. `pnpm format <paths>` uses the repository’s oxfmt formatter.

## Explore

- The default view is the **Overview** demo workspace.
- `/#landing` is the complete public product story and DNA hero.
- `/#login` offers demo login, local account signup (email + password validated: 8+ chars, letter + number), or **Explore Demo**. Accounts persist in `localStorage` (`skilldna-users-v1`) — not real authentication.
- A floating assistant button opens a scripted demo chatbot that answers questions about each page and deep-links to the right section. It is labeled "AI-assisted demo simulation" and uses deterministic keyword replies, not a real model.
- Demo email: `alex.morgan@demo.skilldna.local`
- Demo password: `VeteranDemo!2026`

The sidebar connects experience intake, SkillDNA, career discovery and details, three-career comparison, skill gaps, learning roadmap, resume builder, mentorship from fictional veteran mentors who completed their own transitions, family-facing transition resources with veteran-controlled progress sharing, opportunities (jobs, internships, apprenticeships, certifications, training, and programs), profile, and settings.

## Implementation decisions

Repository inspection found a clean React/Vite scaffold containing an empty `App.tsx`. There were no prior SkillDNA components, hero visualization, backend, product assets, or attached specification files. Consequently no existing product functionality could be preserved. The implementation retains React 19, TypeScript, Vite, and Tailwind v4, and adds Lucide icons as its only runtime dependency.

The DNA hero uses a mathematically projected helix with depth-aware nodes rendered as SVG, not WebGL or a static illustration. SkillDNA is a keyboard-operable 2D relationship graph with a list-mode fallback. No photography or fabricated logos, testimonials, placement rates, or partnerships are used.

Hash routing works on static hosting without server rewrites. Appearance uses centralized CSS tokens and listens to device theme changes. The demo starts in a usable workspace; login is optional and is not an access-control boundary.

## Shared demo behavior

- Versioned localStorage stores the profile, approved/rejected skills, career preferences, saved careers and comparisons, target career, learning progress/notes, resume, saved mentors/listings, simulated requests/applications, and settings.
- Session storage records optional demo entry. Logging out ends that local session without deleting progress.
- Skill alignment is the percentage of a career’s listed skills present in the reviewed profile or gained through completed learning. It is **not** a validated career-fit prediction.
- Experience analysis is deterministic keyword matching, always labeled as a simulation.
- Selecting a target changes both gap analysis and the roadmap. Completing learning adds the associated skill to the derived profile; undoing completion removes that derived skill unless it was separately reviewed.
- Resume content is editable and live-saved. Starter experience is explicitly fictional, and qualifications start blank. Three visual templates affect the live preview; the dependency-free PDF export is a clean text-based format rather than a pixel-identical rendering.
- Mentor and application actions record local confirmations only. They never contact a real person or organization.
- Family & Support offers illustrative transition guides for families plus an opt-in, read-only progress snapshot the veteran controls entirely; nothing is transmitted or stored outside localStorage.
- Settings includes light/dark/system themes, six accessible accent variants, notifications, guidance, and a confirmed reset.

## Privacy and limitations

No backend, database, real authentication, external AI, API keys, or paid integrations are required. Google Fonts requests provide public DM Sans and Manrope typography; system sans-serif fallbacks apply offline. Local data is not encrypted. Do not enter classified information, operational details, or sensitive personal information.

All career profiles, opportunities, mentors, learning activities, and the initial Alex Morgan profile are illustrative. This is not professional career advice, a live job board, or a course enrollment system.
