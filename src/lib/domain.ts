import type { Issue, PullRequest } from '../types';

export const RELEASE_CHECKS = [
  'Version number confirmed',
  'Changelog prepared',
  'Tests passing',
  'Documentation updated',
  'Security considerations reviewed',
  'Release notes prepared',
  'Version tag checked',
] as const;

export function daysSince(value: string, now = Date.now()): number {
  return Math.floor((now - Date.parse(value)) / 86_400_000);
}

export function normalizeRepositoryInput(input: string): string {
  const trimmed = input.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '').replace(/\.git$/i, '');
  const match = trimmed.match(/^([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}[A-Za-z0-9])?)\/([A-Za-z0-9_.-]+)$/);
  if (!match || match[2] === '.' || match[2] === '..') {
    throw new Error('Enter a GitHub repository as owner/repository.');
  }
  return `${match[1]}/${match[2]}`;
}

export function separateIssuesAndPullRequests(items: Issue[]): {
  issues: Issue[];
  pullRequests: Issue[];
} {
  return {
    issues: items.filter((item) => !item.pull_request),
    pullRequests: items.filter((item) => Boolean(item.pull_request)),
  };
}

export function filterAndSortIssues(
  issues: Issue[],
  options: { search?: string; label?: string; assignee?: string; sort?: 'created' | 'updated' },
): Issue[] {
  const search = options.search?.trim().toLowerCase() ?? '';
  const dateField = options.sort === 'created' ? 'created_at' : 'updated_at';
  return issues
    .filter((issue) => !search || issue.title.toLowerCase().includes(search))
    .filter((issue) => !options.label || issue.labels.some((label) => label.name === options.label))
    .filter((issue) => !options.assignee || issue.assignees.some((assignee) => assignee.login === options.assignee))
    .sort((a, b) => Date.parse(b[dateField]) - Date.parse(a[dateField]));
}

export function filterAndSortPullRequests(
  items: PullRequest[],
  options: { search?: string; status?: 'all' | 'draft' | 'ready' | 'review-requested'; sort?: 'created' | 'updated' },
): PullRequest[] {
  const search = options.search?.trim().toLowerCase() ?? '';
  const dateField = options.sort === 'created' ? 'created_at' : 'updated_at';
  return items
    .filter((item) => !search || item.title.toLowerCase().includes(search))
    .filter((item) => options.status === 'review-requested'
      ? item.requested_reviewers.length > 0
      : options.status === 'all' || !options.status || item.draft === (options.status === 'draft'))
    .sort((a, b) => Date.parse(b[dateField]) - Date.parse(a[dateField]));
}

export function repoStorageKey(repository: string): string {
  return repository.toLowerCase();
}

export function workspaceKey(repository: string, key: string): string {
  return `${repoStorageKey(repository)}:${key}`;
}
