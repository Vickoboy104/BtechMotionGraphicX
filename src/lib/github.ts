import type { Commit, Issue, PullRequest, Release, RepoData, RepoFile, Repository, Tag } from '../types';
import { normalizeRepositoryInput, separateIssuesAndPullRequests } from './domain';

const API_ROOT = 'https://api.github.com';
const CACHE_PREFIX = 'maintainerdesk.cache.v1:';
const CACHE_TTL = 5 * 60 * 1000;

interface CacheEntry<T> {
  savedAt: number;
  value: T;
}

export class GitHubApiError extends Error {
  constructor(message: string, readonly status?: number, readonly retryAfter?: string | null) {
    super(message);
    this.name = 'GitHubApiError';
  }
}

function readCache<T>(key: string): T | null {
  try {
    const entry = JSON.parse(localStorage.getItem(`${CACHE_PREFIX}${key}`) ?? 'null') as CacheEntry<T> | null;
    if (entry && Date.now() - entry.savedAt < CACHE_TTL) return entry.value;
  } catch {
    return null;
  }
  return null;
}

function writeCache<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify({ savedAt: Date.now(), value }));
  } catch {
    // A full browser storage quota must not prevent read-only GitHub data from loading.
  }
}

async function request<T>(path: string): Promise<T> {
  const cacheKey = path;
  const cached = readCache<T>(cacheKey);
  if (cached !== null) return cached;

  let response: Response;
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    });
  } catch {
    throw new GitHubApiError('Could not reach GitHub. Check your connection and try again.');
  }

  if (!response.ok) {
    const retryAfter = response.headers.get('retry-after');
    const rateLimited = response.status === 429 || (response.status === 403 && (
      response.headers.get('x-ratelimit-remaining') === '0' || retryAfter !== null
    ));
    const message = rateLimited
      ? 'GitHub API rate limit reached. Wait a little while, then refresh.'
      : response.status === 404
        ? 'Repository not found, or its public data is unavailable.'
        : `GitHub returned an error (${response.status}). Please try again.`;
    throw new GitHubApiError(message, response.status, retryAfter);
  }
  const result = (await response.json()) as T;
  writeCache(cacheKey, result);
  return result;
}

async function requestText(path: string): Promise<string> {
  const cacheKey = `document:${path}`;
  const cached = readCache<string>(cacheKey);
  if (cached !== null) return cached;
  let response: Response;
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      headers: { Accept: 'application/vnd.github.raw+json', 'X-GitHub-Api-Version': '2022-11-28' },
    });
  } catch {
    throw new GitHubApiError('Could not reach GitHub. Check your connection and try again.');
  }
  if (!response.ok) throw new GitHubApiError(`Could not load repository document (${response.status}).`, response.status);
  const text = await response.text();
  writeCache(cacheKey, text);
  return text;
}

function encodedRepo(repository: string): string {
  return normalizeRepositoryInput(repository).split('/').map(encodeURIComponent).join('/');
}

export function clearRepositoryCache(repository: string): void {
  const slug = encodedRepo(repository);
  const prefixes = [
    `${CACHE_PREFIX}/repos/${slug}`,
    `${CACHE_PREFIX}document:/repos/${slug}`,
  ];
  for (let index = localStorage.length - 1; index >= 0; index -= 1) {
    const key = localStorage.key(index);
    if (key && prefixes.some((prefix) => key.startsWith(prefix))) localStorage.removeItem(key);
  }
}

export async function fetchRepositoryData(repositoryInput: string): Promise<RepoData> {
  const slug = encodedRepo(repositoryInput);
  const [repository, issueItems, pullRequests, releases, tags, commits, files] = await Promise.all([
    request<Repository>(`/repos/${slug}`),
    request<Issue[]>(`/repos/${slug}/issues?state=open&per_page=100`),
    request<PullRequest[]>(`/repos/${slug}/pulls?state=open&per_page=100`),
    request<Release[]>(`/repos/${slug}/releases?per_page=20`),
    request<Tag[]>(`/repos/${slug}/tags?per_page=20`),
    request<Commit[]>(`/repos/${slug}/commits?per_page=8`),
    request<RepoFile[]>(`/repos/${slug}/contents`),
  ]);
  const { issues } = separateIssuesAndPullRequests(issueItems);
  const docPaths = ['README.md', 'LICENSE', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'SECURITY.md', 'CHANGELOG.md'];
  const documents = await Promise.all(
    docPaths.map(async (path) => {
      const file = files.find((item) => item.path.toLowerCase() === path.toLowerCase());
      if (!file) return [path, ''] as const;
      try {
        const text = await requestText(`/repos/${slug}/contents/${path}?ref=${encodeURIComponent(repository.default_branch)}`);
        return [path, text] as const;
      } catch {
        return [path, ''] as const;
      }
    }),
  );
  const documentText = Object.fromEntries(documents);
  return {
    repository,
    issues,
    pullRequests,
    releases,
    tags,
    commits,
    files,
    documents: documentText,
    isDemo: false,
  };
}
