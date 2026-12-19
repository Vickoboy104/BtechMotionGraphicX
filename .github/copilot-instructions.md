# MaintainerDesk repository instructions

- Keep the product a static, local-first React + TypeScript client. Do not add a backend, credentials, or remote write operations without an explicit product decision.
- Treat GitHub responses as untrusted input. Render text normally; do not inject HTML or Markdown as executable markup.
- Keep remote GitHub data separate from `Workspace` data. Local notes, bookmarks, release checklists, and drafts belong in `src/lib/storage.ts`.
- Preserve the clearly labelled synthetic demo mode. Never describe demo values as live repository data.
- Use typed API models from `src/types.ts`, pure transformations from `src/lib/domain.ts`, and the existing shared UI components.
- Add or update focused Vitest/Testing Library tests for behavior changes. Run `npm test`, `npm run lint`, and `npm run build`.
- Keep mobile layouts and keyboard-accessible focus states working. Do not add nonfunctional controls.
- Document API limitations, especially public unauthenticated rate limits and data pagination caps.
