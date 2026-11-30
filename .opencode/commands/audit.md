---
description: Audit the codebase (or a given scope) and write a report under docs/audit/
---

Load the `codebase-audit` skill and execute its full workflow for this project.

**Scope / focus:** $ARGUMENTS

If the scope above is empty, audit the entire repository. Otherwise treat it as the target path, module, feature area, or focus — for example `src-tauri`, `packages/api`, "persistence and save semantics", or "security review".

Requirements:

- **Read-only on the product.** Do not modify source, config, or tests. The only files you may create or update are the audit report and the `docs/audit/README.md` index.
- **Record the baseline** (commit SHA, branch, uncommitted files) verbatim in the report header.
- **Re-audit first if prior reports exist.** If `docs/audit/` already contains reports, follow the re-audit protocol: map every prior finding to fixed / partial / not addressed / regressed / moot with evidence, then add new findings.
- **Verify every finding** before writing it. Cite `file:line`, show the mechanism and the trigger, and confirm the claim with a search or call path.
- **Write the report** to `docs/audit/YYYY-MM-DD-<slug>.md` using the skill's report template, and update the index.
- **Separate "not built" from "broken"**, and include the "What Should NOT Be Changed" section.

Finish with a short summary of the highest-severity open items and the one or two things to do next.
