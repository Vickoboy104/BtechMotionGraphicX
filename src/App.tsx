import { useEffect, useState } from 'react';
import { ChevronDown, Menu, Sparkles } from 'lucide-react';
import Sidebar from './components/Sidebar';
import {
  ContributorsView, DashboardView, HealthView, IssuesView, PullRequestsView,
  RepositoriesView, ReleasesView, SettingsView,
} from './components/Views';
import { Badge, ErrorState, LoadingState } from './components/ui';
import { DEMO_REPOSITORY, demoData } from './data/demo';
import { clearRepositoryCache, fetchRepositoryData } from './lib/github';
import { normalizeRepositoryInput } from './lib/domain';
import { loadWorkspace, saveWorkspace } from './lib/storage';
import type { RepoData, ViewId, Workspace } from './types';
import { downloadWorkspaceFile } from './lib/download';

const pageTitles: Record<ViewId, string> = {
  dashboard: 'Overview',
  repositories: 'Repositories',
  issues: 'Issue triage',
  'pull-requests': 'Pull requests',
  releases: 'Releases',
  health: 'Project health',
  contributors: 'Contributors',
  settings: 'Settings',
};

export default function App() {
  const [workspace, setWorkspace] = useState<Workspace>(() => loadWorkspace());
  const [activeView, setActiveView] = useState<ViewId>('dashboard');
  const [remoteState, setRemoteState] = useState<{ key: string; data?: RepoData; error?: string }>({ key: '' });
  const [connectError, setConnectError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [storageError, setStorageError] = useState('');

  const repository = workspace.selectedRepository || DEMO_REPOSITORY;
  const isDemo = repository === DEMO_REPOSITORY;
  const requestKey = `${repository}:${refreshKey}`;
  const requestReady = remoteState.key === requestKey;
  const loading = !isDemo && !requestReady;
  const loadError = !isDemo && requestReady ? remoteState.error ?? '' : '';
  const data = isDemo ? demoData : requestReady && remoteState.data ? remoteState.data : demoData;

  useEffect(() => {
    if (isDemo) return;
    let active = true;
    fetchRepositoryData(repository)
      .then((result) => {
        if (!active) return;
        setRemoteState({ key: requestKey, data: result });
        setConnectError('');
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : 'Could not load repository data.';
        setRemoteState({ key: requestKey, error: message });
        setConnectError(message);
      });
    return () => { active = false; };
  }, [repository, isDemo, requestKey]);

  const updateWorkspace = (update: (current: Workspace) => Workspace) => {
    const next = update(workspace);
    setWorkspace(next);
    try {
      saveWorkspace(next);
      setStorageError('');
    } catch {
      setStorageError('Your browser could not save workspace changes. Check local storage space or privacy settings.');
    }
  };

  const connectRepository = (input: string) => {
    try {
      const normalized = normalizeRepositoryInput(input);
      setConnectError('');
      updateWorkspace((current) => ({
        ...current,
        repositories: current.repositories.includes(normalized) ? current.repositories : [...current.repositories, normalized],
        selectedRepository: normalized,
      }));
      setActiveView('dashboard');
    } catch (error) {
      setConnectError(error instanceof Error ? error.message : 'Enter a valid public GitHub repository.');
    }
  };

  const selectRepository = (repo: string) => {
    setConnectError('');
    updateWorkspace((current) => ({ ...current, selectedRepository: repo }));
    setActiveView('dashboard');
  };

  const removeRepository = (repo: string) => {
    setConnectError('');
    updateWorkspace((current) => {
      const repositories = current.repositories.filter((item) => item !== repo);
      return {
        ...current,
        repositories,
        selectedRepository: current.selectedRepository === repo ? DEMO_REPOSITORY : current.selectedRepository,
      };
    });
  };

  const resetDemo = () => {
    const prefix = `${DEMO_REPOSITORY.toLowerCase()}:`;
    const withoutDemoData = <T,>(record: Record<string, T>) => Object.fromEntries(
      Object.entries(record).filter(([key]) => !key.startsWith(prefix)),
    );
    updateWorkspace((current) => ({
      ...current,
      selectedRepository: DEMO_REPOSITORY,
      issueNotes: withoutDemoData(current.issueNotes),
      issueBookmarks: current.issueBookmarks.filter((key) => !key.startsWith(prefix)),
      pullRequestBookmarks: current.pullRequestBookmarks.filter((key) => !key.startsWith(prefix)),
      releaseChecks: withoutDemoData(current.releaseChecks),
      changelogs: withoutDemoData(current.changelogs),
    }));
    setConnectError('');
    setActiveView('dashboard');
  };

  const refreshRepository = () => {
    try {
      clearRepositoryCache(repository);
      setRefreshKey((value) => value + 1);
    } catch (error) {
      setRemoteState({ key: requestKey, error: error instanceof Error ? error.message : 'Could not refresh repository data.' });
    }
  };

  const renderView = () => {
    if (activeView === 'repositories') {
      return <RepositoriesView workspace={workspace} onConnect={connectRepository} onSelect={selectRepository} onRemove={removeRepository} isConnecting={loading} connectError={connectError || loadError} />;
    }
    if (loading) return <LoadingState />;
    if (loadError) return <ErrorState message={loadError} onRetry={refreshRepository} />;
    if (activeView === 'dashboard') return <DashboardView data={data} workspace={workspace} onNavigate={setActiveView} onRefresh={refreshRepository} />;
    if (activeView === 'issues') return <IssuesView data={data} workspace={workspace} updateWorkspace={updateWorkspace} />;
    if (activeView === 'pull-requests') return <PullRequestsView data={data} workspace={workspace} updateWorkspace={updateWorkspace} />;
    if (activeView === 'releases') return <ReleasesView data={data} workspace={workspace} updateWorkspace={updateWorkspace} />;
    if (activeView === 'health') return <HealthView data={data} />;
    if (activeView === 'contributors') return <ContributorsView data={data} onNavigate={setActiveView} />;
    return <SettingsView workspace={workspace} updateWorkspace={updateWorkspace} onResetDemo={resetDemo} onExport={() => downloadWorkspaceFile(workspace)} />;
  };

  return (
    <div className="app-shell" data-theme={workspace.theme}>
      <Sidebar activeView={activeView} onNavigate={setActiveView} repository={repository} isDemo={isDemo} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="main-shell">
        <header className="topbar">
          <div className="topbar-left"><button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={19} /></button><div className="breadcrumb">{pageTitles[activeView]}<span>/</span><strong>{data.repository.name}</strong></div></div>
          <div className="topbar-actions"><div className="api-status"><span className={isDemo ? 'status-dot status-demo' : 'status-dot'} />{isDemo ? 'Demo workspace' : 'GitHub connected'}</div><div className="topbar-divider" /><button className="topbar-user" onClick={() => setActiveView('settings')} aria-label="Open workspace settings"><div className="user-avatar">M</div><ChevronDown size={14} /></button></div>
        </header>
        <main className="page-content">
          {storageError && <div className="storage-warning" role="alert">{storageError}<button onClick={() => setStorageError('')} aria-label="Dismiss storage warning">×</button></div>}
          {renderView()}
          <footer className="app-footer"><span><Sparkles size={13} /> Built for the people who maintain what matters.</span><span>MaintainerDesk <Badge>{isDemo ? 'DEMO' : 'PUBLIC DATA'}</Badge></span></footer>
        </main>
      </div>
    </div>
  );
}
