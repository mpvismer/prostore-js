import { bench, describe } from 'vitest';
import { ProstoreJS } from '../../src/core/ProstoreJS.js';
import { MockAdapter } from '../../src/adapters/MockAdapter.js';

describe('Memory Profiling Benchmarks', () => {
  bench('openProject memory profile', async () => {
    const adapter = new MockAdapter();
    const store = new ProstoreJS({ adapter, userId: 'u1', userName: 'Alice' });
    await store.connect();
    await store.createProject('MyProj');
    await store.openProject('MyProj');
  });
});
