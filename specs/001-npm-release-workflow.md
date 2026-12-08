---
status: done
created: 2026-12-08
---

# 001 · npm release workflow

## Summary
Add a manually triggered GitHub Actions workflow that releases `spec-sous` to npm and creates a matching GitHub Release. It calculates the requested semver increment, validates the package before publishing with npm trusted publishing, and safely resumes if a later release step fails.

## Goals
- A `major`, `minor`, or `patch` selection on the default branch completes a release without further manual steps.
- Available checks and package-content validation run before publishing.
- npm publishing uses OIDC trusted publishing, not a long-lived `NPM_TOKEN`.
- The version bump, `vX.Y.Z` tag, and GitHub Release are completed after npm publish succeeds.
- Rerunning a failed release resumes the same version without republishing or incrementing again.

## Non-goals
- Adding package features, dependencies, tests, or a lockfile solely for the release workflow.
- Automating npm trusted-publisher or GitHub branch-protection configuration.

## Assumptions
- The workflow uses `workflow_dispatch` and explicitly rejects runs whose ref is not the repository's default branch.
- The run's original dispatch commit and selected bump determine the target version, including on reruns.
- Before packing, the workflow applies the calculated version to the package manifest without creating a commit or tag.
- When the target version already exists on npm, the workflow proceeds only if its published package integrity matches the package built from that dispatch commit; otherwise it fails explicitly.
- Because `package.json` has no scripts or dependencies, checks use available Node/npm commands rather than assuming `npm test`, `npm ci`, or a lockfile. The workflow reports which standard checks are not defined instead of silently skipping them.
- The package's declared `files` list is the expected published-content boundary.

## Open questions
- None.

## Phases

### Phase 1 · Automated, resumable release
Goal: a manual dispatch produces a validated npm package and completes its matching GitHub release, with retries safe at every post-publish step.

- [x] Add a `workflow_dispatch` choice for `major`, `minor`, or `patch`; guard the default-branch ref, serialize releases without canceling an in-progress run, and grant only the permissions each job needs.
- [x] Calculate and validate the target semver from `package.json`; use the dispatch commit as the stable release input, apply the target version before packaging, and fail clearly for invalid versions, invalid selections, or version conflicts.
- [x] Run declared standard checks when present and fail on errors; explicitly report absent scripts. Run a Node syntax/CLI smoke check and `npm pack --dry-run --json`, validating expected package contents before publishing.
- [x] Publish with npm OIDC trusted publishing and no `NPM_TOKEN`; on rerun, compare npm's existing package integrity with the validated local tarball and resume only on an exact match.
- [x] After publish, idempotently commit the version bump to the default branch, create or reuse the `vX.Y.Z` tag, and create or reuse the GitHub Release with generated notes. Document npm trusted-publisher setup and any required branch-protection adjustment in `README.md`.

**Done when:** a dispatch can complete the release, and rerunning after simulated failures following publish resumes the same version without a second publish or version increment; mismatched existing versions and failed checks stop with explicit errors.

## Decisions
<!-- Filled by /spec for upfront choices and by /cook during implementation. -->
- [upfront] Compare npm's published integrity with the validated local tarball before treating an existing version as a successful earlier publish; this distinguishes safe recovery from a conflicting version.
- [upfront] Keep the release as one phase because versioning, publishing, and GitHub finalization must work together as one safe end-to-end path.
- [phase 1] Split validation, npm publishing, and GitHub finalization into separate jobs so OIDC and repository-write permissions are granted only where needed.

## Follow-ups
<!-- Out-of-scope discoveries land here during /cook. -->
