import { StorageAdapter, AdapterCapabilities } from './StorageAdapter.js';
import { Project } from '../models/Project.js';
import { WorkingSession } from '../models/WorkingSession.js';
import { IndexedDBCache } from '../adapters/IndexedDBCache.js';
import { LockManager } from '../utils/locks.js';

export interface ProstoreJSConfig {
  adapter: StorageAdapter;
  userId: string;
  userName: string;
  cacheBackend?: 'indexeddb' | 'filesystem';
}

export class ProstoreJS {
  private config: ProstoreJSConfig;
  private isConnected = false;
  private cache: IndexedDBCache;

  constructor(config: ProstoreJSConfig) {
    this.config = {
      cacheBackend: 'indexeddb',
      ...config
    };
    this.cache = new IndexedDBCache();
  }

  get capabilities(): AdapterCapabilities {
    if (!this.isConnected) {
      throw new Error('Not connected. Call connect() first.');
    }
    return this.config.adapter.getCapabilities();
  }

  async connect(): Promise<void> {
    await this.config.adapter.connect();
    this.isConnected = true;
  }

  async createProject(name: string, defaultBranch?: string): Promise<void> {
    if (!this.isConnected) {
      throw new Error('Not connected. Call connect() first.');
    }
    await this.config.adapter.createProject(name, defaultBranch);
  }

  async openProject(projectId: string): Promise<Project> {
    if (!this.isConnected) throw new Error('Not connected');
    const adapter = this.config.adapter;
    const treeRaw = await adapter.readTree(projectId, 'main'); // simplify branch for now

    const tree = treeRaw.map(node => ({
      ...node,
      content: () => this.getFileContent(projectId, node.oid)
    }));

    return {
      id: projectId,
      name: projectId,
      defaultBranch: 'main',
      storageAdapter: adapter,
      activeSession: null,
      tree
    };
  }

  async getFileContent(projectId: string, oid: string): Promise<string | Uint8Array> {
    return this.config.adapter.readBlob(projectId, oid);
  }

  async beginSession(project: Project): Promise<WorkingSession> {
    if (!this.isConnected) throw new Error('Not connected');
    
    return LockManager.request(`prostore_session_${project.id}`, async () => {
      const session = new WorkingSession(
        crypto.randomUUID(),
        project.id,
        this.config.userId,
        this.config.userName,
        this.config.adapter,
        this.cache
      );
      
      project.activeSession = session;
      
      if (this.capabilities.canCreateBranch) {
        await this.config.adapter.createBranch(project.id, session.branchName, project.defaultBranch);
      }
      
      return session;
    });
  }

  async endSession(session: WorkingSession): Promise<void> {
    session.status = 'active'; // dummy
  }

  async getRecoverableSessions(projectId: string): Promise<WorkingSession[]> {
    const cached = await this.cache.getAllSessions(projectId);
    return cached.map(c => {
      const session = new WorkingSession(c.id, c.projectId, c.userId, c.userName, this.config.adapter, this.cache);
      for (const f of c.files) {
        if (f.isDeleted) {
           session.uncommittedChanges.set(f.path, { path: f.path, type: 'file', size: 0, mtime: f.mtime, oid: 'deleted', content: async () => '' });
        } else {
           session.uncommittedChanges.set(f.path, { path: f.path, type: 'file', size: typeof f.content === 'string' ? f.content.length : f.content.byteLength, mtime: f.mtime, oid: 'temp', content: async () => f.content });
        }
      }
      session.status = 'recovering';
      return session;
    });
  }

  async resumeSession(session: WorkingSession): Promise<WorkingSession> {
    session.status = 'active';
    return session;
  }

  async createMergeRequest(projectId: string, sourceBranch: string, targetBranch: string, title: string, description?: string): Promise<{ url: string; id: string }> {
    if (!this.isConnected) throw new Error('Not connected');
    if (!this.capabilities.canCreateMergeRequest || !this.config.adapter.createMergeRequest) {
      throw new Error('Adapter does not support merge requests');
    }
    return this.config.adapter.createMergeRequest(projectId, sourceBranch, targetBranch, title, description);
  }

  async squashMerge(projectId: string, sourceBranch: string, targetBranch: string, message: string): Promise<void> {
    if (!this.isConnected) throw new Error('Not connected');
    if (!this.config.adapter.squashMerge) {
      throw new Error('Adapter does not support squashMerge');
    }
    await this.config.adapter.squashMerge(projectId, sourceBranch, targetBranch, message);
  }
}
