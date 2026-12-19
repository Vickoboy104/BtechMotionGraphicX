// @vitest-environment jsdom
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { demoData } from '../data/demo';
import { DEFAULT_WORKSPACE } from '../lib/storage';
import type { Workspace } from '../types';
import { ErrorState } from './ui';
import { ContributorsView, IssuesView, ReleasesView } from './Views';

function ReleaseChecklist() {
  const [workspace, setWorkspace] = useState<Workspace>(DEFAULT_WORKSPACE);
  return <ReleasesView data={demoData} workspace={workspace} updateWorkspace={setWorkspace} />;
}

describe('maintainer views', () => {
  it('persists release checklist changes in workspace state', async () => {
    const user = userEvent.setup();
    render(<ReleaseChecklist />);
    expect(screen.getByText('0/7 complete')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Version number confirmed'));
    expect(screen.getByText('1/7 complete')).toBeInTheDocument();
  });

  it('shows an explicit empty issue state', () => {
    render(<IssuesView data={{ ...demoData, issues: [] }} workspace={DEFAULT_WORKSPACE} updateWorkspace={() => undefined} />);
    expect(screen.getByText('This repository has no open issues.')).toBeInTheDocument();
  });

  it('previews contributor guidance returned by the repository', async () => {
    const user = userEvent.setup();
    render(<ContributorsView data={demoData} onNavigate={() => undefined} />);
    await user.click(screen.getByRole('button', { name: 'Preview contribution guidelines contents' }));
    expect(screen.getByText(/Start with a good first issue/)).toBeInTheDocument();
  });

  it('renders GitHub failures as an accessible error state', () => {
    render(<ErrorState message="Repository not found." onRetry={() => undefined} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Repository not found.');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
