import { expect, test, describe } from 'vitest';
import { ProstoreJS } from '../../src/core/ProstoreJS.js';
import { MockAdapter } from '../../src/adapters/MockAdapter.js';

describe('Integration: Read', () => {
  test('openProject loads tree and getFileContent lazy loads blob', async () => {
    const adapter = new MockAdapter();
    const store = new ProstoreJS({ adapter, userId: 'u1', userName: 'Alice' });
    
    await store.connect();
    await store.createProject('MyProj', 'main');
    
    const project = await store.openProject('MyProj');
    expect(project.tree.length).toBe(1);
    expect(project.tree[0].path).toBe('test.md');
    
    const content = await project.tree[0].content();
    expect(content).toBe('Hello World');
  });
});