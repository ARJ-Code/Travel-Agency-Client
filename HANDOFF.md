# Session handoff

## chore/shared-agent-workflow

- **Goal.** Let Claude Code and Codex share the client conventions and project skills, and resume an interrupted task from its branch.
- **Checkpoint.** d73d61c introduced the shared guide and skill link. This follow-up adds the session handoff and the instructions for maintaining it. Both changes are in [PR #28](https://github.com/ARJ-Code/Travel-Agency-Client/pull/28) targeting `develop`. All task files are included in the branch.
- **Verified.** The shared guide preserves the original client or backend instructions. Both paths resolve to the same release skill. Local application tests were skipped for this documentation change.
- **Resume here.** Review the PR diff against `develop`, check the latest CI results in GitHub, and address any findings on this branch. The next decision is PR approval.

## feature/phase4-product

- Phase 4 adds dated offer and package republication in the agency panel and paginated public search from the landing page and navigation. The API contract lives on the matching backend branch.
- Review pass (Claude, uncommitted): search split into `SearchBar`, `SearchForm` (landing hero), `searchQuery.ts` and `SearchResults` (side filters, sort, `ShowEntities` passes, page size in the URL); styles in `styles/pages/_search.scss`, old CTA styles removed. Details of a result: `SearchDetail` reads it with the catalog queries, now shared in `common/offers/queries.ts`. "Clear search" over the bar resets everything. Lint, build and all 172 tests pass.
- Next: commit, push, PR to develop after the backend PR.
