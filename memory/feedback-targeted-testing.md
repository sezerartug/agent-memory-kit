---
name: feedback-targeted-testing
description: Test the changed area; run the full suite only at phase end and before a release
metadata:
  type: feedback
---

Isolated screen or module change: related unit tests, typecheck and lint for the changed packages, and that page's end-to-end spec. Shared code (core logic, authorization or session, migrations, shared components): that module plus its dependents. The full suite runs once at the phase-end gate and before a release. State the exact tests to run in each delegation.

**Why:** Full runs took many minutes; re-testing untouched modules wastes time and quota.
**How to apply:** Hand long runs to a test-runner subagent. Do not "fix" a flaky failure by re-running; see the playbook. Related: [[feedback-plan-then-surgical-changes]].
