import { describe, expect, it } from 'vitest';
import type { Issue, PullRequest } from '../types';
import {
  filterAndSortIssues, filterAndSortPullRequests, normalizeRepositoryInput,
  separateIssuesAndPullRequests,
} from './domain';

const issue = (overrides: Partial<Issue> = {}): Issue => ({
  id: 1,
  number: 1,
  title: 'Update the guide',
  body: null,
  state: 'open',
  html_url: 'https://github.com/example/project/issues/1',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-02T00:00:00Z',
  comments: 0,
  user: { login: 'author', avatar_url: '' },
  assignees: [],
  labels: [],
  ...overrides,
});

describe('normalizeRepositoryInput', () => {
  it('accepts owner/repository names and GitHub URLs', () => {
    expect(normalizeRepositoryInput(' facebook/react ')).toBe('facebook/react');
    expect(normalizeRepositoryInput('https://github.com/Meta/react.git/')).toBe('Meta/react');
  });

  it.each(['', 'owner', 'owner/repo/extra', 'bad owner/repo', 'https://gitlab.com/a/b'])(
    'rejects invalid repository input: %s',
    (value) => expect(() => normalizeRepositoryInput(value)).toThrow('owner/repository'),
  );
});

describe('issue and pull request data', () => {
  it('keeps pull requests out of issue triage', () => {
    const regular = issue({ number: 4 });
    const pull = issue({ number: 5, pull_request: { url: 'https://api.github.com/pulls/5', html_url: 'https://github.com/example/project/pull/5' } });
    expect(separateIssuesAndPullRequests([regular, pull])).toEqual({ issues: [regular], pullRequests: [pull] });
  });

  it('filters by title, label, and assignee and sorts by selected date', () => {
    const older = issue({ id: 1, title: 'Update guide', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-03T00:00:00Z', assignees: [{ login: 'sam', avatar_url: '' }], labels: [{ name: 'docs', color: '999' }] });
    const newer = issue({ id: 2, number: 2, title: 'Fix button', created_at: '2026-02-01T00:00:00Z', updated_at: '2026-02-02T00:00:00Z', labels: [{ name: 'bug', color: 'f00' }] });
    expect(filterAndSortIssues([older, newer], { search: 'GUIDE', label: 'docs', assignee: 'sam' })).toEqual([older]);
    expect(filterAndSortIssues([older, newer], { sort: 'created' }).map((item) => item.id)).toEqual([2, 1]);
    expect(filterAndSortIssues([older, newer], { sort: 'updated' }).map((item) => item.id)).toEqual([2, 1]);
  });

  it('filters drafts and ready pull requests independently', () => {
    const items: PullRequest[] = [
      { id: 1, number: 1, title: 'Docs update', body: null, state: 'open', html_url: '', created_at: '2026-01-01T00:00:00Z', updated_at: '2026-01-01T00:00:00Z', draft: true, user: { login: 'a', avatar_url: '' }, labels: [], requested_reviewers: [] },
      { id: 2, number: 2, title: 'Fix crash', body: null, state: 'open', html_url: '', created_at: '2026-01-02T00:00:00Z', updated_at: '2026-01-02T00:00:00Z', draft: false, user: { login: 'b', avatar_url: '' }, labels: [], requested_reviewers: [] },
    ];
    expect(filterAndSortPullRequests(items, { status: 'draft' }).map((item) => item.id)).toEqual([1]);
    expect(filterAndSortPullRequests(items, { status: 'ready', search: 'fix' }).map((item) => item.id)).toEqual([2]);
    expect(filterAndSortPullRequests(items.map((item) => ({ ...item, requested_reviewers: item.id === 2 ? [{ login: 'reviewer', avatar_url: '' }] : [] })), { status: 'review-requested' }).map((item) => item.id)).toEqual([2]);
  });
});
