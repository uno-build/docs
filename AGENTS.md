# Docs Workspace Notes

- `content/runtime/`, `content/ui/`, `content/cli/`, and `content/fonts/` are gitignored generated copies.
- Edit runtime documentation in `../runtime/skills/uno-runtime/`, UI documentation in `../ui/skills/uno-ui/`, CLI documentation in `../cli/skills/uno-cli/`, and fonts documentation in `../fonts/skills/uno-fonts/`.
- After editing those source docs, run `npm run copy` in this directory to sync them into `content/`.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
