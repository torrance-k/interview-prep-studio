# Getting started (your first session)

## 1. Accounts & tools (≈30 min)
- **GitHub:** create a public repo named `interview-prep-studio`.
- **Node.js:** install the current LTS version.
- **Claude Code:** install it using the official quickstart at https://docs.claude.com and sign in.
- **Anthropic API key:** create one in the Claude Console (console.anthropic.com). API usage is
  billed per use and separately from a Claude chat subscription, so **set a monthly spend limit**
  in the Console before you start.
- **Vercel:** sign up with GitHub (free tier is fine).

## 2. Put this starter kit in the repo
```bash
git clone https://github.com/<you>/interview-prep-studio.git
# copy the contents of this zip into the folder
cd interview-prep-studio
git add . && git commit -m "docs: project starter kit (PRD, roadmap, ADRs, build log)"
git push
```

## 3. Your first Claude Code session
Open a terminal in the repo and start Claude Code. Try this as your first prompt:

> Read CLAUDE.md and everything in docs/. Then propose a plan to scaffold the Next.js app
> described in ADR-0001 inside this existing repo, without overwriting the docs. Don't write
> code yet. Show me the plan and the commands you'll run.

Review the plan. Ask why for anything you don't understand. Then let it scaffold on a branch
(`git checkout -b chore/scaffold`), review the diff, open a PR, and merge it yourself.

## 4. Before you close the laptop
- Mark ADR-0001 and ADR-0002 as Accepted (or change them if you disagree!).
- Fill in the first lines of `docs/build-log/week-01.md`.
- Add one row to `docs/working-with-claude.md`.

That's the loop you'll repeat for 8 weeks: **spec → plan → build → review → document.**
