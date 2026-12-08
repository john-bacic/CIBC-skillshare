# SkillShare Roadmap

Internal CIBC tool for sharing VS Code Agent Skills (`SKILL.md` for GitHub Copilot), focused on **design and content writing** with **Figma** at the center. Visual sibling to [LaunchPad](https://cibc-launchpad.vercel.app).

## Problem

Designers and content writers invent the same agent workflows in isolation — Figma critique, copy-from-comps, headline variants, handoff notes. Skills live in personal folders or buried in repos. There is no easy place to discover, preview, and install a teammate’s `SKILL.md`.

## Audience

CIBC design and content teams using VS Code + Copilot (and Figma daily). Prototype audience first; broader bank roll-out later if useful.

## Principles

- Look and feel match LaunchPad (Whitney, CIBC red, topbar, cards/chips).
- Skills are plain markdown with YAML frontmatter — install into `~/.copilot/skills/` (personal) or `.github/skills/` (project).
- Publish is simple: paste or upload, validate, share.

---

## Phase 0 — Idea approval (now)

**Deliverable:** static clickable prototype + this roadmap.

| In | Out |
|----|-----|
| Gallery with seeded skills | Real auth |
| Detail: rendered + raw, copy/download | Server persistence |
| Fake publish (session-only) | Multi-file skill bundles |
| LaunchPad visual parity | Ratings, comments, forks |

**Success:** stakeholders understand the product in under 5 minutes and approve moving to MVP.

Prototype: [`prototype/index.html`](prototype/index.html)

---

## Phase 1 — MVP

Next.js + Convex + Clerk.

- Public gallery + search
- Sign in → publish / edit / delete own skills
- Detail page: markdown preview, raw, copy, download
- Frontmatter validation (`name`, `description`)
- Drafts + public visibility
- `/me` for your skills

**Success:** a signed-in user can publish a real skill another person can find and install the same day.

---

## Phase 2 — Polish

- Better search (tags, full-text)
- Tag taxonomy / filters that stick
- Author profiles (name + avatar from Clerk)
- Soft analytics (views, copies) — no PII beyond Clerk identity
- Empty states, validation UX, mobile polish

**Success:** browsing feels like a small internal marketplace, not a dump of pastes.

---

## Later (not committed)

- Multi-file skill packages (`scripts/`, `reference.md`)
- Private / unlisted share links
- Fork + “improve this skill”
- One-click or deep-link VS Code / Copilot install
- Org / team collections
- Admin moderation

---

## Non-goals (v1)

- Replacing GitHub as source of truth for production skills
- Training or hosting models
- Storing client data inside skill content (prototype disclaimer stands)

---

## Decision log

| Date | Decision |
|------|----------|
| 2026-12-08 | Gallery + Clerk (not anon-only gist) |
| 2026-12-08 | Match LaunchPad look/feel |
| 2026-12-08 | Static prototype before Convex/Clerk build |
| 2026-12-08 | Target VS Code Copilot Agent Skills (not Cursor paths) |
| 2026-12-08 | Primary audience: design + content; Figma-critical skills |
