// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_WORKSPACE, WORKSPACE_STORAGE_KEY, exportWorkspace, importWorkspace, loadWorkspace, saveWorkspace } from './storage';

describe('workspace persistence', () => {
  beforeEach(() => localStorage.clear());

  it('persists workspace preferences and local maintainer notes', () => {
    const workspace = {
      ...DEFAULT_WORKSPACE,
      repositories: ['facebook/react'],
      selectedRepository: 'facebook/react',
      issueNotes: { 'facebook/react:42': 'Ask about reproduction steps' },
      issueBookmarks: ['facebook/react:42'],
    };
    saveWorkspace(workspace);
    expect(loadWorkspace()).toEqual(workspace);
    expect(localStorage.getItem(WORKSPACE_STORAGE_KEY)).toContain('Ask about reproduction steps');
  });

  it('falls back safely when stored JSON is malformed or from another version', () => {
    localStorage.setItem(WORKSPACE_STORAGE_KEY, '{broken');
    expect(loadWorkspace()).toEqual(DEFAULT_WORKSPACE);
    localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify({ version: 5 }));
    expect(loadWorkspace()).toEqual(DEFAULT_WORKSPACE);
  });

  it('sanitizes malformed local fields in a compatible workspace export', () => {
    const workspace = importWorkspace(JSON.stringify({
      version: 1,
      repositories: ['owner/project', 42],
      issueNotes: ['not', 'a', 'record'],
      issueBookmarks: 'not-an-array',
      theme: 'auto',
    }));
    expect(workspace.repositories).toEqual(['owner/project']);
    expect(workspace.issueNotes).toEqual({});
    expect(workspace.issueBookmarks).toEqual([]);
    expect(workspace.theme).toBe('dark');
  });

  it('exports and imports a validated versioned workspace', () => {
    const source = { ...DEFAULT_WORKSPACE, repositories: ['octo/project'], theme: 'light' as const };
    expect(importWorkspace(exportWorkspace(source))).toMatchObject(source);
    expect(() => importWorkspace('{"version":1,"repositories":"not-an-array"}')).toThrow('valid MaintainerDesk');
  });
});
