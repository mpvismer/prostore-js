# Feature Specification: ProstoreJS Component

**Feature Branch**: `001-prostorejs-component`  
**Created**: 2026-02-22  
**Status**: Draft  
**Input**: User description: "Create generic reusable component that can be used in a vite typescript/javascript application for high level loading/saving 'projects' and supporting versioning..."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Configure and Initialize (Priority: P1)

Developers configure ProstoreJS with a specific storage backend (Remote API, Secure HTTP, or Local Client) and a set of allowed operations, integrating it into their application.

**Why this priority**: Essential for the component to be usable by any host application. Without configuration and adapter abstraction, no other features can function.

**Independent Test**: Can be fully tested by initializing the component with a mock backend and verifying that the host application can successfully query supported operations and handle capability restrictions.

**Acceptance Scenarios**:

1. **Given** a host application, **When** the developer initializes ProstoreJS with restricted capabilities (e.g., merging disabled), **Then** the capability query interface reflects these restrictions.
2. **Given** a host application, **When** initialized with a Version Control API backend and API keys, **Then** the component successfully authenticates and establishes a connection ready for project access.

---

### User Story 2 - Project Loading and Reading (Priority: P1)

An end user opens a project (repository) on its default branch and views its contents without making changes, utilizing lazy loading for optimal memory performance.

**Why this priority**: Reading data is the most fundamental operation of a CMS/storage abstraction layer. 

**Independent Test**: Can be independently tested by connecting to a read-only repository and verifying that file metadata and contents (both text and binary) can be retrieved without errors.

**Acceptance Scenarios**:

1. **Given** an initialized component, **When** a user opens an existing project, **Then** the system loads the project tree without loading all file contents into memory.
2. **Given** an open project, **When** a user requests a specific file, **Then** the system fetches and returns the string or binary data on-demand.

---

### User Story 3 - Safe Editing and Committing (Priority: P1)

An end user begins editing a project. The system automatically creates a dedicated working branch. The user makes changes, saves them temporarily, and commits them in bulk.

**Why this priority**: Core value proposition for versioned project management. Ensures users can safely modify projects without stepping on each other's toes.

**Independent Test**: Can be tested by opening a project, initiating an edit session, making modifications to multiple files, and committing them. The result should be a new commit on the expected working branch.

**Acceptance Scenarios**:

1. **Given** an open project on the default branch, **When** the user begins editing, **Then** a dedicated working branch (`working/<userid>/<name>`) is automatically created.
2. **Given** an active working branch with multiple modified files, **When** the user commits with a message, **Then** all changes are bundled into a single commit on the working branch.
3. **Given** a recent commit, **When** the user chooses to amend it with new changes, **Then** the previous commit is updated with the new changes and message.

---

### User Story 4 - Session Recovery (Priority: P2)

An end user experiences a crash or accidental closure while having uncommitted changes. Upon reopening the project, they recover their unsaved work from local storage.

**Why this priority**: Prevents catastrophic data loss for users making extensive edits in browser-based or lightweight local environments.

**Independent Test**: Can be tested by making intermediate changes, simulating a crash (reloading the page/restarting the app), and verifying the recovery prompt successfully restores the exact working state.

**Acceptance Scenarios**:

1. **Given** an active session with uncommitted changes, **When** the application abruptly closes and reopens, **Then** the system detects unsaved changes and prompts the user to resume or discard.
2. **Given** the recovery prompt, **When** the user chooses to resume, **Then** all uncommitted changes are restored to the working session.
3. **Given** the recovery prompt, **When** the user chooses to discard, **Then** the local cache is cleared and the project reverts to the last committed state.

---

### User Story 5 - Export and Import (Priority: P2)

An end user exports their current working state (including uncommitted changes) as a zip file backup, and can later import that zip file to restore the state or manually resolve conflicts.

**Why this priority**: Provides an escape hatch for users dealing with upstream conflicts or needing offline backups of their intermediate work.

**Independent Test**: Can be tested by exporting a modified project to a ZIP, clearing the local session, and importing the ZIP to verify all changes are accurately restored.

**Acceptance Scenarios**:

1. **Given** a working session with changes, **When** the user exports the project, **Then** a ZIP file containing all project files (including uncommitted changes) is generated and downloaded.
2. **Given** an exported ZIP file, **When** the user imports it into a project, **Then** the current working state is overwritten/updated to match the ZIP contents.

---

### User Story 6 - Merge and Collaboration (Priority: P3)

An end user completes their work and creates a Merge Request or merges their branch directly (optionally squashing) into the default branch.

**Why this priority**: Completes the lifecycle of a feature/working branch, integrating the user's work back into the main project.

**Independent Test**: Can be tested by finishing a working session and triggering a merge/MR creation. The backend should reflect the requested state.

**Acceptance Scenarios**:

1. **Given** a completed working branch on an API-backed store, **When** the user requests to create a Merge Request, **Then** an MR is successfully created on the backend server.
2. **Given** a completed working branch, **When** the user requests a squash merge, **Then** the branch is merged into the default branch as a single commit (if supported by the backend).

### Edge Cases

- **Backend Unsupported Operations**: If the configured backend doesn't support Merge Requests (e.g., local command-line client), the component returns `false` when the host app queries the capability interface, preventing the action from being triggered.
- **Concurrent Access Locks**: If a user tries to open a project that is already opened in another tab/instance, the locking mechanism intercepts the request and throws a "Project currently in use" error to prevent data corruption.
- **Upstream Conflicts**: If another commit modifies the working branch externally causing a conflict, the system blocks the commit, notifies the user, and advises them to export a backup (ZIP) before reopening the project to reapply changes.
- **Large Projects**: The system relies on lazy loading to fetch only requested files and smart unloading to remove unused files from memory, maintaining a low memory footprint.

## Requirements *(mandatory)*

### Assumptions
- **Host Application Context**: It is assumed that authentication (obtaining API keys or tokens) and routing/UI rendering are handled by the host application. ProstoreJS handles storage and versioning logic.
- **User Identification**: The host application is responsible for providing the `<userid>` and `<name>` for generating the working branches.

### Functional Requirements

- **FR-001**: System MUST provide an abstraction layer for storage backends, supporting remote API, secure HTTP, and local client connections.
- **FR-002**: System MUST allow global configuration of enabled backends, proxy settings, credentials, and allowed operations.
- **FR-003**: System MUST provide a capability query interface to determine which operations (e.g., MRs, squash merging) are supported by the active backend.
- **FR-004**: System MUST support opening an existing project on its default branch.
- **FR-005**: System MUST support creating a new project (empty repository) where the backend supports it.
- **FR-006**: System MUST support lazy-loading specific files as strings or binary data, as well as an option to load all files.
- **FR-007**: System MUST unload no-longer-used files from memory when lazy loading to minimize memory footprint.
- **FR-008**: System MUST automatically create a dedicated working branch formatted as `working/<userid>/<name>` when editing begins.
- **FR-009**: System MUST allow intermediate uncommitted changes to be saved locally (e.g., local browser storage).
- **FR-010**: System MUST detect unsaved changes after a crash/reload and provide options to resume editing or discard changes.
- **FR-011**: System MUST allow committing and amending multiple files simultaneously with a user-provided commit message.
- **FR-012**: System MUST implement a local locking mechanism to prevent the same project from being concurrently opened by multiple tabs or instances.
- **FR-013**: System MUST support exporting the current project state (including uncommitted changes) as a ZIP file.
- **FR-014**: System MUST support importing a ZIP file to replace or update the working project state.
- **FR-015**: System MUST support creating Merge Requests and merging (with optional squash) where the active backend permits.
- **FR-016**: System MUST provide a stub/mock interface implementation for early integration and testing.

### Non-Functional Requirements

- **NFR-001 (Performance)**: Memory profiling MUST show zero leakage; loading projects MUST be streaming-based.
- **NFR-002 (Research)**: Tech stack MUST be established and high-performance, validated by empirical research using discovery tools (grep, glob, search) in Phase 0.
- **NFR-003 (Strict Typing)**: Code MUST pass strict TS checks with zero 'any' types.
- **NFR-004 (Portability)**: Core logic MUST prioritize portability and high-quality established utilities over internal rewrites.
- **NFR-005 (Environment Compatibility)**: The component MUST function correctly in browser environments and local/desktop environments.

### Key Entities

- **Project**: Represents a repository or high-level storage container, containing metadata and a reference to the active storage adapter.
- **Working Session**: Represents an active editing state, tied to a specific branch (`working/<userid>/<name>`), tracking local intermediate changes and locks.
- **File Node**: Represents a file or directory within the project, supporting lazy-loaded text or binary content.
- **Storage Adapter**: The core interface that all tech layer backends (remote API, HTTP, local client, mock) implement to fulfill storage operations.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Developers can integrate the ProstoreJS component and successfully query supported operations of a mock backend in under 15 minutes.
- **SC-002**: Projects containing up to 10,000 files can be opened and navigated using lazy loading without exceeding 100MB of active memory usage in the browser.
- **SC-003**: The component successfully prevents duplicate concurrent access to the same project 100% of the time across multiple browser tabs or local application instances.
- **SC-004**: Uncommitted intermediate changes are recovered successfully after simulated crashes (tab close or process kill) in 100% of test cases.
- **SC-005**: Exported ZIP backups contain all working files and can be successfully imported back into a clean session, yielding the exact same working state.
