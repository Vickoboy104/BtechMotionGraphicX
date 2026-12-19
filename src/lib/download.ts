import type { Workspace } from '../types';
import { exportWorkspace } from './storage';

export function downloadWorkspaceFile(workspace: Workspace): void {
  const blob = new Blob([exportWorkspace(workspace)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'maintainerdesk-workspace.json';
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
