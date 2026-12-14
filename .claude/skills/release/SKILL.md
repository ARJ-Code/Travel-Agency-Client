---
name: release
description: Publish a new version of Travel-Agency-Client. Reviews what changed since the last release, completes the [Unreleased] section of CHANGELOG.md, proposes the semantic version, and runs scripts/release.sh, which bumps the version, merges develop into main and pushes (GitHub Actions then tags and publishes the release). Use when the user asks to release, publish a version, cut a release or tag a version.
---

# Release

Releases go from `develop` (the working branch) to `main` (only released versions). Pushing to
`main` runs `.github/workflows/release.yml`, which runs CI, builds the app and publishes the
GitHub release `vX.Y.Z` with `travel-agency-client-X.Y.Z.tar.gz` and the notes of that version
from `CHANGELOG.md`.

## Steps

1. **Check the state.** Be on `develop`, with a clean working tree, in sync with `origin/develop`
   (`git status`, `git fetch`, `git log origin/develop..develop`). If not, tell the user what is
   pending and stop.

2. **See what changed since the last release.** `git log --oneline origin/main..develop`
   (and `git describe --tags --abbrev=0` for the last tag, if any).

3. **Complete the changelog.** Compare those commits with the `## [Unreleased]` section of
   `CHANGELOG.md` and add what is missing, in English, in the Keep a Changelog groups
   (`Added`, `Changed`, `Fixed`, `Removed`). Describe changes for users, not commit by commit.
   Commit it on `develop` and push it (`git push origin develop`).

4. **Propose the version** (semantic versioning, current version in `package.json`):
   - `major`: incompatible changes (removed screens or routes, a new backend API that older
     backends do not serve, a different way to deploy);
   - `minor`: new features (screens, filters, roles);
   - `patch`: only fixes.
   The first release keeps the current version: pass it explicitly (`X.Y.Z`).
   Tell the user the proposed version and why.

5. **Dry run.** `scripts/release.sh <major|minor|patch|X.Y.Z> --dry-run` and show the user the
   version and the notes that will be published.

6. **Ask for confirmation before publishing.** The release pushes to `main` and publishes a
   GitHub release: it is outward facing and hard to undo. Do not run it without an explicit yes.

7. **Publish.** `scripts/release.sh <version>`. It updates `package.json` and `CHANGELOG.md`,
   runs `yarn lint`, `yarn test` and `yarn build` (type check and Vite build), commits `Release vX.Y.Z [skip ci]`
   on `develop` (the release workflow already tests that code), merges into `main` and pushes
   both branches.

8. **Follow the workflow** with `gh run watch` on the latest `release.yml` run, and report the
   result: the release URL (`gh release view vX.Y.Z --json url -q .url`) or the failing step.

## If something fails

- The checks fail in `release.sh`: the files are restored and nothing is committed or pushed.
  Fix the problem on `develop` and start again.
- The workflow fails after the push: the tag is not created until the last step, so the
  release can be retried by fixing the problem and pushing to `main` again with the same version
  (the workflow only publishes versions that have no tag yet).
- Never move or delete a published tag without asking the user.
