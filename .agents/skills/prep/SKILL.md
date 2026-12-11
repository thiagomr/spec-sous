---
name: prep
description: Create or update AGENTS.md with a concise, verified project brief, agent boundaries and workflow conventions. Use when the user runs /prep or wants to document the project's stack, commands or conventions.
---

# /prep — set up the kitchen

Produce or update `AGENTS.md` at the repository root. This is the canonical
project brief for `/spec` and `/cook`, and should stay useful to an agent
working in the repository. Keep the generated project-brief section under 150
lines; do not create a separate `CONTEXT.md`.

## Step 1 — Gather facts

Scan the manifest(s), lockfiles, README, CI config, top-level structure, test
setup, and linter/formatter config. Look at representative source files when
they exist to learn conventions and naming. Extract only facts that are
verified in the repository.

Find the exact commands for install, dev, build, test (all and single file),
lint, and typecheck. Verify each command exists in a script or config. Never
invent one. Omit commands that do not exist.

## Step 2 — Update AGENTS.md safely

If `AGENTS.md` exists, preserve its existing instructions and user-authored
sections. Update only the managed project-brief section. If it does not exist,
create it with the managed section below.

Use this marker pair so future runs can update only generated content:

```markdown
<!-- spec-sous:project-brief:start -->
...
<!-- spec-sous:project-brief:end -->
```

If an existing `CONTEXT.md` is present, read it as legacy input when useful,
but do not create, delete, or silently migrate it. Report that `AGENTS.md` is
now canonical and that the legacy file may need manual consolidation.

Use this structure inside the managed section. Omit headings with no verified
and useful content rather than filling them with placeholders:

```markdown
## Project brief

### Overview
What this project is and who uses it.

### Stack
- Language / runtime:
- Framework:
- Datastore:
- Key libraries:
- Hosting / deploy:

### Commands
| Task | Command |
|---|---|
| Install | |
| Dev | |
| Build | |
| Test (all) | |
| Test (single) | |
| Lint | |
| Typecheck | |

### Structure
Short annotated tree of the top two levels.

### Conventions
- Only conventions that are not obvious from the code.

### Boundaries
**Always:** things the agent should do without asking.
**Ask first:** things that need confirmation.
**Never:** things the agent must not do.

### Glossary
| Term | Meaning | Not to be confused with |
|---|---|---|

### Decisions
Index of ADRs in `docs/adr/`, one line each.
```

Mark inferred glossary entries with `(inferred)` until the user confirms them.
Keep boundaries factual; do not invent project policy. For this repository,
include the workflow rule that specs live in `specs/` when that directory is
used by the project.

## Step 3 — Report

Print the path, whether `AGENTS.md` was created or updated, the generated
project-brief line count, and assumptions or legacy files the user should
double-check. Do not start a spec.

## Rules

- One canonical brief: `AGENTS.md`.
- Do not create `CONTEXT.md`, `docs/`, diagrams, or extra planning files.
- Be factual. When unsure, leave the fact out and list it in the report.
- Do not overwrite existing agent instructions outside the managed section.
