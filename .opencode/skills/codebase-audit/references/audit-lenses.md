# Audit Lenses

A catalog of defect classes that recur across codebases. Each lens gives the question to ask, the failure signature to look for, the evidence to collect, and the kind of fix that is usually right.

Use it as a checklist, not a script. Report only lenses where evidence exists.

**No language, framework, or platform is assumed.** Where a concrete mechanism is named (a flag, a file extension, a rendering sink), read it as the *concept*, not as an API. Translate to whatever the project actually uses.

---

## A. Structure and ownership

### A1. Single source of truth / state ownership

**Question:** Does every piece of durable data live in one authoritative place, or is it duplicated in local UI or transient state?

**Failure signature:** data that the user edits, that is rendered as if real, but is held outside the persisted model. It survives until navigation, a tab/context switch, or close — then vanishes. Often paired with a derived summary that makes it look committed.

**Evidence:** the declaration site (a local variable, module-level cache, or object field), the absence of the field in the domain model, and the absence of a write path.

**Typical fix:** move the data into the domain model and mutate it through the state layer so dirty tracking and persistence apply. If a scratchpad is intentional, say so in the UI and autosave it.

### A2. Layer boundaries and trust seams

**Question:** Is each layer doing its own job, or has a layer become the de facto home of logic it should not own?

**Failure signature:** UI handlers/controllers performing domain mutation and persistence bookkeeping inline; the storage layer reduced to a dumb file/blob store; invariants enforced "everywhere" (i.e. nowhere). Or the opposite: a network/IPC round-trip for trivial field edits, adding latency for no benefit.

**Evidence:** count of inline mutation blocks, count of manual dirty-flag writes, size of the boundary/API surface.

**Typical fix:** add or strengthen the missing layer (a state/domain module), not a rewrite. Keep compute-heavy work and persistence behind the boundary; keep interactive mutation in front of it.

### A3. Duplication and divergence

**Question:** Is the same pattern copied across N sites, and has it already diverged?

**Failure signature:** near-identical blocks (screens, handlers, forms, serializers) where one copy is missing a guard, has a stale label, or orders operations differently. Duplication is not itself a finding — **divergence is**.

**Evidence:** list the copies with line ranges and diff them. Show the specific behavioral difference (e.g. one copy clears the "pending delete" id after confirm, the others don't).

**Typical fix:** extract only the proven-identical part once there are 2–3 copies. Do not build a generic framework.

### A4. Model–feature fit

**Question:** Does the domain model actually represent the feature that was just built?

**Failure signature:** a feature implemented against ad-hoc shapes while the model has an unused or half-built entity for it (required field the feature cannot supply, missing collection, TODO fields). Persisting the feature later would require inventing data.

**Evidence:** the model type/struct/class, the feature's local data shape, and the gap between them.

**Typical fix:** decide the model before persisting the feature, not after. Mark optional what the feature cannot supply.

---

## B. Data safety

### B1. Persistence safety

**Question:** What happens to durable data if the process dies mid-write, the disk fills, or the file is truncated?

**Failure signature:** truncate-then-write (non-atomic), no temp-file-and-rename, no backup, no recovery path; "create default only if file is absent" so a zero-byte file is treated as valid forever; no schema version and no migration hook; parser/serializer defaults absent so adding a field breaks every existing file.

**Evidence:** the write call, the load/create-if-missing logic, the model's version field (or absence), and the parse-failure UI.

**Typical fix:** write to a temp file, flush to disk, atomically rename; rotate a backup; attempt the backup on parse failure; add a schema version + migration; default new fields.

### B2. Commit / save semantics

**Question:** Is the dirty flag cleared only after a confirmed successful write, and can a failed save be told apart from a failed load?

**Failure signature:**
- The dirty flag is cleared before the write completes.
- Save swallows its error and reports success, so callers that chain on success proceed as if it worked.
- One error field serves both fatal load failures and recoverable save failures, so a save error replaces the whole UI.
- A "Retry" action reloads from storage, silently discarding unsaved work.
- The exit path closes/terminates regardless of save outcome.
- No saving guard, so double-clicks issue overlapping writes.

**Evidence:** the save function, every caller (chained callbacks, awaited calls, event handlers that discard the result), the error rendering branch, and the close/exit handler.

**Typical fix:** separate load-error from save-error; make save report success (return a result or raise); close only on success; set a saving flag around the write and disable affordances; clear the save error on success.

### B3. Referential integrity and deletion policy

**Question:** When an entity is deleted, what still points at it?

**Failure signature:** delete filters the parent's collection and returns; children keep dangling references. Invisible until a later feature dereferences them, then it crashes or silently drops rows. Also: references not scoped to their parent (IDs from another tenant/document accepted), and cascade rules that are undocumented.

**Evidence:** the delete handler, the referencing field, and the absence of a check/cascade/reassign.

**Typical fix:** one explicit policy per relationship — block-and-report ("3 records use this"), cascade, or reassign — enforced in the centralized mutation layer, not in each screen.

### B4. Validation at trust boundaries

**Question:** Is every value validated where it crosses from untrusted/untyped input into durable state?

**Failure signature:** a UI path can construct an invalid entity (null where the schema requires a value, ID from the wrong parent, empty-after-trim string); nothing rejects it; serialization then fails and — combined with B1/B2 — the whole store becomes unloadable. Defense exists in exactly zero layers.

**Evidence:** the constructor/factory signature, the untyped parameter/callback that lets the bad value through, and the absence of a check in both the mutation layer and the persistence layer.

**Typical fix:** validate at the mutation boundary (primary) and again before write (defense in depth). Decide explicitly whether the field is optional; if "unassigned" is legitimate, model it as optional in the schema.

---

## C. Correctness

### C1. Dead and broken affordances

**Question:** Does every visible control have an effect?

**Failure signature:** an Edit button sets editing state that no code ever reads. A selector's change callback is empty. A button is enabled but its handler silently no-ops (e.g. no parent selected). A function is passed where a string is interpolated.

**Evidence:** the handler, then a repo-wide search for consumers of the state it sets. "No reader" is the proof.

**Typical fix:** implement it (usually cheap, since the create dialog is most of it) or remove it. Never leave an inert control shipped.

### C2. Derived data stored

**Question:** Is a value persisted that is a pure function of other persisted values?

**Failure signature:** a total/count/duration-like field computed on one side and written to storage, never recomputed or validated on the trusted side. It goes stale on edit, survives formula changes, can be any value the client sends, and creates a schema migration for data that did not need to exist.

**Evidence:** the field, its computation site, and the absence of any recompute/validation on the other side.

**Typical fix:** remove the field and expose one shared helper/method. If it genuinely is not derivable (breaks, unpaid time), store the primitive inputs, not the result — or document the invariant and validate it on write.

### C3. Boundary typing and serialization round-trip

**Question:** Are values typed all the way across every boundary, and do they survive a round-trip unchanged?

**Failure signature:** untyped parameters/props (no annotation) so a nullable value flows into a non-nullable parameter with no error; stringly-typed or `any` errors so the caller cannot distinguish causes; a value that serializes differently than it deserializes; generated types not regenerated in the shipped build.

**Evidence:** the parameter/prop declarations, the error type, a save→load comparison.

**Typical fix:** type the boundary; expose a typed error through the existing codegen path; normalize at the display layer; regenerate generated types in the build you ship.

### C4. Reactivity and state synchronization

**Question:** Is state derived, or mirrored through effects/snapshots?

**Failure signature:** effect hooks / watchers / observers copying one source of truth into another; a value captured once at mount/init that should track its source (stale after a context switch); a live/reactive object handed to an external API instead of a plain snapshot.

**Evidence:** the effect/snapshot, the source it mirrors, and a scenario where they diverge.

**Typical fix:** derive instead of sync; reset on open instead of snapshot at mount; pass an explicit snapshot across the boundary.

### C5. Error and empty states

**Question:** Does every list, form, and failure have a truthful state?

**Failure signature:** an optional-chain length check that evaluates true when nothing is selected, making the empty branch unreachable; a list rendered with zero rows and no guidance; a reversed/invalid range producing a blank page; an error banner never cleared; an enable/disable predicate that differs from the handler's guard (allows whitespace-only, which the handler then rejects).

**Evidence:** the condition, its truth table, and the branch it makes unreachable.

**Typical fix:** make the predicate match the guard; add explicit empty/error states with a next action.

---

## D. Security

### D1. Injection and rendering sinks

**Question:** Does user-controlled text reach a raw-rendering sink?

**Failure signature:** raw HTML rendering, inner-HTML assignment, `eval`-like execution, raw SQL/command/template concatenation, shell interpolation, path concatenation with user input. Often justified as "just line breaks" and combined with a disabled content-security policy.

**Evidence:** the sink, the taint path from input to sink, and the execution context that makes it exploitable (a privileged embedded UI, shared document files, etc.).

**Typical fix:** use safe rendering (real elements, escaping, CSS) or a sanitizer; fix the correctness bug it was hiding; enable a restrictive content-security policy where the platform supports it.

### D2. Capability and permission surface

**Question:** What can the app do that it does not need to?

**Failure signature:** unused plugins/permissions/roles enabled; filesystem or network scope broader than required; no content-security policy; remote content loadable; secrets in a client bundle; permissive CORS; authorization enforced only in the UI.

**Evidence:** the permission/config file, the usage search proving the permission is unused, and the missing enforcement point.

**Typical fix:** delete unused surface; scope permissions to the minimum; enforce authorization on the trusted side.

### D3. Filesystem and path handling

**Question:** Are paths resolved from trusted roots, or influenced by input?

**Failure signature:** user-controlled path segments, no canonicalization, symlink traversal, writes outside the intended data directory, backup/import that trusts file content.

**Evidence:** the path construction and the validation (or absence).

---

## E. Operations and maintainability

### E1. Performance (only with a mechanism)

**Question:** Is there a specific operation whose cost grows with a specific input, on a specific trigger?

**Failure signature:** an O(N×M×K) recompute that re-runs on every edit; one heavy component mounted per cell; whole-document serialization at a size where it is measurable; blocking I/O on an async worker; unbounded input ranges (a multi-year date range building thousands of nodes).

**Evidence:** the loop/derivation, the trigger, and the growth variable. State the threshold at which it matters and whether it is currently reached.

**Typical fix:** none until measured. Then: memoize, bound the input, virtualize, move blocking work off the runtime. Do not recommend optimization "for later" without a trigger.

### E2. Dependency and dead-surface hygiene

**Question:** Is everything declared actually used, and is anything used but undeclared?

**Failure signature:** a manifest entry with zero references; a feature flag/plugin never referenced; a runtime package listed as a development dependency; two version sources for one generated artifact; dead files nothing imports.

**Evidence:** the manifest entry plus the reference search that returns nothing (verify indirect/dynamic loading too).

**Typical fix:** delete what is unused; move what is used to the right section; collapse duplicate version sources.

### E3. Tests and CI (measured against the findings)

**Question:** Which of the findings in this report would a test have caught?

**Failure signature:** zero tests; tests that only cover happy paths; no typecheck/lint/test gate; a persistence or computation engine with no fixtures. Do not ask for coverage — ask for the specific tests that encode the bugs found.

**Evidence:** the test tree, the CI config, and a mapping from each Critical/High finding to the missing test.

**Typical fix:** list 3–7 highest-value tests, each tied to a finding. Exclude generated code, UI primitives, and styling from the recommendation.

### E4. Packaging, documentation, and leftovers

**Question:** Does the shipped artifact still look like its scaffold?

**Failure signature:** template names/titles/icons, demo entry point reachable in production, template commands still exported, placeholder screens linked from real navigation, debug prints/logging on hot paths, module-wide lint suppression masking real dead code, README describing the scaffold rather than the product.

**Evidence:** the config/metadata values, the entry point the app boots into, and the debug statements.

**Typical fix:** remove the demo surface, set real metadata, document architecture and data locations. Low severity, but it removes a contradictory entry point.

### E5. Configuration and environment

**Question:** Are environment-specific values handled explicitly, with safe defaults and validation at startup?

**Failure signature:** hardcoded paths/URLs/date ranges; missing-config silently defaults to something dangerous; secrets committed; debug flags enabled in release; timezone/locale assumptions baked into persisted data.

**Evidence:** the literal, its usage, and the absence of validation.

---

## Cross-cutting: the "root cause" rule

Many findings are symptoms of one missing layer. When you see four CRUD screens each re-implementing validation, dirty tracking, and deletion policy, report the **root cause once** ("mutations bypass the state layer") and attach the symptoms as evidence. Fixing the root cause retires several findings at once; fixing symptoms individually guarantees the next screen reproduces them.

State this explicitly in the report: which single change retires the most findings.
