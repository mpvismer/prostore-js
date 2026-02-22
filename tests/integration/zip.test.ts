import { expect, test, describe } from 'vitest';
import { createZip, parseZip } from '../../src/utils/zip.js';
import { MockAdapter } from '../../src/adapters/MockAdapter.js';
import { ProstoreJS } from '../../src/core/ProstoreJS.js';

describe('Integration: ZIP Export/Import', () => {
  test('can zip and unzip files', async () => {
    const files = {
      'test.txt': new TextEncoder().encode('hello world')
    };
    
    const zipped = await createZip(files);
    expect(zipped).toBeInstanceOf(Uint8Array);
    
    const unzipped = await parseZip(zipped);
    expect(unzipped['test.txt']).toBeDefined();
    expect(new TextDecoder().decode(unzipped['test.txt'])).toBe('hello world');
  });

  test('WorkingSession export and import', async () => {
    const adapter = new MockAdapter();
    const store = new ProstoreJS({ adapter, userId: 'u1', userName: 'Alice' });
    
    await store.connect();
    await store.createProject('MyProj', 'main');
    const project = await store.openProject('MyProj');
    const session = await store.beginSession(project);
    
    await session.saveFile('test.txt', 'zip test');
    const zipData = await session.exportZip();
    expect(zipData).toBeDefined();

    // new session
    const session2 = await store.beginSession(project);
    await session2.importZip(zipData);
    
    expect(session2.uncommittedChanges.has('test.txt')).toBe(true);
    const content = await session2.uncommittedChanges.get('test.txt')?.content();
    expect(new TextDecoder().decode(content as Uint8Array)).toBe('zip test');
  });
});
