---
name: feedback-token-discipline
description: Keep context small: ranges not whole files, long output to subagents, clear between tasks
metadata:
  type: feedback
---

Read the needed range, not the whole file. Never read generated files, lockfiles, dependency folders. Give long-output work (test runs, wide searches, logs) to a small-model subagent. Clear the conversation between unrelated tasks; compact long sessions and say what must survive. Keep the project instruction file under about 150 lines; long instructions become docs or skills.

**Why:** The owner pays for tokens and has a weekly quota; the main context is the costliest place to put anything.
**How to apply:** Prefer targeted search over browsing. Report in the fewest lines that carry the facts. Related: [[feedback-model-tiers]], [[feedback-coordinator-delegates]].
