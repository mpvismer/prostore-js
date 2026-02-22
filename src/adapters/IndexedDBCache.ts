import { openDB, IDBPDatabase } from 'idb';

export interface CachedFile {
  path: string;
  content: Uint8Array | string;
  isDeleted: boolean;
  mtime: number;
}

export interface CachedSession {
  id: string;
  projectId: string;
  userId: string;
  userName: string;
  branchName: string;
  files: CachedFile[];
}

export class IndexedDBCache {
  private dbPromise: Promise<IDBPDatabase<unknown>> | null = null;

  constructor() {
    if (typeof indexedDB !== 'undefined') {
      this.dbPromise = openDB('prostore-cache', 1, {
        upgrade(db) {
          db.createObjectStore('sessions', { keyPath: 'id' });
        }
      });
    }
  }

  async saveSession(session: CachedSession): Promise<void> {
    if (!this.dbPromise) return;
    const db = await this.dbPromise;
    await db.put('sessions', session);
  }

  async getSession(id: string): Promise<CachedSession | undefined> {
    if (!this.dbPromise) return undefined;
    const db = await this.dbPromise;
    return db.get('sessions', id);
  }

  async getAllSessions(projectId: string): Promise<CachedSession[]> {
    if (!this.dbPromise) return [];
    const db = await this.dbPromise;
    const all = await db.getAll('sessions');
    return all.filter((s: CachedSession) => s.projectId === projectId);
  }

  async deleteSession(id: string): Promise<void> {
    if (!this.dbPromise) return;
    const db = await this.dbPromise;
    await db.delete('sessions', id);
  }
}
