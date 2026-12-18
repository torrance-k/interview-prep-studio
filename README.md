# Interview Prep Studio

> An AI-powered interview practice app for frontend and full-stack engineers — with Claude as a live interviewer that gives hints in steps, asks follow-up questions, and grades against a rubric.

**Live demo:** _coming soon_ · **Build log:** [docs/build-log](docs/build-log) · **Decisions:** [docs/decisions](docs/decisions)

<!-- Add a demo GIF here once the first interviewer session works (Week 2–3). -->

## Why I built this
I wanted one place to practise the four kinds of interview rounds I find hardest, and to learn
to build alongside AI tools the way modern engineering teams do. The whole project was built in
the open with Claude Code. The [build log](docs/build-log) and
[working-with-Claude notes](docs/working-with-claude.md) show how: what I delegated, what I
reviewed, and where I caught the AI being wrong.

## Features
| Mode | What it does | Status |
|---|---|---|
| AI Interviewer chat | Streaming mock interview with hint ladder and follow-up questions | Planned (W2) |
| Coding rounds | Editor + test runner for FE utilities (debounce, Promise.all…) and algorithm patterns | Planned (W3) |
| Progress & spaced review | Session history, rubric scores, weak-spot review queue | Planned (W4) |
| System design | Step-by-step framework (Requirements → Architecture → Data → API → Optimizations) with an interviewer asking follow-ups | Planned (W5) |
| Code review & refactor | Find the bugs Claude planted; refactor messy code and explain the design | Planned (W6) |
| Behavioral (STAR) | Build and rehearse stories with feedback | Planned (W8) |

## Architecture
See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). Short version: Next.js + React + TypeScript,
Claude called only from server route handlers (keeps the API key secret and lets me enforce
rate limits), user code executed in a sandboxed Web Worker, Postgres for history.

## Running locally
```bash
cp .env.example .env.local   # add ANTHROPIC_API_KEY
npm install
npm run dev
```

## What I learned
_Filled in at the end of the project — see [docs/build-log](docs/build-log) for the week-by-week story._
