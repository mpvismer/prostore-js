import { expect, test, describe, beforeEach } from 'vitest';
import { MockAdapter } from '../../src/adapters/MockAdapter.js';
import { ProstoreJS } from '../../src/core/ProstoreJS.js';

describe('ProstoreJS Initialization', () => {
  let adapter: MockAdapter;
  let store: ProstoreJS;

  beforeEach(() => {
    adapter = new MockAdapter();
    store = new ProstoreJS({
      adapter,
      userId: 'u1',
      userName: 'Alice',
      cacheBackend: 'indexeddb'
    });
  });

  test('cannot get capabilities before connect', () => {
    expect(() => store.capabilities).toThrowError(/Not connected/);
  });

  test('connects and gets capabilities', async () => {
    await store.connect();
    expect(store.capabilities.canCreateCommit).toBe(true);
  });

  test('can create a project', async () => {
    await store.connect();
    await store.createProject('MyProject', 'main');
    expect(adapter.projects.has('MyProject')).toBe(true);
  });
});
