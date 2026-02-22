export class LockManager {
  static async request<T>(name: string, callback: () => Promise<T>): Promise<T> {
    if (typeof navigator !== 'undefined' && navigator.locks) {
      return navigator.locks.request(name, callback);
    } else {
      // In-memory dummy lock for node/tests without real concurrency
      return callback();
    }
  }
}
