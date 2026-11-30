# Audit Reports

Architecture and code-quality audits for the `roster-tauri` desktop rostering application (Tauri 2, Rust, Svelte 5, TypeScript, shadcn-svelte, Tailwind CSS).

These are **read-only reviews**. No source file was modified while producing them. Each report records the exact baseline it was performed against, so findings can be checked against history.

## Reports

| Date | Report | Baseline | Status |
|---|---|---|---|
| 2026-11-29 | [Architecture & Code Quality Audit](./2026-11-29-architecture-audit.md) | working tree on `40746c5` + uncommitted changes | Superseded in part by the re-audit |
| 2026-11-30 | [Re-Audit](./2026-11-30-re-audit.md) | `0542006` + 5 uncommitted files | **Current** |

## Reading order

1. Start with the **2026-11-30 re-audit**. Its §2 table maps every original finding to its current status (fixed / partial / not addressed / regressed).
2. Use the **2026-11-29 audit** for the full architecture overview, the domain-model and rostering-engine guidance (§4–§5), and the reasoning behind findings that are still open.
3. The re-audit supersedes the earlier report wherever they disagree.

## Severity definitions

| Level | Meaning |
|---|---|
| **Critical** | Reproducible data loss, corruption, crash, or a security hole. Fix before any new feature work. |
| **High** | Broken core functionality or a silent integrity risk that will surface as data loss. |
| **Medium** | Incorrect or inconsistent behavior, maintainability hazard, or a scalability risk with a concrete trigger. |
| **Low** | Cosmetic, hygiene, or consistency issue. |

## Current open critical items (as of 2026-11-30)

| Ref | Issue | Report |
|---|---|---|
| R1 | Manual roster assignments are component-local state — never persisted, never dirty-tracked | [Re-audit §3](./2026-11-30-re-audit.md#r1-the-manual-roster-is-ephemeral-never-persisted-never-dirty-tracked) |
| R2 | Failed save replaces the whole UI with a Retry that discards work; exit-on-save-failure still closes the window | [Re-audit §3](./2026-11-30-re-audit.md#r2-a-failed-save-now-destroys-the-ui-and-exit-on-save-failure-still-closes-the-window) |
| R3 | Adding an employee with no positions writes `position_id: null`, which the backend rejects | [Re-audit §3](./2026-11-30-re-audit.md#r3-adding-an-employee-with-no-positions-writes-position_id-null-which-the-backend-rejects) |
| R4 | Non-atomic writes, no backup, no schema version (unchanged from C3) | [Re-audit §3](./2026-11-30-re-audit.md#r4-persistence-is-still-non-atomic-unbacked-up-and-unversioned--and-duration-just-proved-why-it-matters) |

## Scope and method

Each audit covered:

- Project structure and layer boundaries (Svelte UI → `AppState` → Rust persistence)
- Svelte 5 runes usage (`$state`, `$derived`, `$effect`, `$props`, `$bindable`) and state architecture
- Tauri command design, IPC typing, error propagation, and filesystem handling
- Domain modeling (organizations, employees, positions, shifts, rosters, assignments)
- Business rules, validation, and referential integrity
- Rostering engine design (or absence of one)
- UI/UX patterns, component reuse, loading/error/empty states
- Performance and resource usage
- Security (capabilities, CSP, injection, file integrity)
- Dependencies and maintainability
- Test coverage

Findings are supported by `file:line` references and were traced across the frontend/backend boundary rather than reviewed file-by-file. Recommendations are deliberately scoped: no rewrites, no abstraction without a concrete benefit, and no moving CRUD into Rust without justification.
