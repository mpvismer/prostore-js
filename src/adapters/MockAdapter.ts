import { StorageAdapter, AdapterCapabilities, CommitAddition } from '../core/StorageAdapter.js';

export class MockAdapter implements StorageAdapter {
  public projects = new Map<string, string>(); // name -> defaultBranch

  async connect(): Promise<void> {
    // mock connect
  }

  getCapabilities(): AdapterCapabilities {
    return {
      canCreateMergeRequest: true,
      canCreateBranch: true,
      canCreateCommit: true,
      canReadTree: true,
      canReadBlob: true,
    };
  }

  async createProject(name: string, defaultBranch: string = 'main'): Promise<void> {
    this.projects.set(name, defaultBranch);
  }

  async readTree(projectId: string, _branch: string) {
    if (!this.projects.has(projectId)) throw new Error('Project not found');
    return [
      { path: 'test.md', type: 'file' as const, size: 10, mtime: Date.now(), oid: 'abcd123' }
    ];
  }

  async readBlob(_projectId: string, oid: string): Promise<Uint8Array | string> {
    if (oid === 'abcd123') return 'Hello World';
    throw new Error('Not found');
  }

  async createBranch(_projectId: string, _branchName: string, _fromBranch: string): Promise<void> {
    // mock
  }

  async createCommitOnBranch(_projectId: string, _branchName: string, _message: string, _additions: CommitAddition[], _deletions: string[]): Promise<{ url?: string; oid?: string }> {
    return { url: 'mock_url', oid: 'mock_oid' };
  }

  async createMergeRequest(_projectId: string, _sourceBranch: string, _targetBranch: string, _title: string, _description?: string): Promise<{ url: string; id: string }> {
    return { url: 'mock_mr_url', id: '1' };
  }

  async squashMerge(_projectId: string, _sourceBranch: string, _targetBranch: string, _message: string): Promise<void> {
    // perform a mock merge
  }
}
