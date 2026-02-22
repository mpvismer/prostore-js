import { FileNode } from './FileNode.js';
import { StorageAdapter, CommitAddition } from '../core/StorageAdapter.js';
import { IndexedDBCache, CachedSession } from '../adapters/IndexedDBCache.js';

import { createZip, parseZip } from '../utils/zip.js';

export class WorkingSession {
  public status: 'active' | 'recovering' | 'conflict' = 'active';
  public uncommittedChanges = new Map<string, FileNode>();
  public branchName: string;

  constructor(
    public id: string,
    public projectId: string,
    public userId: string,
    public userName: string,
    private adapter: StorageAdapter,
    private cache?: IndexedDBCache
  ) {
    this.branchName = `working/${userId}/${userName}`;
  }

  private async flushCache() {
    if (!this.cache) return;
    const files = [];
    for (const [path, node] of this.uncommittedChanges.entries()) {
      files.push({
        path,
        content: await node.content(),
        isDeleted: node.oid === 'deleted',
        mtime: node.mtime
      });
    }
    const cachedSession: CachedSession = {
      id: this.id,
      projectId: this.projectId,
      userId: this.userId,
      userName: this.userName,
      branchName: this.branchName,
      files
    };
    await this.cache.saveSession(cachedSession);
  }

  async saveFile(path: string, content: string | Uint8Array): Promise<void> {
    this.uncommittedChanges.set(path, {
      path,
      type: 'file',
      size: typeof content === 'string' ? content.length : content.byteLength,
      mtime: Date.now(),
      oid: 'temp',
      content: async () => content
    });
    await this.flushCache();
  }

  async deleteFile(path: string): Promise<void> {
    this.uncommittedChanges.set(path, {
      path,
      type: 'file',
      size: 0,
      mtime: Date.now(),
      oid: 'deleted',
      content: async () => ''
    });
    await this.flushCache();
  }

  async exportZip(): Promise<Uint8Array> {
    const filesToZip: Record<string, Uint8Array> = {};
    for (const [path, node] of this.uncommittedChanges.entries()) {
      if (node.oid !== 'deleted') {
        const content = await node.content();
        if (typeof content === 'string') {
          filesToZip[path] = new TextEncoder().encode(content);
        } else {
          filesToZip[path] = content;
        }
      }
    }
    return createZip(filesToZip);
  }

  async importZip(zipData: Uint8Array): Promise<void> {
    const unzipped = await parseZip(zipData);
    for (const [path, content] of Object.entries(unzipped)) {
      // fflate returns files and directories. directories end with '/'
      if (!path.endsWith('/')) {
        await this.saveFile(path, content);
      }
    }
  }

  async commit(message: string): Promise<{ url?: string; oid?: string }> {
    const additions: CommitAddition[] = [];
    const deletions: string[] = [];

    for (const [path, node] of this.uncommittedChanges.entries()) {
      if (node.oid === 'deleted') {
        deletions.push(path);
      } else {
        additions.push({ path, content: await node.content() });
      }
    }

    const result = await this.adapter.createCommitOnBranch(
      this.projectId,
      this.branchName,
      message,
      additions,
      deletions
    );

    this.uncommittedChanges.clear();
    if (this.cache) await this.cache.deleteSession(this.id);
    return result;
  }
}
