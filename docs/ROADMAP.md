# 8-Week Roadmap (Dec 21, 2026 → Feb 14, 2027)

**~10 hrs/week:** ~5 hrs studying/practising · ~4 hrs building with Claude Code · ~1 hr documenting.
The build order follows the study order on purpose. Each week, the feature you build is the one
you need next, and building it teaches the topic (e.g. you design the app's own architecture the
week you study system design).

Holiday weeks (W1–W2) are lighter. That's fine, just keep the streak going.

---

### Week 1 — Setup + JS fundamentals (Dec 21)
**Build**
- Install Claude Code, create GitHub repo, push this starter kit
- Scaffold Next.js + TS + Tailwind; deploy "hello world" to Vercel
- First PR via Claude Code; write your first build-log entry
**Study** (in a Claude chat until the app exists)
- Closures, scope, `this`, prototypes, the event loop (microtasks vs macrotasks)
- Patterns: hash maps, two pointers (4–6 problems)
**Done when:** deployed URL works; ADR-0001 accepted; Week 1 log written

### Week 2 — AI interviewer MVP (Dec 28)
**Build**
- `/api/interview` route handler streaming from Claude; API key in `.env.local`
- Interviewer system prompt v1 + chat UI with streaming messages
- Hint ladder state machine (nudge → approach → pseudocode → solution)
**Study**
- Implement from scratch: `debounce`, `throttle`, `Promise.all`, event emitter, `curry`
- Patterns: sliding window, stack
**Done when:** you can run a full mock "implement debounce" session in your own app

### Week 3 — Coding rounds (Jan 4)
**Build**
- Problem bank (typed JSON/MDX), CodeMirror editor, Web Worker test runner with timeout
- Interviewer sees your code + test results and comments on them
**Study**
- Binary search, BFS/DFS, recursion
- UI builds under a 45-min timer: autocomplete, modal with focus trap
**Done when:** 10 problems in the bank; you've solved them in the app

### Week 4 — Persistence, scoring, review (Jan 11)
**Build**
- Rubric grading with structured JSON output + Zod validation
- Move from localStorage → Postgres + Drizzle (write ADR on why/when)
- Save `promptVersion` (e.g. `coding.v1`) with each session, so every session traces to the exact prompt it used
- Progress page + spaced-repetition review queue
**Study**
- **Frontend system design framework** (RADIO: Requirements, Architecture, Data model, Interface/API, Optimizations)
- Designs: autocomplete/typeahead, news feed
**Done when:** every session saves a scorecard; ADR on database written

### Week 5 — System design mode (Jan 18)
**Build**
- Framework stepper UI + interviewer that challenges each step
- Optional: embed a diagram canvas (e.g. Excalidraw) for sketching
- **Write `ARCHITECTURE.md` for this app as your own system design exercise**
**Study**
- Design patterns in FE: observer, strategy, factory, composition, custom hooks
- Designs: chat app, image carousel / photo gallery
- Full-stack basics: caching layers, SQL vs NoSQL, indexes
**Done when:** 2 full system design mocks completed, scored

### Week 6 — Code review & refactor modes (Jan 25)
**Build**
- Claude generates code with planted bugs/smells; you mark issues; it grades your review
- Refactor mode: messy component → you refactor → explain trade-offs
**Study**
- Heaps, intervals, intro dynamic programming
- Scaling: load balancers, queues, rate limiting, CDNs, websockets vs polling
**Done when:** 3 code-review sessions done; rate limiting added to your own API route (practise what you study)

### Week 7 — Quality & hardening (Feb 1)
**Build**
- Vitest + Playwright coverage for key flows; prompt regression tests
- Accessibility pass, Lighthouse performance pass
- Demo mode / passcode + rate limiting for the public deploy
**Study**
- 2 full mock loops (coding + system design) per week from now on
- Web performance: Core Web Vitals, code splitting, memoization trade-offs
**Done when:** CI green; public demo safe to share

### Week 8 — Portfolio & interview polish (Feb 8)
**Build**
- Behavioral STAR mode
- README polish, demo GIF/video, case-study write-up (`docs/CASE-STUDY.md`)
**Study**
- Mock loops focused on your lowest-scoring areas
- Prepare 5 STAR stories, including one about building this project
**Done when:** you can walk an interviewer through the repo in 5 minutes

---

## Weekly rhythm (suggested)
| Day | Time | Activity |
|---|---|---|
| Mon | 1.5h | Study new topic |
| Tue | 1.5h | Build session (Claude Code) |
| Wed | 1.5h | Coding practice (timed) |
| Thu | 1.5h | Build session |
| Sat | 3h | System design / mock interview + review queue |
| Sun | 1h | Build log + working-with-Claude notes + plan next week |
