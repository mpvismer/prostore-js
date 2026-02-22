---
description: "Task list template for feature implementation"
---

# Tasks: ProstoreJS Component

**Input**: Design documents from `/specs/001-prostorejs-component/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: All features MUST include unit and integration tests as per the project constitution.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/` at repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [ ] T001 Initialize TypeScript project with strict mode in `tsconfig.json`
- [ ] T002 [P] Install primary dependencies (`isomorphic-git`, `fflate`, `idb`) in `package.json`
- [ ] T003 [P] Configure `vitest` (including @vitest/ui and benchmark utilities for memory profiling), linting, and `eslint-plugin-tsdoc`
- [ ] T004 Create foundational directory structure (`src/adapters/`, `src/core/`, `src/models/`, `src/utils/`, `tests/`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [ ] T005 [P] Implement `StorageAdapter` contract and interfaces in `src/core/StorageAdapter.ts`
- [ ] T006 [P] Create `Project` interface/model in `src/models/Project.ts`
- [ ] T007 [P] Create `FileNode` interface/model in `src/models/FileNode.ts`
- [ ] T008 Scaffold main `ProstoreJS` core class in `src/core/ProstoreJS.ts`
- [ ] T009 Export core types and entry points in `src/index.ts`

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Configure and Initialize (Priority: P1) 🎯 MVP

**Goal**: Developers configure ProstoreJS with a specific storage backend and allowed operations.

**Independent Test**: Fully testable by initializing the component with a mock backend and verifying the host application can query supported operations and handle capability restrictions.

### Tests for User Story 1 ⚠️

- [ ] T010 [P] [US1] Unit test for ProstoreJS initialization in `tests/core/ProstoreJS.test.ts`
- [ ] T011 [P] [US1] Contract test for MockAdapter in `tests/adapters/MockAdapter.test.ts`

### Implementation for User Story 1

- [ ] T012 [P] [US1] Implement `MockAdapter` adhering to `StorageAdapter` in `src/adapters/MockAdapter.ts`
- [ ] T013 [US1] Implement `connect()` and `getCapabilities()` in `src/core/ProstoreJS.ts`
- [ ] T014 [US1] Add configuration initialization logic in `src/core/ProstoreJS.ts`
- [ ] T014b [US1] Implement `createProject()` in `src/core/ProstoreJS.ts` and `src/adapters/MockAdapter.ts`

**Checkpoint**: At this point, User Story 1 should be fully functional and testable independently

---

## Phase 4: User Story 2 - Project Loading and Reading (Priority: P1)

**Goal**: Load project tree on its default branch and lazily fetch file contents.

**Independent Test**: Connect to a read-only repository, verify file metadata and lazy-loaded contents (text/binary) are retrieved without full-tree memory overhead.

### Tests for User Story 2 ⚠️

- [ ] T015 [P] [US2] Integration test for tree loading and blob reading in `tests/integration/read.test.ts`
- [ ] T016 [P] [US2] Unit test for GitServerApiAdapter tree reading in `tests/adapters/GitServerApiAdapter.test.ts`

### Implementation for User Story 2

- [ ] T017 [P] [US2] Implement `readTree` and `readBlob` in `src/adapters/GitServerApiAdapter.ts`
- [ ] T018 [US2] Implement `openProject()` and lazy loading tree logic in `src/core/ProstoreJS.ts`
- [ ] T019 [US2] Implement `getFileContent()` lazy load wrapper in `src/models/FileNode.ts`

**Checkpoint**: At this point, User Stories 1 AND 2 should both work independently

---

## Phase 5: User Story 3 - Safe Editing and Committing (Priority: P1)

**Goal**: Automatic creation of a working branch, tracking local file edits, and committing them in bulk.

**Independent Test**: Open project, start an edit session, modify multiple files, and commit. Verify new commit is created on `working/<userid>/<name>`.

### Tests for User Story 3 ⚠️

- [ ] T020 [P] [US3] Integration test for editing and committing in `tests/integration/edit-commit.test.ts`

### Implementation for User Story 3

- [ ] T021 [P] [US3] Create `WorkingSession` interface/model in `src/models/WorkingSession.ts`
- [ ] T022 [US3] Implement `createBranch` and GraphQL `createCommitOnBranch` in `src/adapters/GitServerApiAdapter.ts`
- [ ] T023 [US3] Implement `beginSession()` and auto-branch creation in `src/core/ProstoreJS.ts`
- [ ] T024 [US3] Implement file tracking (`saveFile`, `deleteFile`) in `src/models/WorkingSession.ts`
- [ ] T025 [US3] Implement `commit()` and `endSession()` logic in `src/core/ProstoreJS.ts`

**Checkpoint**: Core versioning and editing flows should now be fully functional

---

## Phase 6: User Story 4 - Session Recovery (Priority: P2)

**Goal**: Recover unsaved work from local storage after a crash or accidental closure.

**Independent Test**: Simulate a crash mid-edit (reload/restart), verify recovery prompt, and ensure restoring the session recovers the exact working state.

### Tests for User Story 4 ⚠️

- [ ] T026 [P] [US4] Integration test for session crash recovery and locks in `tests/integration/recovery.test.ts`

### Implementation for User Story 4

- [ ] T027 [P] [US4] Implement Web Locks concurrency coordinator in `src/utils/locks.ts`
- [ ] T028 [P] [US4] Implement `IndexedDBCache` for uncommitted changes via `idb` in `src/adapters/IndexedDBCache.ts`
- [ ] T029 [US4] Integrate local caching upon `saveFile`/`deleteFile` in `src/models/WorkingSession.ts`
- [ ] T030 [US4] Implement `getRecoverableSessions()` and `resumeSession()` in `src/core/ProstoreJS.ts`

**Checkpoint**: Data loss prevention mechanisms are functional

---

## Phase 7: User Story 5 - Export and Import (Priority: P2)

**Goal**: Export current working state (including uncommitted files) as a ZIP backup, and import ZIPs to overwrite session state.

**Independent Test**: Export modified project to ZIP, clear session, import ZIP, and verify all changes are accurately restored.

### Tests for User Story 5 ⚠️

- [ ] T031 [P] [US5] Integration test for ZIP export and import in `tests/integration/zip.test.ts`

### Implementation for User Story 5

- [ ] T032 [P] [US5] Implement ZIP archive generation with `fflate` in `src/utils/zip.ts`
- [ ] T033 [P] [US5] Implement ZIP archive extraction/parsing with `fflate` in `src/utils/zip.ts`
- [ ] T034 [US5] Implement `exportZip()` to generate snapshot in `src/models/WorkingSession.ts`
- [ ] T035 [US5] Implement `importZip()` to replace session state in `src/models/WorkingSession.ts`

**Checkpoint**: File-based backup and conflict escape hatches are operational

---

## Phase 8: User Story 6 - Merge and Collaboration (Priority: P3)

**Goal**: Complete the lifecycle by merging the working branch into the default branch (Squash or MR).

**Independent Test**: Trigger a merge/MR creation from a completed session and verify the backend correctly receives the requested state.

### Tests for User Story 6 ⚠️

- [ ] T036 [P] [US6] Unit test for merge requests and capabilities in `tests/adapters/GitServerApiAdapter.test.ts`

### Implementation for User Story 6

- [ ] T037 [US6] Implement `merge()` capability logic in `src/adapters/GitServerApiAdapter.ts`
- [ ] T038 [US6] Implement `createMergeRequest()` and `squashMerge()` public APIs in `src/core/ProstoreJS.ts`

**Checkpoint**: All user stories should now be independently functional

---

## Phase 8.5: Environment Compatibility Adapters (NFR-005)

**Goal**: Fulfill the architecture plan by supporting native filesystem and pure-browser in-memory git operations.

- [ ] T038a [P] Implement `IsomorphicGitAdapter` utilizing `isomorphic-git` and `idb` in `src/adapters/IsomorphicGitAdapter.ts`
- [ ] T038b [P] Implement `LocalGitCliAdapter` mapping to local FS in `src/adapters/LocalGitCliAdapter.ts`
- [ ] T038c [P] Unit and Integration tests for local/browser-native adapters

---

## Phase 9: Polish & Cross-Cutting Concerns

**Purpose**: Improvements that affect multiple user stories

- [ ] T039 [P] Update `README.md` with usage instructions derived from `quickstart.md`
- [ ] T040 Run memory profiling benchmarks via Vitest to ensure zero memory leakage during streaming-based project loading (NFR-001)
- [ ] T041 Run strict TS checks and `vitest` suites locally

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3+)**: All depend on Foundational phase completion
  - User stories can proceed sequentially (P1 → P2 → P3) or in parallel if isolated components are assigned to different team members.
- **Polish (Final Phase)**: Depends on all desired user stories being complete

### Parallel Opportunities

- All Setup tasks marked `[P]` can run in parallel
- All Foundational tasks marked `[P]` can run in parallel (within Phase 2)
- Tests (`[P]`) for each user story can be written concurrently with or prior to implementation.
- Utility implementations like ZIP (`src/utils/zip.ts`) and Locks (`src/utils/locks.ts`) can run completely in parallel with Core engine work.

---

## Parallel Example: User Story 5

```bash
# Launch test definition and utility development together
Task: T031 [P] [US5] Integration test for ZIP export and import in tests/integration/zip.test.ts
Task: T032 [P] [US5] Implement ZIP archive generation with fflate in src/utils/zip.ts
Task: T033 [P] [US5] Implement ZIP archive extraction/parsing with fflate in src/utils/zip.ts
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Verify mock backend initialization and configurations.

### Incremental Delivery

1. Setup + Foundational
2. Add US1 → Test independently
3. Add US2 (Reading) → Test lazy loading
4. Add US3 (Editing) → Test working branches and commits
5. Add US4 (Recovery) → Test caching
6. Add US5 & US6 (Export & Merge)
