# ADR-0003: Read the stream with fetch, and manage chat state with a reducer

- **Status:** Accepted
- **Date:** 2026-12-24

## Context
The chat UI (issue #11) has to show the interviewer's reply as it streams from
`POST /api/interview`, which sends plain text chunks (issue #6). The chat also has several
states with rules between them: waiting, streaming, stopped, failed, retry. Those rules are
where the bugs would be, so they need to be easy to test. This is also a learning project, so
understanding how streaming works matters more than saving a few lines.

## Options considered

### (a) Reading the stream
1. **`fetch` + `response.body.getReader()` + `TextDecoder`**: built into the browser, no
   dependency, about 15 lines (`src/lib/interview/read-stream.ts`). Works with the route's
   plain-text stream as it is. We handle stopping (`AbortController`) and errors ourselves.
2. **A library such as the Vercel AI SDK (`useChat`)**: handles streaming, message state and
   stopping for us. But it's built around its own server-side stream format, so the route would
   likely need to change to match it (not verified against the current AI SDK version), and it
   hides the part of the code this project is meant to teach.

### (b) Chat state
1. **A pure reducer** (`src/lib/interview/chat-state.ts`): every rule in one function,
   `(state, event) → next state`, testable without React or a browser. States are a
   discriminated union, so TypeScript stops code from reading a reply that doesn't exist.
2. **Several `useState` calls in the components**: quicker to start, but the rules end up
   spread across event handlers and can only be tested by rendering components.
3. **A state-machine library (e.g. XState)**: formal and visualizable, but a new dependency
   and concepts that are more than four states need.

## Decision
Read the stream with `fetch` and a small `readTextStream` helper, and keep chat state in a
pure reducer. A `useInterviewChat` hook connects the two and owns the side effects
(`fetch`, `AbortController`).

## Consequences
- + No new runtime dependencies; the stream format stays plain text.
- + Every chat rule has a fast unit test (stop while waiting, send after failure, retry…).
- + Good interview material: streaming, `TextDecoder` with `stream: true`, reducers, aborting requests.
- − We own edge cases a library would handle: aborting, characters split across chunks,
  ignoring a stopped request's late text.
- Revisit if the chat needs features a library gives for free (tool calls, attachments,
  resuming a stream after a reload).

## How I made this decision
Claude proposed the reducer in the plan for issue #11; I approved it, made two rule
changes (no empty assistant message when stopping during waiting; allow Send after a
failure), and asked for this ADR.
