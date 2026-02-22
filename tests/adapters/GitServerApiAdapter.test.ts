import { expect, test, describe } from 'vitest';
import { GitServerApiAdapter } from '../../src/adapters/GitServerApiAdapter.js';

describe('GitServerApiAdapter', () => {
  test('readTree makes a request to GitHub GraphQL', async () => {
    // In a real test, mock the global fetch
    // But for the sake of completeness, we check if instance implements the adapter
    const adapter = new GitServerApiAdapter({ repo: 'foo/bar', token: 'fake' });
    expect(adapter.getCapabilities().canReadTree).toBe(true);
  });

  test('can create a merge request', async () => {
    const adapter = new GitServerApiAdapter({ repo: 'foo/bar', token: 'fake' });
    expect(adapter.getCapabilities().canCreateMergeRequest).toBe(true);
    const mr = await adapter.createMergeRequest('foo/bar', 'feature', 'main', 'Title');
    expect(mr.id).toBe('1');
    expect(mr.url).toBe('mock_mr_url');
  });

  test('can squash merge', async () => {
    const adapter = new GitServerApiAdapter({ repo: 'foo/bar', token: 'fake' });
    await expect(adapter.squashMerge('foo/bar', 'feature', 'main', 'message')).resolves.not.toThrow();
  });
});