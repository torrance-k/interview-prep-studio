# Architecture

> Living document. Week 5's task is to rewrite this properly as a system design exercise,
> using the same framework the app teaches.

## Overview
```
Browser (React client components)
  ├── Chat UI ──────────────► POST /api/interview  (streaming)
  ├── Code editor (CodeMirror)
  │     └── Web Worker: runs user code + tests, with a timeout
  └── Progress / review pages ◄── server components read from DB

Next.js server (route handlers / server actions)
  ├── Prompt builder (src/server/prompts/*, versioned)
  ├── Anthropic SDK client (API key from env, server-only)
  ├── Grader: structured JSON → Zod validation
  ├── Rate limiter (per IP / passcode)
  └── Drizzle ORM ──► Postgres (sessions, messages, scores, review queue)
```

## Key flows
**Interview turn:** client sends `{ sessionId, mode, messages, hintLevel, code?, testResults? }`
→ server builds the system prompt for that mode + hint level → streams Claude's reply → client
renders the tokens as they arrive → on completion, the message is saved.

**Grading:** at session end, the server sends the transcript to the grader prompt → the model
returns JSON matching `ScorecardSchema` → validated → stored → review queue updated.

## Data model (draft)
- `sessions(id, mode, topic, started_at, ended_at)`
- `messages(id, session_id, role, content, created_at)`
- `scorecards(id, session_id, communication, correctness, tradeoffs, code_quality, notes)`
- `review_items(topic, ease, interval_days, due_at)`

## Open questions
- How much transcript to send per turn (cost vs context)? Summarise older turns?
- Should hint level be decided by the user, the model, or both?
- Offline support worth it? (Probably not, but it's a good interview talking point.)
