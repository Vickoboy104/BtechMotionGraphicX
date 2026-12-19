import type { Commit, Issue, PullRequest, Release, RepoData, Repository, Tag } from '../types';

export const DEMO_REPOSITORY = 'octo-org/maintainer-sample';

const repository: Repository = {
  id: 920001,
  full_name: DEMO_REPOSITORY,
  name: 'maintainer-sample',
  owner: { login: 'octo-org', avatar_url: 'https://github.com/identicons/octo-org.png', html_url: 'https://github.com/octo-org' },
  description: 'A sample project workspace to explore MaintainerDesk without connecting a repository.',
  html_url: `https://github.com/${DEMO_REPOSITORY}`,
  default_branch: 'main',
  stargazers_count: 1284,
  forks_count: 146,
  open_issues_count: 12,
  created_at: '2021-06-12T10:20:00Z',
  updated_at: '2026-12-17T14:10:00Z',
  pushed_at: '2026-12-18T09:30:00Z',
  language: 'TypeScript',
};

const labels = {
  bug: { id: 1, name: 'bug', color: 'd45d5d', description: 'Unexpected behavior' },
  enhancement: { id: 2, name: 'enhancement', color: '6a8fdb', description: 'New capability' },
  good: { id: 3, name: 'good first issue', color: '58a885', description: 'A welcoming first contribution' },
  docs: { id: 4, name: 'documentation', color: '9a78c8', description: 'Documentation improvement' },
};

const avatar = (name: string) => `https://github.com/${name}.png`;

export const demoIssues: Issue[] = [
  { id: 901, number: 142, title: 'Add keyboard shortcuts for the command menu', body: 'It would be helpful to document and support common actions.', state: 'open', html_url: `https://github.com/${DEMO_REPOSITORY}/issues/142`, created_at: '2026-12-12T10:00:00Z', updated_at: '2026-12-18T11:00:00Z', comments: 6, user: { login: 'morganlee', avatar_url: avatar('morganlee') }, assignees: [], labels: [labels.enhancement, labels.good] },
  { id: 902, number: 139, title: 'Search should include issue descriptions', body: 'Currently only titles are searchable.', state: 'open', html_url: `https://github.com/${DEMO_REPOSITORY}/issues/139`, created_at: '2026-11-29T08:30:00Z', updated_at: '2026-12-16T15:40:00Z', comments: 3, user: { login: 'linhtran', avatar_url: avatar('linhtran') }, assignees: [{ login: 'samdev', avatar_url: avatar('samdev') }], labels: [labels.bug] },
  { id: 903, number: 133, title: 'Improve contributor setup guide', body: 'Add the new local setup command to the guide.', state: 'open', html_url: `https://github.com/${DEMO_REPOSITORY}/issues/133`, created_at: '2026-10-25T13:00:00Z', updated_at: '2026-10-27T09:00:00Z', comments: 1, user: { login: 'danielk', avatar_url: avatar('danielk') }, assignees: [], labels: [labels.docs, labels.good] },
  { id: 904, number: 126, title: 'Show a useful message when a config file is missing', body: 'The current error does not indicate which path is missing.', state: 'open', html_url: `https://github.com/${DEMO_REPOSITORY}/issues/126`, created_at: '2026-09-10T09:00:00Z', updated_at: '2026-09-12T16:30:00Z', comments: 8, user: { login: 'jamiechen', avatar_url: avatar('jamiechen') }, assignees: [{ login: 'alexw', avatar_url: avatar('alexw') }], labels: [labels.bug] },
  { id: 905, number: 119, title: 'Add examples for the new configuration options', body: 'Examples would make the feature easier to adopt.', state: 'open', html_url: `https://github.com/${DEMO_REPOSITORY}/issues/119`, created_at: '2026-07-14T12:15:00Z', updated_at: '2026-08-03T08:00:00Z', comments: 2, user: { login: 'taylorb', avatar_url: avatar('taylorb') }, assignees: [], labels: [labels.enhancement] },
  { id: 906, number: 111, title: 'Clarify supported Node.js versions', body: 'Update the README compatibility section.', state: 'open', html_url: `https://github.com/${DEMO_REPOSITORY}/issues/111`, created_at: '2026-05-04T07:15:00Z', updated_at: '2026-05-10T10:00:00Z', comments: 4, user: { login: 'chrisp', avatar_url: avatar('chrisp') }, assignees: [], labels: [labels.docs] },
  { id: 907, number: 104, title: 'Handle empty response from remote service', body: 'A defensive check will keep the app responsive.', state: 'open', html_url: `https://github.com/${DEMO_REPOSITORY}/issues/104`, created_at: '2026-03-19T13:00:00Z', updated_at: '2026-03-22T13:00:00Z', comments: 9, user: { login: 'renee', avatar_url: avatar('renee') }, assignees: [], labels: [labels.bug] },
  { id: 908, number: 97, title: 'Document how to run tests locally', body: 'Add a short testing section for new contributors.', state: 'open', html_url: `https://github.com/${DEMO_REPOSITORY}/issues/97`, created_at: '2026-01-03T10:00:00Z', updated_at: '2026-01-08T11:00:00Z', comments: 2, user: { login: 'yuki', avatar_url: avatar('yuki') }, assignees: [], labels: [labels.docs, labels.good] },
];

export const demoPullRequests: PullRequest[] = [
  { id: 801, number: 158, title: 'Improve docs navigation on narrow screens', body: '', state: 'open', html_url: `https://github.com/${DEMO_REPOSITORY}/pull/158`, created_at: '2026-12-18T09:00:00Z', updated_at: '2026-12-18T14:00:00Z', draft: false, user: { login: 'morganlee', avatar_url: avatar('morganlee') }, labels: [], requested_reviewers: [{ login: 'samdev', avatar_url: avatar('samdev') }] },
  { id: 802, number: 155, title: 'Add timezone-aware date helpers', body: '', state: 'open', html_url: `https://github.com/${DEMO_REPOSITORY}/pull/155`, created_at: '2026-12-15T10:00:00Z', updated_at: '2026-12-17T11:30:00Z', draft: true, user: { login: 'linhtran', avatar_url: avatar('linhtran') }, labels: [{ name: 'enhancement', color: '6a8fdb' }], requested_reviewers: [] },
  { id: 803, number: 151, title: 'Fix focus return after dialog closes', body: '', state: 'open', html_url: `https://github.com/${DEMO_REPOSITORY}/pull/151`, created_at: '2026-12-09T08:00:00Z', updated_at: '2026-12-16T16:20:00Z', draft: false, user: { login: 'danielk', avatar_url: avatar('danielk') }, labels: [{ name: 'bug', color: 'd45d5d' }], requested_reviewers: [] },
  { id: 804, number: 148, title: 'Refactor API error boundary', body: '', state: 'open', html_url: `https://github.com/${DEMO_REPOSITORY}/pull/148`, created_at: '2026-12-02T12:00:00Z', updated_at: '2026-12-13T10:15:00Z', draft: false, user: { login: 'jamiechen', avatar_url: avatar('jamiechen') }, labels: [], requested_reviewers: [{ login: 'alexw', avatar_url: avatar('alexw') }] },
];

export const demoReleases: Release[] = [
  { id: 301, name: 'Stable release', tag_name: 'v2.4.0', body: '## Highlights\n- Faster startup\n- Clearer configuration errors', html_url: `https://github.com/${DEMO_REPOSITORY}/releases/tag/v2.4.0`, published_at: '2026-12-01T10:00:00Z', draft: false, prerelease: false },
  { id: 302, name: 'Maintenance update', tag_name: 'v2.3.2', body: 'Bug fixes and documentation updates.', html_url: `https://github.com/${DEMO_REPOSITORY}/releases/tag/v2.3.2`, published_at: '2026-10-18T10:00:00Z', draft: false, prerelease: false },
  { id: 303, name: 'Next release preview', tag_name: 'v2.5.0-beta.1', body: 'Early access for maintainers.', html_url: `https://github.com/${DEMO_REPOSITORY}/releases/tag/v2.5.0-beta.1`, published_at: '2026-12-16T10:00:00Z', draft: false, prerelease: true },
];

export const demoTags: Tag[] = [
  { name: 'v2.4.0', zipball_url: '', tarball_url: '', commit: { sha: 'af31d8e', url: '' } },
  { name: 'v2.3.2', zipball_url: '', tarball_url: '', commit: { sha: 'd019ca2', url: '' } },
  { name: 'v2.3.1', zipball_url: '', tarball_url: '', commit: { sha: '6bc82f1', url: '' } },
  { name: 'v2.5.0-beta.1', zipball_url: '', tarball_url: '', commit: { sha: '7c9a142', url: '' } },
];

export const demoCommits: Commit[] = [
  { sha: 'af31d8e', html_url: `https://github.com/${DEMO_REPOSITORY}/commit/af31d8e`, commit: { message: 'docs: refresh contributor setup', author: { name: 'Morgan Lee', date: '2026-12-18T09:30:00Z' } }, author: { login: 'morganlee', avatar_url: avatar('morganlee') } },
  { sha: 'd019ca2', html_url: `https://github.com/${DEMO_REPOSITORY}/commit/d019ca2`, commit: { message: 'fix: preserve keyboard focus after dialog', author: { name: 'Daniel Kim', date: '2026-12-17T16:20:00Z' } }, author: { login: 'danielk', avatar_url: avatar('danielk') } },
  { sha: '6bc82f1', html_url: `https://github.com/${DEMO_REPOSITORY}/commit/6bc82f1`, commit: { message: 'feat: add date formatting helper', author: { name: 'Linh Tran', date: '2026-12-15T11:00:00Z' } }, author: { login: 'linhtran', avatar_url: avatar('linhtran') } },
];

export const demoData: RepoData = {
  repository,
  issues: demoIssues,
  pullRequests: demoPullRequests,
  releases: demoReleases,
  tags: demoTags,
  commits: demoCommits,
  files: [
    ...['README.md', 'LICENSE', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'SECURITY.md'].map((name, index) => ({
      name, path: name, html_url: `https://github.com/${DEMO_REPOSITORY}/blob/main/${name}`, download_url: null, type: 'file', id: index,
    })),
  ],
  documents: {
    'README.md': '# Maintainer sample\n\nA friendly sample project for exploring maintenance workflows.',
    'LICENSE': 'MIT License\n\nCopyright (c) The Maintainer Sample contributors',
    'CONTRIBUTING.md': '# Contributing\n\nStart with a good first issue, open a discussion if unsure, and run tests before submitting a pull request.',
    'CODE_OF_CONDUCT.md': '# Code of conduct\n\nBe kind, inclusive, and constructive.',
    'SECURITY.md': '# Security policy\n\nReport suspected vulnerabilities privately to the maintainers.',
    'CHANGELOG.md': '',
  },
  isDemo: true,
};
