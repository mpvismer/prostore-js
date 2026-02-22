# ProstoreJS Quickstart

## Installation

```bash
npm install prostorejs isomorphic-git idb fflate
```

## Basic Usage

### 1. Initialize a generic project
Configure ProstoreJS to use the GitHub API as a backend.

```ts
import { ProstoreJS, GitServerApiAdapter } from 'prostorejs';

const adapter = new GitServerApiAdapter({
  repo: 'github/my-cms-data',
  branch: 'main',
  token: 'ghp_xxxxx' // Handled by host application securely
});

const store = new ProstoreJS({
  adapter,
  userId: '1234',
  userName: 'jane.doe',
  cacheBackend: 'indexeddb' // browser default
});

await store.connect();

// Query capabilities
if (store.capabilities.canCreateMergeRequest) {
  console.log('Merge Requests are supported!');
}
```

### 2. Loading and Viewing a File
ProstoreJS keeps memory usage low by lazy-loading file contents.

```ts
// Opens the default branch metadata (fast, no file content downloaded yet)
const project = await store.openProject();

// Find a file to view
const fileNode = project.tree.find(f => f.path === 'content/post-1.md');

// Lazy load the string or Uint8Array (this makes the HTTP request)
const text = await store.getFileContent(fileNode.oid);
console.log(text);
```

### 3. Making Changes and Committing
When you begin editing, a dedicated branch `working/1234/jane.doe` is created. Changes are saved locally to IndexedDB to survive crashes, then committed in bulk to the remote server.

```ts
// Starts a locked session (prevents other tabs from editing this project concurrently)
const session = await store.beginSession(project);

// Save intermediate changes to local cache (fast and crash-safe)
await session.saveFile('content/post-1.md', '# Updated Title');
await session.deleteFile('content/old-post.md');

// Create a bulk commit on your working branch
const commit = await session.commit('Updated post 1 and removed old post');
console.log('Committed: ', commit.url);

// Finish session and release locks
await store.endSession(session);
```

### 4. Recovery
If the user closes the tab before calling `.commit()`, the next time they open the project they can resume.

```ts
// Check for crashed sessions
const crashedSessions = await store.getRecoverableSessions('github/my-cms-data');

if (crashedSessions.length > 0) {
  // Resume the exact state with all unsaved modifications intact
  const session = await store.resumeSession(crashedSessions[0]);
}
```

## Exporting/Importing ZIPs
You can export a snapshot of your current session (including uncommitted files) as a ZIP file.

```ts
// Export working state to ZIP
const zipBuffer = await session.exportZip();
downloadFile(zipBuffer, 'my-cms-data-backup.zip');

// Import from a ZIP to overwrite the current session state
await session.importZip(uploadedZipBuffer);
```
