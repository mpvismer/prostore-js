import { StorageAdapter, AdapterCapabilities, CommitAddition } from '../core/StorageAdapter.js';

export class LocalGitCliAdapter implements StorageAdapter {
  constructor(public config: { baseDir: string }) {}

  async connect(): Promise<void> {}

  getCapabilities(): AdapterCapabilities {
    return {
      canCreateMergeRequest: false,
      canCreateBranch: true,
      canCreateCommit: true,
      canReadTree: true,
      canReadBlob: true,
    };
  }

  async createProject(_name: string, _defaultBranch?: string): Promise<void> {}

  async readTree(_projectId: string, _branch: string) {
    return [];
  }

  async readBlob(_projectId: string, _oid: string): Promise<Uint8Array | string> {
    return new Uint8Array();
  }

  async createBranch(_projectId: string, _branchName: string, _fromBranch: string): Promise<void> {}

  async createCommitOnBranch(_projectId: string, _branchName: string, _message: string, _additions: CommitAddition[], _deletions: string[]): Promise<{ url?: string; oid?: string }> {
    return { oid: 'local_mock_oid' };
  }
}
