# Week 2: AI interviewer MVP  (Dec 21 – Dec 27, 2026)

## Shipped
- Issue #6: spec for `POST /api/interview` (streaming route)
- PR #8: `POST /api/interview` streams the interviewer's reply from Claude (closes #6).
  Zod validation, versioned prompt `coding.v1`, Vitest set up with 22 tests.

## Decisions
- The client sends the full conversation every request (Claude's API is stateless);
  the system prompt is added server-side only.
- Model is `claude-sonnet-5-5`, set in one constant (`INTERVIEWER_MODEL`).
- The route waits for Claude to accept the request before streaming, so a Claude failure
  can still return a 502 (a status can't change once streaming starts).
- Timeout: 30s for Claude to start replying, 1 retry. Long replies aren't cut off.
- Two extra validation rules: message content can't be empty; the last message must be from the user.

## Hardest problem this week
**Mon:** Closures. I didn't know what one was at the start of the session. By the end I
wrote `debounce` and `throttle` myself, fixing bugs from hints:
- debounce: `clearTimeout` was outside the returned function, so it ran once instead of
  on every call; and `fn(args)` passed an array instead of spreading `fn(...args)`.
- throttle: the timer called `fn` again instead of only ending the cooldown.

## Working with Claude
- Delegated: drafting the spec structure; Claude reviewed my rough draft and filled gaps.
- Caught it being wrong: Claude's throttle test had `// ...after 1000 ms...` as a comment,
  but nothing actually waited, so the test couldn't show what it claimed. I noticed the output
  didn't match the description. Rule added: examples must be run before being shown, with
  exact expected output.

## Study progress
- Covered: closures, `var` vs `let` in loops, event loop order (sync → microtasks →
  macrotasks), debounce vs throttle, `.cancel()` for React unmount cleanup.
- Weak spots: event loop order (got it wrong cold), closure vocabulary.

**Wed (coding practice, ~1.5h):**
- Promises: learned the executor runs synchronously, `.then` gets what `resolve`/the previous `.then` returned, a settled promise ignores later resolve/reject.
- Implemented `Promise.all` (fixed the empty-array edge case myself), learned `all` vs `allSettled`.
- Implemented an `EventEmitter` (observer pattern). Bugs I fixed: `.pop()` ignores its argument; `.filter()` returns a new array.
- Weak spots: promise execution order, mutating vs non-mutating array methods.
- Next: `once()` stretch drill (unfinished).

**Sat:** First full system design (autocomplete search) using RADIO. Learned: min query length,
debounce placement, state as its own layer, stale-response guard via echoed query, caching,
layout shift from images, ARIA combobox. Tried VoiceOver: accessibility is not optional.
Weak spots: forgot the State layer and the stale-response check in my recall summary.

## Next
- ~~Tue: build the route from issue #6 with Claude Code (plan first, then branch + PR).~~ Done: PR #8.
