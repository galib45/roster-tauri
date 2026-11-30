# Re-Audit Protocol

A re-audit is **not** a fresh audit with a new date. It is a delta review whose primary output is the **status of every prior finding**, plus anything the intervening changes broke.

The most valuable result a re-audit can produce is: *"the fix for X introduced a worse bug."* Actively hunt for that.

---

## 1. Establish the delta

Record:

- Current baseline (commit SHA + uncommitted files).
- Prior report's baseline (quoted from its header).
- `git log <prior>..<current> --oneline` — the commits under review.
- `git diff --stat <prior>..<current>` — what changed and where.
- Uncommitted work, if the working tree is dirty.

If the prior baseline is not a commit (working tree), diff against the closest commit and say so.

## 2. Build the status table first

Before any new finding, map **every** prior finding. A prior finding may be:

| Status | Meaning | Required evidence |
|---|---|---|
| ✅ **Fixed** | The mechanism is gone, verified in code. | The new code that removes it (`file:line`). |
| ⚠️ **Partial** | Some of the finding is addressed, some is not. | Which parts are fixed and which are not, with line refs. |
| ⚠️ **Partial → regressed** | Partially fixed, and the partial fix created a new failure. | The original gap + the new failure path. |
| ❌ **Not addressed** | Unchanged. | Current `file:line` showing it still exists. |
| ❌ **Worse** | Scope or severity increased. | New count/locations (e.g. "was 3 pages, now 5"). |
| 🔁 **Realized** | A previously theoretical risk has now occurred. | The concrete instance (e.g. a field was added that breaks old files). |
| ⚪ **Moot** | The code it referred to was removed or replaced. | The removal. |

Rules:
- **Re-verify "fixed" claims.** Never trust a commit message or a summary. Read the code. A fix that only moves the bug is Partial.
- **Quote the old finding and the new code together.** The table must be checkable without opening the old report.
- **Use the original refs** (C1, H3, M8…) so the chain is traceable across reports. Do not renumber.
- **Report "worse" honestly** — scope growth (a duplicated pattern spreading from 3 to 5 pages) is a finding even if no single file is newly wrong.

## 3. Regression hunt

For each commit or uncommitted change in the delta, ask:

1. **What did this change assume?** Fixes often assume a path is unreachable, a value is present, or an error is fatal.
2. **What new state did it introduce?** New flags (`saving`, `loadError`), new fields, new error channels. Is each one *written* as well as *read*? A flag that is only ever set to false is a classic.
3. **Did it change control flow?** Especially: error paths, exit/shutdown, retry, and success/failure callback chains. An error that is now swallowed instead of propagated flips every downstream success path.
4. **Did it add a feature outside the model?** New UI state that is not persisted is the highest-risk kind of change — it looks like it works until navigation.
5. **Did it add a new trust boundary?** New user input, new file format, new API/IPC endpoint, new rendering sink.
6. **Did it break compatibility?** New required fields in persisted data without defaults.

### Regression checklist

- [ ] Every new boolean/flag has a write site *and* a read site.
- [ ] Every new error handler still propagates failure to callers that need it.
- [ ] Every new error channel is distinguished from existing ones (fatal vs recoverable).
- [ ] Every new user-editable value is in the persisted model or explicitly ephemeral.
- [ ] Every new persisted field has a default/migration.
- [ ] Every new delete has a reference policy.
- [ ] Every new input has validation at the boundary.
- [ ] Every new raw-rendering sink has escaping.
- [ ] Exit/shutdown still respects unsaved work on the failure path.

## 4. Re-run the lenses on the new code only

Run the full `audit-lenses.md` catalog against files added/changed since the prior baseline. Old files that did not change only need spot-checks unless a prior finding there was marked fixed.

Pay special attention to:
- New copies of an existing duplicated pattern (A3) — they inherit every known bug.
- New local state (A1) — does it belong in the model?
- New error paths (B2) — fatal vs recoverable.
- New derived values that were stored (C2).
- New untyped props/callbacks (C3).

## 5. Update the executive summary

The summary should lead with the **delta**, not the whole system:

1. What was fixed correctly (verified), with refs.
2. What regressed or was newly broken, with the failure path.
3. What remains open, grouped, with the count.
4. New findings, if any.
5. The one or two things to do next.

## 6. Update the index

In `docs/audit/README.md`:

- Add the new row, mark it `**Current**`.
- Mark the previous report `Superseded in part by the re-audit` (or `Superseded` if fully).
- Refresh the "open critical items" table so it points at the newest report's anchors.
- Keep the reading order: current report first, earlier reports for architecture and reasoning.

## 7. Preserve the chain

- Reports are immutable. Corrections belong in the next report.
- Keep refs stable. A finding that is "fixed" stays in the table as fixed so the history is auditable.
- If a finding is dropped (moot), say why. Silent disappearance is indistinguishable from an oversight.
