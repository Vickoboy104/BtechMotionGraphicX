export interface Repository {
  id: number;
  full_name: string;
  name: string;
  owner: { login: string; avatar_url: string; html_url: string };
  description: string | null;
  html_url: string;
  default_branch: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  created_at: string;
  updated_at: string;
  pushed_at: string | null;
  language: string | null;
}

export interface Label {
  id?: number;
  name: string;
  color: string;
  description?: string | null;
}

export interface Issue {
  id: number;
  number: number;
  title: string;
  body: string | null;
  state: string;
  html_url: string;
  created_at: string;
  updated_at: string;
  comments: number;
  user: { login: string; avatar_url: string };
  assignees: { login: string; avatar_url: string }[];
  labels: Label[];
  pull_request?: { url: string; html_url: string };
}

export interface PullRequest {
  id: number;
  number: number;
  title: string;
  body: string | null;
  state: string;
  html_url: string;
  created_at: string;
  updated_at: string;
  draft: boolean;
  user: { login: string; avatar_url: string };
  labels: Label[];
  requested_reviewers: { login: string; avatar_url: string }[];
}

export interface Release {
  id: number;
  name: string | null;
  tag_name: string;
  body: string | null;
  html_url: string;
  published_at: string | null;
  draft: boolean;
  prerelease: boolean;
}

export interface Tag {
  name: string;
  zipball_url: string;
  tarball_url: string;
  commit: { sha: string; url: string };
  node_id?: string;
}

export interface Commit {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: { name: string; date: string };
  };
  author: { login: string; avatar_url: string } | null;
}

export interface RepoFile {
  name: string;
  path: string;
  html_url: string;
  download_url: string | null;
  type: string;
}

export interface RepoData {
  repository: Repository;
  issues: Issue[];
  pullRequests: PullRequest[];
  releases: Release[];
  tags: Tag[];
  commits: Commit[];
  files: RepoFile[];
  documents: Record<string, string>;
  isDemo: boolean;
}

export interface Workspace {
  version: 1;
  repositories: string[];
  selectedRepository: string;
  issueNotes: Record<string, string>;
  issueBookmarks: string[];
  pullRequestBookmarks: string[];
  releaseChecks: Record<string, Record<string, boolean>>;
  changelogs: Record<string, string>;
  theme: 'light' | 'dark';
}

export type ViewId =
  | 'dashboard'
  | 'repositories'
  | 'issues'
  | 'pull-requests'
  | 'releases'
  | 'health'
  | 'contributors'
  | 'settings';
