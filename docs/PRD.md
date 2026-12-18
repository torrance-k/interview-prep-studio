# Product Requirements — Interview Prep Studio

## Problem
Interview prep is scattered (LeetCode for algorithms, blog posts for system design, nothing for
frontend-specific rounds), and none of it pushes back like a real interviewer does. Asking a chat
AI for help tends to hand over answers, which feels productive but doesn't build skill.

## User
Me: a mid-level engineer targeting FE / full-stack roles, ~10 hrs/week for ~8 weeks, weakest in
system design, rusty in timed coding.

## Goals
1. Practise every common FE/full-stack round type in one app.
2. An AI interviewer that **withholds answers by default**: hints come in steps, follow-up
   questions probe my reasoning, and feedback is graded against a rubric.
3. Track progress so I review my weak spots, not just the topics I like.
4. The project itself shows interviewers my engineering and AI-collaboration skills.

## Non-goals (for now)
- Multi-user accounts, payments, social features
- Running languages other than JavaScript/TypeScript
- Video/voice interviews

## Core user stories
- **Interviewer chat:** I pick a mode and topic; the interviewer opens with a question, I answer;
  it asks follow-ups and gives a hint only when I ask, escalating one level at a time
  (nudge → approach → pseudocode → solution).
- **Coding round:** I see a problem, write code in an editor, run hidden + visible tests, and talk
  through my approach with the interviewer. Timer optional.
- **System design round:** A stepper walks me through Requirements → Architecture → Data model →
  API → Optimizations. At each step I write my answer; the interviewer challenges it
  ("what happens at 10x traffic?", "how does this work offline?").
- **Scorecard:** At the end of any session, I get a rubric score (communication, correctness,
  trade-offs, code quality) plus 2–3 specific things to improve.
- **Review queue:** Topics I scored low on come back sooner (spaced repetition).
- **Code review mode:** Claude generates code with planted bugs or design smells; I find them.

## AI interviewer behavior (the important part)
- Separate system prompts per mode, versioned in `src/server/prompts/`.
- Hint ladder state is tracked in app state, **not** left to the model to remember.
- Grading uses structured output (JSON matching a TypeScript/Zod schema) so scores can be stored
  and charted.
- Cheaper model for grading/classification, stronger model for the live interviewer.

## Constraints & risks
- **API cost:** the public demo must not let strangers spend my API credits → passcode or
  demo mode with rate limiting.
- **Running user code safely:** never `eval` in the main thread; use a Web Worker with a timeout.
- **Prompt drift:** interviewer may "leak" answers → prompt tests with sample transcripts.

## Success metrics
- I complete ≥ 3 sessions/week from Week 3 on.
- System design rubric average rises over the 8 weeks.
- Deployed, documented, demo-able by Week 8.
