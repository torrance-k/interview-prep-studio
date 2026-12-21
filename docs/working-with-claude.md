# Working with Claude: what I learned

Running notes on how I used AI to build this project. In interviews, the question is rarely
"did you use AI?" It's "how do you use it well, and how do you know when it's wrong?"
This file is my answer.

## My workflow
1. Write a short spec or issue first (what, why, acceptance criteria).
2. Ask Claude Code for a plan and review the plan before any code is written.
3. Let it implement on a branch; review the diff like a PR from a teammate.
4. Run tests and try it by hand; push back on anything I can't explain.
5. Update the docs (ADR / build log) as part of done.

## Prompts and patterns that worked
| Date | Situation | What I asked | Why it worked |
|---|---|---|---|
| 2026-12-18 | Claude's answers were long and turned my questions into proposed changes | Answer questions without suggesting changes, and keep replies bite-size | Easier to learn one step at a time without getting lost |

## Times Claude was wrong (and how I caught it)
| Date | What it did | How I noticed | Fix |
|---|---|---|---|
| 2026-12-21 | In a throttle (closure) exercise in Claude Chat, its expected output said a second call would print again, but that call was inside the cooldown window, so it shouldn't. It told me my correct code was right even though the output didn't match what it had predicted. | I ran the code myself instead of trusting the explanation. It printed only once. | Pointed out the mismatch and Claude corrected the expected output. Lesson: run the code, and check that the test or expected result is itself right. A wrong expectation can make code look like it passes. |

## Things I chose to write myself (and why)
-

## How my approach changed over 8 weeks
_Fill in at the end._
