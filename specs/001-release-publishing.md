---
status: done
created: 2026-12-08
---

# 001 · GitHub and npm releases

## Summary
Add GitHub Actions workflows to validate changes and publish tagged versions of `spec-sous` as GitHub Releases and npm packages. Maintainers control versions by updating `package.json` and pushing a matching `vX.Y.Z` tag; the release workflow validates the tag, creates release notes, and publishes to npm using trusted publishing.

## Goals
- Catch package and CLI regressions before changes are merged.
- Publish a matching GitHub Release and public npm package from a maintainer-created version tag.
- Authenticate npm publishing with GitHub Actions OIDC, without a long-lived npm token.
- Document the release procedure and one-time repository/npm setup.

## Non-goals
- Automatically choose or update package versions.
- Publish prereleases or maintain separate npm dist-tags.
- Build platform-specific binaries or other release assets.

## Assumptions
- The existing unscoped `spec-sous` package is intended to be public on npm.
- A `vX.Y.Z` tag is the release trigger; its version must match `package.json`.
- The release workflow creates GitHub Release notes and publishes npm from the same tag.
- The project has no existing test suite; CI should provide focused CLI and package-content smoke checks rather than introduce a broad test framework.

## Open questions
- None

## Phases

### Phase 1 · Validate package changes
Goal: pull requests and default-branch changes get automated checks for the CLI and the npm package contents.

- [x] Add a GitHub Actions CI workflow that runs on pull requests and pushes to the default branch using the declared Node.js engine baseline.
- [x] Add focused checks that invoke the CLI and validate the package tarball contents with `npm pack --dry-run`.

**Done when:** the workflow passes for a change that produces a valid package and fails when the CLI smoke check or package validation fails.

### Phase 2 · Publish tagged releases
Goal: maintainers can publish a version by updating the package version and pushing its matching stable tag.

- [x] Add a tag-triggered GitHub Actions release workflow that rejects tags whose `vX.Y.Z` version does not match `package.json` and runs the package validation checks before publishing.
- [x] Configure the workflow with least-privilege GitHub permissions to create a GitHub Release with generated notes and publish the npm package using OIDC trusted publishing and provenance, with no long-lived npm token.
- [x] Document the version/tag procedure, release behavior, recovery/re-run guidance, and one-time npm trusted-publisher and GitHub repository setup in `README.md`.
- [x] Verify the workflow configuration and release instructions against a non-production test or dry-run path without publishing a real version.

**Done when:** a matching stable version tag produces a GitHub Release and an npm publication for the same version, while a mismatched tag is rejected before publication.

## Decisions
- [upfront] Use maintainer-managed version bumps and `vX.Y.Z` tags rather than automated release PRs, as selected by the user.
- [upfront] Use npm trusted publishing through OIDC instead of a stored npm token, as selected by the user.
- [upfront] Publish stable versions only; prerelease publishing is out of scope, as selected by the user.
- [phase 2] Publish to npm before creating the GitHub Release so a release page is not published when npm publishing fails; rerun the failed GitHub Release job independently if that final step fails.

## Follow-ups
