# Verification Playbook

An audit is only as good as its verification. This file turns claims into checks.

Rule: **do not write a finding until the check below passes.** If you cannot verify it, downgrade it to an observation or drop it.

**No language or ecosystem is assumed.** The checks describe *what to look for*; the patterns are illustrative shapes you translate to the project's stack.

---

## Claim → check

| Claim | How to verify |
|---|---|
| "This is dead / unused" | Search every loading mechanism: static imports/includes, dynamic or conditional loading, re-exports, index/barrel files, dependency-injection registration, reflection/string-based lookup, plugin discovery. Confirm zero references outside the definition. |
| "This value/component is never read" | Search the identifier repo-wide. Distinguish "assigned" from "consumed." Written in two places and read in none = dead. |
| "This handler does nothing" | Follow the state it sets; search for readers of that state. No reader = inert control. |
| "This error is swallowed" | Trace every caller: an awaited/blocking call with no error handling, a chained success callback with no failure branch, a discarded result in an event handler, a handler that only logs. |
| "This can be null/undefined here" | Read the type and the construction path. Find the branch that produces the empty value. Confirm no guard between it and the dereference. |
| "This crashes" | Write the exact step sequence from a reachable state to the failing line. If any step needs an unreachable state, it is not a crash. |
| "This value is unvalidated" | Show the input, the constructor/assignment, and the absence of a check in **every** layer that touches it before persistence. |
| "This write is non-atomic" | Read the write call. Truncate-then-write, no temp-file-and-rename, no flush-to-disk = confirmed. |
| "This is duplicated" | List each copy with `file:line` ranges and diff the behavior, not just the shape. |
| "This is an injection sink" | Show the sink, the taint path from input to sink, and the execution context that makes it exploitable. |
| "This permission/dependency is unused" | Manifest entry + zero references + zero runtime registration. Check generated/plugin registration too. |
| "This is slow" | Name the loop/derivation, its inputs, its growth variable, and the trigger. State whether current scale reaches the threshold. Otherwise it is not a finding. |
| "This breaks old data" | Show the new required field, the absence of a default/migration, and the parser's behavior on a missing field. |
| "This fix introduced a regression" | Diff the old and new behavior on the specific path; quote both versions. |

---

## Searching by concern

Search for the **mechanism**, not the syntax. The shapes below span several ecosystems only to show the pattern; adapt to the project's language and tooling.

### Dead code and unused surface

- **Look for:** module loading, symbol references, dynamic/reflective lookup, registration points.
- **Example shapes:** `from "…"` / `require("…")` / `import "…"` (JS, Python, Go, Rust `use`), `#include "…"`, `include "…"`, dependency-injection bindings, string class names.
- **Manifest check:** search each declared package/module name outside lockfiles and vendored directories. Check both "declared but unused" and "used but undeclared."

### Error handling

- **Look for:** ignored failures — awaited/blocking calls with no handler, success-only callback chains, discarded results, catch blocks that only log, panic/unwrap-style calls on fallible operations.
- **Example shapes:** `.then(` with no failure branch, `catch {}`, `unwrap()` / `expect(`, `try!`, `except: pass`, `_ = err`, `if err != nil { }` left empty.

### Untyped boundaries

- **Look for:** parameters/props without annotations, catch-all types, stringly-typed errors, generated types that drift.
- **Example shapes:** untyped prop/parameter declarations, `: any`, `interface{}`, `Object`, `Result<_, String>`, `except Exception`, untyped function signatures, `as any` casts.

### Rendering and injection sinks

- **Look for:** raw HTML output, dynamic code execution, string-built queries/commands/paths.
- **Example shapes:** raw-HTML template directives, `innerHTML`, `dangerouslySetInnerHTML`, `eval(`, `new Function(`, `os.system(`, `exec(`, process spawning with concatenated args, `format!`/f-strings/template literals building SQL.

### Persistence

- **Look for:** the write call, atomicity, backup/rotation, version field, parser defaults, recovery UI.
- **Example shapes:** `writeFile`, `fs::write`, `write_text`, `os.WriteFile`, `open(..., "w")`; `rename`, `.tmp`, `.bak`, `fsync` / `sync_all`; `schema_version` / `schemaVersion` / `migration`; parser default attributes, `Optional[...]`, nullable fields.

### Reactivity and state

- **Look for:** effect hooks, watchers, subscriptions, live-object handoff.
- **Example shapes:** effect hooks / `watch(` / observers / `addEventListener`; snapshot or clone calls (`structuredClone`, `toRaw`, `deepcopy`, `.copy()`); module-level mutable caches.

### Permissions and configuration

- **Look for:** capability/permission manifests, security policy, scope declarations, environment reads.
- **Example shapes:** `"csp"` / security headers, `permissions` / `capabilities` / role definitions, `allow` / `deny` / `scope`, env var reads with defaults, committed secret literals.

---

## Evidence standards

- Quote the **minimum** code that proves the mechanism — usually 3–8 lines — with the `file:line` anchor.
- Show the **call path** when reachability is not obvious: `UI → handler → domain method → storage adapter`.
- When a finding depends on absence ("no check", "never cleared", "no reference"), state the search you ran and its zero result.
- Prefer one verified reproduction sequence over three speculative ones.
- If two findings interact (an invalid write triggers a fatal error screen that discards work), report the chain explicitly — the compound failure is usually the real severity.

---

## Sanity checks before publishing

1. **Re-read every Critical/High finding** and ask: could a competent maintainer refute this in one sentence? If yes, verify deeper or downgrade.
2. **Check the guard upstream.** Many "crash" claims are prevented by a parent conditional. Find it or confirm it is absent.
3. **Check the caller.** Many "unhandled error" claims are handled by an outer wrapper. Find it or confirm it is absent.
4. **Confirm the baseline still matches** what you read. If files changed during the audit, note it and re-read the changed ones.
5. **Count your findings by severity.** If >40% are Critical/High, re-check for inflation.
6. **Ensure every recommendation has a ref.** An action-plan row without a finding behind it is scope creep.
