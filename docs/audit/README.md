# Audit Reports

Architecture and code-quality audits for the `roster-tauri` desktop rostering application (Tauri 2, Rust, Svelte 5, TypeScript, shadcn-svelte, Tailwind CSS).

These are **read-only reviews**. No source file was modified while producing them. Each report records the exact baseline it was performed against, so findings can be checked against history.

## Reports

| Date | Report | Baseline | Status |
|---|---|---|---|
| 2026-11-29 | [Architecture & Code Quality Audit](./2026-11-29-architecture-audit.md) | working tree on `40746c5` + uncommitted changes | Superseded in part by the re-audits |
| 2026-11-30 | [Re-Audit](./2026-11-30-re-audit.md) | `0542006` + 5 uncommitted files | Superseded in part by the 2026-12-01 re-audit |
| 2026-12-01 | [Re-Audit #2](./2026-12-01-re-audit.md) | `16ee76a` + 1 untracked tooling dir (`.opencode/`) | **Current** |

## Reading order

1. Start with the **2026-12-01 re-audit**. Its §2 tables map every finding from both prior reports to its current status (fixed / partial / not addressed / regressed / realized / moot), with evidence.
2. Use the **2026-11-30 re-audit** for the history of the save/error and roster findings (R1–R26) and their reasoning.
3. Use the **2026-11-29 audit** for the full architecture overview and the domain-model and rostering-engine guidance (§4–§5).
4. The newest report supersedes the earlier ones wherever they disagree.

## Severity definitions

| Level | Meaning |
|---|---|
| **Critical** | Reproducible data loss, corruption, crash, or a security hole. Fix before any new feature work. |
| **High** | Broken core functionality or a silent integrity risk that will surface as data loss. |
| **Medium** | Incorrect or inconsistent behavior, maintainability hazard, or a scalability risk with a concrete trigger. |
| **Low** | Cosmetic, hygiene, or consistency issue. |

## Current open critical items (as of 2026-12-01)

| Ref | Issue | Report |
|---|---|---|
| R2 | A failed save still replaces the whole UI with a Retry that discards work; exit-on-save-failure still closes the window | [Re-Audit #2 §4](./2026-12-01-re-audit.md#r2-a-failed-save-still-destroys-the-ui-and-exit-on-save-failure-still-closes-the-window) |
| R4 | Non-atomic writes, no backup, no schema version (unchanged from C3) | [Re-Audit #2 §4](./2026-12-01-re-audit.md#r4-persistence-is-still-non-atomic-unbacked-up-and-unversioned) |

## Current open high items (as of 2026-12-01)

| Ref | Issue | Report |
|---|---|---|
| R27 | The roster editor's primary "Save roster" button is inert | [Re-Audit #2 §4](./2026-12-01-re-audit.md#r27-the-roster-editors-primary-save-roster-button-does-nothing) |
| R28 | Dialog position defaults are captured once — cross-org/deleted position IDs can be persisted | [Re-Audit #2 §4](./2026-12-01-re-audit.md#r28-dialog-position-defaults-are-captured-once-so-a-cross-org-or-deleted-position-id-can-be-persisted) |
| R5 | `{@html}` renders user-controlled shift names with CSP still `null` | [Re-Audit #2 §4](./2026-12-01-re-audit.md#r5-html-still-renders-user-controlled-shift-names-as-raw-html) |
| R6 | `saving` is never set to `true`; save affordances never disabled | [Re-Audit #2 §4](./2026-12-01-re-audit.md#r6-saving-is-still-never-set-to-true) |
| R7 | Edit is still dead on organizations/employees/positions/shifts | [Re-Audit #2 §4](./2026-12-01-re-audit.md#r7-edit-is-still-dead-on-four-pages) |
| R10 | Referential integrity is now realized: deletes leave dangling persisted IDs | [Re-Audit #2 §4](./2026-12-01-re-audit.md#r10-referential-integrity-is-now-realized-persisted-assignments-and-references-can-dangle) |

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
