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
7. **Verify, then flag uncertainty.** Run any code example or test before presenting it, and state
   the exact expected output; comments like `// prints again` must match what the code actually
   does. If you can't verify something (or are unsure about an API or library version), say so up
   front instead of guessing.
8. **Show state changes as data.** When explaining how state or data changes, show before/after
   snapshots of the actual data (e.g. the state object before and after an event), not just prose.
   Example: Stop while streaming
   ```
   before: { status: "streaming", messages: [{ role: "user", content: "Hi" }], reply: "Implem" }
   after:  { status: "idle", messages: [{ role: "user", content: "Hi" },
             { role: "assistant", content: "Implem", stopped: true }] }
   ```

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

### Next.js 16 rules (verified against `node_modules/next/dist/docs/`, v16.5.3)
Most training data and tutorials describe Next 14/15. These are the changes most likely to matter here:
- **Caching:** Cache Components is on. Data is dynamic by default; cache with `"use cache"` +
  `cacheLife` / `cacheTag`. Do NOT use route segment configs (`export const dynamic`, `revalidate`,
  `fetchCache`) or a `runtime` export.
- **Request APIs are async only:** `await cookies()`, `await headers()`, `await params`,
  `await searchParams`. Synchronous access was removed in 16.
- **`middleware.ts` is now `proxy.ts`** (export a `proxy` function). Relevant for rate limiting (Weeks 6–7).
- **`next lint` is removed:** lint runs through ESLint directly (`npm run lint`).
- When unsure about any Next.js API, read the matching file in `node_modules/next/dist/docs/` and
  say which doc you checked.
- **On upgrading Next:** read `docs/app/guides/upgrading/` (in that folder) for the new version and
  update this section. Next's auto-generated `AGENTS.md` is disabled (`agentRules: false` in
  `next.config.ts`), so this list
  does not update itself.

## Conventions
- `src/app/` routes, `src/components/` UI, `src/lib/` pure logic, `src/server/` server-only code
- Interviewer prompts live in `src/server/prompts/` as versioned TypeScript files, never inline strings
- No API keys in client code or committed files. Use `.env.local` (gitignored).
- Prefer pure functions + composition. Keep components small; extract hooks for stateful logic.
- Conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`
- Accessibility is required: keyboard navigation, labels, focus management.

## Commands
Node: pinned in `.nvmrc` (26.15.1, the current LTS). Run `nvm use` in the repo to switch to it.
Run `nvm use` before any npm command (Claude Code shells may start on a different Node version).
Vercel reads `engines.node` in `package.json` (`26.x`, major only), not `.nvmrc`; keep the two in step.
- `npm run dev` — local dev server (http://localhost:3000)
- `npm run build` — production build
- `npm run lint` — ESLint (`eslint-config-next`)
- `npm run typecheck` — `next typegen && tsc --noEmit` (typegen creates Next's route types,
  e.g. `LayoutProps`, so this works on a clean checkout)
- `npm test` — Vitest unit tests (`vitest run`). Files that need a browser-like DOM start with
  `// @vitest-environment jsdom`; the rest run in plain Node.
- Not set up yet (own PR later): `npm run test:e2e` (Playwright)
