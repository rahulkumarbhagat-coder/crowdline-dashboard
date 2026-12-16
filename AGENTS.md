<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Project notes

Read `README.md` first: it covers the stack, the BFF auth flow, the caching rules and the
verified API and Socket.IO shapes.

- Run `npm run validate` before committing.
- Never call the upstream API from client code; add a route handler under `src/app/api`.
- Add every new query key to `src/lib/query-keys.ts`.
- Colours, radii and type scale are tokens in `src/app/globals.css`; don't hardcode hex values.
- Commits follow Conventional Commits (commitlint).
