# Audit Report Template

Copy this skeleton to `docs/audit/YYYY-MM-DD-<slug>.md`. Delete sections that do not apply; do not leave empty headers.

```markdown
# <Audit Type> — YYYY-MM-DD

> **Audit date:** YYYY-MM-DD
> **Baseline:** commit `<sha>` ("<subject>") + <N> uncommitted files (`a`, `b`, …)
> **Predecessor:** [YYYY-MM-DD report](./YYYY-MM-DD-<slug>.md)   <!-- omit on first audit -->
> **Mode:** strictly read-only; no files were modified during the audit
> **Status:** current | superseded in part

<One paragraph: what was audited and from what perspective (e.g. "senior architect and code reviewer").>

---

# 1. Executive Summary

<3–6 short paragraphs, or bullets.>

**Good news / what is working:**
- …

**The problems, concentrated:**
1. …
2. …
3. …

**Overall maturity:** <one honest sentence, e.g. "solid skeleton, prototype-grade reliability".>

<If the working tree is dirty, note which files and that findings reflect it.>

---

# 2. Project Architecture Overview

## 2.1 Structure

```
<meaningful source tree, annotated>
```

## 2.2 How the parts interact

1. <numbered end-to-end data flow: entry → state → persistence → reload>

## 2.3 Assessment of the layering

| Responsibility | Where it lives | Verdict |
|---|---|---|
| … | … | Correct / Gap / Not built |

<One paragraph: which layer is doing too much or too little, and the single structural change with the highest leverage.>

---

# 3. Findings

## Critical

### C1. <short imperative title>

**File:** `path:line` (and every other affected site)

```<lang>
<minimum code that proves the mechanism>
```

**Problem:** <mechanism, step by step.>

**Why it matters:** <consequence, in user terms.>

**Recommended fix:** <smallest sufficient change.>

---

## High

### H1. <title>

<same structure>

---

## Medium

### M1. <title>

<same structure; may be shorter>

---

## Low

- **L1.** <one line, `file:line`, what and why.>
- **L2.** …

---

# 4. Improvement Opportunities

<Ordered by leverage, not severity. Each item: what, why now, what it retires.>

---

# 5. Architectural Recommendations

<Where the system should go. Include the target diagram if useful. Explicitly state what NOT to move/rewrite and why.>

---

# 6. Performance Recommendations

> No measured bottlenecks today. <If true, say so.>

<Items only with mechanism + trigger + whether current scale reaches it.>

---

# 7. Testing Recommendations

**Current state:** <tests / CI present or absent.>

<Highest-value tests first, each tied to a finding ref. Say what NOT to test.>

---

# 8. Prioritized Action Plan

### Phase 0 — Stop the bleeding
| # | Action | Ref | Priority | Complexity | Expected benefit |
|---|---|---|---|---|---|
| 1 | … | C1 | Critical | Low | … |

### Phase 1 — Correctness and data safety
<same table>

### Phase 2 — Structure
<same table>

### Phase 3 — Performance and maintainability
<same table>

### Phase 4 — Long-term / when scoped
<same table>

---

# 9. What Should NOT Be Changed

<Numbered list of genuinely good decisions, each with a one-line reason. This section is mandatory.>

---

## Closing note

<If only N things are done, do these. Name them by ref.>
```

---

## Re-audit additions

A re-audit inserts a **status table** immediately after the executive summary:

```markdown
# 2. Status of the Previous Audit

| Ref | Finding | Status | Evidence |
|---|---|---|---|
| C1 | <short title> | ✅ Fixed | `path:line` |
| C2 | <short title> | ⚠️ Partial → regressed | <what broke> |
| H3 | <short title> | ❌ Not addressed | `path:line` |
| H5 | <short title> | 🔁 Realized | <concrete instance> |
| M9 | <short title> | ⚪ Moot | <removed in …> |
```

Then the normal sections, with the executive summary leading on the delta. Keep the original refs; do not renumber.

---

## Writing standards

- **Title = the defect, not the location.** "Failed save destroys the UI", not "Layout component".
- **Quote code, not descriptions.** Three to eight lines is usually enough.
- **Every claim is falsifiable** — a `file:line`, a search result, or a step sequence.
- **Separate observed from predicted.** "Currently moot only because the data isn't persisted yet" is honest; "will definitely crash" is not.
- **Name the trigger.** If you cannot describe the user action, the finding is not ready.
- **No severity inflation.** If everything is Critical, nothing is.
- **No recommendation without a ref.** Action-plan rows must trace to a finding.
