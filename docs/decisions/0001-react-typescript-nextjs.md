# ADR-0001: React + TypeScript on Next.js

- **Status:** Proposed (accept after reviewing it yourself)
- **Date:** 2026-12-18

## Context
Target roles are frontend / full-stack. The app needs a UI and a small server, because the
Anthropic API key must never reach the browser. I want one repo, one deploy, and a stack that
matches what job postings ask for.

## Options considered
1. **Vite + React SPA + separate Express API**: very transparent client/server split; two things to deploy and wire together.
2. **Next.js (App Router) + React + TS**: UI and server routes in one project; first-class Vercel deploy; widely used in industry; adds framework concepts (server vs client components, caching).
3. **Remix / React Router framework mode**: similar benefits, smaller hiring footprint.

## Decision
Next.js App Router with React and strict TypeScript.

## Consequences
- + One codebase for UI and API; easy deploy; server components are worth knowing for interviews.
- − Server/client component boundaries and caching rules have a learning curve. Document them as I hit them.
- Revisit if the server side grows into something that needs its own service.
