import { expect, test, describe } from 'vitest';
import { IsomorphicGitAdapter } from '../../src/adapters/IsomorphicGitAdapter.js';
import { LocalGitCliAdapter } from '../../src/adapters/LocalGitCliAdapter.js';

describe('Environment Adapters', () => {
  test('IsomorphicGitAdapter', async () => {
    const adapter = new IsomorphicGitAdapter({ dir: '/tmp' });
    expect(adapter.getCapabilities().canCreateCommit).toBe(true);
  });

  test('LocalGitCliAdapter', async () => {
    const adapter = new LocalGitCliAdapter({ baseDir: '/tmp' });
    expect(adapter.getCapabilities().canCreateBranch).toBe(true);
  });
});
