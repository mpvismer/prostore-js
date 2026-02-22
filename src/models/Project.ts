import { StorageAdapter } from '../core/StorageAdapter.js';
import { WorkingSession } from './WorkingSession.js';
import { FileNode } from './FileNode.js';

export interface Project {
  id: string;
  name: string;
  defaultBranch: string;
  storageAdapter: StorageAdapter;
  activeSession: WorkingSession | null;
  tree: FileNode[];
}
