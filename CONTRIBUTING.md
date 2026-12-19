# Contributing

Thanks for helping make open-source maintenance less overwhelming. Contributions can include fixes, tests, accessibility improvements, documentation, and focused feature proposals.

## Before you start

1. Check existing issues and pull requests for related work.
2. For a substantial change, open an issue first so the intended scope can be discussed.
3. Keep changes focused. MaintainerDesk is intentionally a small, static, read-only client with no paid services or custom backend.

## Local setup

```sh
npm install
npm run dev
```

Use the demo repository to explore the interface. Connecting a repository only requests public GitHub API data.

## Checks

Before opening a pull request, run:

```sh
npm test
npm run lint
npm run build
```

Add focused tests for behavior changes. Keep TypeScript strict, follow the existing component and CSS patterns, and avoid adding dependencies for small utilities. If a change affects responsive layout or keyboard interaction, include a brief manual test note.

## Pull requests

Describe the user problem, the change, and any trade-offs. Link related issues, include screenshots for visible interface changes when useful, and call out any API assumptions. Do not include secrets, personal access tokens, or real private data in fixtures.

## Project principles

- Public GitHub data stays read-only.
- Local workspace state remains clearly separate from GitHub.
- Be explicit about missing data instead of inventing it.
- Prefer accessible controls, useful empty/error states, and a calm interface.
- Keep demo data labelled and synthetic.
