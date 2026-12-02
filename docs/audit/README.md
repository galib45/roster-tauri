# Audit Reports

Architecture and code-quality audits for the `roster-tauri` desktop rostering application (Tauri 2, Rust, Svelte 5, TypeScript, shadcn-svelte, Tailwind CSS).

These are **read-only reviews**. No source file was modified while producing them. Each report records the exact baseline it was performed against, so findings can be checked against history.

## Reports

| Date | Report | Baseline | Status |
|---|---|---|---|
| 2026-11-29 | [Architecture & Code Quality Audit](./2026-11-29-architecture-audit.md) | working tree on `40746c5` + uncommitted changes | Superseded in part by the re-audits |
| 2026-11-30 | [Re-Audit](./2026-11-30-re-audit.md) | `0542006` + 5 uncommitted files | Superseded in part by the 2026-12-01 re-audit |
| 2026-12-01 | [Re-Audit #2](./2026-12-01-re-audit.md) | `16ee76a` + 1 untracked tooling dir (`.opencode/`) | Superseded in part by the 2026-12-02 re-audit |
| 2026-12-02 | [Re-Audit #3](./2026-12-02-re-audit.md) | `da7749b` + 9 uncommitted files | **Current** |

## Reading order

1. Start with the **2026-12-02 re-audit**. Its §2 tables map every prior finding (R1–R30, L1–L16, and the original C/H/M set) to fixed / partial / not addressed / regressed / realized / moot, with evidence.
2. Use the **2026-12-01 re-audit** for the history of the roster persistence fix (R1), the save/error findings (R2/R11), and the position-scoping findings (R28/R30).
3. Use the **2026-11-30 re-audit** for the history of the save/error and roster findings (R1–R26) and their reasoning.
4. Use the **2026-11-29 audit** for the full architecture overview and the domain-model and rostering-engine guidance (§4–§5).
5. The newest report supersedes the earlier ones wherever they disagree.

## Severity definitions

| Level | Meaning |
|---|---|
| **Critical** | Reproducible data loss, corruption, crash, or a security hole. Fix before any new feature work. |
| **High** | Broken core functionality or a silent integrity risk that will surface as data loss. |
| **Medium** | Incorrect or inconsistent behavior, maintainability hazard, or a scalability risk with a concrete trigger. |
| **Low** | Cosmetic, hygiene, or consistency issue. |

## Current open critical items (as of 2026-12-02)

| Ref | Issue | Report |
|---|---|---|
| R4 | The new tmp/bak save is not atomic: a crash between the two renames leaves `data.json` missing, and `ensure_filepaths` replaces it with an empty default; `.bak` is never read. No `sync_all`, schema version, or `serde(default)`. | [Re-Audit #3 §4](./2026-12-02-re-audit.md#r4-the-atomic-save-introduced-a-data-loss-window-the-backup-is-write-only) |

## Current open high items (as of 2026-12-02)

| Ref | Issue | Report |
|---|---|---|
| R31 | The load/save error-screen **Retry** buttons pass unbound `AppState` methods, so Retry silently does nothing | [Re-Audit #3 §4](./2026-12-02-re-audit.md#r31-the-error-screen-retry-buttons-call-unbound-appstate-methods-and-silently-do-nothing) |
| R7 | Edit is still dead on organizations/employees/positions/shifts | [Re-Audit #3 §4](./2026-12-02-re-audit.md#r7-edit-is-still-dead-on-four-pages) |
| R10 | Referential integrity is unenforced: deletes leave dangling persisted IDs | [Re-Audit #3 §4](./2026-12-02-re-audit.md#r10-referential-integrity-is-unenforced-deletes-leave-dangling-persisted-ids) |
| R6 | `saving` is set but never read; save affordances are never disabled, so overlapping saves are still possible | [Re-Audit #3 §4](./2026-12-02-re-audit.md#r6-saving-is-written-but-never-read-overlapping-saves-are-still-possible) |

## Fixed in 2026-12-02 (selected)

R2 (exit path), R5, R11, R20, R24, R27, R28, R30, R23, L11, L12, L14, L15, L16 — see [Re-Audit #3 §2](./2026-12-02-re-audit.md#2-status-of-previous-audits).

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
