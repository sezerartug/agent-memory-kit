---
name: feedback-cross-model-testing
description: The model that wrote the code never writes its tests; the tester writes failing tests first
metadata:
  type: feedback
---

Pair different models: code by one, tests by another (for example medium-written code is tested by the large model, large-written code by a medium model). The tester writes the tests from the acceptance criteria first (red). The code agent only writes production code and turns them green; if a test looks wrong it goes back to the tester with a reason. The tester never changes production code: a bug it finds is reported (with the failing test), not fixed. Tests are scheduled after the owner approves the proposal and before release. An extra independent model pass is a suggestion at the end of a report, run only when the owner asks.

**Why:** A model reviewing its own code shares its own blind spots and tends to write tests that confirm what it built.
**How to apply:** Make two separate delegations per feature. Tiny jobs (one-line fixes) may be tested by a medium model instead. Related: [[feedback-model-tiers]], [[feedback-plan-then-surgical-changes]].
