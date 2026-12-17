<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Tests

Playwright smoke tests live in `e2e/` and run against the production build (`npm run build && npm run test:e2e`) on a laptop and a 360px phone. When you change a page or a flow, update or add the matching test. Find elements with `getByRole`: Cache Components keeps pages you navigated away from hidden in the DOM, and role locators skip them (other locators need `.filter({ visible: true })`).

## Tech stack decisions

The agreed stack for the store is in `docs/tech-stack.md`. Follow it for any backend, data, hosting, infrastructure or security work. If something needs to change, update that file (the decision and its change log) in the same PR.
