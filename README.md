# MaintainerDesk

MaintainerDesk is a local-first workspace for the unglamorous, important work of open-source maintenance: finding aging issues, keeping reviews moving, preparing releases, and checking that contributor documentation is easy to find.

It is for independent maintainers and small teams looking after public GitHub repositories. The app has a labelled demo workspace and can connect directly to public repositories without sign-in, a token, a backend, or a paid service.

## What it does

- **Repository overview:** stars, forks, open work, recent commits, releases, and a lightweight maintenance pulse.
- **Issue triage:** search titles, filter by label or assignee, sort by creation/update date, and spot issues quiet for 30+ days.
- **Review tracker:** browse open pull requests, drafts, and reviewers explicitly requested by GitHub. It does not infer a review decision when the public list API does not provide one.
- **Release preparation:** review releases and tags, maintain a local readiness checklist, and write/export Markdown release notes. MaintainerDesk never publishes a release.
- **Documentation check:** find common project files and link to them. Presence is not a security or quality score.
- **Contributor onboarding:** surface contribution, conduct, security, README, and good-first-issue information when available; missing files are called out.
- **Local workspace:** save repositories, issue notes, bookmarks, release progress, and drafts in the browser; import or export them as JSON.
- **Responsive interface:** keyboard-accessible controls, mobile navigation, and light/dark themes.

## Quick start

Requirements: Node.js 22.22.2 or newer and npm.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. The sample project loads first; its data is synthetic and clearly marked. To see live public data, open **Repositories**, enter an `owner/repository` or GitHub URL, and connect.

## Development

```sh
npm test       # Vitest + React Testing Library
npm run lint   # ESLint
npm run build  # TypeScript checks and production bundle
npm run preview
```

The app is a static React/TypeScript client built with Vite and Tailwind CSS. Its GitHub integration uses the unauthenticated, read-only GitHub REST API. No credentials are requested or stored.

## Data, privacy, and limitations

- Repository data is public GitHub data; local notes, bookmarks, checklist progress, and release drafts are separate and stored in this browser's `localStorage`.
- Public API responses are cached in `localStorage` for five minutes. Requests are not sent to a MaintainerDesk server.
- Unauthenticated GitHub API limits apply (normally 60 requests per hour per IP). Wait and retry when GitHub reports a limit.
- The current client fetches the first 100 open issues and pull requests, up to 20 releases and tags, eight recent commits, and common documentation at the repository root. Large repositories may have additional items outside those lists.
- Review decisions are not inferred. The tracker only shows requested reviewers returned by the public pull request endpoint.
- There is no private repository support, write access, publishing, multi-device sync, or cloud backup. Export your workspace JSON if you want to move or back up local data.
- Browser storage can be cleared by the user or browser. Avoid entering sensitive information in local notes.

## Deployment to GitHub Pages

This repository is configured for a project Pages site at `/BtechMotionGraphicX/`. In repository settings, choose **Pages → Build and deployment → GitHub Actions**. The Pages workflow builds and deploys after a push to `main`, or when manually dispatched. If you deploy a fork under a different repository name, update the `base` value in `vite.config.ts` to `/<your-repository>/`.

The workflow requires the Pages feature enabled for the repository. No paid hosting is required.

## Community

- [Contributing](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security policy](SECURITY.md)
- [Changelog](CHANGELOG.md)
- [Roadmap](ROADMAP.md)

MaintainerDesk is an early MVP. No adoption, usage, or community-contribution claims are made.
