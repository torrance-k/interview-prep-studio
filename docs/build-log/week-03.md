# Week 3: Chat UI + recursion & binary search  (Dec 28 – Jan 3)

## Shipped
- Issue #11, chat UI for the AI interviewer, in three PRs:
  - #12: chat state reducer, stream reader, `useInterviewChat` hook (+ ADR-0003)
  - #17: B1: MessageInput, ThinkingDots, status helpers; `send()` now reports if it was accepted
  - #19: B2: MessageList, InterviewChat, `/interview` page, focus handling
- #18: `.nvmrc` + `engines.node` to pin the Node version
- Follow-up: #16, markdown rendering for interviewer replies

## Decisions
- ADR-0003: read the stream with `fetch` (no AI SDK) and keep chat state in a reducer
- Split PR B into B1/B2 to keep reviews manageable
- Screen reader: announces "Your turn" when a reply finishes; users navigate to the reply
  themselves, because reading long replies aloud automatically gets tiring.

## Hardest problem this week
Understanding where text lives during a stream: `reply` (in progress) vs `messages` (finished),
and what Stop does to each. Before/after snapshots and the whiteboard made it click.

## Working with Claude
- Manual testing found a Safari IME bug after all automated tests passed. Claude had flagged that
  test as "only proven in jsdom," and the real browser proved the flag right.
- Claude caught a lockfile problem itself: the wrong Node version had removed lines Vercel needs.
  Lesson: read lockfile diffs; fixed for good with `.nvmrc` + `engines`.
- I noticed my approval only covered 2 of 7 proposals in the plan. Anything not in the spec gets
  an explicit yes or no, and then goes into the issue so spec and code match.
- I asked Claude Code how to run the manual checks instead of skipping them.

## Study progress
- Mon: recursion (base case, tracing returns back up), recursive `sumArray`, binary search
  (got `<=` right first try). Recall test: 4/6 parts of the autocomplete design.
- Tue: warm-up 2/3; State finally stuck ("the network fetches, State remembers, the UI shows").
- Weak spots: loop boundary conditions (`<` vs `<=` with `.length`), mutation (`pop`, `b = a`).

## Next
- Vercel: `ANTHROPIC_API_KEY` added for Production
- Wed: timed coding practice
