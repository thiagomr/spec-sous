---
name: review
description: Review implementation produced by /cook against its spec, project instructions, tests and diff. Supports the current local worktree or a pull request, and reports findings without publishing comments unless explicitly requested.
---

# /review — taste the dish

Review implementation produced by `/cook`. The review is read-only by default:
do not edit files, fix findings, or publish PR comments unless the user
explicitly asks.

## Step 1 — Parse the target

`/review [target]`

| Input | Meaning |
|---|---|
| `/review` | Review the current local implementation |
| `/review 003` or `/review password-reset` | Review the implementation associated with a local spec |
| `/review #42` | Review pull request 42 in the current repository |
| `/review owner/repo#42` | Review pull request 42 in another repository |
| `/review https://github.com/owner/repo/pull/42` | Review the pull request at this URL |

With no target, inspect the current worktree. Prefer uncommitted changes when
they exist. If the worktree is clean, review the current branch against its
default branch when that clearly identifies the `/cook` implementation;
otherwise ask for a target instead of guessing.

For a local spec target, resolve the file by number prefix or slug match in
`specs/`. If it is ambiguous or missing, list the matching files and ask.

For a pull request target, use the repository's GitHub tooling or `gh` to load
the PR description, changed files, commits, checks, and existing review
conversation. Do not fetch or expose secrets, tokens, or unrelated private
content.

If the user asks to publish findings on a pull request, confirm the target and
whether they want a general review, inline comments, or both before posting.
Reporting findings in the response is always allowed; publishing is never
implicit.

## Step 2 — Load context

1. Read `AGENTS.md` if it exists. Treat its project brief and Boundaries as
   authoritative. If it is absent, continue and say that `/prep` would improve
   the review.
2. Read the selected spec in `specs/`, or identify the changed spec when
   reviewing a local implementation. A `/cook` review should normally have one.
3. Read the spec's Summary, Goals, Non-goals, Assumptions, Phases, checked
   tasks, Decisions, and Follow-ups.
4. For a local review, inspect the relevant diff and the current versions of
   changed files. For a PR review, inspect the PR diff and only the surrounding
   code needed to validate behavior.
5. Identify the exact test, lint, typecheck, build, and verification commands
   from `AGENTS.md`, package manifests, or project configuration. Do not invent
   commands. Run the smallest relevant checks, then expand only when a focused
   result is inconclusive.
6. Check the implementation's relationship to `/cook`: checked tasks should be
   implemented, unchecked tasks should not be presented as complete, and
   decisions or spec deviations should be documented.

## Step 3 — Review in this order

Review behavior and correctness before style:

1. **Spec compliance:** goals and checked tasks work, non-goals remain out of
   scope, and the implementation does not silently diverge from the spec.
2. **Correctness:** control flow, state transitions, data handling, error
   paths, validation, concurrency, and edge cases.
3. **Integration:** callers, public interfaces, persistence, configuration,
   migrations, compatibility, and observability remain consistent.
4. **Tests:** important behavior and failure paths are covered; tests do not
   merely restate implementation details; reported checks actually pass.
5. **Security and reliability:** input handling, authorization, secret
   exposure, unsafe defaults, data loss, and failure recovery where relevant.
6. **Maintainability:** names, duplication, unnecessary complexity, and
   consistency with established project patterns.

Do not report formatting or preference-only observations as defects. Do not
re-review unrelated pre-existing code unless the implementation changes its
behavior or depends on it.

## Step 4 — Classify findings

Report each finding with:

- **Severity:** `blocking`, `high`, `medium`, or `low`
- **Location:** file and line when available; for PR comments, use an inline
  diff location when the platform supports it
- **Problem:** what is wrong or missing
- **Impact:** the concrete failure or risk
- **Evidence:** the relevant spec task, code path, test result, or command output
- **Suggested fix:** a focused direction, not an unsolicited rewrite

Use these severity meanings:

- `blocking`: cannot safely merge or does not deliver the requested feature
- `high`: likely production failure, data/security risk, or broken integration
- `medium`: meaningful defect or missing coverage that should be addressed
- `low`: limited risk, clarity issue, or maintainability improvement

Only report actionable findings. If there are no findings, say so explicitly
and still list the checks that were run and any review limitations.

## Step 5 — Report

Use this structure:

```markdown
# Review: <target>

## Findings
1. [high] `path/to/file:line` — Short title
   Problem, impact, evidence, and suggested fix.

## Verification
- `command` — pass/fail (or not run, with reason)

## Spec coverage
- Phase 1: complete / incomplete — brief evidence

## Review limits
- None, or the context that could not be verified.
```

Order findings from highest to lowest severity, then by location. If the user
requested PR publication, post only the approved findings after confirmation,
preserve the same severity and evidence in each comment, and report links or
the exact reason publication was skipped.

## Rules

- Never modify source code, specs, tests, or git history during a review.
- Never mark unchecked `/cook` tasks complete.
- Never hide a failed check behind a success-shaped summary.
- Never publish a PR review or comment without explicit user instruction.
- Keep the review focused on the selected implementation and its contract.
