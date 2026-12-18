# CLAUDE.md — Interview Prep Studio

Instructions for Claude Code when working in this repo. Read this before every task.

## What this project is
An interview-prep web app with a built-in AI interviewer (Claude via the Anthropic API).
It covers frontend coding rounds, algorithm patterns, JS/design-pattern depth, and system design.

It is ALSO a portfolio project. The repo itself — commits, PRs, decision records and build log —
is meant to show interviewers how I plan, build and work with AI tools. Treat documentation as a
first-class deliverable, not an afterthought.

## About me (the developer)
- Mid-level by years of experience, building confidence in fundamentals.
- Target roles: frontend or full-stack engineer.
- I am using this project to LEARN. Do not just hand me finished code.

## How to work with me
1. **Plan before code.** For any non-trivial task, propose a short plan (files to touch, approach,
   trade-offs) and wait for my OK before writing code.
2. **Explain the why.** When you make a design choice (a pattern, a library, a data shape), say in
   1–3 sentences why, and name the alternative you rejected.
3. **Small changes.** One feature or fix per branch/PR. Keep diffs reviewable (< ~300 lines when possible).
4. **Let me try first when I ask.** If I say "teaching mode", give me hints and a skeleton, not the solution.
5. **Tests with features.** Add or update tests (Vitest for units, Playwright for key flows) with each feature.
6. **Update the docs as part of "done":**
   - New architectural decision → add an ADR in `docs/decisions/` (copy `0000-template.md`).
   - End of a work session → append to the current week's file in `docs/build-log/`.
   - Anything notable about how we collaborated (a prompt that worked, a mistake you made that I
     caught) → note it in `docs/working-with-claude.md`.
7. **Flag uncertainty.** If you're unsure about an API or library version, say so instead of guessing.

## Tech stack
- Next.js 16 (App Router) + React + TypeScript (strict mode), with Cache Components and
  Partial Prefetching on (see ADR-0001). Next 16 differs from most training data and tutorials:
  read the matching guide in `node_modules/next/dist/docs/` before writing Next.js code.
- Tailwind CSS for styling
- Anthropic TypeScript SDK, called ONLY from server code (route handlers / server actions)
- CodeMirror 6 for the in-browser code editor; user code runs in a Web Worker for isolation
- Persistence: localStorage for the MVP, then Postgres + Drizzle ORM (see ROADMAP)
- Testing: Vitest + React Testing Library, Playwright for end-to-end
- Deploy: Vercel

## Conventions
- `src/app/` routes, `src/components/` UI, `src/lib/` pure logic, `src/server/` server-only code
- Interviewer prompts live in `src/server/prompts/` as versioned TypeScript files, never inline strings
- No API keys in client code or committed files. Use `.env.local` (gitignored).
- Prefer pure functions + composition. Keep components small; extract hooks for stateful logic.
- Conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`
- Accessibility is required: keyboard navigation, labels, focus management.

## Commands
Node: current LTS via nvm (`nvm use --lts`).
- `npm run dev` — local dev server (http://localhost:3000)
- `npm run build` — production build
- `npm run lint` — ESLint (`eslint-config-next`)
- `npm run typecheck` — `next typegen && tsc --noEmit` (typegen creates Next's route types,
  e.g. `LayoutProps`, so this works on a clean checkout)
- Not set up yet (next PR): `npm test` (Vitest), `npm run test:e2e` (Playwright)
