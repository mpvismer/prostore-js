/**
 * StorageAdapter Contract
 * 
 * Defines the strict interface that all backend implementations
 * must adhere to in ProstoreJS.
 */
export interface StorageAdapter {
  /**
   * Initializes the adapter and tests the connection/authentication.
   */
  connect(): Promise<void>;

  /**
   * Creates a new project (empty repository or container) if the backend supports it.
   * @param name - The name or identifier of the new project.
   */
  createProject(name: string): Promise<void>;

  /**
   * Returns supported operations for this specific adapter backend.
   */
  getCapabilities(): AdapterCapabilities;

  /**
   * Returns a flat or hierarchical list of all files/directories in a given branch.
   * File objects must be lightweight (no contents loaded yet).
   */
  readTree(branch: string): Promise<FileNode[]>;

  /**
   * Fetches the content of a specific file by its Git Object ID (or path).
   */
  readBlob(oid: string, path: string): Promise<Uint8Array>;

  /**
   * Creates or updates a branch with a set of added/deleted files.
   */
  commit(branch: string, message: string, changes: FileChanges): Promise<CommitResult>;

  /**
   * Creates a working branch (if not exists) originating from a base branch.
   */
  createBranch(newBranch: string, baseBranch: string): Promise<void>;

  /**
   * Requests a merge of a source branch into a target branch.
   * May trigger a remote Merge Request or execute a local squash merge.
   */
  merge(sourceBranch: string, targetBranch: string, options?: MergeOptions): Promise<MergeResult>;
}

export interface AdapterCapabilities {
  canCreateProject: boolean;
  canCreateMergeRequest: boolean;
  canSquashMerge: boolean;
  isLocalFS: boolean;
}

export interface FileNode {
  path: string;
  type: 'file' | 'directory';
  size: number;
  mtime: number;
  oid: string;
}

export interface FileChanges {
  additions: Array<{ path: string; content: Uint8Array | string }>;
  deletions: Array<{ path: string }>;
}

export interface CommitResult {
  oid: string;
  url?: string;
}

export interface MergeOptions {
  squash?: boolean;
  message?: string;
}

export interface MergeResult {
  success: boolean;
  url?: string;
  conflict?: boolean;
}
