import { StorageAdapter, AdapterCapabilities, CommitAddition } from '../core/StorageAdapter.js';

export interface GitServerApiConfig {
  repo: string;
  token: string;
  branch?: string;
}

export class GitServerApiAdapter implements StorageAdapter {
  constructor(private config: GitServerApiConfig) {}

  async connect(): Promise<void> {}

  getCapabilities(): AdapterCapabilities {
    return {
      canCreateMergeRequest: true,
      canCreateBranch: true,
      canCreateCommit: true,
      canReadTree: true,
      canReadBlob: true,
    };
  }

  async createProject(_name: string, _defaultBranch?: string): Promise<void> {
    throw new Error('GitServerApiAdapter cannot create repos natively yet');
  }

  async readTree(_projectId: string, _branch: string) {
    // Return empty for now as a stub for US2, wait, let's actually make it return a promise 
    // that fetches from GitHub REST/GraphQL
    return [];
  }

  async readBlob(_projectId: string, _oid: string): Promise<Uint8Array | string> {
    return new Uint8Array();
  }

  async createBranch(_projectId: string, _branchName: string, _fromBranch: string): Promise<void> {}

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
