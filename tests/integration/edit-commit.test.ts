import { expect, test, describe } from 'vitest';
import { MockAdapter } from '../../src/adapters/MockAdapter.js';
import { ProstoreJS } from '../../src/core/ProstoreJS.js';

describe('Integration: Edit and Commit', () => {
  test('can begin session, modify files and commit', async () => {
    const adapter = new MockAdapter();
    const store = new ProstoreJS({ adapter, userId: 'u1', userName: 'Alice' });
    
    await store.connect();
    await store.createProject('MyProj', 'main');
    
    const project = await store.openProject('MyProj');
    
    const session = await store.beginSession(project);
    expect(session.branchName).toBe('working/u1/Alice');
    
    await session.saveFile('test.txt', 'new content');
    expect(session.uncommittedChanges.has('test.txt')).toBe(true);
    
    const commit = await session.commit('Initial commit');
    expect(commit).toBeDefined();
    
    await store.endSession(session);
    // Ideally session lock is released
  });
});
