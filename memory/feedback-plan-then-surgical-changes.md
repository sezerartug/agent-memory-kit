---
name: feedback-plan-then-surgical-changes
description: Think first, write the smallest change, touch only what the task needs, prove it with a test
metadata:
  type: feedback
---

Before coding, write a 5-10 line plan. Prefer the smallest code that solves the stated problem; reuse what exists; no speculative flexibility. Change only the lines the task requires; do not "improve" neighbouring code; clean up only the leftovers your own change created. Turn the task into a verifiable check: in critical areas a failing test first, then code, then refactor.

**Why:** Drive-by edits hide the real change in review, create merge conflicts for parallel agents, and break things nobody was looking at. Untested "it works" claims are the most common false report.
**How to apply:** Simplicity never reduces input validation, authorization, error handling, transactions or locks, idempotency, audit logging, or tests. Nobody says "it works" before the test was run (by the test agent, not the code author). Related: [[feedback-targeted-testing]], [[feedback-cross-model-testing]].
