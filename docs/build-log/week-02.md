# Week 2: AI interviewer MVP  (Dec 21 – Dec 27, 2026)

## Shipped
- Issue #6: spec for `POST /api/interview` (streaming route)

## Decisions
- The client sends the full conversation every request (Claude's API is stateless);
  the system prompt is added server-side only.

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

## Next
- Tue: build the route from issue #6 with Claude Code (plan first, then branch + PR).
