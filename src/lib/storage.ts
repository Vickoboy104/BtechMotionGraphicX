import type { Workspace } from '../types';

export const WORKSPACE_STORAGE_KEY = 'maintainerdesk.workspace.v1';

export const DEFAULT_WORKSPACE: Workspace = {
  version: 1,
  repositories: [],
  selectedRepository: '',
  issueNotes: {},
  issueBookmarks: [],
  pullRequestBookmarks: [],
  releaseChecks: {},
  changelogs: {},
  theme: 'dark',
};

function stringRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === 'string'));
}

function booleanRecords(value: unknown): Record<string, Record<string, boolean>> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).map(([key, checks]) => [
    key,
    checks && typeof checks === 'object' && !Array.isArray(checks)
      ? Object.fromEntries(Object.entries(checks).filter((entry): entry is [string, boolean] => typeof entry[1] === 'boolean'))
      : {},
  ]));
}

function normalizeWorkspace(value: Partial<Workspace>): Workspace {
  return {
    version: 1,
    repositories: Array.isArray(value.repositories) ? value.repositories.filter((repo): repo is string => typeof repo === 'string') : [],
    selectedRepository: typeof value.selectedRepository === 'string' ? value.selectedRepository : '',
    issueNotes: stringRecord(value.issueNotes),
    issueBookmarks: Array.isArray(value.issueBookmarks) ? value.issueBookmarks.filter((item): item is string => typeof item === 'string') : [],
    pullRequestBookmarks: Array.isArray(value.pullRequestBookmarks) ? value.pullRequestBookmarks.filter((item): item is string => typeof item === 'string') : [],
    releaseChecks: booleanRecords(value.releaseChecks),
    changelogs: stringRecord(value.changelogs),
    theme: value.theme === 'light' ? 'light' : 'dark',
  };
}

export function loadWorkspace(storage: Storage = window.localStorage): Workspace {
  try {
    const value = storage.getItem(WORKSPACE_STORAGE_KEY);
    if (!value) return { ...DEFAULT_WORKSPACE };
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== 'object' || (parsed as { version?: number }).version !== 1) {
      return { ...DEFAULT_WORKSPACE };
    }
    return normalizeWorkspace(parsed as Partial<Workspace>);
  } catch {
    return { ...DEFAULT_WORKSPACE };
  }
}

export function saveWorkspace(workspace: Workspace, storage: Storage = window.localStorage): void {
  storage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspace));
}

export function exportWorkspace(workspace: Workspace): string {
  return JSON.stringify({ ...workspace, exportedAt: new Date().toISOString() }, null, 2);
}

export function importWorkspace(json: string): Workspace {
  const parsed: unknown = JSON.parse(json);
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    (parsed as { version?: number }).version !== 1 ||
    !Array.isArray((parsed as { repositories?: unknown }).repositories)
  ) {
    throw new Error('This file is not a valid MaintainerDesk workspace export.');
  }
  return normalizeWorkspace(parsed as Partial<Workspace>);
}
