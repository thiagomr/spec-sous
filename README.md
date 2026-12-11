# 🍳 spec-sous

**Lightweight spec-driven development for AI coding agents.**
Prep your stack, write phased specs, and let your sous cook.

```text
/prep   →   /spec   →   /cook   →   /review
 mise        recipe      service      taste
```

Four slash commands. One file per feature. Zero ceremony.

---

## Why

Spec-driven development works. The tooling around it often doesn't.

| The problem | What it looks like | What `spec-sous` does |
|---|---|---|
| **Too much ceremony** | A one-line feature produces a pile of plan, research, contract and task files | **One spec file per feature**, with a fixed shape |
| **Too much freedom** | Every run takes a different path, asks dozens of questions, and gives a different result | **Four commands, fixed templates, bounded questions** |
| **Specs that rot** | Checklists live in one file, progress in another, decisions in nobody's head | **Checkboxes are the only state**, and decisions are logged where the work happens |

The design rule behind all of it: *the fewer paths an agent can take, the more repeatable the result.*

---

## The four commands

### `/prep` 🔪 sets up the kitchen

Creates (or updates) a concise `AGENTS.md` project brief that every later run reads first:

- Stack and the exact commands to build, test and lint
- Folder structure and conventions
- **Boundaries:** what the agent should always do, ask about first, or never do
- **Domain glossary**, so names stay consistent across every spec

It scans your repo if one exists (brownfield), or interviews you in at most 5 questions if it doesn't (greenfield). Re-run it any time to fix drift. It stays under 150 lines on purpose.

### `/spec` 📝 writes the recipe

```text
/spec add password reset by email
```

- Checks the **size** of the request. Tiny changes get "just do it", not a spec.
- Asks **at most 5 questions** in one batch, each with a recommended default. Reply `defaults` to accept them all.
- A second round of 5 happens only for true blockers. There is never a third.
- Writes one `specs/NNN-<name>.md` made of **vertical-slice phases**, each with testable checkboxes and a "Done when" check.

### `/cook` 🔥 works the line

```text
/cook 003         # every remaining phase
/cook 003 2       # Phase 2 only
/cook 003 1-2     # Phases 1 to 2
/cook 003 all     # everything left
/cook 003 --git   # everything left, with branch/commits/push/PR
```

- Runs every remaining phase by default; pass a phase or range to limit the run.
- Uses only `AGENTS.md`, the selected spec, and files directly needed by the active phase. Unrelated specs are not loaded.
- Performs no git actions by default. Add `--git` to use a **`feature/<spec-name>` branch** and commit, push, and open a PR for the completed work.
- Implements each selected phase, runs tests, lint and typecheck, and **ticks the boxes as it goes**.
- Logs important decisions in the spec as they happen.
- With `--git`, it **pushes the branch and opens a pull request** with `gh`: a draft while phases remain, ready once the spec is done. If there's no remote or no `gh`, it keeps the commits and tells you what to run.
- Promotes a decision to an **ADR** only when it is cross-cutting or hard to reverse.
- Puts out-of-scope discoveries in **Follow-ups** instead of building them.
- If the spec turns out to be wrong, it fixes the spec and says so. If the error is big, it stops and asks.

It never pushes to your default branch, force-pushes, or merges. Git is opt-in with `--git`, and can also be forbidden by listing it under *Never* in `AGENTS.md`.

### `/review` 🍽️ tastes the dish

```text
/review                 # review the current local implementation
/review 003             # review the implementation for a local spec
/review #42             # review a PR in the current repository
/review owner/repo#42  # review a PR in another repository
```

- Reviews `/cook` work against the spec, project instructions, implementation
  diff, tests and relevant integration points.
- Supports local worktrees and pull requests referenced by URL, number or
  `owner/repo#number`.
- Reports severity-ranked, actionable findings and verification results.
- Is report-only by default. PR comments are an explicit opt-in after the
  target and publication scope are confirmed.

---

## Install

From the root of your project:

```bash
npx spec-sous install
```

It detects which agent folders your project already has and installs the four skills there. No dependencies, nothing added to your `package.json`.

| Agent | Skills directory | Flag |
|---|---|---|
| Generic / agent-agnostic | `.agents/skills/` | `--agent agents` |
| Claude Code | `.claude/skills/` | `--agent claude` |
| Cursor | `.cursor/skills/` | `--agent cursor` |

```bash
npx spec-sous install --agent claude   # pick a target explicitly
npx spec-sous install --agent all      # install into every target
npx spec-sous update                # overwrite with the latest skills
```

If no agent folder exists yet, it uses `.agents/skills/`. Existing skills are never overwritten unless you pass `--force` or run `update`.

**Prefer no npm?** The skills are plain folders. Copy `.agents/skills/*` into your agent's skills directory by hand.

Then, inside your project:

```text
/prep
```

That is the whole setup.

---

## A full run

```text
> /prep
  Scanned repo. Found Next.js + Postgres + Vitest.
  Wrote AGENTS.md project brief (96 lines).

> /spec add password reset by email
  3 questions (defaults in brackets):
  1. Link expiry? [30 minutes]
  2. Rate-limit reset requests? [yes, 5 per hour per email]
  3. Invalidate existing sessions on reset? [yes]

> defaults
  Wrote specs/003-password-reset.md
    Phase 1 · Request and send reset link   (4 tasks)
    Phase 2 · Reset form and token redeem   (5 tasks)
    Phase 3 · Rate limiting and session revoke (3 tasks)
  Next: /cook 003

> /cook 003
  Phases 1–3 done. 12/12 tasks, tests green, lint clean.
  Decisions logged: 1. ADRs created: 0.
  Git: skipped (use --git to create a branch, commits and a PR).
  Spec complete.

> /review
  Local implementation reviewed. No blocking findings.
  Tests and lint green. Report only; no comments published.
```

---

## What a spec looks like

```markdown
---
status: in-progress
created: 2026-12-02
---

# 003 · Password reset

## Summary
Let users reset a forgotten password through a time-limited emailed link.

## Goals
- A user can request a reset and set a new password.

## Non-goals
- Multi-factor recovery.

## Assumptions
- Email delivery already exists via the mailer service.

## Open questions
- None

## Phases

### Phase 1 · Request and send reset link
Goal: a user can ask for a reset and receive a valid link.

- [x] Add `reset_tokens` table and migration
- [x] `POST /auth/reset-request` creates a token and sends the email
- [x] Token is single-use and expires after 30 minutes
- [x] Tests for token creation, expiry and unknown emails

**Done when:** requesting a reset for a known email sends a mail with a working link.

### Phase 2 · Reset form and token redeem
...

## Decisions
- [upfront] 30 minute expiry, per the interview.
- [phase 1] Store a hash of the token, not the token itself. See [ADR-0004](../docs/adr/0004-hash-reset-tokens.md).

## Follow-ups
- Login page has no "forgot password" link yet.
```

---

## Project layout

```text
.agents/skills/          # or .claude/skills/ / .cursor/skills/
  prep/SKILL.md
  spec/SKILL.md
  cook/SKILL.md
  review/SKILL.md
AGENTS.md                # project instructions and brief, created and maintained by /prep
docs/adr/                # created only when a decision earns an ADR
specs/
  001-feature-name.md    # spec, tasks, decisions and follow-ups in one file
  002-another-feature.md
```

---

## Decisions vs. ADRs

| | Decision log | ADR |
|---|---|---|
| **Lives in** | The spec file → *Decisions* | `docs/adr/NNNN-name.md` |
| **Scope** | This feature | The whole project |
| **Written by** | `/spec` (upfront) and `/cook` (during work) | `/cook`, by promotion |
| **Example** | "Debounce, not throttle" | "All auth goes through middleware X" |

A logged decision becomes an ADR only if it affects other features, is expensive to reverse, or would surprise a future reader. Most never do, and that is the point.

---

## Principles

1. **One file per feature.** If you need a second file, the spec is too big. Split the spec.
2. **Fixed shape.** Same headings, same phases, same checkboxes, every time.
3. **Ask less, assume more.** Defaults for questions, an *Assumptions* section for the rest.
4. **Vertical slices.** Every phase leaves the project working, so you can stop after any of them.
5. **Checkboxes are the state.** No progress files, no hidden memory.
6. **The spec tells the truth.** It always describes what was actually built.
7. **One core path.** `/prep`, `/spec`, `/cook` and `/review` are the whole workflow. Optional extras (such as syncing a spec to issue trackers) may plug in around it, but they stay off by default and never offer a second way to do the same job.

---

## FAQ

**Do I have to run `/prep` first?**
No, but it helps. Without `AGENTS.md`, `/spec`, `/cook` and `/review` still work, they just know less about your project and may ask more. Existing `CONTEXT.md` files are read as legacy context during migration, but new `/prep` runs maintain `AGENTS.md`.

**What if my change is tiny?**
`/spec` will tell you a spec is not needed. Just ask your agent directly.

**Can I edit the spec by hand?**
Yes. It is plain markdown. Edit assumptions, reorder tasks, add phases. `/cook` reads whatever is there.

**Can I resume after stopping mid-way?**
Run `/cook <spec>` again. It picks up at the next phase with unchecked tasks.

**Can I review work from a pull request?**
Yes. Run `/review #42`, `/review owner/repo#42`, or pass the pull request URL. Reviews are report-only unless you explicitly ask to publish comments.

**Does it touch my git history?**
Not by default. Add `--git` to the `/cook` flow to create a `feature/<spec-name>` branch, commit each finished phase, push that branch, and open a PR (a draft until the spec is done). It never pushes to your default branch, force-pushes, or merges. Git can also be forbidden by listing it under *Never* in `AGENTS.md`.

**Do I need the GitHub CLI?**
Only for the pull request. Without `gh`, `/cook` still branches and commits, then tells you the branch to open a PR from.

**Why "sous"?**
A sous-chef keeps the kitchen running so the head chef (you) can focus on what to make. Same idea.

---

## Contributing

Issues and pull requests are welcome. The bar for a new feature is high: the project exists to stay small. If a change adds a new command or a new file type, explain what it removes in exchange.

## License

MIT. See `LICENSE`.