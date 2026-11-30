---
name: codebase-audit
description: Use when the user asks for an architecture audit, code-quality review, risk/security review, "audit this codebase", or a re-audit of an existing audit report. Produces a read-only, evidence-backed report with severity-ranked findings, file:line references, status tracking against prior audits, and a prioritized action plan. Works for any language or stack.
---

# Codebase Audit

Produce a **read-only, evidence-backed audit** of a codebase and write it to a durable report. The audit must be reproducible: someone can take the recorded baseline, check out the same commit, and confirm every finding.

This skill is stack- and language-agnostic. The lenses and protocol apply to desktop apps, web apps, services, CLIs, libraries, and monorepos alike. Only the verification commands and syntax change.

## Output contract

1. A report at `docs/audit/YYYY-MM-DD-<slug>.md` (the default location — create it if absent, or follow the project's existing convention). Use `assets/report-template.md` as the skeleton.
2. An index row in `docs/audit/README.md` with date, link, baseline, and status (`current` / `superseded`).
3. Nothing else. **Do not modify source, config, or tests.** The audit is a review, not a refactor.

## Non-negotiables

| Rule | Why |
|---|---|
| **Read-only.** Never edit code, run formatters, or "fix it while you're there." | A finding is only checkable against an unchanged baseline. |
| **Record the baseline** — commit SHA, branch, uncommitted files. | Findings rot. The baseline makes them falsifiable. |
| **Every finding cites `file:line`.** | An uncited claim is an opinion, not a finding. |
| **Trace paths, don't sample files.** | File-by-file reading misses the bugs that live between layers. |
| **Separate "not built yet" from "broken."** | A TODO is roadmap; a wrong value is a defect. Say which. |
| **No performance claim without a mechanism and a trigger.** | "Might be slow" is noise. "O(N×M×K) recomputed on every keystroke" is a finding. |
| **Preserve what is good.** Every report has a "do not change" section. | Audits that only list problems get ignored or cause needless rewrites. |
| **Recommend the smallest sufficient fix.** | No rewrites, no abstraction without a second call site, no layer moves without a stated benefit. |

## Workflow

### 1. Establish the baseline

Capture before reading anything, and quote it verbatim in the report header.

```sh
git rev-parse --short HEAD
git status --porcelain
git log -1 --format='%h %s'
```

If there is no git, record the file inventory and the newest file mtime. Note explicitly when the working tree is dirty — uncommitted changes are part of what you audited.

### 2. Map the system before judging it

Answer these before evaluating anything:

- **Entry points** — how does it boot? What runs first?
- **Layers** — UI / state / domain / persistence / transport. Where are the seams?
- **Data flow** — one concrete path from a user action to durable storage and back.
- **Trust boundaries** — where does untrusted or untyped data enter? (user input, RPC/IPC, HTTP, files, environment, generated bindings)
- **Tooling** — build, typecheck, lint, test, CI. Do they exist? Do they run?
- **What is generated vs hand-written** — bindings, migrations, codegen. Generated code is not audited; its *source of truth* is.

Produce a directory tree of the meaningful source (skip vendored dependencies, build output, and generated artifacts) and a **layer responsibility table** with a verdict per row (`correct` / `gap` / `not built`). That table is the backbone of the report's architecture section.

### 3. Trace the critical paths end-to-end

Pick the 3–7 paths the product cannot survive without. For each, follow the data across every boundary and record where an invariant can be lost.

Generic critical paths — adapt to the project:

1. **Boot / load** — missing file, corrupt file, empty state, permission denied.
2. **Primary mutation** — the action the product exists to perform.
3. **Commit / save** — dirty tracking, success/failure, concurrency.
4. **Exit / shutdown** — does unsaved work survive? Does a failed save still close?
5. **Delete** — what references the deleted thing?
6. **Error recovery** — can the user get out of a bad state without losing work?
7. **Authorization / permissions** — what is reachable that should not be?

For each path write the sequence as numbered steps (`action → state → serialization → write → reload`) and mark every step that lacks validation, error handling, or a guarantee. Most critical findings come from these sequences, not from individual files.

### 4. Apply the audit lenses

Run `references/audit-lenses.md` against the code. It is a catalog of the defect classes that recur across codebases — state ownership, persistence safety, save semantics, referential integrity, boundary typing, duplication, dead affordances, injection, and more. For each lens, ask its question, look for its failure signature, and collect evidence.

Do not mechanically list every lens. Report only where evidence exists. Absence of a defect is worth one line in the "what is good" section, not a finding.

### 5. Verify before writing

Every finding must survive verification. Use `references/verification-playbook.md` for grep patterns and claim checks: "is this really dead?", "is this really unused?", "does this error really go unhandled?", "can this value really be null here?"

The two most common audit errors are (a) calling something dead that is imported indirectly, and (b) claiming a crash path without checking the guard upstream. Verify both.

### 6. Re-audit when a prior report exists

If `docs/audit/` already has reports, follow `references/re-audit-protocol.md`. It is not a fresh audit with a new date — it must:

- Map **every** prior finding to `fixed` / `partial` / `not addressed` / `regressed` / `moot`, with evidence.
- Hunt for **regressions introduced by the fixes** and by any feature added since.
- Re-verify "fixed" claims rather than trusting the commit message.
- Only then add new findings.

A fix that introduces a worse bug is the highest-value thing a re-audit can find.

### 7. Rank, scope, and write

Assign severity using the rubric below, then write the report from `assets/report-template.md`. End with a phased action plan where every row has **ref, priority, complexity, and expected benefit** — and where Phase 0 contains only "stop the bleeding" items.

## Severity rubric

| Level | Meaning | Test |
|---|---|---|
| **Critical** | Reproducible data loss, corruption, crash, or security hole. | Can I write the steps a user takes to lose work or execute code? |
| **High** | Broken core functionality, or a silent integrity risk that will surface as data loss. | Does the primary feature produce wrong or unpersisted results? |
| **Medium** | Incorrect/inconsistent behavior, maintainability hazard, or a scalability risk with a concrete trigger. | Is there a real input or growth curve that breaks it? |
| **Low** | Cosmetic, hygiene, consistency. | Would a user notice? Does it matter to correctness? |

Rules:
- Severity reflects **impact and reachability**, not effort. A one-line fix for a crash is still Critical.
- "Not implemented yet" is not a severity — it is `not built` and belongs in roadmap, not findings.
- If two findings share a root cause, report the root cause once and list the symptoms under it.
- Never inflate. A report where everything is Critical gets triaged as noise.

## Finding quality bar

Every finding answers all seven:

1. **Mechanism** — what exactly happens, in what order.
2. **Trigger** — the concrete user or system action that reaches it.
3. **Consequence** — data loss, crash, corruption, security, or wasted work.
4. **Evidence** — `file:line`, quoted code, and the call path that proves reachability.
5. **Scope** — how many places share the defect.
6. **Smallest fix** — the minimal change that removes the mechanism.
7. **Regression test** — the one test that would have caught it.

Reject findings that are only "consider using X", "this might be slow", or "code smell". If you cannot name the trigger and the consequence, it is an observation — put it in Low or drop it.

## Rules of restraint

- **Don't recommend a rewrite** when a layer can be added or a boundary enforced.
- **Don't move code across a boundary** (e.g. client → server, UI → storage) without stating the benefit. Responsiveness and offline behavior usually favor keeping mutations local.
- **Don't add abstraction for one call site.** Extract on the second or third proven duplicate, and only the identical part.
- **Don't recommend a dependency** (solver, state library, ORM) before the problem is measured and the model is stable.
- **Don't confuse "unfamiliar" with "wrong."** Investigate before flagging.
- **Don't pad.** Ten verified findings beat forty speculative ones. Low findings can be a bulleted list without full sections.

## After the audit

- Update `docs/audit/README.md`: add the row, mark superseded reports, list currently open critical items with links.
- Treat published reports as **immutable**. Corrections go in the next report, not edits to the old one.
- When the next audit runs, its baseline is the previous report's baseline plus the delta. That chain is the project's risk history.
