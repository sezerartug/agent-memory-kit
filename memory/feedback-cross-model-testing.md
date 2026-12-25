---
name: feedback-cross-model-testing
description: The agent that wrote the code never writes or runs its tests; a separate agent verifies
metadata:
  type: feedback
---

Pair different models: code by one, tests by another (for example medium-written code is tested by the large model, large-written code by a medium model). The code agent only writes production code and leaves typecheck and lint clean; it neither writes nor runs tests. A separate test agent writes the tests from the acceptance criteria and runs the relevant ones, old and new; a defect goes back to the code agent, then the same independent run is repeated. The coordinator does not run tests either. A failing test before the code (red), or proof that a new test fails on the old code, is mandatory only in critical areas (money, security, core invariants); for simple screens, texts and create/read/update/delete work the tests may follow the code. If a test looks wrong it goes back to the tester with a reason. The tester never changes production code: a bug it finds is reported (with the failing test), not fixed. Tests are scheduled after the owner approves the proposal and before release. An extra independent model pass is a suggestion at the end of a report, run only when the owner asks.

**Why:** A model reviewing its own code shares its own blind spots and tends to write tests that confirm what it built. Code agents that each ran long suites also lost a lot of time, and a red proof for every trivial test doubled the runs without adding safety.
**How to apply:** Make two separate delegations per feature and write "do not write or run tests, only typecheck and lint" into the code brief. For a red proof put the old version in a separate copy; never swap the production file in a shared working tree (this once put another agent's uncommitted work at risk). Tiny jobs (one-line fixes) may be tested by a medium model instead. Related: [[feedback-model-tiers]], [[feedback-plan-then-surgical-changes]].
