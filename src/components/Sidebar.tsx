import {
  BookOpenCheck, Boxes, ChevronDown, CircleHelp, Command, FileClock,
  GitBranch, GitPullRequest, HeartPulse, LayoutDashboard, ListChecks, Settings, ShieldCheck,
} from 'lucide-react';
import type { ViewId } from '../types';
import { DEMO_REPOSITORY } from '../data/demo';

const navigation: { id: ViewId; label: string; icon: typeof LayoutDashboard; section: string }[] = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, section: 'WORKSPACE' },
  { id: 'repositories', label: 'Repositories', icon: Boxes, section: 'WORKSPACE' },
  { id: 'issues', label: 'Issue triage', icon: ListChecks, section: 'MAINTENANCE' },
  { id: 'pull-requests', label: 'Pull requests', icon: GitPullRequest, section: 'MAINTENANCE' },
  { id: 'releases', label: 'Releases', icon: FileClock, section: 'MAINTENANCE' },
  { id: 'health', label: 'Project health', icon: HeartPulse, section: 'PROJECT' },
  { id: 'contributors', label: 'Contributors', icon: BookOpenCheck, section: 'PROJECT' },
  { id: 'settings', label: 'Settings', icon: Settings, section: 'PREFERENCES' },
];

export default function Sidebar({
  activeView, onNavigate, repository, isDemo, mobileOpen, onClose,
}: {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  repository: string;
  isDemo: boolean;
  mobileOpen: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {mobileOpen && <button className="mobile-backdrop" onClick={onClose} aria-label="Close navigation" />}
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`} aria-label="Main navigation">
        <div className="brand-row">
          <div className="brand-mark"><Command size={19} strokeWidth={2.2} /></div>
          <div className="brand-name">maintainer<span>desk</span></div>
        </div>
        <div className="repo-switcher">
          <div className="repo-avatar"><GitBranch size={16} /></div>
          <div className="repo-switcher-copy">
            <strong>{repository === DEMO_REPOSITORY ? 'maintainer-sample' : repository.split('/')[1] || 'Choose a repository'}</strong>
            <span>{repository === DEMO_REPOSITORY ? 'octo-org' : repository.split('/')[0] || 'No repository connected'}</span>
          </div>
          <ChevronDown size={15} className="muted" />
        </div>
        <nav className="nav-list">
          {navigation.map((item, index) => {
            const showSection = index === 0 || navigation[index - 1].section !== item.section;
            const Icon = item.icon;
            return (
              <div key={item.id}>
                {showSection && <div className="nav-section">{item.section}</div>}
                <button className={`nav-item ${activeView === item.id ? 'nav-active' : ''}`} onClick={() => { onNavigate(item.id); onClose(); }} aria-current={activeView === item.id ? 'page' : undefined}>
                  <Icon size={17} strokeWidth={1.8} /><span>{item.label}</span>
                </button>
              </div>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="plan-card">
            <div className="plan-icon"><ShieldCheck size={16} /></div>
            <strong>{isDemo ? 'Demo workspace' : 'Public repository'}</strong>
            <p>{isDemo ? 'Sample data, clearly labelled.' : 'Read-only data from GitHub.'}</p>
            <button onClick={() => onNavigate('repositories')}>Manage repositories <span>→</span></button>
          </div>
          <button className="help-link" onClick={() => onNavigate('contributors')}><CircleHelp size={15} /> Help &amp; getting started</button>
          <div className="user-row"><div className="user-avatar">M</div><div><strong>Local workspace</strong><span>Saved on this device</span></div><button className="icon-button user-menu" aria-label="Open settings" onClick={() => onNavigate('settings')}><Settings size={16} /></button></div>
        </div>
      </aside>
    </>
  );
}
