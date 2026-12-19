import { useMemo, useState } from 'react';
import type { CSSProperties, FormEvent, ReactNode } from 'react';
import {
  ArrowDown, ArrowUpRight, BookOpenCheck, Bookmark, Check, Circle, Download, FileText, GitFork,
  MessageSquare, Plus, Search, Star, Trash2, ExternalLink, Copy, RotateCcw,
} from 'lucide-react';
import type { Issue, PullRequest, RepoData, ViewId, Workspace } from '../types';
import { DEMO_REPOSITORY } from '../data/demo';
import { RELEASE_CHECKS, daysSince, filterAndSortIssues, filterAndSortPullRequests, workspaceKey } from '../lib/domain';
import { importWorkspace } from '../lib/storage';
import { Avatar, Badge, Button, Card, CardHeading, EmptyState, ExternalAnchor, Input, PageHeading, ProgressLine, RelativeDate, Select } from './ui';

type UpdateWorkspace = (update: (workspace: Workspace) => Workspace) => void;

export function DashboardView({ data, workspace, onNavigate, onRefresh }: {
  data: RepoData;
  workspace: Workspace;
  onNavigate: (view: ViewId) => void;
  onRefresh: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const repo = data.repository;
  const checkKey = workspaceKey(repo.full_name, 'release');
  const completed = RELEASE_CHECKS.filter((item) => workspace.releaseChecks[checkKey]?.[item]).length;
  const staleIssues = data.issues.filter((issue) => daysSince(issue.updated_at) >= 30);
  const readyPullRequests = data.pullRequests.filter((pr) => !pr.draft);

  const copyRepo = async () => {
    try {
      await navigator.clipboard.writeText(repo.full_name);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <PageHeading eyebrow="YOUR WORKSPACE" title="Good morning, maintainer" description="A clear view of the work that keeps your project moving." action={<Button onClick={onRefresh}><RotateCcw size={15} /> Refresh data</Button>} />
      {data.isDemo && <div className="demo-banner"><span className="demo-dot" /><strong>Demo mode</strong><span>Everything on this page is sample data. Connect a public repository to see live information.</span><button onClick={() => onNavigate('repositories')}>Connect repository <ArrowUpRight size={14} /></button></div>}

      <Card className="repo-hero">
        <div className="repo-hero-main">
          <div className="repo-ident">
            <div className="repo-logo"><GithubMark /></div>
            <div><div className="repo-crumb">{repo.owner.login} <span>/</span></div><h2>{repo.name}</h2></div>
            <Badge tone={data.isDemo ? 'amber' : 'green'}>{data.isDemo ? 'Demo data' : 'Public · live'}</Badge>
          </div>
          <p className="repo-description">{repo.description || 'No repository description provided.'}</p>
          <div className="repo-meta">
            <span className="meta-item"><span className="language-dot" />{repo.language || 'No language set'}</span>
            <span className="meta-item"><Star size={15} />{repo.stargazers_count.toLocaleString()} stars</span>
            <span className="meta-item"><GitFork size={15} />{repo.forks_count.toLocaleString()} forks</span>
            <span className="meta-item"><span className="branch-glyph">⑂</span>{repo.default_branch}</span>
          </div>
        </div>
        <div className="repo-hero-actions">
          <Button onClick={copyRepo}><Copy size={14} />{copied ? 'Copied' : 'Copy name'}</Button>
          <ExternalAnchor href={repo.html_url} className="button button-ghost">Open on GitHub</ExternalAnchor>
        </div>
      </Card>

      <div className="stat-grid">
        <StatCard label="Open issues shown" value={data.issues.length.toLocaleString()} note={`${staleIssues.length} quiet for 30+ days${data.issues.length === 100 ? ' · first page' : ''}`} icon={<Circle size={16} />} tone="blue" onClick={() => onNavigate('issues')} />
        <StatCard label="Open PRs shown" value={data.pullRequests.length.toLocaleString()} note={`${readyPullRequests.length} not marked as draft${data.pullRequests.length === 100 ? ' · first page' : ''}`} icon={<GithubMark />} tone="purple" onClick={() => onNavigate('pull-requests')} />
        <StatCard label="Latest release" value={data.releases[0]?.tag_name ?? 'No releases'} note={data.releases[0]?.published_at ? `Published ${dateLabel(data.releases[0].published_at)}` : 'A release has not been published'} icon={<FileText size={16} />} tone="green" onClick={() => onNavigate('releases')} />
        <StatCard label="Release checklist" value={`${completed}/${RELEASE_CHECKS.length}`} note={completed === RELEASE_CHECKS.length ? 'Ready to publish locally' : 'Local preparation progress'} icon={<Check size={17} />} tone="amber" onClick={() => onNavigate('releases')} />
      </div>

      <div className="dashboard-grid">
        <Card>
          <CardHeading title="Recent activity" detail={`Latest commits to ${repo.default_branch}`} action={<ExternalAnchor href={`${repo.html_url}/commits/${repo.default_branch}`} className="text-link">View all</ExternalAnchor>} />
          {data.commits.length ? <div className="activity-list">
            {data.commits.slice(0, 4).map((commit) => (
              <div className="activity-row" key={commit.sha}>
                <Avatar name={commit.author?.login ?? commit.commit.author.name} src={commit.author?.avatar_url} />
                <div className="activity-content"><ExternalAnchor href={commit.html_url} className="activity-title">{commit.commit.message.split('\n')[0]}</ExternalAnchor><span>{commit.author?.login ?? commit.commit.author.name} · <RelativeDate value={commit.commit.author.date} /></span></div>
                <code>{commit.sha.slice(0, 7)}</code>
              </div>
            ))}
          </div> : <EmptyState title="No recent commits" description="There is no commit activity available yet." />}
        </Card>
        <Card>
          <CardHeading title="Maintenance pulse" detail="A helpful overview, not a quality score" />
          <div className="health-overview">
            <div className="pulse-stat"><div className="pulse-icon pulse-blue"><Circle size={16} /></div><div><strong>{staleIssues.length}</strong><span>Issues quiet for 30+ days</span></div><button onClick={() => onNavigate('issues')} aria-label="View older issues"><ArrowUpRight size={16} /></button></div>
            <div className="pulse-stat"><div className="pulse-icon pulse-violet"><GithubMark /></div><div><strong>{data.pullRequests.filter((pr) => pr.requested_reviewers.length > 0).length}</strong><span>Reviews explicitly requested</span></div><button onClick={() => onNavigate('pull-requests')} aria-label="View pull requests"><ArrowUpRight size={16} /></button></div>
            <div className="pulse-stat"><div className="pulse-icon pulse-green"><FileText size={16} /></div><div><strong>{data.files.filter((file) => HEALTH_FILES.includes(file.path.toUpperCase())).length}/{HEALTH_FILES.length}</strong><span>Key docs present at repository root</span></div><button onClick={() => onNavigate('health')} aria-label="View project health"><ArrowUpRight size={16} /></button></div>
          </div>
          <ProgressLine value={Math.round((completed / RELEASE_CHECKS.length) * 100)} label="Local release checklist" />
        </Card>
      </div>
      <div className="dashboard-grid dashboard-grid-bottom">
        <Card>
          <CardHeading title="Needs a look" detail="Open issues not updated in over a month" action={<button className="text-link" onClick={() => onNavigate('issues')}>See all <ArrowUpRight size={13} /></button>} />
          {staleIssues.slice(0, 3).map((issue) => <CompactIssue key={issue.id} issue={issue} />)}
          {!staleIssues.length && <EmptyState title="All caught up" description="No open issues in the loaded list have been quiet for 30 days." />}
        </Card>
        <Card>
          <CardHeading title="Review queue" detail="Open pull requests ready for attention" action={<button className="text-link" onClick={() => onNavigate('pull-requests')}>Open tracker <ArrowUpRight size={13} /></button>} />
          {data.pullRequests.slice(0, 3).map((pr) => <CompactPR key={pr.id} item={pr} />)}
          {!data.pullRequests.length && <EmptyState title="No open pull requests" description="New pull requests will appear here." />}
        </Card>
      </div>
      <div className="last-updated">Repository last updated <RelativeDate value={repo.updated_at} /> · Created {new Date(repo.created_at).toLocaleDateString()}</div>
    </>
  );
}
function GithubMark() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.3-1.24-1.65-1.24-1.65-1.02-.7.08-.69.08-.69 1.12.08 1.72 1.15 1.72 1.15 1 1.71 2.62 1.22 3.26.93.1-.73.39-1.22.71-1.5-2.48-.28-5.09-1.24-5.09-5.52 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.05 1.15a10.6 10.6 0 0 1 5.55 0c2.11-1.45 3.04-1.15 3.04-1.15.61 1.54.23 2.68.12 2.96.72.78 1.14 1.78 1.14 3.01 0 4.29-2.61 5.23-5.1 5.51.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" /></svg>;
}

function StatCard({ label, value, note, icon, tone, onClick }: { label: string; value: string; note: string; icon: ReactNode; tone: string; onClick: () => void }) {
  return <button className="stat-card card" onClick={onClick}><div className={`stat-icon icon-${tone}`}>{icon}</div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span></button>;
}

const HEALTH_FILES = ['README.MD', 'LICENSE', 'CONTRIBUTING.MD', 'CODE_OF_CONDUCT.MD', 'SECURITY.MD', 'CHANGELOG.MD'];

function CompactIssue({ issue }: { issue: Issue }) {
  const ageDays = daysSince(issue.updated_at);
  return <div className="compact-row"><div className="compact-marker marker-issue">#</div><div className="compact-copy"><strong>#{issue.number} {issue.title}</strong><span>{issue.labels[0]?.name ?? 'unlabelled'} · updated {ageDays} days ago</span></div><ArrowUpRight size={15} /></div>;
}

function CompactPR({ item }: { item: PullRequest }) {
  return <div className="compact-row"><div className="compact-marker marker-pr">↗</div><div className="compact-copy"><strong>#{item.number} {item.title}</strong><span>{item.user.login} · updated <RelativeDate value={item.updated_at} /></span></div><ArrowUpRight size={15} /></div>;
}

function dateLabel(value: string) {
  return new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export function IssuesView({ data, workspace, updateWorkspace }: { data: RepoData; workspace: Workspace; updateWorkspace: UpdateWorkspace }) {
  const [search, setSearch] = useState('');
  const [label, setLabel] = useState('');
  const [assignee, setAssignee] = useState('');
  const [sort, setSort] = useState<'created' | 'updated'>('updated');
  const [selectedIssue, setSelectedIssue] = useState<number | null>(null);
  const labels = [...new Set(data.issues.flatMap((issue) => issue.labels.map((item) => item.name)))].sort();
  const assignees = [...new Set(data.issues.flatMap((issue) => issue.assignees.map((item) => item.login)))].sort();
  const issues = useMemo(() => filterAndSortIssues(data.issues, { search, label, assignee, sort }), [data.issues, search, label, assignee, sort]);
  const localKey = (issue: Issue) => workspaceKey(data.repository.full_name, String(issue.number));
  const toggleBookmark = (issue: Issue) => updateWorkspace((current) => {
    const key = localKey(issue);
    return { ...current, issueBookmarks: current.issueBookmarks.includes(key) ? current.issueBookmarks.filter((item) => item !== key) : [...current.issueBookmarks, key] };
  });
  const updateNote = (issue: Issue, note: string) => updateWorkspace((current) => {
    const key = localKey(issue);
    return { ...current, issueNotes: { ...current.issueNotes, [key]: note } };
  });

  return <>
    <PageHeading eyebrow="MAINTENANCE" title="Issue triage" description="Find open work, surface quiet issues, and keep private notes on this device." />
    <div className="callout-note"><Bookmark size={15} /><span>Notes and bookmarks are private to this browser. They are not written to GitHub.</span></div>
    <Card className="table-card">
      <div className="toolbar">
        <label className="search-field"><Search size={16} /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search issue titles…" aria-label="Search issue titles" /></label>
        <Select aria-label="Filter by label" value={label} onChange={(event) => setLabel(event.target.value)}><option value="">All labels</option>{labels.map((item) => <option key={item}>{item}</option>)}</Select>
        <Select aria-label="Filter by assignee" value={assignee} onChange={(event) => setAssignee(event.target.value)}><option value="">All assignees</option>{assignees.map((item) => <option key={item}>{item}</option>)}</Select>
        <Select aria-label="Sort issues" value={sort} onChange={(event) => setSort(event.target.value as 'created' | 'updated')}><option value="updated">Recently updated</option><option value="created">Recently created</option></Select>
        <span className="result-count">{issues.length} shown{data.issues.length === 100 ? ' · first page' : ''}</span>
      </div>
      {issues.length ? <div className="issue-list">
        {issues.map((issue) => {
          const age = daysSince(issue.updated_at);
          const key = localKey(issue);
          const isBookmarked = workspace.issueBookmarks.includes(key);
          const isSelected = selectedIssue === issue.id;
          return <div className="issue-entry" key={issue.id}>
            <div className="issue-row">
              <span className="issue-state-dot" aria-label="Open issue" />
              <div className="issue-main">
                <ExternalAnchor href={issue.html_url} className="issue-title">{issue.title}</ExternalAnchor>
                <div className="issue-meta"><span>#{issue.number}</span><span>opened <RelativeDate value={issue.created_at} /></span><span>updated <RelativeDate value={issue.updated_at} /></span>{age >= 30 && <Badge tone="amber">Quiet {age}d</Badge>}</div>
                <div className="label-row">{issue.labels.map((item) => <span className="issue-label" key={item.id ?? item.name} style={{ '--label-color': `#${item.color}` } as CSSProperties}>{item.name}</span>)}</div>
              </div>
              <div className="issue-author"><Avatar name={issue.user.login} src={issue.user.avatar_url} size={25} /><span>{issue.user.login}</span></div>
              {issue.assignees.length > 0 && <div className="assignee-stack" aria-label={`Assigned to ${issue.assignees.map((item) => item.login).join(', ')}`}>{issue.assignees.map((item) => <Avatar key={item.login} name={item.login} src={item.avatar_url} size={24} />)}</div>}
              <span className="comment-count"><MessageSquare size={14} />{issue.comments}</span>
              <button className={`icon-button bookmark-button ${isBookmarked ? 'bookmarked' : ''}`} onClick={() => toggleBookmark(issue)} aria-label={`${isBookmarked ? 'Remove bookmark for' : 'Bookmark'} issue ${issue.number}`}><Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} /></button>
              <button className="icon-button notes-toggle" onClick={() => setSelectedIssue(isSelected ? null : issue.id)} aria-expanded={isSelected} aria-label={`Edit local note for issue ${issue.number}`}><FileText size={16} /></button>
            </div>
            {isSelected && <div className="issue-note-editor"><label htmlFor={`note-${issue.id}`}>Private note <span>Only saved in your local workspace</span></label><textarea id={`note-${issue.id}`} value={workspace.issueNotes[key] ?? ''} onChange={(event) => updateNote(issue, event.target.value)} placeholder="Add context for your future self…" rows={2} /></div>}
          </div>;
        })}
      </div> : <EmptyState title="No issues match these filters" description={data.issues.length ? 'Try another search or clear a filter.' : 'This repository has no open issues.'} />}
    </Card>
  </>;
}

export function PullRequestsView({ data, workspace, updateWorkspace }: { data: RepoData; workspace: Workspace; updateWorkspace: UpdateWorkspace }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'draft' | 'ready' | 'review-requested'>('all');
  const [sort, setSort] = useState<'created' | 'updated'>('updated');
  const pullRequests = useMemo(() => filterAndSortPullRequests(data.pullRequests, { search, status, sort }), [data.pullRequests, search, status, sort]);
  const toggleBookmark = (pr: PullRequest) => {
    const key = workspaceKey(data.repository.full_name, String(pr.number));
    updateWorkspace((current) => ({ ...current, pullRequestBookmarks: current.pullRequestBookmarks.includes(key) ? current.pullRequestBookmarks.filter((item) => item !== key) : [...current.pullRequestBookmarks, key] }));
  };
  return <>
    <PageHeading eyebrow="MAINTENANCE" title="Pull requests" description="Keep an eye on changes waiting to move forward." />
    <div className="callout-note"><ExternalLink size={15} /><span>Filter by reviewers explicitly requested by GitHub. The public list endpoint does not include review decisions, and the list is capped at 100 items.</span></div>
    <Card className="table-card">
      <div className="toolbar">
        <label className="search-field"><Search size={16} /><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search pull requests…" aria-label="Search pull requests" /></label>
        <Select aria-label="Filter pull requests" value={status} onChange={(event) => setStatus(event.target.value as typeof status)}><option value="all">All pull requests</option><option value="review-requested">Review requested</option><option value="ready">Ready for review</option><option value="draft">Drafts</option></Select>
        <Select aria-label="Sort pull requests" value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}><option value="updated">Recently updated</option><option value="created">Recently created</option></Select>
        <span className="result-count">{pullRequests.length} shown{data.pullRequests.length === 100 ? ' · first page' : ''}</span>
      </div>
      {pullRequests.length ? <div className="pr-list">{pullRequests.map((pr) => {
        const key = workspaceKey(data.repository.full_name, String(pr.number));
        const bookmarked = workspace.pullRequestBookmarks.includes(key);
        const requested = pr.requested_reviewers.length > 0;
        return <div className="pr-row" key={pr.id}>
          <div className="pr-status-mark">{pr.draft ? '◌' : '↗'}</div>
          <div className="pr-copy">
            <ExternalAnchor href={pr.html_url} className="issue-title">{pr.title}</ExternalAnchor>
            <div className="issue-meta"><span>#{pr.number}</span><span>{pr.user.login} wants to merge changes</span><span>updated <RelativeDate value={pr.updated_at} /></span></div>
            <div className="pr-tags">{pr.draft ? <Badge>Draft</Badge> : <Badge tone="green">Ready</Badge>}{requested ? <Badge tone="blue">Review requested: {pr.requested_reviewers.map((reviewer) => reviewer.login).join(', ')}</Badge> : <Badge>Review status unavailable</Badge>}{pr.labels.map((item) => <Badge key={item.id ?? item.name}>{item.name}</Badge>)}</div>
          </div>
          <div className="pr-author"><Avatar name={pr.user.login} src={pr.user.avatar_url} size={25} /><span>{pr.user.login}</span></div>
          <button className={`icon-button bookmark-button ${bookmarked ? 'bookmarked' : ''}`} onClick={() => toggleBookmark(pr)} aria-label={`${bookmarked ? 'Remove bookmark for' : 'Bookmark'} pull request ${pr.number}`}><Bookmark size={16} fill={bookmarked ? 'currentColor' : 'none'} /></button>
          <ExternalAnchor href={pr.html_url} className="icon-button" aria-label={`Open pull request ${pr.number} on GitHub`}><ExternalLink size={16} /></ExternalAnchor>
        </div>;
      })}</div> : <EmptyState title="No pull requests match these filters" description={data.pullRequests.length ? 'Try another search or filter.' : 'There are no open pull requests.'} />}
    </Card>
  </>;
}

export function ReleasesView({ data, workspace, updateWorkspace }: { data: RepoData; workspace: Workspace; updateWorkspace: UpdateWorkspace }) {
  const repoKey = workspaceKey(data.repository.full_name, 'release');
  const checks = workspace.releaseChecks[repoKey] ?? {};
  const done = RELEASE_CHECKS.filter((item) => checks[item]).length;
  const changeKey = workspaceKey(data.repository.full_name, 'changelog');
  const changelog = workspace.changelogs[changeKey] ?? `# Release notes\n\n## Highlights\n- \n\n## Fixes\n- \n`;
  const [exported, setExported] = useState(false);
  const toggle = (item: string) => updateWorkspace((current) => ({
    ...current,
    releaseChecks: { ...current.releaseChecks, [repoKey]: { ...current.releaseChecks[repoKey], [item]: !checks[item] } },
  }));
  const downloadNotes = () => {
    const blob = new Blob([changelog], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'release-notes.md';
    anchor.click();
    URL.revokeObjectURL(url);
    setExported(true);
    window.setTimeout(() => setExported(false), 1800);
  };
  return <>
    <PageHeading eyebrow="MAINTENANCE" title="Release management" description="Review published releases and prepare the next one locally." />
    <div className="release-grid">
      <Card>
        <CardHeading title="Readiness checklist" detail="Saved locally for this repository" action={<Badge tone={done === RELEASE_CHECKS.length ? 'green' : 'blue'}>{done}/{RELEASE_CHECKS.length} complete</Badge>} />
        <div className="checklist">{RELEASE_CHECKS.map((item) => <label className={`check-row ${checks[item] ? 'check-complete' : ''}`} key={item}><input type="checkbox" checked={Boolean(checks[item])} onChange={() => toggle(item)} /><span className="custom-check">{checks[item] ? <Check size={13} /> : null}</span><span>{item}</span></label>)}</div>
      </Card>
      <Card>
        <CardHeading title="Release notes draft" detail="A private Markdown draft; nothing is published automatically." action={<Button variant="primary" onClick={downloadNotes}><Download size={15} />{exported ? 'Downloaded' : 'Export .md'}</Button>} />
        <textarea className="changelog-editor" value={changelog} onChange={(event) => updateWorkspace((current) => ({ ...current, changelogs: { ...current.changelogs, [changeKey]: event.target.value } }))} aria-label="Release notes Markdown draft" spellCheck={false} />
        <div className="editor-footer"><span><FileText size={13} /> Markdown · saved in this browser</span><span>{changelog.length} characters</span></div>
      </Card>
    </div>
    <Card className="release-history">
      <CardHeading title="Published releases" detail={`${data.releases.length} releases available`} />
      {data.releases.length ? <div className="release-list">{data.releases.map((release) => <div className="release-row" key={release.id}>
        <div className="release-icon"><FileText size={16} /></div>
        <div className="release-copy"><ExternalAnchor href={release.html_url} className="release-title">{release.name || release.tag_name}</ExternalAnchor><span><code>{release.tag_name}</code> · {release.published_at ? <>published <RelativeDate value={release.published_at} /></> : 'unpublished'}</span>{release.body && <p>{release.body.split('\n').filter(Boolean).slice(0, 2).join(' · ').replace(/^#+\s*/, '')}</p>}</div>
        <div className="release-flags">{release.draft && <Badge>Draft</Badge>}{release.prerelease && <Badge tone="amber">Pre-release</Badge>}</div>
        <ExternalAnchor href={release.html_url} className="icon-button" aria-label={`Open release ${release.tag_name}`}><ExternalLink size={15} /></ExternalAnchor>
      </div>)}</div> : <EmptyState title="No releases yet" description="This repository has not published a GitHub release." />}
      <div className="tag-section"><CardHeading title="Recent tags" detail={`${data.tags.length} tags returned by GitHub`} /><div className="tag-list">{data.tags.length ? data.tags.map((tag) => {
        const release = data.releases.find((item) => item.tag_name === tag.name);
        return <div className="tag-row" key={tag.name}><span className="tag-symbol">#</span><code>{tag.name}</code><span className="tag-commit">{tag.commit.sha.slice(0, 7)}</span>{release?.published_at && <span className="tag-date">Released <RelativeDate value={release.published_at} /></span>}<ExternalAnchor href={release?.html_url ?? `${data.repository.html_url}/tree/${encodeURIComponent(tag.name)}`} className="text-link">{release ? 'Release' : 'Browse'} <ArrowUpRight size={12} /></ExternalAnchor></div>;
      }) : <p className="tag-empty">No tags found in the repository.</p>}</div></div>
    </Card>
  </>;
}

const HEALTH_DOCUMENTS = [
  { path: 'README.md', title: 'README', detail: 'Project overview and setup' },
  { path: 'LICENSE', title: 'License', detail: 'Usage and redistribution terms' },
  { path: 'CONTRIBUTING.md', title: 'Contributing', detail: 'How to propose changes' },
  { path: 'CODE_OF_CONDUCT.md', title: 'Code of conduct', detail: 'Community expectations' },
  { path: 'SECURITY.md', title: 'Security policy', detail: 'How to report vulnerabilities' },
  { path: 'CHANGELOG.md', title: 'Changelog', detail: 'Record of notable changes' },
];

export function HealthView({ data }: { data: RepoData }) {
  const [selected, setSelected] = useState<string | null>(null);
  const fileByName = new Map(data.files.map((file) => [file.path.toLowerCase(), file]));
  const present = HEALTH_DOCUMENTS.filter((item) => fileByName.has(item.path.toLowerCase())).length;
  const selectedDoc = HEALTH_DOCUMENTS.find((item) => item.path === selected);
  return <>
    <PageHeading eyebrow="PROJECT" title="Project health" description="Check for useful project documents. Presence alone is not a quality or security assessment." />
    <div className="health-summary card"><div className="health-score-ring"><strong>{present}<span>/{HEALTH_DOCUMENTS.length}</span></strong></div><div><h2>Key documents found</h2><p>{present} of {HEALTH_DOCUMENTS.length} common project files are present at the repository root.</p></div><Badge tone="blue">Completeness check only</Badge></div>
    <div className="health-doc-grid">{HEALTH_DOCUMENTS.map((item) => {
      const file = fileByName.get(item.path.toLowerCase());
      const docText = data.documents[item.path] ?? '';
      return <Card className="doc-card" key={item.path}>
        <div className={`doc-icon ${file ? 'doc-present' : 'doc-missing'}`}>{file ? <Check size={17} /> : <Circle size={17} />}</div>
        <div className="doc-card-copy"><div><h2>{item.title}</h2><Badge tone={file ? 'green' : 'amber'}>{file ? 'Found' : 'Missing'}</Badge></div><p>{item.detail}</p></div>
        {file && <div className="doc-actions">{docText && <button className="text-link" onClick={() => setSelected(selected === item.path ? null : item.path)}>{selected === item.path ? 'Hide contents' : 'Preview'}</button>}<ExternalAnchor href={file.html_url} className="icon-button" aria-label={`Open ${item.title} on GitHub`}><ExternalLink size={15} /></ExternalAnchor></div>}
        {selectedDoc?.path === item.path && docText && <pre className="doc-preview">{docText.slice(0, 1600)}{docText.length > 1600 ? '\n…' : ''}</pre>}
      </Card>;
    })}</div>
  </>;
}

export function ContributorsView({ data, onNavigate }: { data: RepoData; onNavigate: (view: ViewId) => void }) {
  const [preview, setPreview] = useState<string | null>(null);
  const contributing = data.files.find((file) => file.path.toLowerCase() === 'contributing.md');
  const conduct = data.files.find((file) => file.path.toLowerCase() === 'code_of_conduct.md');
  const security = data.files.find((file) => file.path.toLowerCase() === 'security.md');
  const goodFirst = data.issues.filter((issue) => issue.labels.some((label) => label.name.toLowerCase() === 'good first issue' || label.name.toLowerCase() === 'good-first-issue'));
  const readme = data.documents['README.md'] ?? '';
  return <>
    <PageHeading eyebrow="PROJECT" title="Contributor welcome" description={`A practical starting point for getting involved with ${data.repository.full_name}.`} />
    {data.isDemo && <div className="demo-banner"><span className="demo-dot" /><strong>Demo content</strong><span>Contributor details below are sample repository information.</span></div>}
    <div className="contributor-grid">
      <Card className="welcome-card"><div className="welcome-icon"><BookOpenCheck size={21} /></div><h2>First time here?</h2><p>Start by exploring the project documentation, then pick a small open task. If you are unsure where to begin, ask a question in the project’s issue tracker before opening a change.</p><Button variant="primary" onClick={() => onNavigate('issues')}>Browse open issues <ArrowDown size={14} /></Button></Card>
      <Card><CardHeading title="Project guide" detail="What the repository tells visitors" /><p className="readme-excerpt">{readme ? readme.slice(0, 420) : 'A README has not been published at the repository root.'}{readme.length > 420 ? '…' : ''}</p><ExternalAnchor href={data.files.find((file) => file.path.toLowerCase() === 'readme.md')?.html_url ?? data.repository.html_url} className="text-link">Read project documentation</ExternalAnchor></Card>
    </div>
    <Card className="onboarding-card">
      <CardHeading title="Community essentials" detail="Linked directly from the repository" />
      <div className="onboarding-list">
        <OnboardingLink title="Contribution guidelines" description={contributing ? 'Read how to propose changes and work with maintainers.' : 'Not found at the repository root.'} href={contributing?.html_url} exists={Boolean(contributing)} content={data.documents['CONTRIBUTING.md']} expanded={preview === 'CONTRIBUTING.md'} onToggle={() => setPreview(preview === 'CONTRIBUTING.md' ? null : 'CONTRIBUTING.md')} />
        <OnboardingLink title="Code of conduct" description={conduct ? 'Review the community behavior expectations.' : 'Not found at the repository root.'} href={conduct?.html_url} exists={Boolean(conduct)} content={data.documents['CODE_OF_CONDUCT.md']} expanded={preview === 'CODE_OF_CONDUCT.md'} onToggle={() => setPreview(preview === 'CODE_OF_CONDUCT.md' ? null : 'CODE_OF_CONDUCT.md')} />
        <OnboardingLink title="Security reporting" description={security ? 'Follow the project’s instructions for reporting vulnerabilities.' : 'No security reporting instructions found at the repository root.'} href={security?.html_url} exists={Boolean(security)} content={data.documents['SECURITY.md']} expanded={preview === 'SECURITY.md'} onToggle={() => setPreview(preview === 'SECURITY.md' ? null : 'SECURITY.md')} />
      </div>
    </Card>
    <Card className="good-issues-card">
      <CardHeading title="Good first issues" detail={`${goodFirst.length} issue${goodFirst.length === 1 ? '' : 's'} labelled as a welcoming starting point`} action={<button className="text-link" onClick={() => onNavigate('issues')}>Open issue triage <ArrowUpRight size={13} /></button>} />
      {goodFirst.length ? goodFirst.slice(0, 4).map((issue) => <CompactIssue key={issue.id} issue={issue} />) : <EmptyState title="No good first issues found" description="The repository has no open issues with a good-first-issue label." />}
    </Card>
  </>;
}

function OnboardingLink({ title, description, href, exists, content, expanded, onToggle }: {
  title: string;
  description: string;
  href?: string;
  exists: boolean;
  content?: string;
  expanded: boolean;
  onToggle: () => void;
}) {
  return <div className="onboarding-entry"><div className="onboarding-row"><div className={`onboarding-mark ${exists ? 'onboarding-found' : ''}`}>{exists ? <Check size={15} /> : <Circle size={15} />}</div><div><strong>{title}</strong><span>{description}</span></div><div className="onboarding-actions">{content && <button className="text-link" onClick={onToggle} aria-expanded={expanded} aria-label={`${expanded ? 'Hide' : 'Preview'} ${title.toLowerCase()} contents`}>{expanded ? 'Hide preview' : 'Preview'}</button>}{href && <ExternalAnchor href={href} className="text-link">Open <ArrowUpRight size={13} /></ExternalAnchor>}</div></div>{expanded && content && <pre className="onboarding-preview">{content.slice(0, 1800)}{content.length > 1800 ? '\n…' : ''}</pre>}</div>;
}

export function RepositoriesView({ workspace, onConnect, onSelect, onRemove, isConnecting, connectError }: {
  workspace: Workspace;
  onConnect: (input: string) => void;
  onSelect: (repo: string) => void;
  onRemove: (repo: string) => void;
  isConnecting: boolean;
  connectError: string;
}) {
  const [input, setInput] = useState('');
  const submit = (event: FormEvent) => { event.preventDefault(); onConnect(input); };
  return <>
    <PageHeading eyebrow="WORKSPACE" title="Repositories" description="Add public repositories and switch between your saved project workspaces." />
    <Card className="connect-card"><div className="connect-icon"><Plus size={19} /></div><div className="connect-content"><h2>Connect a public repository</h2><p>Enter an owner/repository name or a GitHub repository URL. No sign-in or token required.</p><form className="connect-form" onSubmit={submit}><div className="connect-input-wrap"><span>github.com/</span><Input value={input} onChange={(event) => setInput(event.target.value)} placeholder="facebook/react" aria-label="GitHub repository" /></div><Button variant="primary" type="submit" disabled={isConnecting || !input.trim()}>{isConnecting ? 'Connecting…' : 'Connect repository'}</Button></form>{connectError && <p className="form-error" role="alert">{connectError}</p>}</div></Card>
    <div className="repo-list-heading"><div><h2>Your workspaces</h2><p>Repository data is public and read-only; your notes stay local.</p></div><span>{workspace.repositories.length + 1} available</span></div>
    <div className="saved-repo-list">
      <div className={`saved-repo card ${workspace.selectedRepository === DEMO_REPOSITORY ? 'saved-repo-active' : ''}`}>
        <div className="repo-logo small"><GithubMark /></div><div className="saved-repo-copy"><strong>maintainer-sample <Badge tone="amber">Demo</Badge></strong><span>octo-org/maintainer-sample · sample data only</span></div><Button onClick={() => onSelect(DEMO_REPOSITORY)}>{workspace.selectedRepository === DEMO_REPOSITORY || !workspace.selectedRepository ? 'Current' : 'Open demo'}</Button>
      </div>
      {workspace.repositories.map((repo) => <div className={`saved-repo card ${workspace.selectedRepository === repo ? 'saved-repo-active' : ''}`} key={repo}>
        <div className="repo-logo small"><GithubMark /></div><div className="saved-repo-copy"><strong>{repo.split('/')[1]}</strong><span>{repo}</span></div><Button onClick={() => onSelect(repo)}>{workspace.selectedRepository === repo ? 'Current' : 'Open'}</Button><button className="icon-button delete-button" onClick={() => onRemove(repo)} aria-label={`Remove ${repo}`}><Trash2 size={16} /></button>
      </div>)}
      {!workspace.repositories.length && <div className="repo-list-empty">No connected repositories yet. Explore the demo or add a public repository above.</div>}
    </div>
  </>;
}

export function SettingsView({ workspace, updateWorkspace, onResetDemo, onExport }: {
  workspace: Workspace;
  updateWorkspace: UpdateWorkspace;
  onResetDemo: () => void;
  onExport: () => void;
}) {
  const [message, setMessage] = useState('');
  const handleFile = async (file?: File) => {
    if (!file) return;
    try {
      const parsed = importWorkspace(await file.text());
      updateWorkspace(() => parsed);
      setMessage('Workspace imported successfully.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not import this workspace.');
    }
  };
  return <>
    <PageHeading eyebrow="PREFERENCES" title="Settings" description="Manage local preferences and the data saved in this browser." />
    <div className="settings-grid">
      <Card><CardHeading title="Appearance" detail="Choose a comfortable workspace theme" /><div className="setting-row"><div><strong>Color theme</strong><span>Theme preference is saved locally.</span></div><div className="segmented-control"><button className={workspace.theme === 'light' ? 'segment-selected' : ''} onClick={() => updateWorkspace((current) => ({ ...current, theme: 'light' }))}>Light</button><button className={workspace.theme === 'dark' ? 'segment-selected' : ''} onClick={() => updateWorkspace((current) => ({ ...current, theme: 'dark' }))}>Dark</button></div></div></Card>
      <Card><CardHeading title="Workspace data" detail="Export or restore your local notes and preferences" /><div className="setting-row"><div><strong>Export workspace</strong><span>Download repositories, notes, bookmarks, and checklists as JSON.</span></div><Button onClick={onExport}><Download size={15} />Export JSON</Button></div><div className="setting-row"><div><strong>Import workspace</strong><span>Restore a previously exported MaintainerDesk JSON file.</span></div><label className="button button-secondary file-button">Choose file<input type="file" accept="application/json,.json" onChange={(event) => { void handleFile(event.target.files?.[0]); }} /></label></div>{message && <div className="inline-message" role="status">{message}</div>}</Card>
      <Card><CardHeading title="About data & privacy" detail="A local-first tool with read-only public API access" /><div className="privacy-list"><p><Check size={15} /> No GitHub passwords or personal access tokens are requested.</p><p><Check size={15} /> Public repository responses are cached in your browser for five minutes.</p><p><Check size={15} /> Notes, bookmarks, checklist progress, and drafts stay in localStorage.</p><p><Check size={15} /> Connecting a repository only reads public GitHub data.</p></div></Card>
      <Card><CardHeading title="Reset demo data" detail="Clear demo-only notes, bookmarks, release checks, and drafts" /><div className="setting-row"><div><strong>Return to demo repository</strong><span>Saved public repositories and their local notes are not removed.</span></div><Button onClick={onResetDemo}><RotateCcw size={15} />Reset to demo</Button></div></Card>
    </div>
  </>;
}
