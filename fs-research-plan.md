# Implementing an isomorphic-git compatible fs over idb

## 1. Custom idb Wrapper vs. Existing Libraries

Based on the project's existing research (`specs/001-prostorejs-component/research.md`), you should **build a custom `idb` wrapper tailored to the `FileNode` data model** rather than using existing libraries.

**Rationale:**
*   **BrowserFS:** The research documents explicitly discarded BrowserFS because it "adds too much overhead compared to a tailored Virtual File Tree adapter." It is a large, heavy dependency that aims to replicate a full POSIX filesystem, conflicting with the strict performance and low memory footprint requirement (NFR-001).
*   **LightningFS:** While it is the standard recommendation for `isomorphic-git` in browsers, it does not natively understand your custom lazy-loading architecture or the `StorageAdapter` abstraction. By building a custom wrapper, you can seamlessly integrate your remote fetching logic (e.g., GitHub API via `GitServerApiAdapter`) directly into the `fs.readFile` cache-miss workflow.
*   **Strict Control:** A custom wrapper allows perfect alignment with your `FileNode` entity and cross-tab synchronization strategy using the Web Locks API (`navigator.locks`), as mandated in the spec.

## 2. Virtual FS Structure in IndexedDB

To efficiently store metadata and support lazy-loading, you should utilize two separate Object Stores within your IndexedDB (via the `idb` library). This physically separates the lightweight tree structure from the heavy binary file content.

### Store 1: `metadata` (The File Tree)
Stores the structural and metadata information, keeping the `FileNode` model extremely lightweight.
*   **KeyPath:** `path` (e.g., `/src/index.js`, `/.git/HEAD`)
*   **Value Structure:**
    ```typescript
    interface FsNodeMeta {
      path: string;
      type: 'file' | 'directory' | 'symlink';
      size: number;
      mtimeMs: number;
      ctimeMs: number;
      mode: number; // Important for Git (e.g., 0o100644 vs 0o100755)
      oid?: string; // The Git Object ID (SHA-1), crucial for lazy fetching
      parentPath: string; // Used for indexing
    }
    ```
*   **Index:** Create an index on `parentPath` to make `fs.readdir(path)` extremely fast, avoiding full table scans.

### Store 2: `content` (The File Blobs)
Stores the actual file contents.
*   **KeyPath:** `path` (or `oid` for Git objects).
*   **Value Structure:** `Uint8Array` (Binary file content).

## 3. Supporting the Lazy-Loading Architecture

`isomorphic-git` requires an object that implements a subset of the Node `fs.promises` API (`readFile`, `writeFile`, `stat`, `lstat`, `readdir`, `mkdir`, `rmdir`, `unlink`).

Your custom `fs` implementation will act as an intelligent cache layer sitting on top of `idb` and your `StorageAdapter`:

1.  **Metadata Operations (`stat`, `readdir`):** When `isomorphic-git` calls `git.readTree`, it will trigger `fs.readdir` and `fs.stat`. Your custom `fs` resolves these entirely from the `metadata` object store in IndexedDB. This is lightning fast and keeps the memory footprint well under the 100MB limit.
2.  **Content Operations (`readFile`):** When the `FileNode.content()` lazy-loader or `git.readBlob` is invoked, it triggers `fs.readFile(path)`.
    *   **Cache Hit:** Your `fs` checks the `content` store in `idb`. If the `Uint8Array` exists, it returns it immediately.
    *   **Cache Miss (Lazy Load):** If the content is missing, your `fs` intercepts the request. Using the `oid` from the `metadata` store, it delegates to the active `StorageAdapter` (e.g., to fetch the blob via the GitHub API). Once downloaded, it caches the `Uint8Array` into the `content` store and returns it.
3.  **Write Operations (`writeFile`, `mkdir`):** When the user edits files, `fs.writeFile` updates both the `metadata` (size, mtime) and `content` stores in `idb`, effectively creating the "uncommitted changes" state defined in your `WorkingSession` data model.
