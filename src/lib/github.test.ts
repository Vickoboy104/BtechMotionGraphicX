// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchRepositoryData, GitHubApiError } from './github';

const repo = {
  id: 1,
  full_name: 'owner/project',
  name: 'project',
  owner: { login: 'owner', avatar_url: '', html_url: '' },
  description: 'Public project',
  html_url: 'https://github.com/owner/project',
  default_branch: 'main',
  stargazers_count: 7,
  forks_count: 2,
  open_issues_count: 2,
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  pushed_at: null,
  language: 'TypeScript',
};

function jsonResponse(value: unknown, status = 200, headers?: HeadersInit) {
  return new Response(JSON.stringify(value), { status, headers: { 'content-type': 'application/json', ...Object.fromEntries(new Headers(headers).entries()) } });
}

describe('GitHub API service', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn(async (input: string | URL | Request) => {
      const url = new URL(String(input));
      if (url.pathname === '/repos/owner/project') return jsonResponse(repo);
      if (url.pathname.endsWith('/issues')) return jsonResponse([{ id: 3, number: 3, title: 'A real issue', pull_request: undefined }, { id: 4, number: 4, title: 'A PR', pull_request: { url: '', html_url: '' } }]);
      if (url.pathname.endsWith('/pulls')) return jsonResponse([]);
      if (url.pathname.endsWith('/releases') || url.pathname.endsWith('/tags') || url.pathname.endsWith('/commits')) return jsonResponse([]);
      if (url.pathname.endsWith('/contents')) return jsonResponse([]);
      return jsonResponse({ message: 'not found' }, 404);
    }));
  });

  afterEach(() => vi.unstubAllGlobals());

  it('normalizes GitHub URLs and keeps pull requests out of issues', async () => {
    const result = await fetchRepositoryData('https://github.com/owner/project.git');
    expect(result.repository.full_name).toBe('owner/project');
    expect(result.issues.map((item) => item.title)).toEqual(['A real issue']);
    expect(result.pullRequests).toEqual([]);
    expect(result.tags).toEqual([]);
    expect(result.isDemo).toBe(false);
  });

  it('shows a useful not-found error', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ message: 'not found' }, 404)));
    await expect(fetchRepositoryData('owner/missing')).rejects.toMatchObject({
      name: 'GitHubApiError',
      message: 'Repository not found, or its public data is unavailable.',
      status: 404,
    });
  });

  it('explains GitHub rate limiting and retains retry metadata', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ message: 'limited' }, 403, { 'x-ratelimit-remaining': '0', 'retry-after': '60' })));
    const result = fetchRepositoryData('owner/project');
    await expect(result).rejects.toBeInstanceOf(GitHubApiError);
    await expect(result).rejects.toMatchObject({
      message: 'GitHub API rate limit reached. Wait a little while, then refresh.',
      retryAfter: '60',
    });
  });
});
