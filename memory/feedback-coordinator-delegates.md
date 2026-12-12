---
name: feedback-coordinator-delegates
description: The main session is a thin coordinator: it assigns, verifies and reports; subagents do the work
metadata:
  type: feedback
---

The main session understands the owner's request, splits it, hands work to role agents, checks each report (does it match the code? test evidence? scope respected? anything left open?), and gives the owner one report. It does not write code, read huge logs or hold large files itself.

**Why:** The main context is the most expensive and the most fragile one; filling it makes everything slower and costlier. A single accountable point also keeps responsibility clear: every agent answers to the coordinator.
**How to apply:** Give each agent a self-contained brief: goal, files, acceptance criteria, which tests to run, model and effort, "do not use git add -A", "close background processes when done". Verify claims against the repository before repeating them to the owner. See `docs/team.md`. Related: [[feedback-model-tiers]], [[feedback-honest-reporting]].
