# ProstoreJS Data Model

## Core Entities

### Project
Represents a version-controlled project container.
- `id`: string
- `name`: string
- `defaultBranch`: string
- `storageAdapter`: `StorageAdapter`
- `activeSession`: `WorkingSession | null`

### WorkingSession
Represents an active editing session for a specific user.
- `id`: string
- `projectId`: string
- `userId`: string
- `userName`: string
- `branchName`: string (format: `working/<userId>/<userName>`)
- `status`: `'active' | 'recovering' | 'conflict'`
- `uncommittedChanges`: map of file paths to `FileNode` states.

### FileNode
Represents a file or directory metadata and lazy-loaded content.
- `path`: string
- `type`: `'file' | 'directory'`
- `size`: number
- `mtime`: number
- `oid`: string (Git Object ID)
- `content`: `() => Promise<Uint8Array | string>` (Lazy loaded content)

## State Transitions

### WorkingSession Lifecycle
1. **Uninitialized** -> **Active**: User opens a project and starts editing. Branch created.
2. **Active** -> **Committed**: User commits changes. Branch updated.
3. **Active** -> **Crash**: Application closes abruptly. Unsaved changes stored in Cache.
4. **Crash** -> **Recovering**: User re-opens project. System detects cached changes.
5. **Recovering** -> **Active**: User opts to resume session.
6. **Recovering** -> **Uninitialized**: User discards unsaved changes.

## Validation Rules
- `branchName` must always strictly follow `working/<userId>/<userName>`.
- Only one Active `WorkingSession` allowed per project across all tabs/instances (enforced by Locks).
- Uncommitted changes in a `WorkingSession` must be flushed to cache (IndexedDB/Filesystem) immediately upon modification.
