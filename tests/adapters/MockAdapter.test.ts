import { expect, test, describe } from 'vitest';
import { MockAdapter } from '../../src/adapters/MockAdapter.js';

describe('MockAdapter', () => {
  test('connect returns immediately', async () => {
    const adapter = new MockAdapter();
    await adapter.connect();
    expect(adapter.getCapabilities().canCreateCommit).toBe(true);
  });

  test('can create a project', async () => {
    const adapter = new MockAdapter();
    await adapter.connect();
    await adapter.createProject('MockProj');
    expect(adapter.projects.has('MockProj')).toBe(true);
  });
});
