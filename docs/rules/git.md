# Git rules

- I push to GitHub myself. Claude may stage and commit when I ask, but never pushes, force-pushes, rebases shared branches or rewrites history.
- One build-guide step = one or more small commits. Commit after each passing Check.
- Commit messages: Conventional Commits, e.g. `feat(field): queue reports in IndexedDB`, `fix(api): upsert on client uuid`, `docs: learning notes for step 2.4`.
- Never commit `.env`, data dumps over 5 MB, PMTiles files, audio samples or `node_modules`. Large data goes in `data/` (git-ignored) with a download script.
- Branches: `step/2.4-dexie-queue` style names when a step takes more than one sitting.
