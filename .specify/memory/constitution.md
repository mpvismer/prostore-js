<!--
Sync Impact Report:
- Version change: 1.2.0 → 2.0.0
- List of modified principles:
  - II. Dependency-Free Core → II. Standard-Compliant & Portable Core (Redefined)
- Added sections: None
- Removed sections: None
- Templates requiring updates:
  - ✅ .specify/templates/plan-template.md
  - ✅ .specify/templates/spec-template.md
- Follow-up TODOs: None
-->

# ProstoreJS Constitution

## Core Principles

### I. Strict TypeScript Mastery
Strict mode is non-negotiable. The use of `any` is a violation of project standards; use `unknown` or specific generics. All exported interfaces, types, and classes MUST be documented with TSDoc. Type safety is the foundation of our component’s reliability. High readability is mandatory. Logic MUST be clear and self-documenting where possible. We prioritize correctness and clarity over cleverness.

### II. Standard-Compliant & Portable Core
The core logic MUST prioritize portability and standard-compliance. We avoid "magic" and hidden side effects that make the system hard to reason about. While native platform APIs (File System API, Streams, fetch) are preferred for maximum reach, high-quality third-party libraries and utilities SHOULD be used where they are a good fit and serve the project’s purpose better than custom implementations (e.g., `isomorphic-git` for robust Git operations). Selection MUST favor established, high-performance, and well-maintained packages.

### III. Immutable Adapter Abstraction
All storage backends (Git, GDrive, IPFS, etc.) MUST be implemented through the Adapter pattern. The core logic interacts only with a strictly defined storage interface. This interface is the single source of truth; storage-specific leaks into the core are forbidden.

### IV. High-Performance Memory Discipline
Performance is a core feature. Implementation MUST favor streaming and asynchronous data handling. Loading entire project trees into memory is prohibited for large-scale operations. Memory usage MUST be profiled and optimized for high-concurrency environments.

### V. Red-Green-Refactor Rigor
Tests are the implementation contract. Unit tests MUST cover 100% of core logic paths. Integration tests MUST verify adapter integrity. The Red-Green-Refactor cycle is the mandatory workflow for all features and bug fixes.

### VI. Component-First Architecture
ProstoreJS is built for the Vite/TS ecosystem. Public APIs MUST be stable, modular, and intuitive. Consumers MUST NOT be required to understand underlying storage mechanics. Reusability is achieved through strict interface segregation and modular design.

### VII. Empirical Research & Architecture
Discovery tools (search, grep, glob, web-fetch) MUST be used before any architectural or implementation choice is finalized. Investigation into API interfaces, existing code patterns, and benchmarked tech stacks is mandatory. All decisions MUST be grounded in empirical evidence and established patterns.

## Governance

### Technical Decision Rules
- **Empirical Discovery**: Every implementation plan MUST include a "Research" phase (Phase 0) that documents the specific findings (API references, pattern matches, stack evaluations) identified during the discovery process.
- **Stack Stability**: Only reliable, established, and high-performance tech stacks shall be utilized. Any deviation toward experimental or niche technologies MUST be justified by measurable performance or architectural necessity.
- **Library Selection**: Every implementation plan MUST justify the choice of 3rd party libraries based on "fit for purpose", maintenance status, and performance. Standardized, high-quality utilities are preferred over internal re-implementations of complex specifications.
- **Interface Finalization**: The storage adapter interface MUST be finalized and approved before any specific backend implementation (e.g., Git, IPFS) begins.
- **Memory Profiling**: Memory profiling is MANDATORY for any Pull Request affecting the project loading, saving, or versioning pipeline.

### Compliance & Review
- **PR Gating**: Pull Requests that violate strict typing, missing documentation, or fail to justify dependency choices MUST be rejected.
- **Research Verification**: PRs lacking evidence of empirical research or violating stack stability mandates MUST be rejected.
- **Complexity Tracking**: Any intentional deviation from these principles MUST be documented in the Complexity Tracking section of the implementation plan and approved by maintainers.

### Amendments
The constitution is a living document. Amendments follow Semantic Versioning (SemVer) and require approval from the project maintainers.

**Version**: 2.0.0 | **Ratified**: 2026-02-22 | **Last Amended**: 2026-02-22
