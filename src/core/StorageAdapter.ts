export interface AdapterCapabilities {
  canCreateMergeRequest: boolean;
  canCreateBranch: boolean;
  canCreateCommit: boolean;
  canReadTree: boolean;
  canReadBlob: boolean;
}

export interface CommitAddition {
  path: string;
  content: string | Uint8Array;
}

export interface StorageAdapter {
  connect(): Promise<void>;
  getCapabilities(): AdapterCapabilities;
  createProject(name: string, defaultBranch?: string): Promise<void>;
  readTree(projectId: string, branch: string): Promise<{
    oid: string;
    path: string;
    type: 'file' | 'directory';
    size: number;
    mtime: number;
  }[]>;
  readBlob(projectId: string, oid: string): Promise<Uint8Array | string>;
  createBranch(projectId: string, branchName: string, fromBranch: string): Promise<void>;
  createCommitOnBranch(projectId: string, branchName: string, message: string, additions: CommitAddition[], deletions: string[]): Promise<{ url?: string; oid?: string }>;
  createMergeRequest?(projectId: string, sourceBranch: string, targetBranch: string, title: string, description?: string): Promise<{ url: string; id: string }>;
  squashMerge?(projectId: string, sourceBranch: string, targetBranch: string, message: string): Promise<void>;
}
