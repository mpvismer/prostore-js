# ProstoreJS Research Notes

## Decision: `isomorphic-git` Lazy Loading Strategy
**Decision:** Use `isomorphic-git` to implement a Virtual File Tree by separating `git.readTree` for metadata from `git.readBlob` for content.
**Rationale:** `isomorphic-git` is decoupled from Node's native file system via a pluggable `fs` interface. Its internal architecture allows reading the Git tree object via `git.readTree` (fetching only lightweight `TreeEntry` metadata) to hold the tree structure in memory. When a specific file's content is requested, `git.readBlob` fetches it on-demand (lazy-loading). This keeps the memory footprint under 100MB for large projects (up to 10k files). 
**Alternatives considered:** Custom Git protocol implementation or downloading all files upfront, both of which were discarded due to high memory overhead and strict NFR-001 (Performance).

## Decision: GitHub GraphQL `createCommitOnBranch` Mutation for `GitServerApiAdapter`
**Decision:** Use the `createCommitOnBranch` mutation for the `GitServerApiAdapter` to commit multiple file changes in a single operation.
**Rationale:** It allows appending a commit directly to a branch by supplying an array of file `additions` (path + Base64 content) and `deletions`, bypassing the need to check out the entire repository locally or manually construct trees and blobs via multiple REST API calls. It's efficient for small-to-moderate batches of file changes.
**Alternatives considered:** GitHub REST API (manual tree, blob, and commit creation), which was deemed too complex and slow (requires multiple sequential HTTP requests) for common use cases, though it might be a fallback if payload size limits (~5-10MB) are exceeded.

## Decision: Cross-Tab Synchronization and Locking
**Decision:** Use the Web Locks API (`navigator.locks`) for browser environments and IPC/filesystem mutexes for local environments.
**Rationale:** Web Locks provide a standard, robust solution for coordinating access to shared resources (like the IndexedDB cache) across different browser tabs or workers on the same origin. A lock (`navigator.locks.request('project_id', ... )`) can be held for the duration of an edit session. The browser manages deadlocks, automatically dropping locks if a tab freezes or crashes.
**Alternatives considered:** `localStorage` + heartbeat or BroadcastChannel API. Both are inferior because `localStorage` relies on manual timeouts that break on crashes, and `BroadcastChannel` can suffer from race conditions. Web Locks are natively supported in modern browsers and provide precise exclusive/shared lock semantics.

## Decision: Storage Engine Abstractions and Caching
**Decision:** Standardize on an immutable `StorageAdapter` interface. The caching mechanism will use `idb` for browser contexts (`IsomorphicGitAdapter`, `GitServerApiAdapter`) and native filesystem mapping for the `LocalGitCliAdapter`. 
**Rationale:** Provides high portability. Centralizing cache logic per adapter type allows the core CMS engine to remain generic and memory-efficient.
**Alternatives considered:** Universal filesystem shim like BrowserFS, which adds too much overhead compared to a tailored Virtual File Tree adapter.