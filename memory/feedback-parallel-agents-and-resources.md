---
name: feedback-parallel-agents-and-resources
description: At most 2-3 agents at once, only when memory allows; stop agents as soon as they report
metadata:
  type: feedback
---

Run at most 2-3 subagents in parallel. Before starting an agent, a build or a test run, measure free memory: stay below 90% use; start a new agent only if use is under about 75%. Test runs in briefs use limited workers. When an agent delivers its report, stop it at once if it still shows as running.

**Why:** Four or five parallel agents plus a dev server plus a long chat made one machine crawl (95% memory), and finished agents left in the list confused the owner about what was really running.
**How to apply:** Queue extra work and say so. If memory is high, wait and tell the owner. Tell agents in the brief to close any background processes they started. Long conversation (context around 60%+): write state to the tracker and memory, then suggest `/clear`. Related: [[feedback-worktree-discipline]].
