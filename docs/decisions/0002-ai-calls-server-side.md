# ADR-0002: All AI calls go through the server

- **Status:** Accepted (2026-12-18)
- **Date:** 2026-12-18

## Context
The interviewer is powered by Claude through the Anthropic API. API keys are billed per use and
must stay secret. A public demo will be visited by strangers.

## Options considered
1. **Call the API from the browser**: simplest, but exposes the key. Rejected.
2. **Server route handler as a proxy**: key stays in env vars; can add rate limiting, logging, prompt control.

## Decision
All model calls go through Next.js route handlers in `src/server/`. Prompts are built server-side;
the client only sends the user's input plus session state.

## Consequences
- + Key is safe; prompts can't be tampered with by the client; one place to add rate limits and cost tracking.
- − Extra hop adds a little latency. Streaming makes this barely noticeable.
- Follow-up: rate limiting + demo passcode before sharing the public URL (Week 7).
